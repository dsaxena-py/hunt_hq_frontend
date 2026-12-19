// Hunt HQ Auto Apply: background service worker.
//
// It holds the extension's token, takes approved applications from the
// Hunt HQ queue one at a time, opens each form in a tab and lets the form
// filler (filler.js) do the page work. Pages never see the token: every
// call to Hunt HQ goes through here.
//
// Service workers stop when idle, so everything the queue needs is kept in
// chrome.storage, and the queue moves on from events (a report from the
// form, a closed tab, a one-minute alarm) rather than from a running loop.

const DEFAULT_APP_URL = "https://app.hunthq.tech";
// Addresses the manifest already covers (the bridge runs there without extra permission).
const BUILT_IN_ORIGINS = ["https://app.hunthq.tech", "http://localhost:3000", "http://127.0.0.1:3000"];
// An application the form hasn't reported on for this long is given up.
const TASK_TIMEOUT_MS = 10 * 60 * 1000;

const local = chrome.storage.local;
const session = chrome.storage.session;

async function settings() {
  const s = await local.get(["appUrl", "token", "email", "autoSubmit", "submitDelay"]);
  return {
    appUrl: s.appUrl || DEFAULT_APP_URL,
    token: s.token || "",
    email: s.email || "",
    autoSubmit: s.autoSubmit !== false,
    submitDelay: Number.isFinite(s.submitDelay) ? s.submitDelay : 8,
  };
}

class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function api(path, { method = "GET", body, raw = false } = {}) {
  const { appUrl, token } = await settings();
  if (!token) throw new ApiError("Connect the extension to Hunt HQ first.", 401);
  let res;
  try {
    res = await fetch(`${appUrl}/ext/api/${path}`, {
      method,
      headers: { Authorization: `Bearer ${token}`, ...(body ? { "Content-Type": "application/json" } : {}) },
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
    });
  } catch {
    throw new ApiError(`Hunt HQ isn't reachable at ${appUrl}.`, 0);
  }
  if (res.status === 401) {
    await local.remove(["token", "email"]);
    broadcast({ type: "status" });
    throw new ApiError("The extension was disconnected. Connect it again from Hunt HQ.", 401);
  }
  if (!res.ok) {
    let msg = `Hunt HQ answered ${res.status}`;
    try {
      msg = (await res.json()).error || msg;
    } catch {}
    throw new ApiError(msg, res.status);
  }
  return raw ? res : res.json();
}

// --- Tasks: the application being sent, keyed by the tab it's in ---

async function getTasks() {
  return (await session.get("tasks")).tasks || {};
}
async function setTasks(tasks) {
  await session.set({ tasks });
}
async function activeTask() {
  const tasks = await getTasks();
  return Object.entries(tasks).find(([, t]) => t.state === "filling" || t.state === "submitting") || null;
}

/** The form's address: Lever and Ashby show the posting first. */
function formUrl(item) {
  const u = new URL(item.apply_link);
  const path = u.pathname.replace(/\/$/, "");
  if (item.ats === "lever" && !path.endsWith("/apply")) u.pathname = `${path}/apply`;
  if (item.ats === "ashby" && !path.endsWith("/application")) u.pathname = `${path}/application`;
  return u.toString();
}

let starting = false;

/** Starts the next approved application unless one is in progress. */
async function runQueue() {
  if (starting) return;
  starting = true;
  try {
    const { token } = await settings();
    if (!token) return;
    const active = await activeTask();
    if (active) {
      const [tabId, t] = active;
      if (Date.now() - t.startedAt < TASK_TIMEOUT_MS) return;
      await finish(Number(tabId), "needs_you", "Took too long; finish this application in its tab.");
    }
    const { applications, blocked } = await api("queue");
    if (blocked) {
      setBadge("!");
      return;
    }
    setBadge(applications.length ? String(applications.length) : "");
    const next = applications[0];
    if (!next) return;
    const item = await api(`applications/${next.id}/start`, { method: "POST" });
    const tab = await chrome.tabs.create({ url: formUrl(item), active: true });
    const tasks = await getTasks();
    tasks[tab.id] = { appId: item.id, item, state: "filling", startedAt: Date.now(), submits: 0 };
    await setTasks(tasks);
    broadcast({ type: "progress", applicationId: item.id, state: "filling", message: `Opening ${item.company}…` });
  } catch (err) {
    console.warn("Hunt HQ queue:", err);
  } finally {
    starting = false;
  }
}

/** Records the outcome for the application in a tab and moves on. */
async function finish(tabId, status, message) {
  const tasks = await getTasks();
  const t = tasks[tabId];
  if (!t) return;
  try {
    await api(`applications/${t.appId}/status`, { method: "POST", body: { status, message } });
  } catch (err) {
    console.warn("Hunt HQ report:", err);
  }
  if (status === "submitted") {
    delete tasks[tabId];
  } else {
    // Keep watching the tab: the user may finish and submit it by hand.
    t.state = "waiting";
    t.message = message;
  }
  await setTasks(tasks);
  broadcast({ type: "progress", applicationId: t.appId, state: status, message });
  runQueue();
}

function setBadge(text) {
  chrome.action.setBadgeText({ text });
  chrome.action.setBadgeBackgroundColor({ color: "#1f1c19" });
}

/** Tells open Hunt HQ tabs what happened, so they can refresh. */
async function broadcast(msg) {
  const { appUrl } = await settings();
  const tabs = await chrome.tabs.query({ url: `${appUrl}/*` });
  for (const tab of tabs) chrome.tabs.sendMessage(tab.id, { ...msg, hunt: true }).catch(() => {});
}

function toBase64(buf) {
  const bytes = new Uint8Array(buf);
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

function fileName(res, fallback) {
  const cd = res.headers.get("content-disposition") || "";
  const m = /filename="?([^";]+)"?/i.exec(cd);
  return m ? m[1] : fallback;
}

// --- Messages from the form filler (portal tabs) and the bridge (Hunt HQ tabs) ---

const handlers = {
  // filler.js asks whether its tab is sending an application.
  async task(_msg, sender) {
    const tasks = await getTasks();
    const t = tasks[sender.tab?.id];
    if (!t) return null;
    const { autoSubmit, submitDelay } = await settings();
    return { ...t, autoSubmit, submitDelay };
  },
  async resolve(msg, sender) {
    const t = (await getTasks())[sender.tab?.id];
    if (!t) throw new Error("no application in this tab");
    return api(`applications/${t.appId}/resolve`, { method: "POST", body: { fields: msg.fields } });
  },
  async file(msg, sender) {
    const t = (await getTasks())[sender.tab?.id];
    if (!t) throw new Error("no application in this tab");
    const which = msg.which === "cover_letter" ? "cover-letter" : "resume";
    const res = await api(`applications/${t.appId}/${which}`, { raw: true });
    return {
      name: fileName(res, which === "resume" ? "Resume.pdf" : "Cover letter.pdf"),
      type: res.headers.get("content-type") || "application/pdf",
      data: toBase64(await res.arrayBuffer()),
    };
  },
  async state(msg, sender) {
    const tasks = await getTasks();
    const t = tasks[sender.tab?.id];
    if (!t) return null;
    t.state = msg.state;
    if (msg.state === "submitting") t.submits += 1;
    await setTasks(tasks);
    broadcast({ type: "progress", applicationId: t.appId, state: msg.state, message: msg.message || "" });
    return t;
  },
  async done(msg, sender) {
    await finish(sender.tab.id, msg.status, msg.message || "");
    return true;
  },

  // bridge.js, on a Hunt HQ page.
  async status(_msg, sender) {
    const s = await settings();
    return { connected: !!s.token, email: s.email, appUrl: s.appUrl, here: sender.origin === s.appUrl, version: chrome.runtime.getManifest().version };
  },
  async connect(msg, sender) {
    if (typeof msg.token !== "string" || msg.token.length < 20) throw new Error("invalid token");
    const prev = await local.get(["appUrl", "token", "email"]);
    // The app the user connected from is the one to talk to.
    await local.set({ appUrl: sender.origin, token: msg.token });
    try {
      const me = await api("session");
      await local.set({ email: me.email });
      runQueue();
      return { connected: true, email: me.email };
    } catch (err) {
      await local.set(prev);
      throw err;
    }
  },
  async disconnect() {
    await local.remove(["token", "email"]);
    setBadge("");
    return { connected: false };
  },
  async run() {
    await runQueue();
    return true;
  },
};

// Who may send what: Hunt HQ pages (through bridge.js) and the extension's
// own pages manage the connection; form tabs only work on their own task.
const APP_MESSAGES = new Set(["status", "connect", "disconnect", "run"]);
const EXTENSION_MESSAGES = new Set(["status", "disconnect", "run", "registerBridge"]);
const FORM_MESSAGES = new Set(["task", "resolve", "file", "state", "done"]);

async function allowed(type, sender) {
  if (sender.id !== chrome.runtime.id) return false;
  const extensionPage = !sender.tab && sender.url?.startsWith(`chrome-extension://${chrome.runtime.id}/`);
  if (extensionPage) return EXTENSION_MESSAGES.has(type);
  if (FORM_MESSAGES.has(type)) return true; // answered only for the sender's own tab
  if (!APP_MESSAGES.has(type)) return false;
  const { appUrl } = await settings();
  return [...BUILT_IN_ORIGINS, new URL(appUrl).origin].includes(sender.origin);
}

chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  const handler = msg && Object.hasOwn(handlers, msg.type) && handlers[msg.type];
  if (!handler) return false;
  allowed(msg.type, sender)
    .then((ok) => {
      if (!ok) throw new Error("not allowed");
      return handler(msg, sender);
    })
    .then(
    (result) => reply({ ok: true, result }),
    (err) => reply({ ok: false, error: err.message || String(err) }),
  );
  return true; // reply asynchronously
});

chrome.tabs.onRemoved.addListener(async (tabId) => {
  const t = (await getTasks())[tabId];
  if (!t) return;
  if (t.state === "waiting") {
    const tasks = await getTasks();
    delete tasks[tabId];
    await setTasks(tasks);
    return;
  }
  await finish(tabId, "needs_you", "The tab was closed before the application was sent.");
  const tasks = await getTasks();
  delete tasks[tabId];
  await setTasks(tasks);
});

chrome.alarms.onAlarm.addListener((a) => {
  if (a.name === "queue") runQueue();
});

async function setup() {
  chrome.alarms.create("queue", { periodInMinutes: 1 });
  // Hunt HQ at an address the manifest doesn't cover (set in Options).
  const { appUrl } = await settings();
  await registerBridge(appUrl);
  runQueue();
}

/** Runs the bridge on a Hunt HQ address that isn't in the manifest. */
async function registerBridge(appUrl) {
  const origin = new URL(appUrl).origin;
  if (BUILT_IN_ORIGINS.includes(origin)) return;
  const pattern = `${origin}/*`;
  if (!(await chrome.permissions.contains({ origins: [pattern] }))) return;
  const existing = await chrome.scripting.getRegisteredContentScripts({ ids: ["bridge"] });
  if (existing.length) await chrome.scripting.unregisterContentScripts({ ids: ["bridge"] });
  await chrome.scripting.registerContentScripts([
    { id: "bridge", matches: [pattern], js: ["bridge.js"], runAt: "document_start", persistAcrossSessions: true },
  ]);
}
handlers.registerBridge = async (msg) => {
  await registerBridge(msg.appUrl);
  return true;
};

chrome.runtime.onInstalled.addListener(setup);
chrome.runtime.onStartup.addListener(setup);

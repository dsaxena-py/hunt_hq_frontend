const $ = (id) => document.getElementById(id);
const send = (msg) => new Promise((r) => chrome.runtime.sendMessage(msg, (x) => r(x || { ok: false })));

async function load() {
  const s = await chrome.storage.local.get(["appUrl", "autoSubmit", "submitDelay", "email", "token"]);
  $("appUrl").value = s.appUrl || "https://app.hunthq.tech";
  $("autoSubmit").checked = s.autoSubmit !== false;
  $("submitDelay").value = Number.isFinite(s.submitDelay) ? s.submitDelay : 8;
  $("conn").textContent = s.token ? `Connected as ${s.email}` : "Not connected.";
}

$("f").onsubmit = async (e) => {
  e.preventDefault();
  let origin;
  try {
    origin = new URL($("appUrl").value).origin;
  } catch {
    $("msg").textContent = "Enter a full address, like https://hunt.example.com";
    return;
  }
  const builtIn = ["https://app.hunthq.tech", "http://localhost:3000", "http://127.0.0.1:3000"].includes(origin);
  if (!builtIn && !(await chrome.permissions.request({ origins: [`${origin}/*`] }))) {
    $("msg").textContent = "The extension needs access to that address to connect.";
    return;
  }
  const prev = (await chrome.storage.local.get("appUrl")).appUrl;
  const delay = Math.min(120, Math.max(3, Number($("submitDelay").value) || 8));
  await chrome.storage.local.set({ appUrl: origin, autoSubmit: $("autoSubmit").checked, submitDelay: delay });
  if (prev && prev !== origin) await send({ type: "disconnect" });
  await send({ type: "registerBridge", appUrl: origin });
  $("msg").textContent = "Saved";
  load();
};
$("disconnect").onclick = async () => {
  await send({ type: "disconnect" });
  load();
};
load();

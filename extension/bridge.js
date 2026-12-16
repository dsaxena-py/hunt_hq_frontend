// Hunt HQ Auto Apply: runs on Hunt HQ pages.
//
// Passes messages between the page (window.postMessage) and the extension.
// Only messages from this page's own window and origin are accepted, and
// the page never receives the extension's token.
(() => {
  if (window.__huntBridge) return;
  window.__huntBridge = true;
  const version = chrome.runtime.getManifest().version;
  document.documentElement.dataset.huntExtension = version;

  const post = (msg) => window.postMessage({ source: "hunt-ext", ...msg }, location.origin);

  const send = (msg) =>
    new Promise((resolve) => {
      try {
        chrome.runtime.sendMessage(msg, (r) => {
          if (chrome.runtime.lastError) resolve({ ok: false, error: chrome.runtime.lastError.message });
          else resolve(r || { ok: false, error: "no answer" });
        });
      } catch (err) {
        // The extension was reloaded or removed; this page has an old bridge.
        resolve({ ok: false, error: String(err) });
      }
    });

  async function hello() {
    const r = await send({ type: "status" });
    post({ type: "hello", version, ...(r.ok ? r.result : { connected: false, error: r.error }) });
  }

  window.addEventListener("message", async (e) => {
    if (e.source !== window || e.origin !== location.origin) return;
    const m = e.data;
    if (!m || m.source !== "hunt-app" || typeof m.type !== "string") return;
    switch (m.type) {
      case "ping":
        return hello();
      case "connect": {
        const r = await send({ type: "connect", token: m.token });
        post({ type: "connected", ok: r.ok, error: r.error, email: r.result?.email });
        return hello();
      }
      case "disconnect":
        await send({ type: "disconnect" });
        return hello();
      case "run": {
        const r = await send({ type: "run" });
        return post({ type: "ran", ok: r.ok, error: r.error });
      }
    }
  });

  chrome.runtime.onMessage.addListener((msg) => {
    if (!msg?.hunt) return;
    if (msg.type === "status") hello();
    else post({ type: msg.type, applicationId: msg.applicationId, state: msg.state, message: msg.message });
  });

  hello();
})();

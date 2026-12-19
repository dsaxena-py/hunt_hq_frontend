const $ = (id) => document.getElementById(id);
const send = (msg) => new Promise((r) => chrome.runtime.sendMessage(msg, (x) => r(x || { ok: false })));

async function render() {
  const { result: s } = await send({ type: "status" });
  const { tasks = {} } = await chrome.storage.session.get("tasks");
  const active = Object.values(tasks).find((t) => t.state === "filling" || t.state === "submitting");
  const waiting = Object.values(tasks).filter((t) => t.state === "waiting");
  if (!s?.connected) {
    $("who").textContent = "Not connected";
    $("state").textContent = "Open Hunt HQ and connect the extension on the Extension page.";
    $("open").onclick = () => chrome.tabs.create({ url: `${s?.appUrl || "https://app.hunthq.tech"}/extension` });
    return;
  }
  $("who").textContent = s.email;
  $("open").onclick = () => chrome.tabs.create({ url: `${s.appUrl}/apply` });
  $("run").hidden = false;
  $("run").onclick = async () => {
    $("run").disabled = true;
    await send({ type: "run" });
    setTimeout(render, 800);
  };
  const lines = [];
  if (active) lines.push(`Applying to ${active.item.title} at ${active.item.company}.`);
  for (const t of waiting) lines.push(`${t.item.company}: ${t.message || "needs you"}`);
  if (!lines.length) lines.push("Approved applications are sent one at a time. Nothing waiting right now.");
  $("state").replaceChildren(...lines.map((l) => Object.assign(document.createElement("p"), { textContent: l, style: "margin:0 0 4px" })));
}
render();

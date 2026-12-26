// Hunt HQ Auto Apply: runs on Greenhouse, Lever and Ashby pages.
//
// Does nothing unless this tab was opened by Hunt HQ for an approved
// application. Then it reads the form's questions, asks Hunt HQ for the
// answers (from the profile, the prepared application and the AI), fills
// them in, attaches the resume, and submits only when nothing needs the
// user. Anything it can't answer is highlighted and left to the user, who
// can always cancel the countdown before it submits.
(() => {
  if (window.top !== window || window.__huntFiller) return;
  window.__huntFiller = true;

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const send = (msg) =>
    new Promise((resolve, reject) => {
      chrome.runtime.sendMessage(msg, (r) => {
        if (chrome.runtime.lastError) return reject(new Error(chrome.runtime.lastError.message));
        if (!r?.ok) return reject(new Error(r?.error || "no answer"));
        resolve(r.result);
      });
    });
  const clean = (s) => (s || "").replace(/\s+/g, " ").trim();
  const norm = (s) => clean(s).toLowerCase().replace(/[*✱:]+$/, "").trim();

  // --- Confirmation, errors, CAPTCHA ---

  const CONFIRM_TEXT =
    /thank(s| you) for (applying|your application|your interest)|application (has been |was )?(submitted|received|sent)|we('|’)ve received your application|successfully submitted|you('|’)ve applied/i;

  function confirmed() {
    if (/\/(confirmation|thanks|thank-you|thank_you|submitted|success)(\/|$|\?)/i.test(location.pathname)) return true;
    const text = document.body?.innerText.slice(0, 20000) || "";
    return CONFIRM_TEXT.test(text) && !findForm();
  }

  function visible(el) {
    if (!el || !el.isConnected) return false;
    const r = el.getBoundingClientRect();
    const st = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && st.visibility !== "hidden" && st.display !== "none";
  }

  function captchaShowing() {
    return [...document.querySelectorAll("iframe")].some(
      (f) => /recaptcha\/(api2|enterprise)\/bframe|hcaptcha\.com\/.*(challenge|frame=challenge)|challenges\.cloudflare\.com/.test(f.src) && visible(f) && f.getBoundingClientRect().height > 100,
    );
  }

  function formErrors() {
    const errs = [...document.querySelectorAll('[aria-invalid="true"], .error, .field-error, .error-message, [class*="error" i][role="alert"]')]
      .filter((e) => visible(e) && !panelHost?.contains(e))
      .map((e) => clean(e.innerText || e.getAttribute("aria-label") || ""))
      .filter(Boolean);
    return [...new Set(errs)].slice(0, 5);
  }

  // --- Finding the form and its questions ---

  const SKIP_TYPES = new Set(["hidden", "submit", "button", "image", "reset", "search"]);

  function findForm() {
    const forms = [...document.querySelectorAll("form")].filter((f) => f.querySelectorAll("input, textarea, select").length >= 3);
    if (forms.length) return forms.sort((a, b) => b.querySelectorAll("input, textarea, select").length - a.querySelectorAll("input, textarea, select").length)[0];
    // Some React forms have no <form> element.
    const inputs = document.querySelectorAll('input[type="email"], input[name*="email" i], input[id*="email" i]');
    if (!inputs.length) return null;
    let el = inputs[0];
    while (el.parentElement && el.parentElement.querySelectorAll("input, textarea, select").length < 4) el = el.parentElement;
    return el.parentElement || null;
  }

  function textOf(el) {
    if (!el) return "";
    const copy = el.cloneNode(true);
    copy.querySelectorAll("input, select, textarea, option, script, style, [aria-hidden=true]").forEach((n) => n.remove());
    return clean(copy.textContent);
  }

  function questionBox(el) {
    return el.closest(
      '.application-question, .field, .form-field, [class*="question" i], [class*="field" i], fieldset, [role="group"], [role="radiogroup"], li',
    );
  }

  function labelOf(el, group = false) {
    let raw = "";
    if (!group && el.labels?.length) raw = textOf(el.labels[0]);
    const by = el.getAttribute("aria-labelledby");
    if (!raw && by) raw = by.split(/\s+/).map((id) => textOf(document.getElementById(id))).join(" ");
    if (!raw && !group) raw = el.getAttribute("aria-label") || "";
    if (!raw || group) {
      const box = questionBox(el);
      const lab = box?.querySelector('legend, label, .application-label, [class*="label" i], [class*="title" i]');
      if (lab) raw = textOf(lab) || raw;
    }
    if (!raw) raw = el.getAttribute("placeholder") || el.name || el.id || "";
    return clean(raw);
  }

  /** The label without its required marker ("Email *" -> "Email"). */
  const bare = (label) => clean(label.replace(/\s*(?:[*✱]+|\(required\))\s*$/i, ""));

  function isRequired(el, label) {
    return el.required || el.getAttribute("aria-required") === "true" || /[*✱]\s*$/.test(label) || /\(required\)/i.test(label);
  }

  /** Every question on the form, keyed so its element can be found again. */
  function scan(form) {
    const fields = [];
    const elements = new Map(); // key -> { el, kind, items }
    const groups = new Map();
    let n = 0;
    for (const el of form.querySelectorAll("input, textarea, select")) {
      if (panelHost?.contains(el)) continue;
      const type = (el.getAttribute("type") || el.tagName).toLowerCase();
      if (SKIP_TYPES.has(type) || el.disabled) continue;
      if (type !== "file" && type !== "radio" && type !== "checkbox" && !visible(el)) continue;

      if (type === "radio" || type === "checkbox") {
        const name = el.name || el.id;
        const gk = `${type}:${name}`;
        if (!groups.has(gk)) groups.set(gk, []);
        groups.get(gk).push(el);
        continue;
      }
      const key = el.id || el.name || `hunt-${n++}`;
      if (elements.has(key)) continue;
      const label = labelOf(el);
      const f = { key, label: bare(label), type: "text", options: [], required: isRequired(el, label) };
      if (el.tagName === "TEXTAREA") f.type = "textarea";
      else if (el.tagName === "SELECT") {
        f.type = el.multiple ? "multi_select" : "select";
        f.options = [...el.options].map((o) => clean(o.textContent)).filter((t, i) => t && !(i === 0 && /^(select|choose|--|please)/i.test(t)));
      } else if (type === "file") f.type = "file";
      else if (type === "date") f.type = "date";
      else if (type === "number") f.type = "number";
      else if (el.getAttribute("role") === "combobox") f.type = "combobox";
      fields.push(f);
      elements.set(key, { el, kind: f.type });
    }
    for (const [gk, items] of groups) {
      const [kind] = gk.split(":");
      const first = items[0];
      if (kind === "checkbox" && items.length === 1) {
        const label = labelOf(first) || labelOf(first, true);
        fields.push({ key: gk, label: bare(label), type: "checkbox", options: ["Yes"], required: isRequired(first, label) });
      } else {
        const label = labelOf(first, true);
        const options = items.map((i) => (i.labels?.length ? textOf(i.labels[0]) : clean(i.value))).filter(Boolean);
        fields.push({ key: gk, label: bare(label), type: kind === "radio" ? "select" : "multi_select", options, required: items.some((i) => isRequired(i, label)) });
      }
      elements.set(gk, { el: first, kind, items });
    }
    return { fields, elements };
  }

  /** Reads the options of a React dropdown by opening it. */
  async function comboOptions(input) {
    input.focus();
    input.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    await sleep(250);
    const opts = [...document.querySelectorAll('[role="option"], [class*="option" i]')].filter(visible).map((o) => clean(o.textContent)).filter(Boolean);
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    input.blur();
    return [...new Set(opts)].slice(0, 300);
  }

  // --- Filling ---

  function setValue(el, value) {
    const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : el instanceof HTMLSelectElement ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, "value").set.call(el, value);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    el.dispatchEvent(new Event("blur", { bubbles: true }));
  }

  /** ISO dates in the format a text box asks for. */
  function formatDate(el, iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
    if (!m || el.type === "date") return iso;
    const hint = (el.placeholder || "") + " " + labelOf(el);
    if (/dd\s*\/\s*mm/i.test(hint)) return `${m[3]}/${m[2]}/${m[1]}`;
    if (/mm\s*\/\s*dd/i.test(hint)) return `${m[2]}/${m[3]}/${m[1]}`;
    return iso;
  }

  const same = (a, b) => norm(a) === norm(b);

  async function fillOne(entry, value, file) {
    const { el, kind, items } = entry;
    if (kind === "file") {
      const f = await file(value);
      if (!f) return false;
      const bytes = Uint8Array.from(atob(f.data), (c) => c.charCodeAt(0));
      const dt = new DataTransfer();
      dt.items.add(new File([bytes], f.name, { type: f.type }));
      el.files = dt.files;
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }
    if (kind === "radio") {
      const pick = items.find((i) => same(i.labels?.length ? textOf(i.labels[0]) : i.value, value));
      if (!pick) return false;
      if (!pick.checked) pick.click();
      return true;
    }
    if (kind === "checkbox") {
      const want = value.split("\n").map(norm);
      let any = false;
      for (const i of items) {
        const text = norm(i.labels?.length ? textOf(i.labels[0]) : i.value);
        const on = items.length === 1 ? want.includes("yes") : want.includes(text);
        if (on !== i.checked) i.click();
        any ||= on;
      }
      return any;
    }
    if (el.tagName === "SELECT") {
      const want = value.split("\n");
      let found = false;
      for (const o of el.options) {
        const on = want.some((w) => same(o.textContent, w) || same(o.value, w));
        if (el.multiple) o.selected = on;
        else if (on && !found) el.value = o.value;
        found ||= on;
      }
      if (found) {
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
      }
      return found;
    }
    if (kind === "combobox") {
      for (const v of value.split("\n")) {
        el.focus();
        setValue(el, v);
        await sleep(350);
        const opts = [...document.querySelectorAll('[role="option"], [class*="option" i]')].filter(visible);
        const pick = opts.find((o) => same(o.textContent, v)) || opts.find((o) => norm(o.textContent).includes(norm(v)));
        if (pick) {
          pick.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
          pick.click();
        } else {
          el.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
        }
        await sleep(150);
      }
      return true;
    }
    setValue(el, formatDate(el, value));
    return true;
  }

  function hasValue({ el, kind, items }) {
    if (kind === "radio" || kind === "checkbox") return items.some((i) => i.checked);
    if (kind === "file") return el.files?.length > 0;
    return clean(el.value) !== "";
  }

  // --- Panel ---

  let panelHost = null;
  let panel = null;

  function showPanel(task) {
    panelHost = document.createElement("div");
    panelHost.style.cssText = "position:fixed;right:20px;bottom:20px;z-index:2147483647;";
    const root = panelHost.attachShadow({ mode: "closed" });
    root.innerHTML = `
      <style>
        :host { all: initial; }
        .card { width: 340px; font: 14px/1.45 ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; color: #1f1c19;
          background: #fbf9f6; border: 1px solid #e4ded6; border-radius: 22px; padding: 16px; box-shadow: 0 24px 48px -20px rgba(31,28,25,.45); }
        .top { display: flex; align-items: center; gap: 10px; }
        .logo { width: 30px; height: 30px; border-radius: 9px; background: #1f1c19; display: grid; place-items: center; }
        .logo i { width: 14px; height: 14px; border-radius: 50%; background: #f4efe8; box-shadow: inset 0 0 0 4px #1f1c19, inset 0 0 0 7px #c47848; }
        h1 { font: 400 19px/1.1 "Instrument Serif", Georgia, serif; margin: 0; }
        .sub { color: #7a7067; font-size: 12px; }
        .status { margin-top: 12px; padding: 10px 12px; border-radius: 14px; background: #f1ece5; }
        .status.ok { background: #e7efe6; color: #2f5130; }
        .status.warn { background: #f7e9dc; color: #7a3d14; }
        ul { margin: 8px 0 0; padding: 0; list-style: none; max-height: 160px; overflow: auto; }
        li button { all: unset; cursor: pointer; display: block; padding: 4px 0; text-decoration: underline; text-underline-offset: 3px; }
        li small { display: block; color: #7a7067; }
        .row { display: flex; gap: 8px; margin-top: 12px; flex-wrap: wrap; }
        .btn { all: unset; cursor: pointer; height: 36px; padding: 0 14px; border-radius: 999px; font-weight: 500; display: inline-flex; align-items: center; }
        .primary { background: #1f1c19; color: #fbf9f6; }
        .ghost { border: 1px solid #d8d1c8; }
        [hidden] { display: none !important; }
      </style>
      <div class="card" role="dialog" aria-label="Hunt HQ">
        <div class="top"><span class="logo"><i></i></span><div><h1>Hunt HQ</h1><div class="sub"></div></div></div>
        <div class="status" aria-live="polite"></div>
        <ul></ul>
        <div class="row">
          <button class="btn primary" data-act="submit" hidden>Submit now</button>
          <button class="btn ghost" data-act="cancel" hidden>Wait, I'll review</button>
        </div>
      </div>`;
    document.documentElement.appendChild(panelHost);
    const $ = (s) => root.querySelector(s);
    $(".sub").textContent = `Applying to ${task.item.title} at ${task.item.company}`;
    panel = {
      status(text, tone = "") {
        const s = $(".status");
        s.textContent = text;
        s.className = `status ${tone}`;
      },
      list(items) {
        const ul = $("ul");
        ul.replaceChildren(
          ...items.map(({ label, note, el }) => {
            const li = document.createElement("li");
            const b = document.createElement("button");
            b.textContent = label || "Unnamed field";
            b.onclick = () => {
              el?.scrollIntoView({ behavior: "smooth", block: "center" });
              el?.focus?.();
            };
            li.append(b);
            if (note) {
              const sm = document.createElement("small");
              sm.textContent = note;
              li.append(sm);
            }
            return li;
          }),
        );
      },
      buttons({ submit, cancel }) {
        $('[data-act="submit"]').hidden = !submit;
        $('[data-act="cancel"]').hidden = !cancel;
      },
      on(act, fn) {
        $(`[data-act="${act}"]`).onclick = fn;
      },
    };
  }

  const HIGHLIGHT = "2px solid #c4602a";
  function highlight(el) {
    const target = el.type === "file" || el.type === "radio" || el.type === "checkbox" ? questionBox(el) || el : el;
    target.style.outline = HIGHLIGHT;
    target.style.outlineOffset = "3px";
    target.style.borderRadius ||= "6px";
  }

  // --- Submitting ---

  function submitButton(form) {
    const scope = form || document;
    const buttons = [...scope.querySelectorAll('button, input[type="submit"]')].filter((b) => visible(b) && !panelHost?.contains(b));
    return (
      buttons.find((b) => /submit (my )?application|send application/i.test(b.innerText || b.value)) ||
      buttons.find((b) => b.type === "submit") ||
      buttons.find((b) => /^(submit|apply)$/i.test(clean(b.innerText || b.value)))
    );
  }

  async function report(status, message) {
    try {
      await send({ type: "done", status, message });
    } catch {}
  }

  /** Watches for the confirmation page until the tab closes. */
  function watchForConfirmation() {
    let done = false;
    const check = async () => {
      if (done || !confirmed()) return;
      done = true;
      panel?.status("Application sent. Hunt HQ marked the job as applied.", "ok");
      panel?.buttons({});
      await report("submitted", "Sent");
    };
    new MutationObserver(check).observe(document.documentElement, { childList: true, subtree: true });
    setInterval(check, 1500);
    check();
  }

  async function submit(form) {
    const btn = submitButton(form);
    if (!btn) {
      panel.status("Couldn't find the submit button. Submit the form yourself.", "warn");
      await report("needs_you", "Couldn't find the submit button");
      return;
    }
    await send({ type: "state", state: "submitting", message: "Submitting…" });
    panel.status("Submitting…");
    panel.buttons({});
    btn.click();
    for (let i = 0; i < 20; i++) {
      await sleep(750);
      if (confirmed()) return; // the watcher reports it
      if (captchaShowing()) {
        panel.status("Solve the CAPTCHA, then submit. Hunt HQ will notice when it's sent.", "warn");
        await report("needs_you", "Solve the CAPTCHA on the form, then submit");
        return;
      }
    }
    const errs = formErrors();
    panel.status(errs.length ? "The form reported problems. Fix them, then submit." : "No confirmation yet. Check the form, then submit.", "warn");
    panel.list(errs.map((e) => ({ label: e })));
    panel.buttons({ submit: true });
    panel.on("submit", () => submitButton(form)?.click());
    await report("needs_you", errs.length ? `The form reported: ${errs.join("; ")}` : "No confirmation after submitting");
  }

  // --- Main ---

  async function run() {
    let task;
    try {
      task = await send({ type: "task" });
    } catch {
      return;
    }
    if (!task) return; // not a Hunt HQ tab
    showPanel(task);
    watchForConfirmation();
    if (confirmed()) return;
    if (task.state === "waiting" || task.submits > 0) {
      panel.status(task.message || "Finish the form, then submit. Hunt HQ will notice when it's sent.", "warn");
      return;
    }

    panel.status("Reading the form…");
    let form = null;
    for (let i = 0; i < 40 && !form; i++) {
      form = findForm();
      if (!form) await sleep(500);
    }
    if (!form) {
      panel.status("Couldn't find the application form on this page.", "warn");
      return report("needs_you", "Couldn't find the application form");
    }
    await sleep(600); // let React forms finish rendering

    const { fields, elements } = scan(form);
    for (const f of fields) {
      if (f.type === "combobox") f.options = await comboOptions(elements.get(f.key).el);
    }
    panel.status(`Working out answers for ${fields.length} questions…`);
    let values;
    try {
      ({ values } = await send({ type: "resolve", fields: fields.map((f) => ({ ...f, type: f.type === "combobox" ? (f.options.length ? "select" : "text") : f.type })) }));
    } catch (err) {
      panel.status(`Hunt HQ couldn't answer the form: ${err.message}`, "warn");
      return report("needs_you", `Couldn't get answers: ${err.message}`);
    }

    panel.status("Filling in the form…");
    const files = {};
    const file = async (which) => (files[which] ||= await send({ type: "file", which }).catch(() => null));
    const needsYou = [];
    let filled = 0;
    for (const v of values) {
      const entry = elements.get(v.key);
      const f = fields.find((x) => x.key === v.key);
      if (!entry || !f) continue;
      let ok = hasValue(entry); // keep anything already filled in
      if (!ok && v.value) {
        try {
          ok = await fillOne(entry, v.value, file);
        } catch (err) {
          console.warn("Hunt HQ fill", v.key, err);
          ok = false;
        }
        if (ok) filled++;
      }
      if ((!ok && f.required) || v.needs_you) {
        needsYou.push({ label: f.label.replace(/[*✱]\s*$/, ""), note: v.note || (ok ? "Check this answer." : "Needs your answer."), el: entry.el });
        highlight(entry.el);
      }
    }

    if (needsYou.length) {
      panel.status(`Filled ${filled} fields. ${needsYou.length} need you; they're outlined. Submit when you're done.`, "warn");
      panel.list(needsYou);
      panel.buttons({ submit: true });
      panel.on("submit", () => submit(form));
      return report("needs_you", `Needs you: ${needsYou.map((n) => n.label).join(", ")}`);
    }

    if (!task.autoSubmit) {
      panel.status(`Filled ${filled} fields. Review the form, then submit.`, "ok");
      panel.buttons({ submit: true });
      panel.on("submit", () => submit(form));
      return;
    }
    let left = task.submitDelay;
    let cancelled = false;
    panel.buttons({ submit: true, cancel: true });
    panel.on("submit", () => {
      cancelled = true;
      submit(form);
    });
    panel.on("cancel", () => {
      cancelled = true;
      panel.status(`Filled ${filled} fields. Review the form, then submit.`, "ok");
      panel.buttons({ submit: true });
      panel.on("submit", () => submit(form));
    });
    while (left > 0 && !cancelled) {
      panel.status(`Filled ${filled} fields. Submitting in ${left}s…`, "ok");
      await sleep(1000);
      left--;
    }
    if (!cancelled) submit(form);
  }

  run();
})();

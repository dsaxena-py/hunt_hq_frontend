# Hunt HQ Auto Apply (browser extension)

Sends the job applications you approve in Hunt HQ, from your own browser. It works on Greenhouse, Lever and Ashby application forms.

## Install

1. Open `chrome://extensions` (Edge: `edge://extensions`, Brave: `brave://extensions`).
2. Turn on **Developer mode**.
3. Choose **Load unpacked** and pick this `extension` folder.
4. Open Hunt HQ, go to **Extension** (the puzzle icon in the header) and press **Connect**.

Hunt HQ is expected at `https://app.hunthq.tech` (or `http://localhost:3000` in development). If it runs somewhere else, open the extension's options (right-click its icon, then Options), enter the address and allow access, then reload Hunt HQ and connect.

## What it does

- Every minute (or right away when you press Auto apply), it asks Hunt HQ for approved applications and opens one at a time in a new tab.
- It reads the form, asks Hunt HQ for the answers (from your profile, the prepared application and Claude for open questions), fills them in, and attaches the resume you chose plus the cover letter.
- If every required question is answered, it shows a countdown (8 seconds by default) and then presses Submit. Press **Wait, I'll review** to stop it.
- Consent boxes, CAPTCHAs and questions it can't answer are outlined and left to you. Submit the form yourself; Hunt HQ notices the confirmation page and marks the job applied.
- Self-identification questions (gender, race, veteran, disability) are answered only with what you saved in your profile.

## Options

- **Submit by itself**: turn off to always review and press Submit yourself.
- **Seconds to review before it submits**: 3 to 120.
- **Disconnect**: removes the extension's key. You can also disconnect from the Extension page in Hunt HQ.

## Privacy

The extension holds its own key, which only works for applying (it can't read or change the rest of your account). It talks only to Hunt HQ and to the application forms it opens. Hunt HQ pages never see the key. The full Privacy Policy is at `/privacy` on your Hunt HQ site.

## Files

- `manifest.json`: permissions and where each script runs.
- `background.js`: the queue, talking to Hunt HQ, files.
- `bridge.js`: runs on Hunt HQ pages; connects and reports progress.
- `filler.js`: runs on Greenhouse, Lever and Ashby; reads, fills and submits the form.
- `popup.html`, `options.html`: the toolbar popup and settings.

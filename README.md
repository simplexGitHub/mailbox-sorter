# Mailbox Sorter — PWA Setup

A web app that installs onto your phone like a real app. Sort letters into
mailboxes using OCR (Hebrew + English, print + handwriting), with permanent
HTTPS hosting via GitHub Pages.

## What's in this folder

```
index.html               The app
manifest.json            PWA metadata (name, icons, colors)
sw.js                    Service worker for offline support
icon-192.png             App icon for home screen (192×192)
icon-512.png             App icon high-res (512×512)
icon-maskable-512.png    App icon adaptive variant for Android
icon.svg                 Source icon (editable, regenerate PNGs from this)
icon-maskable.svg        Source for the maskable icon
```

## Deploying to GitHub Pages (one-time, ~5 minutes)

### Prerequisite

A free GitHub account: <https://github.com/signup>

### Steps

1. **Create a new repository.** Go to <https://github.com/new>:
   - Repository name: `mailbox-sorter` (or anything)
   - Visibility: **Public** (Pages requires public on the free tier)
   - Click **Create repository**.

2. **Upload the files.** On the new empty repo's page:
   - Click **uploading an existing file** (the link in the README placeholder).
   - Drag every file from this folder onto the upload area:
     `index.html`, `manifest.json`, `sw.js`, `icon-192.png`,
     `icon-512.png`, `icon-maskable-512.png`, `icon.svg`,
     `icon-maskable.svg`. Don't upload this README if you don't want to —
     it's not needed for the app to work.
   - Scroll down, click **Commit changes**.

3. **Enable Pages.**
   - Click **Settings** (the tab in the repo, not your account settings).
   - In the left sidebar, click **Pages**.
   - Under **Source**, select **Deploy from a branch**.
   - Branch: **main**, folder: **/ (root)**. Click **Save**.

4. **Wait ~1 minute, then get your URL.**
   - Refresh the Pages settings page after a minute.
   - You'll see: *"Your site is live at `https://YOUR-USERNAME.github.io/mailbox-sorter/`"*
   - That's your permanent HTTPS URL.

## Installing on Android

1. Open the URL in **Chrome** on your Android phone.
2. Either:
   - Tap the **Install app** button in the top-right of the page, or
   - Tap the three-dot menu → **Install app** / **Add to Home screen**.
3. The app icon appears on your home screen. Tap it — opens fullscreen with
   no browser bar, just like a native app.

## Installing on iPhone (Safari)

PWA install on iOS works slightly differently:

1. Open the URL in Safari (must be Safari, not Chrome on iOS).
2. Tap the **Share** button (square with up arrow).
3. Scroll down, tap **Add to Home Screen**.
4. Tap **Add**.

## Using the app

On first launch:
- A **Settings** card pops up asking for an API key.
- For Google Cloud Vision: enable the Vision API in Google Cloud Console,
  create an API key, paste it into the Google field. 1,000 free scans/month.
- For Claude vision: get an Anthropic API key. ~$0.005/scan, best handwriting.
- For Tesseract only: leave the keys blank, close Settings, pick "Tesseract"
  from the engine dropdown. Free, in-browser, weak on handwriting.

Then:
- Tap the camera area to open the camera, or upload an envelope photo.
- The app extracts the recipient name + address, looks it up in your local
  directory, and either shows the mailbox number or asks you to add a new
  mapping.
- Address-first matching means handwritten name OCR is forgiving — once a
  resident's address is in the directory, the next letter to them matches
  even if the name OCR is poor.

## Updating the app later

Edit any file, drag it onto the GitHub repo (or use `git push` if you prefer),
and GitHub Pages redeploys within a minute. Your phone picks up the new
version next time you open the app — the service worker will fetch fresh
files when online.

## Privacy

Your name → mailbox directory lives in `localStorage` on your device. Nothing
syncs to any server. Images are sent to the Anthropic / Google API only when
you pick those engines; Tesseract runs entirely on-device.

## Replacing the app icon

Edit `icon.svg` (or `icon-maskable.svg`) in any vector editor or text editor,
then regenerate the PNGs:

```bash
# Requires cairosvg: pip install cairosvg
python3 -c "import cairosvg; cairosvg.svg2png(url='icon.svg', write_to='icon-192.png', output_width=192, output_height=192)"
python3 -c "import cairosvg; cairosvg.svg2png(url='icon.svg', write_to='icon-512.png', output_width=512, output_height=512)"
python3 -c "import cairosvg; cairosvg.svg2png(url='icon-maskable.svg', write_to='icon-maskable-512.png', output_width=512, output_height=512)"
```

## Testing locally before deploying

```bash
cd /path/to/this/folder
python3 -m http.server 8000
```

Then open <http://localhost:8000>. Camera works on `localhost`. Install
prompt only fires after the service worker registers, which requires HTTPS —
so you'll see the full PWA install behavior only on the deployed GitHub
Pages URL, not local testing.

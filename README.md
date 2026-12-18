# My Website

A one-page site with a full-screen video, a text section, a scroll story where the photo changes as you scroll, and a photo gallery.

## Add your own content

1. **Video:** replace `assets/video.mp4` with your video (keep the name `video.mp4`, or change it in `index.html`).
   - GitHub rejects files over **100 MB**, so keep the video smaller (ideally under 25 MB). The free app HandBrake can shrink it.
   - Use MP4 (H.264) so it plays in every browser.
   - The video starts muted, because browsers block autoplay with sound. Visitors can press "Sound on."
   - Optional: replace `assets/poster.jpg` with a still from your video. It shows while the video loads.
2. **Photos:** replace `assets/photo1.jpg` … `photo9.jpg`.
   - Photos 1–3 are used in the scroll story; 4–9 are in the gallery.
   - Keep each photo under about 500 KB so the page loads fast.
3. **Text:** edit the words in `index.html` (title, About section, story cards, footer).
4. **Colors:** change the values at the top of `style.css`.

To add another story step, copy a `<figure class="story-photo" data-step="3">` and an `<article class="step" data-step="3">`, change the 3 to 4 in both, and add `.story[data-active="4"] { --story-bg: #yourcolor; }` to `style.css`.

## Put it on GitHub Pages

1. Sign in at github.com and click **New repository**. Name it (for example `my-website`), make it **Public**, and create it.
2. Click **Add file → Upload files**, drag in everything from this folder (`index.html`, `style.css`, `script.js`, and the `assets` folder), and click **Commit changes**.
3. Go to **Settings → Pages**. Under "Build and deployment," set Source to **Deploy from a branch**, Branch to **main** and folder **/ (root)**, then **Save**.
4. After a minute or two your site is live at `https://YOUR-USERNAME.github.io/my-website/`.

Tip: if you name the repository `YOUR-USERNAME.github.io`, the site lives at `https://YOUR-USERNAME.github.io/` instead.

## Preview on your computer

Double-click `index.html` to open it in your browser.

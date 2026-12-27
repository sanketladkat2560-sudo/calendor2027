# GitHub Setup Guide — Shubh Calendar 2027

Your project folder is **100% GitHub-ready** with a strict [.gitignore](file:///.gitignore) that automatically blocks all secret signing files!

## What Is Protected (NEVER Uploaded to GitHub)
- `frontend/android/app/shubh-calendar-release.jks` *(release keystore)*
- `frontend/android/keystore.properties` *(password)*
- `*.apk`, `*.aab` *(upload those via GitHub Releases or Google Play Console)*
- `node_modules/`, `dist/`, `build/`, `calendar.db`

## Easiest Way (Beginner-Friendly: GitHub Desktop)
1. Download & install **[GitHub Desktop](https://desktop.github.com/)** and sign in to your GitHub account.
2. Click **File → Add Local Repository...** → choose:
   `C:\Users\lenovo\.gemini\antigravity\scratch\shubh-calendar-2027`
3. Click **"create a repository"** link shown inside GitHub Desktop (keep `.gitignore` as-is — do NOT overwrite it!).
4. Check the file list on the left: confirm **`keystore.properties` and `shubh-calendar-release.jks` are NOT listed!**
5. Click **Commit to main** → **Publish repository** (keep it **Private** if you want, or **Public** if using free GitHub Pages for Privacy Policy).

## Command-Line Way (After Installing Git for Windows)
1. Install Git:
   ```powershell
   winget install --id Git.Git -e --accept-source-agreements --accept-package-agreements
   ```
2. Restart PowerShell, go to project folder, and run:
   ```powershell
   cd C:\Users\lenovo\.gemini\antigravity\scratch\shubh-calendar-2027
   git init -b main
   git status
   # Double-check: NO keystore.properties or .jks files appear!
   git add .
   git commit -m "Initial commit: Shubh Calendar 2027"
   ```
3. Create an empty repo named `shubh-calendar-2027` on [github.com/new](https://github.com/new), then push:
   ```powershell
   git remote add origin https://github.com/<YOUR-USERNAME>/shubh-calendar-2027.git
   git push -u origin main
   ```

## Free Privacy Policy URL (GitHub Pages!)
Your Privacy Policy is already copied to **`docs/index.html`**!
1. After pushing to a **Public** GitHub repo, open **Settings → Pages**.
2. Under **Branch**, choose **`main`** and folder **`/docs`** → click **Save**.
3. Wait ~1 minute — your live Privacy Policy link will be:
   `https://<YOUR-USERNAME>.github.io/shubh-calendar-2027/`
4. Paste that link into **Google Play Console → App content → Privacy policy**!

# Work Hours Tracker

A minimal browser-based work-hours calculator built with HTML, CSS and vanilla JavaScript.

## Features

- Enter hours already worked and your daily target in `HH:MM` format.
- Live local clock and estimated leaving time.
- Remaining hours and progress indicator.
- Save one record per date in browser LocalStorage.
- View and delete individual daily records.
- Dark/light theme preference saved in LocalStorage.
- No backend, account, or installation required.

## Run in VS Code

1. Extract `work-hours-tracker.zip`.
2. Open the `work-hours-tracker` folder in VS Code.
3. Open `index.html` in your browser.

Recommended: install the **Live Server** extension in VS Code:
1. Open Extensions (`Ctrl + Shift + X`).
2. Search for **Live Server** and install it.
3. Right-click `index.html`.
4. Select **Open with Live Server**.

You can also double-click `index.html` in File Explorer. The app works without a build step.

## How to use

1. Set the date.
2. Enter hours already worked, for example `04:27`.
3. Set your daily target, for example `08:30`.
4. Select **Update calculation**.
5. The app calculates remaining time and estimated leaving time using your computer's current local time.
6. Select **Save today's record** to store that day's result.
7. Re-saving the same date updates that date's existing record.

## How leaving time is calculated

`Estimated leaving time = Current local time + (Daily target - Hours already worked)`

If the target is already complete, remaining time is zero and the app displays **Completed**.

## Data and privacy

Daily records and theme preference are stored in this browser's LocalStorage. They are not synced to another device and can be lost if browser site data is cleared. Use the same browser and device to see your saved history.

## Notes

- Durations use `HH:MM`, not decimal hours. For example, `04:45` means 4 hours and 45 minutes.
- The app uses your computer's local clock.
- The leaving-time estimate assumes you continue working without additional unpaid breaks. Add planned breaks to the estimate manually if needed.


## Deploy online (free)

### Option A: Netlify Drop (quickest; no Git required)

1. Open https://app.netlify.com/drop in your browser and sign in or create a free account.
2. Extract `work-hours-tracker.zip` on your computer.
3. Drag the **work-hours-tracker** folder (the folder containing `index.html`) onto the Netlify Drop page.
4. Wait for deployment to finish. Netlify will show you a public website URL ending in `netlify.app`.
5. Open that URL to use your app. You can rename the site from the Netlify site settings.

If Netlify does not accept the folder, drag the extracted folder's contents or create a new ZIP containing `index.html`, `styles.css`, and `app.js` at the ZIP's top level.

### Option B: GitHub Pages

1. Create or sign in to a GitHub account at https://github.com.
2. Create a new public repository, for example `work-hours-tracker`.
3. Upload `index.html`, `styles.css`, `app.js`, and `README.md` to the repository's root (not inside another nested folder).
4. Open the repository's **Settings → Pages**.
5. Under **Build and deployment**, choose **Deploy from a branch**.
6. Select branch **main** and folder **/(root)**, then click **Save**.
7. Wait a few minutes. GitHub Pages will display your published URL, usually `https://YOUR-USERNAME.github.io/work-hours-tracker/`.

### Important deployment notes

- This is a static front-end app. It does not need Node.js, a server, or a database to deploy.
- LocalStorage is browser-specific. Records saved on your laptop will not automatically appear on your phone or another computer.
- Anyone who can open the public URL can use the app, but each visitor has their own browser-local records. Do not enter confidential company information.
- When you update the source files, upload/push the changed files to your hosting provider to publish the update.

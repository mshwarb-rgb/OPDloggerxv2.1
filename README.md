# OPD LoggerX v16

A mobile-first static web app for OPD daily case logging.

## Main upgrades in this version
- Compact new case entry page
- Hidden settings for doctor name and clinic name
- One-page today summary dashboard
- Records grouped by date
- Export any single day to Excel (.xlsx)
- Daily JSON export and full backup/restore
- Doctor name automatically included in records and exports
- Duplicate patient ID warning for same day

## Files
- `index.html` — app structure
- `styles.css` — responsive compact styling
- `app.js` — logic and local storage

## How to use locally
Open `index.html` in a browser.

## How to publish on GitHub Pages
1. Create a new GitHub repository.
2. Upload all files in this folder.
3. Commit to the `main` branch.
4. In GitHub repository settings, open **Pages**.
5. Set source to **Deploy from a branch**.
6. Choose branch `main` and folder `/root`.
7. Save.
8. Wait a minute, then open the generated Pages link.

## Notes
- Data is stored in browser localStorage.
- If you clear browser data, local records may be lost unless you exported or backed up JSON.
- Excel export uses SheetJS from CDN.

## Suggested next version
- Edit existing case
- Delete single case
- Doctor login / multi-doctor mode
- PWA offline install
- Cloud sync

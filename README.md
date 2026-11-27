# OnCourt Mixer icons

The browser tab icons of the OnCourt Mixer web app, one per sport:

| File | Used by |
|---|---|
| `tennis.png` | spreadsheets whose Sport setting is Tennis |
| `pickleball.png` | spreadsheets whose Sport setting is Pickleball |

Both are 512x512 PNGs, published with GitHub Pages at:

- https://eukonon.github.io/oncourt-mixer-icons/tennis.png
- https://eukonon.github.io/oncourt-mixer-icons/pickleball.png

The app picks the file from the sport by itself (`SPORT_ICON_URLS` in the app's `Constants.gs`), so there
is nothing to set up in a spreadsheet. To show a different icon in one spreadsheet, add a row `Icon_URL`
with an https address of a `.png` or `.ico` to its Settings sheet.

## Changing an icon

`node make-icons.js` draws both files. Change the colours or shapes at the top of that file, run it, and
push: the new icon is served after Pages rebuilds (a minute or so). Keep the file names, because the app
refers to them. Browsers cache icons, and a phone shortcut that already exists keeps its old icon until it is
added again.

The app itself lives in a different, private repository; only these icons are public.

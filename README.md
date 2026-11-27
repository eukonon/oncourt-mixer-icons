# OnCourt Mixer icons

`tennis.png` and `pickleball.png` (512x512) are the browser tab icons of the OnCourt Mixer web app.
`node make-icons.js` redraws them; change the colours or shapes in that file and run it again.

To use them (the app only needs a public https address):

1. Make this folder a **public** GitHub repo (for example `oncourt-mixer-icons`) and push it.
2. Settings -> Pages -> publish the `main` branch (root).
3. In each spreadsheet's **Settings** sheet add a row `Icon_URL` with the address, for example
   `https://<your-github-name>.github.io/oncourt-mixer-icons/tennis.png`
   (and `.../pickleball.png` in the pickleball spreadsheet).

The app code is in a different, private repository; only these icons are public.

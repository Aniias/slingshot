# Dani: Slingshot Defenders

A portrait action game for Android. Monsters ride down from the sky on floating rocks; Dani the cat holds the wall with four slingshots. The game is in English.

## What is here
- `index.html`, `css/`, `js/`: the game. `data.js` has all numbers (monsters, levels, prices, packs, ad rules), `battle.js` the rules, `view.js` the drawing, `ui.js` the menus, `sound.js` effects and music, `save.js` progress, `native.js` the bridge to the app.
- `assets/`: what the game loads. Made by `tools/draw_monsters.py`, `tools/build_art.py` and `tools/build_new.py`, in this order; do not edit by hand.
- `art/source/`, `art/cut/`, `art/music/`: the original drawings, sheets and music. `art/old/`: the first version of the game.
- `tools/sim.js`: plays every level with a player made of code and prints how hard it is: `node tools/sim.js 0.6 10` (a fourth number shows only every n-th level).
- `tools/economy.js`: what the economy gives a player over weeks and what it may earn; the reasons are in `docs/economy.md`.
- `android/`: the app. GitHub builds it: branch `apk` has the test APK and the unsigned store bundle, `apk-check` pictures from an emulated phone.
- `store/`: text, icon and pictures for Google Play. `docs/privacy.html`: privacy policy.

To play on a computer: `python3 -m http.server` here, then open http://localhost:8000.

## Before the store
1. Create the app in AdMob and put the three ids into `android/ids.properties`. While they are empty the app shows Google's test ads.
2. Create the eight products from `store/listing.md` in the Play Console.
3. Sign the bundle with the upload key. The key is not in this project and must never be put here.

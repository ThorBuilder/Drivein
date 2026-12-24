# Levanter

An open-world crime game set in Gibraltar, 1995. Browser game, built for phones, also plays with keyboard and mouse.

**Run it:** serve this folder (`python3 -m http.server`) and open the page. It needs internet access for three.js and the fonts.

**Touch:** left thumb moves or steers, right thumb looks, buttons do the rest. Tap the small map for the full map and settings.
**Keyboard:** WASD, mouse, Shift run, Space jump/drift, E interact, Q weapon, R radio, H horn, M map.

| File | What it holds |
|---|---|
| `js/world.js` | Terrain, roads, buildings, landmarks, sea, sky, time of day |
| `js/models.js` | People, apes, vehicles |
| `js/game.js` | Physics, traffic, pedestrians, police, combat, camera |
| `js/missions.js` | The six story missions and dialogue |
| `js/audio.js` | Sound effects and radio stations |
| `js/ui.js`, `js/main.js` | HUD, touch controls, menus, saving, frame loop |

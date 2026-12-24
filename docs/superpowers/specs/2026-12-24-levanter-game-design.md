# Levanter: design

**Intent.** A GTA-style open-world crime game set in Gibraltar in 1995, played on a phone.
Feel and sense of place come before size. All characters, brands and stations are fictional.

**Goals.** Whole Rock as one seamless map; walk, steal and drive cars, mopeds and launches;
fight; wanted levels; reactive traffic and pedestrians; day/night; six story missions; radio.
**Non-goals.** Photorealism, multiplayer, app-store packaging. **Anti-goal.** Pretty but choppy on a phone.

**Constraints.** Runs in mobile Safari inside a sandboxed page: no downloads, no alert, pinned CDN library only.
Must play in portrait and landscape. Touch first, keyboard and mouse also work.

**Approaches.**
1. Browser, three.js, everything generated in code (picked: opens from a link, nothing to install).
2. Native Swift/SceneKit: needs a Mac build and sideloading for every change.
3. Unity/Unreal: best graphics, but can't be built or tested here or opened from a link.

**Performance calls.** One draw call per vehicle and per person (merged, skinned geometry); wheels, trees and lamps
instanced; buildings merged by tile; one shadow map around the player; resolution adapts to frame rate.

**Files** (`levanter-game/`): `util` helpers and textures, `models` people and vehicles, `world` map,
`audio` sound and radio, `game` physics, AI, police, `ui` HUD and touch, `missions` story, `main` loop.

**Checks.** Browser test drives the real game: roads passable, spawn, steal, crash, wanted, death, all missions, layouts.

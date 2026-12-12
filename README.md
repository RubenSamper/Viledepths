 <div align="center">

# Viledepths

**A dark fantasy first-person dungeon roguelite, playable solo or with up to 3 friends directly in your browser.**

Descend floor by floor through a cursed graveyard, choose boons between battles, loot chests, and defeat the four Lords of the Night before the final candle goes out.

![Title screen](docs/titulo.png)

</div>

---

## Table of Contents

- [How to Play](#how-to-play)
- [Features](#features)
- [Classes](#classes)
- [Controls](#controls)
- [Download the App](#download-the-app)
- [Installation and Launch](#installation-and-launch)
- [Multiplayer](#multiplayer)
- [Project Structure](#project-structure)
- [Publishing a New Version](#publishing-a-new-version)
- [Credits and Licenses](#credits-and-licenses)
- [Author](#author)

---

## How to Play

Every run is different: dungeons are randomly generated. Enter a room, the gates slam shut, and they won't open again until every enemy has been defeated. When you level up, choose one of three **boons** that change the way you play. Along the way, open chests containing weapons, equipment, and potions, buy items from the merchant, and upgrade your weapons at the altar.

There are **nine floors** before reaching the Sleepless King. After that, no floor is the last.

If you die, you keep the **bones** you've collected to unlock permanent **relics** from the main menu.

## Features

- **Two game modes**
  - **Dungeon:** Nine randomly generated floors featuring locked rooms, traps, chests, merchants, altars, and a boss every few floors.
  - **Horde:** An open map with a river, bridges, and ruins, featuring 20 waves and a boss every five waves.
- **5 classes and 30 weapons**, each with its own right-click ability: thrusts, returning discs, orbs that attract enemies, clouds of allied bats, chains that pull you towards enemies, and much more.
- **66 boons** to combine: critical hits, fire, ice, lightning, projectile ricochets, bleeding, luck, and many more.
- **Equipment with different rarities:** Rings, amulets, armor, gauntlets, boots, helmets, cloaks, and belts, available in common, rare, cursed, or legendary rarity. Unique legendary items have their own special effects.
- **19 enemy types** with modifiers, and **4 bosses**, each with three phases.
- **Co-op for 1 to 4 players:**
  - Difficulty scales with party size.
  - You can revive fallen teammates.
  - Support weapons are available, such as the banner that heals the entire party.
  - Each player's progress is saved on the server.
- **Play on mobile and tablet:** Virtual joystick, touch buttons with cooldown indicators, and fullscreen support.
- **26 achievements**, full map (M), statistics panel (C), and a testing armory for solo play.
- **Optional visual effects:** Retro VHS / PS1 effects and film filters, including film grain, dim lighting, vintage cinema, nightmare, and fog.
- **Self-updating Windows desktop app**, or play directly in your browser.

## Classes

| Class | Playstyle | Ability (R) | Weapons |
|---|---|---|---|
| **Templar** | Melee combat. Endures, blocks, and counters attacks. | **Judgment:** A burst of holy light that stuns nearby enemies, heals you, and grants protection. | Sword and Shield · Vigil Banner · Spear and Shield · Greatsword · Mace and Shield · Warhammer |
| **Hunter** | Fast and critical-focused, fighting from range or with daggers. Fragile. | **Shadow:** Enemies lose sight of you and all your attacks become critical hits. | Light Crossbow · Heavy Crossbow · Dual Daggers · Sickle · Reaper Disc · Throwing Knives |
| **Heretic** | Fire, frost, lightning, and healing light, wielded with your hands. | **Meteor:** Calls down fire from the sky wherever you aim. | Void Orb · Fire · Frost · Electricity · Healing Light · Arcane Staff |
| **Barbarian** | Raw damage. The more punishment you take, the harder you hit. | **Roar:** Stuns nearby enemies and makes you stronger and faster. | Twin Axes · Chain Anchor · Two-Handed Axe · Broadsword · Bone Club · Throwing Axes |
| **Necromancer** | Skulls, bones, and life stolen from enemies. | **Soul Reap:** Tears the souls from nearby enemies and heals you. | Scythe · Grimoire · Skulls · Life Drain · Bat Staff · Grave Staff |

## Controls

All key bindings can be changed under **Options → Controls**.

| Action | Keyboard and Mouse |
|---|---|
| Move / Look | `W` `A` `S` `D` / Mouse |
| Attack / Weapon right-click ability | Left Click / Right Click |
| Class Ability | `R` |
| Switch Weapon | `Q` |
| Dodge | `Left Shift` |
| Jump | `Space` |
| Use / Open / Revive Teammate | `E` |
| Drink Potion | `F` |
| Statistics and Equipment | `C` |
| Map | `M` |
| Hide or Show Cards | `V` |
| Change Boon Cards | `T` |
| Pause | `P` or `Esc` |

On **mobile and tablet**, the left half of the screen acts as a virtual joystick, while swiping on the right rotates the camera. Action buttons have icons and display their cooldowns.

## Download the App

The easiest way to play on Windows:

1. Go to **[Releases](https://github.com/RubenSamper/Viledepths/releases/latest)** and download `Viledepths-Setup-x.y.z.exe`.
2. Open it. It installs automatically without requiring administrator permissions and creates a desktop shortcut.
3. **Automatic updates:** Whenever a new version is released, the app downloads and installs it when restarted.

> Windows may display "Windows protected your PC" the first time you run the installer because it is unsigned. Click **More info → Run anyway**.

**Playing with friends through the app:** Under **Multiplayer → Play Online**, the host clicks **Open to Friends** and shares the link. Other players click **Join a Friend** and paste it. Each player's progress (bones, relics, and achievements) is saved by name on the host's PC, so it's best to always use the same name.

## Installation and Launch

If you prefer playing in your browser or running the game from source:

### Windows

1. Download the repository (**Code → Download ZIP**) and extract it.
2. Double-click **`Jugar.bat`**.
   - Without Node.js, the game launches in single-player mode.
   - With [Node.js](https://nodejs.org) installed, the local server starts and co-op multiplayer is also available.

### Any Operating System (Windows, macOS, Linux)

```bash
git clone https://github.com/RubenSamper/Viledepths.git
cd Viledepths
node server.js
```

Then open **http://localhost:8666** in your browser. The server has no dependencies: no `npm install` required.

## Multiplayer

**On the Same Network**

1. Start the server using `Jugar.bat` or `node server.js` and keep the window open.
2. The window displays an address labeled "On your network". Your friends can open it in their browsers.
3. You: **Multiplayer → Open Room**. Your friends enter the four-letter code.

**Online Multiplayer (Windows)**

1. Open **`Jugar con amigos.bat`**. The first time, it downloads `cloudflared` from Cloudflare's official GitHub page.
2. Play using the page that opens automatically (`http://localhost:8666`).
3. Send your friends the address ending in `trycloudflare.com`. It changes every session.

**To avoid losing progress:** Every player must always join using the **same name**. The server saves each player's bones, relics, achievements, and settings in `~/Vigilia Negra/perfiles`, outside the game folder, so they won't be deleted when updating.

## Project Structure

```text
Viledepths/
├── package.json              # Desktop app (Electron) and installer
├── electron/                 # App window, friend invitations, and updates
├── .github/workflows/        # GitHub builds and publishes the installer
├── Jugar.bat                 # Windows launcher
├── Jugar con amigos.bat      # Online co-op (Cloudflare tunnel)
├── server.js                 # Dependency-free server: web, multiplayer, and profiles
└── site/
    ├── index.html            # Interface, menus, and loading order
    ├── data.js               # Classes, weapons, boons, enemies, and difficulty
    ├── game.js               # Rules, AI, combat, and interface
    ├── gen.js                # Dungeon and environment generation
    ├── gfx.js                # Rendering, textures, models, and lighting (three.js)
    ├── magia.js              # Spells, right-click abilities, shop, and card switching
    ├── manos.js               # First-person hands and weapons
    ├── equipo.js              # Equipment, rarities, and unique legendary items
    ├── armas_nuevas.js        # Banner, disc, void orb, and anchor
    ├── murcielagos.js         # Bat staff and allied bat clouds
    ├── dones.js               # Luck, ricochet, extended reach, and bleeding
    ├── net.js                 # Multiplayer (WebSocket, host-authoritative)
    ├── movil.js               # Touch controls and fullscreen support
    ├── horda.js / fases.js   # Horde mode and boss phases
    └── LICENCIAS.txt          # Licenses for all third-party assets
```

## Publishing a New Version

Automatic updates work through GitHub **Releases**. Requirements: [Node.js](https://nodejs.org) and running `npm install` once.

```bash
git add .
git commit -m "Describe your changes"
npm run publicar
```

`npm run publicar` increments the version number (for example, from 1.0.3 to 1.0.4), creates the Git tag, and pushes it to GitHub. GitHub Actions then builds the Windows installer within a few minutes and publishes it as a Release. You can follow the process in the repository's **Actions** tab. Installed apps detect the new version when launched and update automatically.

To test the app on your PC without publishing anything: `npm start`.

## Credits and Licenses

**Code, design, and direction:** Rubén Samper. © 2026.

**All rights reserved.** You can play for free, but you may not copy, modify, or republish the game or its source code without permission. See [`LICENSE`](LICENSE) for details.

The game uses free assets created by other authors, each under its own license:

| Asset | Author | License |
|---|---|---|
| Monsters and sounds | [LibreQuake](https://github.com/lavenderdotpet/LibreQuake) | BSD-3-Clause |
| Environment, heroes, and skeletons | Kay Lousberg ([KayKit](https://www.kaylousberg.com)) | CC0 |
| Weapons, plants, traps, and accessories | Quaternius, Kenney, Daniel74, HippoDevelopment, iPoly3D, Fertile Soil, 3TD Studios | CC0 / Public Domain |
| Magic, steel, and ambient sounds | Various OpenGameArt authors | CC0 |
| Icons | [game-icons.net](https://game-icons.net): Lorc, Delapouite, and contributors | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| UI sounds and particles | [Kenney](https://www.kenney.nl) | CC0 |
| 3D Engine | [three.js](https://threejs.org) | MIT |
| Grenze and Grenze Gotisch fonts | Omnibus-Type | SIL Open Font License 1.1 |

The full license texts are available in [`site/LICENCIAS.txt`](site/LICENCIAS.txt). If you share or modify the game, keep this file.

## Author

**Rubén Samper**: [github.com/RubenSamper](https://github.com/RubenSamper)

If you enjoy the game, leave a ⭐ on the repository.

<p align="center">
  <img src="public/logo192.png" alt="Bubble Shooter">
</p>

# Bubble Shooter

[![release](https://img.shields.io/github/v/release/remarkablegames/bubble-shooter)](https://github.com/remarkablegames/bubble-shooter/releases)
[![build](https://github.com/remarkablegames/bubble-shooter/actions/workflows/build.yml/badge.svg)](https://github.com/remarkablegames/bubble-shooter/actions/workflows/build.yml)

🫧 Aim, shoot, and match colored bubbles to clear the screen. Plan each shot carefully, create satisfying chain pops, and see how far you can go!

Play in your browser:

- [remarkablegames](https://remarkablegames.org/bubble-shooter/)

Or download for desktop:

- [Windows](https://github.com/remarkablegames/bubble-shooter/releases/latest/download/windows.zip)
- [macOS](https://github.com/remarkablegames/bubble-shooter/releases/latest/download/macos.zip)
- [Linux](https://github.com/remarkablegames/bubble-shooter/releases/latest/download/linux.zip)

## How to Play

- Select a difficulty: **Easy**, **Normal**, or **Hard**
- Move or drag to aim the cannon, then click or release to shoot
- Match 3+ bubbles of the same color to pop them
- Bubbles left floating after a pop drop for bonus points
- Clear the board to win, but don't let bubbles cross the red line

## Features

- 3 difficulty modes:
  - **Easy**: 5 starting rows, 5 colors, new row every 12 shots
  - **Normal**: 5 starting rows, 6 colors, new row every 8 shots
  - **Hard**: 6 starting rows, 6 colors, new row every 6 shots
- Hex-grid board starting with 5 rows and 6 bubble colors
- Dotted aiming guide, wall bounces, and a preview of the landing spot
- Grid-snapped shots with wall reflections
- Next-bubble preview and every bubble color can make a match

## Credits

- [Brass fanfare with timpani and winchimes, reverberated by u_ss015dykrt](https://pixabay.com/sound-effects/musical-brass-fanfare-with-timpani-and-winchimes-reverberated-146260/)
- [Bubble Pop by DRAGON-STUDIO](https://pixabay.com/sound-effects/film-special-effects-bubble-pop-406640/)
- [Computer Mouse Click by Universfield](https://pixabay.com/sound-effects/film-special-effects-computer-mouse-click-352734/)
- [Game Over Orchestral Stinger - Cartoon Defeat by TommasoMotteran](https://pixabay.com/sound-effects/musical-game-over-orchestral-stinger-cartoon-defeat-546515/)
- [Monday Marimba by faespencer](https://pixabay.com/music/solo-instruments-monday-marimba-194523/)
- [Mouse click by MatthewVakaliuk73627](https://pixabay.com/sound-effects/film-special-effects-mouse-click-290204/)
- [Pop by DRAGON-STUDIO](https://pixabay.com/sound-effects/film-special-effects-pop-402324/)
- [Pop by SoundReality](https://pixabay.com/sound-effects/film-special-effects-pop-423717/)
- [water drop by blukotek (Freesound)](https://pixabay.com/sound-effects/nature-water-drop-85731/)

## Prerequisites

[nvm](https://github.com/nvm-sh/nvm#installing-and-updating):

```sh
brew install nvm
```

## Install

Clone the repository:

```sh
git clone https://github.com/remarkablegames/bubble-shooter.git
cd bubble-shooter
```

Install the dependencies:

```sh
npm install
```

Update the files:

- [ ] `README.md`
- [ ] `index.html`
- [ ] `package.json`
- [ ] `public/*.png`
- [ ] `public/favicon.svg`
- [ ] `public/manifest.webmanifest`
- [ ] `src/main.ts`

## Environment Variables

Update the environment variables:

```sh
cp .env .env.local
```

Update the **Secrets** in the repository **Settings**.

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the game in the development mode.

Open [http://localhost:5173](http://localhost:5173) to view it in the browser.

The page will reload if you make edits.

You will also see any errors in the console.

### `npm run build`

Builds the game for production to the `dist` folder.

It correctly bundles in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.

Your game is ready to be deployed!

### `npm run bundle`

Builds the game and compresses the contents into a ZIP archive in the `dist` folder.

Your game can be uploaded to your server, [itch.io](https://itch.io/), etc.

## License

[MIT](LICENSE)

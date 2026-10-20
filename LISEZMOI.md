# Amgen Photo Roulette 🧬📸

A private, free version of Photo Roulette for the Amgen Scholars Paris 2025 group.
It works on **iPhone and Android**, with no store, no account and no server to pay for.
Available in **English, Español, Català, Srpski, Gaeilge, Français** (switch in one tap at the top of the home screen).

## Files
| File | Role |
|---|---|
| `index.html` | Screens and visual style |
| `app.js` | Game logic and peer-to-peer network |
| `i18n.js` | The 6 languages (easy to edit to fix a phrase) |
| `art.js` | The 24 biology avatars, the flags, the roulette wheel |
| `amgen-scholars.svg` | The vectorized Amgen Scholars Program logo |
| `manifest.json`, `sw.js`, `icon-*.png` | Installation on the home screen |

## Putting it online for free (once, about 5 min)
The app needs an `https://` address (iPhones require it).

**GitHub Pages (recommended, permanent)**
1. Create a free account at github.com.
2. **New repository** → for example `amgen-photo-roulette` → *Public* → Create.
3. **Add file → Upload files** → drag in all the files from this folder → *Commit*.
4. **Settings → Pages** → *Deploy from a branch* → `main` / `(root)` → Save.
5. After 1–2 min: `https://YOUR-USERNAME.github.io/amgen-photo-roulette/`

**Or Netlify**: free account, then drag the folder onto app.netlify.com/drop.

Installing on a phone:
- **iPhone**: Safari → Share → **Add to Home Screen**.
- **Android**: Chrome → ⋮ → **Install app**.

## The group's references, and where they show up
| Reference | In the game |
|---|---|
| Paris, RER B, métro Pasteur | Loading screen: a train runs from **Cité Universitaire to Pasteur** (RER B then line 6) as the photos arrive. The room number is displayed like a **métro station plate**, and the join field looks like a **ticket**. |
| Cité U (Pavillon Pasteur, Collège franco-britannique) | You open a **"room"** (the PIN is a room number). Footer on the home screen. **"Cité U Thin Walls"** award. |
| The Dragon | The host is **"the Dragon"**. **Dragon rounds**: half the time, ×1.5 points, with a banner. Dragon avatar. "The Dragon's Eye" award. |
| Babyfoot | The scoreboard is a **babyfoot table**: each player is a little player sliding along the rod. "Babyfoot Legend" award (longest streak). |
| "Simply Amazing!" | Stamp for any correct answer in **under 2 seconds**, a reaction button, and a stamp on the podium winner. |
| Crêperie Genia | **"Crêpe Genia"** award: the last player wins a consolation crêpe. Crêpe avatar and 🥞 reaction. |
| Mangez et Cassez-vous | **"Leave"** button and the award for the fastest answers. |
| Barcelona and the ripped shorts | Home: *Paris '25 → Barcelona '26*. **"Ripped shorts!"** stamp when you lose a streak of 3+. Shorts avatar, "Ripped Shorts" award (most wrong answers). |
| Cambridge | The last round is the **Cambridge final ×2**. The results screen is the **Cambridge symposium**. |
| Corn cobs | Corn avatar, 🌽 reaction, and a loading message. |
| The Office | The awards are **The Dundies**. On the reveal, the owner gets a **documentary-style title card** with a "job title" (e.g. *Regional Manager, Vibrio Division*). When it's your photo: "look at the camera like Jim". "The Jim Halpert" award (best bluffer). |
| Countries | Everyone picks their flag (Spain, Catalonia, Ireland, France, Serbia, UK, California). **Country standings** at the end, Eurovision style. |
| The projects | 24 avatars to choose from: 29 in total, at least one per project: hydra with its glowing neurons + bright spot + wavelet ψ (spot detection), minibinder (protein design), Vibrio cholerae (replicons), methyl group (MTase inhibitors), glioblastoma cell + optical flow, 384-well plate (screening/NanoDSF), Chlamydia, plasmid (anti-plasmid systems), Anopheles (malaria vaccine), mitosis (bookmarking), NMR magnet + Klebsiella (polymyxins), mitochondrion + α-synuclein neuron (Parkinson's). Plus Pasteur's swan-neck flask, rabies 1885, microscope, pipette… |

## Two ways to share your photos (in **My photos**)
- **My selection**: you choose your photos, compressed copies are kept in the app. Exclude, jokers, captions. Beyond 450 photos selected at once, the app offers a random sample of 300.
- **Random roulette**: you give access to an album (even hundreds of photos). **Nothing is stored**: before each game the app draws a random "hand" of photos, which you can review. Tap a photo you don't want and it is replaced by another one, never to come back. "Redraw all" draws a new hand. Already-played photos come up last. Only the drawn photos are compressed and sent.
  - *Limit*: a web app can't read the whole gallery by itself (only a native app can). Access is given through the system picker and forgotten when the app closes, so reselect the album the next time. On **Android** this is fast. On **iPhone**, the system copies the files first, so avoid selecting thousands of photos.

## Ready status
In the room, each player taps **I'm ready**. The Dragon can only start once everyone is ready. Going back to your photos automatically cancels "Ready".

## Gameplay
- **Library**: import a whole album, then **exclude** what you don't want (excluded photos never leave your phone). ★ **Jokers** guarantee a photo comes up. ✎ **Captions** are revealed after the votes.
- **Score** based on speed (max → min points), streak bonus, Dragon rounds ×1.5, last round ×2.
- **Poker face**: when it's your photo, you earn points for every friend who gets it wrong.
- **Effects**: blur / pixels / zoom / mix. Videos up to 15 MB.
- **Big screen** mode (laptop on a TV, everyone answers on their phone).
- Every rule can be changed in the room's **Protocol**.

## Good to know
- **Translations**: Spanish, Catalan, Serbian (Latin script) and Irish were written by me. Have your friends proofread them, especially the **Irish**. Every phrase is in `i18n.js`, easy to edit.
- **Hamilton**: I didn't put the lyric "Look around, look around" in the app (song lyrics are copyrighted). You can type it yourselves as the **game title** in the Protocol, and it will show at the top of the room.
- Your real gallery is never modified. Photos travel directly between phones (WebRTC).
- If someone on 4G or eduroam can't connect: add a free TURN relay server (Metered.ca has a free plan) in ⚙︎ → Network.

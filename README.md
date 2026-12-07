# YEP Badminton Game Hub

A phone-friendly web app for team leaders at **Not Your Typical Badminton Game** (Dec 11, 2026, Hoops & Rackets).

**What it does**
- **Schedule:** the 8 PM to 11 PM court schedule. On event day it highlights the current and next block.
- **Games:** the rules and twist for all 8 games, plus Prize Drop, Best Attire and Raffle.
- **Players:** type your 10 roster names, then pick who plays each game. It shows each player's game count, warns about same-round clashes, and can auto-fill a fair lineup.
- **Standings:** enter each game's score. Win = 3 points, loss = 1. It keeps a running total and shows who leads.
- **More:** rename teams, share data with the other leader, back up and restore, reset.

It is a plain static site (no server, no build step, no accounts). Data is saved on each phone only.

## Put it online with GitHub Pages
1. Create a new GitHub repository (public is simplest).
2. Upload everything in this folder to the repository root (`index.html`, `app.js`, `data.js`, `style.css`, `sw.js`, `manifest.webmanifest`, `icon.svg`, `README.md`).
3. In the repository, open **Settings > Pages**. Under **Build and deployment**, choose **Deploy from a branch**, pick the `main` branch and the `/ (root)` folder, then save.
4. After a minute the app is live at `https://<your-username>.github.io/<repo-name>/`.
5. Send that link to the team leaders.

**Note:** a public repository and its page are visible to anyone with the link. The app contains no personal data, only the event rules. Players' names live on each phone, not in the repository.

## Install on a phone
- **iPhone (Safari):** Share > Add to Home Screen.
- **Android (Chrome):** menu > Install app, or Add to Home screen.

It then opens like an app and works offline after the first visit.

## Using it on the day
1. Both leaders open the link and rename their teams under **More**.
2. Each leader enters their own roster and lineups under **Players**.
3. The scorekeeper enters scores under **Standings**.

**Phones do not sync with each other.** Each phone keeps its own copy. To combine data, one leader opens **More > Copy share link** and sends it to the other leader. Opening that link replaces the data on the receiving phone. Choose one phone as the official scorekeeper and share from it, so nothing gets overwritten by accident.

## Changing the content
All event content is in `data.js`: rules, schedule times and slots per game. After editing it, change `VERSION` in `sw.js` (for example `yep-v2`) so phones pick up the update.

## Testing locally
Open a terminal in this folder and run `python -m http.server 8000`, then visit `http://localhost:8000`. Opening `index.html` directly also works, except for offline mode.

# My body hurts

A 3D model of the body that you can turn, mark where it hurts, and summarise for a doctor's visit.

- Male and female body
- Muscles, skeleton, ligaments, tendons, nerves, fascia, joints and large blood vessels, alone or together
- Cut the body open from the front, the side or above
- Record how strong the pain is, what it feels like, where it spreads and how it changes over time
- Read what is common at a spot, when to get help and what usually helps
- Picture, text report and one-page PDF for the doctor
- Names in English, German and Latin

## Use it

Open **https://mybodyhurts.vercel.app**. To keep it like an app:

- **iPhone or iPad:** in Safari, tap the share button, then "Add to Home Screen".
- **Android:** in Chrome, tap "Install" in the side panel or in the browser menu.

On a computer, use it in the browser; installing is only offered on phones and tablets.

It works without internet after the first visit and updates itself. The installed app may start empty: use "Save my data" in the browser first, then "Load my data" in the app.

## Put it on the web

`npm run build` puts everything into `dist`, which any web server can serve. On Vercel, import this repository: the build command is `npm run build` and the output directory is `dist`. The app itself needs no settings.

### The suggestion form

People can suggest corrections and missing things without an account. Each suggestion becomes an issue in a private GitHub repository. The form appears only once this is set up:

1. Create a **private** repository for the suggestions, for example `mybodyhurts-suggestions`. Private matters: people may write health details even when asked not to.
2. On GitHub, create a [fine-grained token](https://github.com/settings/personal-access-tokens/new) for only that repository, with the permission **Issues: Read and write**.
3. In Vercel, under Settings > Environment Variables, add `SUGGESTIONS_REPO` (`owner/name`) and `SUGGESTIONS_TOKEN`, then deploy again.

## Run it from the code

You need [Node.js](https://nodejs.org) 22 or newer.

```
npm install
npm run dev
```

Then open the address it prints.

For one page that opens with a double-click, without a server or internet, run `npm run build:single` and open `dist-single/index.html`. GitHub also builds this page after every change: open the latest run under "Actions" and download `my-body-hurts-single-page`.

## Your data

Your marked spots, notes and health details stay in your own browser. The only thing the app ever sends is a suggestion you write in the suggestion form: that text, its topic and the language.

## Important

The app does not give a diagnosis or a treatment plan. It only names what is common at a spot and what usually helps. Shapes and positions are simplified, and the texts have not been medically reviewed. In an emergency, call your emergency number (112 in Europe).

## How the code is organised

| Folder | What is in it |
| --- | --- |
| `src/data` | Names in three languages, what connects to what, conditions with their explanations, warning signs and what usually helps, nerves, vessels, screen texts |
| `src/geometry` | The shapes: body, muscles, bones, ligaments, nerves, vessels, and the change to the female body |
| `src/scene` | The 3D view: layers, camera, cutting the body open, picking and showing a part |
| `src/pins` | Marked spots: saving, loading, moving, spreading pain |
| `src/ui` | The panels, search, pain log, general conditions, backup |
| `src/report` | Text report, picture and PDF |
| `src/state.ts` | The values that more than one file changes |
| `src/app.js` | Loads everything in the right order and starts the app |
| `src/service-worker.js` | Keeps a copy on the device, so that the app opens without internet |
| `api/suggest.js` | Receives the suggestion form on Vercel |
| `public` | Icons and the description the phone reads when installing |
| `tests` | Tests that use the app in a real browser |

The 3D view uses [Three.js](https://threejs.org), the only library in the app. The typeface is [Atkinson Hyperlegible Next](https://www.brailleinstitute.org/freefont/), made for people with low vision; its licence is in `src/fonts`.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the app while you work on it |
| `npm run build` | Builds the app for a web server into `dist` |
| `npm run build:single` | Builds the app as one page into `dist-single` |
| `npm run typecheck` | Checks the TypeScript files |
| `npm test` | Runs all tests; `npm test pdf` runs only those with "pdf" in the name. Once before the first run: `npx playwright install chromium` |
| `npm run format` | Formats the code |

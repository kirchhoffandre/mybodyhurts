# My body hurts

A 3D model of the body that you can turn, mark where it hurts, and summarise for a doctor's visit.

- Male and female body
- Muscles, skeleton, ligaments, tendons, nerves, fascia, joints and large blood vessels, alone or together
- Cut the body open from the front, the side or above
- Record how strong the pain is, what it feels like, where it spreads and how it changes over time
- Picture, text report and one-page PDF for the doctor
- Names in English, German and Latin

## Open it

Download `index.html` and open it in a browser. There is nothing to install. The page loads the 3D library Three.js from the internet.

## Your data

Everything you enter stays in your own browser. The app does not send it anywhere.

## Important

The app does not give a diagnosis. It only names what is common at a spot. Shapes and positions are simplified, and the texts have not been medically reviewed. In an emergency, call your emergency number (112 in Europe).

## Check script

`node check/attachments.cjs` measures whether muscles, joints and vessels sit where they belong on the model. It needs Playwright.

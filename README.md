# Journey

This repo holds two apps: the **Journey mobile app** (Expo, English) and the older **web tracker** (Dutch, `index.html`).

## Mobile app (Expo SDK 58, TypeScript, Expo Router)

You need Node 22.13+ or 24.3+, and Expo Go on your phone. The phone and computer must be on the same Wi-Fi.

```
npm install
npm start
```

Scan the QR code: with the Camera app on iPhone, or inside Expo Go on Android. If the phone can't reach the computer, run `npm start -- --tunnel`.

The first `npm start` downloads the free 12-exercise MoveKit sample (19 MB, no key). The clips are licensed, so they are gitignored: this repo is public. Start with `npm start`, not `npx expo start`, or the clips step is skipped.

| Screen | File |
| --- | --- |
| Onboarding and profile | `src/app/onboarding.tsx` |
| Today | `src/app/(tabs)/index.tsx` |
| Library | `src/app/(tabs)/library.tsx` |
| Exercise detail | `src/app/exercise/[slug].tsx` |
| Workout player | `src/app/workout.tsx` |
| History and workout detail | `src/app/(tabs)/history.tsx`, `src/app/history/[id].tsx` |

- All data is saved on the device with AsyncStorage (`src/lib/store.tsx`).
- Workouts, sets, rest times and starting weights are in `src/lib/plan.ts`.
- `npm run typecheck` checks types. `npm run clips` re-imports the clips, for example after adding `MOVEKIT_API_KEY` to `.env.local`.

## Web tracker (Dutch, `index.html`)

Zelfstandige web-app (`index.html`) in fitness-app-stijl: dagoverzicht, workout-player met voorbeeldanimaties, rusttimer, gewicht- en macro-tracking en een schouder-herstelmodus.

### Starten
```
python3 -m http.server 8080
```
Open daarna http://localhost:8080 (op je telefoon: het IP van je computer, zelfde wifi).

### Schermen
- **Vandaag:** workout van vandaag met voortgangsring, weekstrip, Tendon Isometrics (07:00 / 19:30) afvinken, kcal/eiwit-ringen en gewicht.
- **Training:** Ma / Wo / Dagelijks, Thuis of Gym. Tik een oefening voor de player (looping voorbeeldclip, sets/reps, uitvoering), "Set klaar" start automatisch de rusttimer.
- **Voortgang:** gewichtsgrafiek en logboek, dagelijkse macro's, maaltijd schatten met Gemini.
- **Meer:** schoudermodus, 7-daags ritme, richtlijnen, Google Sheets/Gemini-koppelingen.

Data staat in `localStorage` (sleutel `journey_tracker_v1_nl`), dus je bestaande gegevens blijven behouden.

### Voorbeeldanimaties (MoveKit)
De clips komen van [MoveKit](https://movekit.com). Het gratis voorbeeldpakket (12 oefeningen) werkt zonder key. Omdat de bestanden gelicentieerd zijn, staan ze **niet** in deze (publieke) repo. Zonder clips toont de app een placeholder met een YouTube-zoeklink.

```
MOVEKIT_VIA=skill node movekit/import.mjs
node scripts/build-clips.mjs
```
Dit schrijft `movekit/catalog.json`, de clips in `movekit/assets/` en `clips.js` (kleine lookup voor de app). Met een MoveKit-key (`MOVEKIT_API_KEY` in `.env.local`) haalt dezelfde opdracht alle oefeningen op die je bezit. Koppeling oefening → clip staat in `CLIP_RULES` in `index.html`.

Let op: Node 22 gebruikt `HTTPS_PROXY` alleen met `NODE_USE_ENV_PROXY=1`.

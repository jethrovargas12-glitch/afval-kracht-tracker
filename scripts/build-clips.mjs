// Leest movekit/catalog.json (door movekit/import.mjs geschreven) en maakt clips.js:
// een kleine lookup met alleen de velden die de app nodig heeft. Draai: node scripts/build-clips.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { posix } from "node:path";

const cat = JSON.parse(readFileSync("movekit/catalog.json", "utf8"));
const out = {};
for (const e of cat.exercises) {
  out[e.slug] = {
    name: e.name,
    muscles: e.primaryMuscles,
    secondary: e.secondaryMuscles,
    equipment: e.equipment,
    seconds: e.durationSeconds,
    description: e.description,
    instructions: e.instructions,
    mistakes: e.commonMistakes,
    video: posix.join("movekit", e.files.video.path),
    poster: posix.join("movekit", e.files.poster.path),
  };
}
writeFileSync("clips.js", "window.MOVEKIT = " + JSON.stringify(out, null, 1) + ";\n");
console.log(`clips.js: ${Object.keys(out).length} oefeningen`);

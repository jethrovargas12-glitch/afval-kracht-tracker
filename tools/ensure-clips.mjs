// Runs before `npm start`: imports the clips if any are missing, then builds the asset module.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const run = (script) => {
  const r = spawnSync(process.execPath, [script], { stdio: 'inherit', env: { ...process.env, MOVEKIT_VIA: 'skill' } });
  if (r.status !== 0) process.exit(r.status ?? 1);
};
const complete = () => {
  if (!existsSync('movekit/catalog.json')) return false;
  const { exercises } = JSON.parse(readFileSync('movekit/catalog.json', 'utf8'));
  return exercises.length > 0 && exercises.every((e) =>
    [e.files.video, e.files.poster].every((f) => !f?.path || existsSync(join('movekit', f.path))));
};
if (!complete()) run('movekit/import.mjs');
run('tools/movekit-assets.mjs');

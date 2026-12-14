// Load server/.env if it exists. Uses process.loadEnvFile where Node has it (20.12+),
// and a small KEY=value parser on older Node (18). Variables already set are kept.
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const file = fileURLToPath(new URL('../.env', import.meta.url));

if (existsSync(file)) {
  if (typeof process.loadEnvFile === 'function') {
    process.loadEnvFile(file);
  } else {
    for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
      const m = line.match(/^\s*(?:export\s+)?([\w.-]+)\s*=\s*(.*)?\s*$/);
      if (!m || m[1] in process.env) continue;
      let v = (m[2] ?? '').trim();
      const q = v[0];
      if ((q === '"' || q === "'") && v.endsWith(q) && v.length > 1) v = v.slice(1, -1);
      else v = v.replace(/\s+#.*$/, '');
      process.env[m[1]] = v;
    }
  }
}

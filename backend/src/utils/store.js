import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.resolve(here, '../../data/db.json');

export async function readDb() {
  try {
    return JSON.parse(await fs.readFile(dbPath, 'utf8'));
  } catch {
    const seedPath = path.resolve(here, '../../data/db.example.json');
    const initial = JSON.parse(await fs.readFile(seedPath, 'utf8'));
    await writeDb(initial);
    return initial;
  }
}
export async function writeDb(data) {
  await fs.mkdir(path.dirname(dbPath), { recursive: true });
  await fs.writeFile(dbPath, JSON.stringify(data, null, 2));
}

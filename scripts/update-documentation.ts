import { readFile, writeFile } from 'node:fs/promises'
import { updateStats } from './lib/documentationStats.ts'

const file = new URL('../README.md', import.meta.url)
const original = await readFile(file, 'utf8')
const updated = updateStats(original)
if (updated !== original) await writeFile(file, updated)
console.log(updated === original ? 'Catalog statistics already current.' : 'Updated README catalog statistics.')

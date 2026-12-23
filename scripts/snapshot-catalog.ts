import { mkdir, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { parseArgs } from 'node:util'
import { releaseSnapshot } from './lib/releaseSnapshot.ts'

const { values: { output } } = parseArgs({ options: { output: { type: 'string' } } })
const text = JSON.stringify(releaseSnapshot(), null, 2) + '\n'
if (output === undefined) {
  process.stdout.write(text)
} else {
  await mkdir(dirname(output), { recursive: true })
  await writeFile(output, text, { flag: 'wx' })
  console.log(`Created ${output}`)
}

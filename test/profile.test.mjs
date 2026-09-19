/** Installation-record checks against a successful CLI fixture, without a real Host. */
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import test from 'node:test'

const script = fileURLToPath(new URL('../scripts/plugin.mjs', import.meta.url))

function fixture(t, { staleBundle = false, residualEntry = false } = {}) {
  const directory = mkdtempSync(join(tmpdir(), 'dsh-weather-tool-profile-'))
  t.after(() => rmSync(directory, { recursive: true, force: true }))
  const checkout = join(directory, 'checkout')
  const home = join(directory, 'home')
  const cliDirectory = join(checkout, 'apps', 'cli', 'lib')
  const profileDirectory = join(home, 'profiles', 'fixture')
  mkdirSync(cliDirectory, { recursive: true })
  mkdirSync(profileDirectory, { recursive: true })
  writeFileSync(join(cliDirectory, 'bin.js'), 'console.log("fixture CLI completed")\n')
  if (staleBundle) {
    writeFileSync(join(profileDirectory, 'package.json'), JSON.stringify({
      dsh: { profile: { bundles: ['dsh-weather-tool'] } },
    }))
  }
  if (residualEntry) {
    const target = join(directory, 'candidate')
    mkdirSync(target)
    writeFileSync(join(target, 'package.json'), JSON.stringify({ name: 'dsh-weather-tool', version: '0.0.0' }))
    mkdirSync(join(profileDirectory, 'node_modules'))
    symlinkSync(target, join(profileDirectory, 'node_modules', 'dsh-weather-tool'))
  }
  return (operation, flag) => {
    const result = spawnSync(process.execPath, [script, operation, flag], {
      env: { ...process.env, DSH_CHECKOUT: checkout, DSH_HOME: home, DSH_PROFILE: 'fixture' },
      encoding: 'utf8', timeout: 30_000,
    })
    assert.equal(result.error, undefined)
    assert.equal(result.signal, null)
    assert.match(result.stdout, /fixture CLI completed/u)
    return result
  }
}

test('a successful add with missing installation records is rejected', (t) => {
  const result = fixture(t)('setup', '--install')
  assert.equal(result.status, 1)
  assert.match(result.stderr, /do not match the completed transaction/u)
})

test('a successful remove with absent installation records completes', (t) => {
  const result = fixture(t)('remove', '--remove')
  assert.equal(result.status, 0)
  assert.match(result.stdout, /"status": "missing"/u)
})

test('a successful remove with a stale Bundle is rejected', (t) => {
  const result = fixture(t, { staleBundle: true })('remove', '--remove')
  assert.equal(result.status, 1)
  assert.match(result.stderr, /do not match the completed transaction/u)
})

test('a successful remove with a residual resolvable entry completes with a warning', (t) => {
  const result = fixture(t, { residualEntry: true })('remove', '--remove')
  assert.equal(result.status, 0)
  assert.match(result.stdout, /"status": "missing"/u)
  assert.match(result.stdout, /"residualEntry": true/u)
  assert.match(result.stdout, /unreferenced node_modules entry remains resolvable/u)
})

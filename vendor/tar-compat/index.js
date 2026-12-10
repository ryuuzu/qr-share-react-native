'use strict'
// Compatibility shim over tar@8.
//
// tar >= 8.0.0 fixes GHSA-ffhw-4r4q-5cwv / CVE-2026-140239 (a global PAX
// header could inject an attacker-controlled linkpath into every entry,
// bypassing strict-mode validation). No 6.x or 7.x release has the fix.
//
// tar 8 is a rewrite on web streams, and two things in it break
// @expo/cli 0.18 (Expo SDK 51), the only package here that loads tar:
//
//   1. Its CommonJS build sets `__esModule: true`, so Babel's
//      `_interopRequireDefault(require('tar')).default` is undefined.
//      Re-exporting a plain object (no __esModule flag) fixes that.
//
//   2. `extract(opts)` with no `file` no longer returns a writable stream;
//      it throws "extract needs input or file". @expo/cli pipes downloaded
//      template tarballs into that stream (`expo prebuild`, EAS builds).
//      The wrapper below restores that form on top of tar 8's `input` option.

const { PassThrough, Writable } = require('node:stream')
const tar = require('tar-patched')

const hasSource = opts =>
  opts != null && (opts.file != null || opts.f != null || opts.input != null)

function extract (opts, files, cb) {
  if (typeof files === 'function') {
    cb = files
    files = undefined
  }
  if (hasSource(opts)) {
    const p = tar.extract(opts, files)
    if (typeof cb === 'function') p.then(() => cb(), cb)
    return p
  }

  // Legacy streaming form: return a Writable that finishes only after
  // tar 8 has written every entry to disk.
  const input = new PassThrough()
  let done
  const start = () => {
    if (!done) {
      done = tar.extract({ ...opts, input }, files)
      // Fail the stream right away on a bad archive instead of waiting on
      // backpressure that will never clear.
      done.catch(err => writable.destroy(err))
    }
  }
  const writable = new Writable({
    write (chunk, enc, next) {
      start()
      if (input.write(chunk)) next()
      else input.once('drain', next)
    },
    final (next) {
      start()
      input.end()
      done.then(() => next(), next)
    },
    destroy (err, next) {
      input.destroy(err || undefined)
      next(err)
    }
  })
  return writable
}

module.exports = Object.assign({}, tar, { extract, x: extract })

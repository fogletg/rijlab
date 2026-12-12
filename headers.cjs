// Hash just the inline script elements. Browser HTML parsing normalizes line endings.
const fs=require('node:fs'), crypto=require('node:crypto')
const html=fs.readFileSync('index.html','utf8').replace(/\r\n?/g,'\n')
const hashes=Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/g), m=>"'sha256-"+crypto.createHash('sha256').update(m[1]).digest('base64')+"'")
if(!hashes.length)throw Error('No bundled scripts')
const before=fs.readFileSync('Caddyfile','utf8')
const after=before.replace(/script-src [^;]+;(?: script-src-attr [^;]+;)?/,'script-src '+hashes.join(' ')+"; script-src-attr 'unsafe-inline';")
if(!after.includes(hashes.join(' ')))throw Error('CSP template missing')
fs.writeFileSync('Caddyfile',after)


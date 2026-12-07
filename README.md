# Cloudflare version

The straightforward deployment: the host sends the headers, so nothing is
patched, shimmed or reloaded.

```
index.html   UI
app.js       the app
vendor/      WASM runtime (13 MB, committed so there is no build step)
_headers     the two isolation headers — Cloudflare Pages and Netlify read this
server.mjs   local server that sends the same headers
run.bat      double-click to run locally on http://localhost:5173
```

## Run locally

Double-click `run.bat`, or `node server.mjs`.

## Deploy

1. Push this folder to a repo.
2. Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git.
3. Framework preset: **None**. Build command: **empty**. Output directory: **/**.
4. Deploy. `_headers` is applied automatically.

After deploying, open the site and check `crossOriginIsolated` is `true` in the
console. If the Start button is greyed out with a red message, the headers are
not arriving — confirm `_headers` sits at the deploy root, is spelled exactly
that, and has no `.txt` extension.

Netlify works identically. Vercel needs the same two headers in `vercel.json`.

## Why this version needs no workaround

Because the headers come with the very first response, the page is isolated
before any JavaScript runs, and worker scripts are instantiated the normal way.
The `github/` folder has to fake all of that from inside a service worker, which
costs a reload, a patched loader and Safari support.

Nothing here needs R2: the model comes from Moonshine's CDN at runtime. The
largest file you upload is `moonshine.wasm` at 12.5 MB, well under Cloudflare
Pages' 25 MiB per-file limit (the 31 MB `decoder_kv.ort` never touches your
host).

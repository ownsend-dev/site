# ownsend.dev

The website of [Ownsend](https://github.com/ownsend-dev/ownsend), transactional email on your own Cloudflare account:
the landing pages, the docs, the changelog, and the small file every installed Ownsend reads to learn that a release
is out.

Ownsend itself, and its installer, are in [ownsend-dev/ownsend](https://github.com/ownsend-dev/ownsend). A problem with
the product goes there; a problem with a page goes here.

## What is where

| Path | What |
|---|---|
| `public/` | The pages as they are served: plain HTML and CSS, no framework. `changelog/`, `guides/`, `vs/`, the landing page. |
| `public/version.json` | The latest release. Installs fetch it once a day. |
| `docs/` | The docs at `/docs/`: Markdown pages built with Astro Starlight into `public/docs/`. |
| `docs/samples/` | The code the docs show, in TypeScript, Go and Python. The build compiles it against the released SDKs. |
| `src/worker.ts` | The Worker in front: it redirects the other names to ownsend.dev and the installer's addresses to install.ownsend.dev, and serves each docs page as Markdown to a client that asks for it. |
| `scripts/` | The build, the shared header and footer, the sitemap, the social image. |

## Run it

```sh
npm install
npm run build        # the docs, llms.txt and the sitemap, into public/
npm run dev          # http://localhost:8787
```

The build needs Node 22, Python 3.10 or later and Go: it type-checks every sample the docs show. `OFFLINE=1 npm run build`
skips the two questions it asks the network (see below). To work on the docs alone: `cd docs && npm install && npm run dev`.

A page in `public/` is edited as it is. The header and footer are shared: change them in `scripts/site-chrome.py`, then
run it to write them into every page.

```sh
npm run check        # types, and that every page carries the current header and footer
npm test             # the Worker's routing
```

## How a change goes live

Every push to `main` is built and deployed by Cloudflare. There is no release step: a merged pull request is live a
few minutes later.

## Announcing a release

A release of Ownsend is announced by one commit here: its section in `public/changelog/index.html`, and
`public/version.json`. The build refuses it unless the application's release is published and the installer already
installs that version (`scripts/check-announcement.py`), so the site never tells an install about an update it cannot
get.

## Contributing

Corrections and clearer wording are welcome, as pull requests. For the docs, change the Markdown in
`docs/src/content/docs/`; a sample is a file in `docs/samples/`, never code typed into a page. The SDK pages are not
edited here: they are the SDK repositories' READMEs at a pinned release (`docs/sdk-versions.json`).

No secrets, account ids or real addresses in pages or samples: use `example.com`.

## License

[MIT](LICENSE).

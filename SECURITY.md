# Security policy

## Reporting a vulnerability

Please do not open a public issue for a security problem. Report it privately through
[GitHub's private vulnerability reporting](https://github.com/CodeCaroS/joinery/security/advisories/new)
for this repository, with the component, the integration (React, Vue, Svelte, Jinja or the plain behaviors), the steps to reproduce,
and what an attacker could do.

You get an answer within a week. Fixes land on `main` and are noted in the [changelog](CHANGELOG.md).

## Supported versions

joinery is before 1.0: only the latest version on `main` gets security fixes.

## What joinery does

The [Security foundation](docs/elements/security.md) lists the rules and the checks that `npm run check`
runs on every change:

- No HTML sinks (`innerHTML`, `dangerouslySetInnerHTML`, `v-html`, `{@html}`) and no code from strings.
- Links from data pass `safeHref()`: only relative URLs and http, https, mailto and tel.
- Works under a strict Content Security Policy: no `style` attributes, no inline handlers.
- Jinja macros always escape their props, whatever the app's own autoescape setting is.
- `checkFiles()` sorts uploads by type and size for the person; the server must check again.
- CI installs from the lockfile, runs `npm audit`, uses actions pinned to commit SHAs and a read-only token.

## Recommended headers for pages that use joinery

```
Content-Security-Policy: default-src 'self'; script-src 'nonce-{RANDOM}'; style-src 'self';
  object-src 'none'; base-uri 'none'; frame-ancestors 'none'
X-Content-Type-Options: nosniff
Strict-Transport-Security: max-age=31536000; includeSubDomains
```

If you show local file previews with `preview()` from `behaviors/upload.js`, add `img-src 'self' blob:`:
the preview is a `blob:` URL, which `default-src 'self'` blocks.

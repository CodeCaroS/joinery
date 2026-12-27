# Releasing

joinery is four npm packages under the `@codecaros` scope and one Python package, `codecaros-joinery` on PyPI, always with one shared version:

| Package | Ships |
|---|---|
| `@codecaros/joinery-core` | `css/` and `behaviors/` as they are in the repository |
| `@codecaros/joinery-react` | `dist/`, the JSX compiled to plain JavaScript |
| `@codecaros/joinery-vue` | `dist/`, the single-file components compiled to plain JavaScript |
| `@codecaros/joinery-svelte` | `src/`, the `.svelte` files (the app's Svelte build compiles them) |
| `codecaros-joinery` (PyPI) | the Jinja macros, the helpers, and `static/` with the CSS and behaviors from core |

`npm run build` creates `dist/` and `packages/python/src/joinery/static/` (`scripts/build-packages.mjs`, one output file per source file, no bundling). `dist/` is not committed. `tests/packages.test.js` checks the versions, the exports, what each tarball holds, and that every registry example rendered from `dist/` is exactly the documented HTML.

## Every release

1. Open an issue, then a PR that sets the version and adds it to `CHANGELOG.md`:
   ```sh
   npm run set-version -- <next-version>
   npm install
   npm run docs && npm run screenshots   # README pictures from the current gallery
   ```
2. Merge the PR once CI is green.
3. On GitHub, publish a release with the tag `v<next-version>` on main. The [Release workflow](.github/workflows/release.yml) checks that the tag matches the version, runs everything CI runs and builds all packages. Two more jobs, the only ones with the right to publish, then upload the finished files to npm and to PyPI.

Nobody publishes from a laptop. npm attaches a provenance statement to each version, which shows the commit and the workflow it was built from ([npm docs](https://docs.npmjs.com/generating-provenance-statements)).

## Once: set up npm

The workflow uses [trusted publishing](https://docs.npmjs.com/trusted-publishers): npm accepts a short-lived token from GitHub Actions instead of a stored npm token. npm can only link a package that exists, so the first version needs a token once.

1. **Scope.** The scope `@codecaros` belongs to the npm user `codecaros` or to an npm organization of that name. Create one of them on npmjs.com, with two-factor authentication on.
2. **First publish.** Create a granular access token on npmjs.com (read and write, limited to the `@codecaros` scope, short expiry). In this repository, add it under Settings → Environments → `npm` as the secret `NPM_TOKEN`. Then publish the first GitHub release as above.
3. **Trusted publisher.** For each of the four packages on npmjs.com: Settings → Trusted publisher → GitHub Actions, with owner `CodeCaroS`, repository `joinery`, workflow `release.yml`, environment `npm`.
4. **Remove the token.** Delete the `NPM_TOKEN` secret and revoke the token on npmjs.com. In each package's settings, choose "Require two-factor authentication and disallow tokens", so only the workflow can publish.
5. **Optional.** Add required reviewers to the `npm` environment, so a release waits for an approval before it publishes.

## Once: set up PyPI

PyPI can trust a workflow before the project exists ("pending publisher"), so no token is needed at all.

1. Create an account on pypi.org with two-factor authentication.
2. Account → Publishing → Add a new pending publisher → GitHub: project name `codecaros-joinery`, owner `CodeCaroS`, repository `joinery`, workflow `release.yml`, environment `pypi`.
3. The next release creates the project. Optional: required reviewers on the `pypi` environment.

# Contributing

Bug reports, documentation improvements and focused pull requests are welcome. Please follow the [Code of Conduct](CODE_OF_CONDUCT.md); report security issues through [SECURITY.md](SECURITY.md).

## Set up

Install Node.js and npm; the release workflow uses Node.js 26. Native dependencies may require platform build tools and Python. Then:

```sh
git clone https://github.com/jagadeshanh/tantu.git
cd tantu
npm ci
npm run dev
```

`npm start` builds CSS and launches Electron; `npm run pack` builds an unpacked app. See [architecture](docs/ARCHITECTURE.md) and [publishing](docs/PUBLISHING.md). Do not commit generated artifacts, credentials or real database data.

## Propose a change

1. Search [existing issues](https://github.com/jagadeshanh/tantu/issues); open one for substantial changes to discuss scope.
2. Create a branch and keep the change focused. Include screenshots for visual changes and explain database and platform effects.
3. Check the affected workflow with a disposable database and list exact verification steps and results in the pull request. The repository currently has no automated test script; add meaningful tests when appropriate and describe any untested paths.
4. Open a pull request with context and link the related issue. Maintainers review as time permits.

For bugs, include the Tantu version, OS, database/version, reproduction steps, expected and actual behavior, and sanitized logs. Never post secrets or sensitive data.

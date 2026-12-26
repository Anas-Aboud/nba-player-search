# NBA Player Search

[Try the live demo](https://anas-al-munyah-demos.anas-aboud.chatgpt.site/nba/) · [Browser tests](https://github.com/Anas-Aboud/nba-player-search/actions/workflows/tests.yml)

Search by first or last name and compare players’ teams, positions, jersey numbers and colleges. Try Curry, LeBron or Durant online or open [index.html](index.html) locally. The demo uses three sample profiles from the 2024–25 season and runs without an API key.

## My role

This was a three-person university project. I implemented the frontend with HTML, CSS and JavaScript, including the original results table, the REST request with `fetch` and `async/await`, validation, reset behavior and error messages.

The portfolio version replaces the table with responsive cards and adds quick searches and an offline demo. [The search code](script.js) ignores stale responses when a user clears the form or begins another search.

![Desktop player card in sample mode](docs/screenshots/search-results.png)

[Mobile layout](docs/screenshots/mobile.png)

## Optional live API mode

The live mode requests the first page of matching players from the BALLDONTLIE API. It requires your own provider key and is intended for local development.

1. Copy `config.example.js` to `config.js` and replace the placeholder locally.
2. Run `python3 -m http.server 4174 --bind 127.0.0.1` in the project folder.
3. Open [the live mode on localhost](http://127.0.0.1:4174/index.html?live=1). Omit the query string to return to sample mode.

Git ignores `config.js`, but a browser can read any key it loads. Never publish that file or deploy the live mode with a client-side secret. A public version should use a server-side API route with its own usage limits.

## Run the browser tests

With Node.js and npm installed, run these commands from the repository folder.

```sh
npm install
npx playwright install chromium
npm test
```

To use an existing Chromium installation, set `CHROMIUM_PATH` to its executable path and skip the browser download.

[The Playwright suite](tests/smoke-test.mjs) checks mobile quick search and clearing results, plus successful, empty and failed API responses. It intercepts both configuration and API requests, so it requires no account or live key.

# Server functions: a GET always answers

A loader calls a server function and uses what comes back. No loader checks whether anything came back. `answerMiddleware` in `src/server/answer.ts` does that once, for every server function, and `src/start.ts` registers it globally.

## Why a call can resolve to nothing

On the client, a server function is a `fetch`. TanStack Start's `serverFnFetcher` reads the response, and only a response its own handler produced has an answer in it. Anything else in front of the app can reply instead: Railway's edge while the container restarts, or a proxy's error page. That reply doesn't throw:

| The reply                            | What the call resolves to |
| ------------------------------------ | ------------------------- |
| JSON, without TanStack's headers     | `undefined`               |
| 200, neither JSON nor TanStack's     | the bare `Response`       |
| not ok, and not JSON                 | throws, with the body as its message |

The first two used to reach the loader as data. Each loader that noticed carried its own guard: the home search, the proverbs and the word list, three copies of one check, with a fourth for the word count until the idle search took it over. The loaders that didn't notice were wrong in a quieter way. `/verbum/…` read `undefined` as "no such word" and showed a 404 for a word that exists, and `/admin` read it from `getIsAdmin` as "not signed in" and sent the admin to log in. The root loader's `getIsAdmin` now shows `ErrorPage` too, where it used to quietly drop the admin links.

During SSR a loader calls the handler directly, with no `fetch` in between, so a missing answer only happens in the browser. The check still runs on the server too, which is why a GET that returned `undefined` would fail there as well.

## The rule

`requireAnswer(method, result)` throws "The server did not answer" when a **GET** resolves to `undefined` or a `Response`. The router shows `ErrorPage`, which never prints the message, so one message serves every route.

- **`null` is an answer.** A GET with nothing to give returns `null`, as `getEntry` does for a word that doesn't exist. Never `undefined`: the middleware can't tell a GET that returned nothing from a GET that was never answered.
- **POSTs are left alone.** `keepAsFiled`, `reopen` and `recordEntryView` answer with nothing on purpose, so `undefined` from a POST says nothing about the server.
- **No GET returns a `Response`.** One that did would need a different rule.

`answer.test.ts` holds those cases.

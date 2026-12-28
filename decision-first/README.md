# Decision First

[Try it here](https://blessed4rea1.github.io/decision-first/)

Someone asks for a dashboard. This asks which decision they're finding difficult, then tells you what to build. Quite often the answer isn't a dashboard.

The idea came from a line in a job advert: if a client asks for a dashboard, ask which decision is hard to make.

## What it can recommend

The first rule that matches wins, so the cheapest honest answer comes first.

| If... | Then... |
|---|---|
| Nobody can name the decision | Don't build anything yet |
| The answer wouldn't change what anyone does | You don't need this number |
| Nobody owns the decision | Find an owner first |
| The data doesn't exist | Collect it by hand first |
| The decision happens once | Do a one-off analysis |
| There's a clear point where they'd act | Send an alert |
| It comes round a few times a year | Write a short report |
| None of the above | Build a small dashboard |

## Run it

No build step and no dependencies.

```bash
python3 -m http.server 8000   # then open http://localhost:8000
node --test                   # needs Node 22.7 or later
```

## How it's put together

- `logic.js` holds the rules as pure functions, so they can be tested without a browser.
- `index.html` is the page. Its script connects the form to the rules. Nothing typed is sent or stored.
- `logic.test.js` checks each rule, the order they run in, and every combination of answers.

## What it doesn't do

The rules are a starting point for a conversation, based on judgement rather than research. They haven't been tested with real clients.

## Use of AI

This was built with Claude, an AI assistant, which wrote the code and tests.

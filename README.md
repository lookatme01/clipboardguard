# ClipboardGuard

A clipboard interception library that rewrites what gets copied before it ever hits the OS, plus a demo showing why that's actually useful for online exams.

## The Problem

iCloud's Universal Clipboard (Handoff) silently syncs your clipboard to every nearby Apple device on the same Apple ID. No prompt, no notification, nothing. It just happens.

So a student can hit `Cmd+C` on an exam question and within seconds it's sitting on their iPhone, and the browser has no idea anything happened.

## How It Works

The browser's Clipboard Events API lets you intercept `copy` and `cut` events and replace the clipboard content before it reaches the OS, which means before Handoff can sync it.

```js
document.addEventListener('copy', (e) => {
  e.preventDefault();
  e.clipboardData.setData('text/plain', transform(selectedText));
});
```

One thing that tripped me up: you have to overwrite both `text/plain` and `text/html`. Apps like Notion or Word will fall back to the HTML format if you only replace the plain text, which completely defeats the purpose.

## Transforms

There are four built-in ways to mangle the clipboard:

| Transform | What it does |
|-----------|-------------|
| `scramble` | Shuffles the interior letters of each word (first/last stay in place) using Fisher-Yates |
| `warn` | Replaces the content with a warning message that includes the original character count |
| `wipe` | Clears the clipboard entirely |
| `reverse` | Reverses the whole selection character by character |

Scramble is the most interesting one. The text is still recognizable enough that you know what you copied, but it's garbled enough to be useless as a leak.

## Usage

```js
import { enableCopyInterception, transforms } from './clipboard-guard.js';

// Protect a specific DOM element
const teardown = enableCopyInterception(
  document.querySelector('#protected'),
  transforms.scramble
);

// Remove protection later
teardown();
```

`enableCopyInterception` returns a cleanup function that removes the listeners, so you can swap transforms or turn off protection without leaking memory.

## Try It

Open `index.html` in a browser, select the sample exam text, copy it, and paste into the box at the bottom. Whatever shows up is what Handoff would have synced to your phone.

---

This is a POC. The interception works in all modern browsers since the Clipboard Events API is well supported. Whether any platform actually ships something like this is a different question.

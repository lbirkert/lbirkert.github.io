---
title: "OpenChord"
date: 2026-05-20
category: "Web app"
summary: "An offline first app for importing PDF song sheets and transposing them."
---

I start with a PDF song sheet and a problem: I want to sing it in another key without printing a new copy. OpenChord is a progressive web app that imports the PDF and has a patcher for transposing.

The app runs entirely in the browser. Files live in IndexedDB, so there is no account and no server storing the music. The tradeoff is clear: clearing browser data also clears the library. For a local install I use Tauri bundles from the releases page.

The stack is SvelteKit and TypeScript. A public instance runs on my site, and the source is on GitHub under MIT.

## Links

- [Source](https://github.com/lbirkert/openchord)
- [Web app](https://lbirkert.com/openchord/)

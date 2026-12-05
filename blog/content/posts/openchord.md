---
title: "OpenChord"
date: 2026-05-20
category: "Web app"
summary: "An offline first app for importing PDF song sheets and transposing them."
---

OpenChord is a progressive web app for church musicians. You import a PDF song sheet, and a built in patcher lets you transpose the song without printing a new copy.

The app runs entirely in the browser. Files live in IndexedDB, which means no account and no server storing the sheet music. The tradeoff is that clearing browser data also clears the library. For people who want a local install, Tauri bundles are available from the releases page.

It is built with SvelteKit and TypeScript. The hosted version runs on my site, and the source is on GitHub under MIT.

## Links

- [Source](https://github.com/lbirkert/openchord)
- [Web app](https://lbirkert.com/openchord/)

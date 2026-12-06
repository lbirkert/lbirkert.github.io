---
title: "OpenChord"
date: 2025-03-09
category: "Web app"
summary: "An offline first app for importing PDF song sheets and transposing them."
---

Singing a song in another key should not require printing a new sheet. Let's look at OpenChord: it imports a PDF, reads the chords and redraws the page in a new key. Everything stays in the browser.

<img class="no-border" src="/blog/images/openchord.webp" alt="OpenChord song settings with key and capo controls" />

## Starting with local storage

First, we have to look at local storage. SvelteKit and bun form the base. The imported sheets go into IndexedDB so there is no account and no server holding the music. Drag and drop import, a key selector and sortable lists form the first usable version, and PDF parsing stays in its own module so it can be replaced later.

The first parser targets a specific song sheet format. That is fine for a starting point, but to continue we have to look at extracting text from the PDF, converting chords into Nashville numbers and redrawing the page with pdf-lib.

## Transposing the key

The transposition math stays small and separate from the UI. A helper wraps the key index, and the capo value picks the new key.

```ts
export function modKeyIdx(keyIdx: number) {
    const KEYS = chordBases.length;
    return ((keyIdx % KEYS) + KEYS) % KEYS;
}
```

```ts
const transposeKey = meta.capo == 0 ? meta.key :
    parseKey(capoKeys[modKeyIdx(meta.key[0] - meta.capo)])!;
```

## Handling parser churn

You may think a dependency decision is settled, but actually it will probably change. A heavy PDF library goes out as bloat, a lighter one gets tried, then the original comes back once real sheets expose the gaps. Both parsers can end up in the file with a TODO about cleaning it up later. That is not failure, it is evidence that the test set grew.

Chord analysis gets fixed, sheets that are not in Nashville format are allowed, and words that the PDF splits apart get merged. Hand tuned limits such as `MAX_Y_DIFF = 10` and `MAX_X_DIFF = 1` are fine as long as the debug log stays until the behavior is trusted.

## Handling browsers and renames

Mobile Chrome overflow, Safari select widgets, Chrome file imports and PWA manifest paths all need attention. The manifest arrives, icons and paths get fixed, the layout becomes responsive and the viewport meta tag stays in place.

A rename is never only a rename. When OpenSong becomes OpenChord, the IndexedDB name changes and a one time migration copies old data.

```ts
const OLD_DB = 'OpenSong2';
```

Leftovers in `package.json`, shared state and old links are normal. They get tracked separately instead of blocking the release.

## Links

- [Source](https://github.com/lbirkert/openchord)
- [Web app](https://lbirkert.com/openchord/)

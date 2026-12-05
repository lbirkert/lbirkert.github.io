---
title: "OpenChord"
date: 2026-05-20
category: "Web app"
summary: "An offline first app for importing PDF song sheets and transposing them."
---

Singing a song in another key should not require printing a new sheet. OpenChord imports a PDF, reads the chords and redraws the page in a new key. Everything stays in the browser, so there is no account and no server holding the music.

## March 2025: the first version

Let's start on 9 March with a SvelteKit and bun app called OpenSong. Drag and drop import, a key selector, sortable lists and IndexedDB storage are in the first commit. The PDF code sits in `sheet.ts`, `patcher.ts` and `pool.ts`. The patcher header says it is for a Songselect or CCLI sheet, which tells us how specific the first version is.

The next day most of that gets thrown away. `analyze.ts` extracts text from the PDF, `chord.ts` converts chords to Nashville numbers and `patch.ts` overwrites the page with pdf-lib. A deploy workflow, a spinner and the PWA pieces follow, and the first release goes out.

## The dependency switch

On 10 March mupdf is removed as bloat and analysis moves to pdfjs-dist only. Fourteen days later that decision is reversed and mupdf comes back. The file still opens with a TODO about refactoring back to mupdf, and both parsers are imported. That is the kind of decision which only makes sense after trying real sheets.

The transposition math itself is small. A helper wraps the key index, and the capo value picks the new key.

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

## Browser bugs and a new name

Between 10 and 13 March most commits are fixes. Mobile Chrome overflows, Safari breaks the key selector, file imports fail in Chrome, and the PWA manifest has wrong icon and URL paths. A manifest gets added, icons and paths get fixed, a background blur goes away and the layout becomes responsive. One commit puts the viewport meta tag back with the note "idk", which is honest.

On 11 March the project becomes OpenChord to avoid confusion. The IndexedDB name changes from `OpenSong2` to `OpenChord`, and a one time migration goes in.

```ts
const OLD_DB = 'OpenSong2';
```

Some leftovers stay: `package.json` still says `opensong`, shared state is still `openSongState`, and a few links keep the old path. This shows that a rename is never only a rename.

## Making real sheets work

Later in March chord analysis is fixed, sheets outside Nashville format are allowed and words split by the PDF are merged. `_mergeClose` uses hand tuned limits, `MAX_Y_DIFF = 10` and `MAX_X_DIFF = 1`, and still has a debug log. The deploy workflow gets its last update in May 2026.

## Links

- [Source](https://github.com/lbirkert/openchord)
- [Web app](https://lbirkert.com/openchord/)

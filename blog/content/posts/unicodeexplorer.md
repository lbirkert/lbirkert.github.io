---
title: "UnicodeExplorer"
date: 2023-01-01
category: "Web toy"
summary: "An almost infinite scroller through every Unicode code point."
---

<img src="/blog/images/unicodeexplorer.webp" alt="UnicodeExplorer preview" />

There are 65,535 Unicode code points, and most of them never get seen. UnicodeExplorer is a page that scrolls through all of them and copies a character on click. No build step, no dependency.

## Creating cells on demand

You may think one element per code point is fine, but rendering 65,535 at once would be wasteful. A fixed cell size and row-based rendering keep only the rows near the viewport in the DOM. Padding rows at the start and end keeps the scrollbar stable while the DOM stays small.

```js
const CELL_WIDTH = 44;
const CELL_HEIGHT = 44;
const CHARS = 65536;

// The amount of rows that will be padded to the start/end
const START_PADDING = 5;
const END_PADDING = 5;
```

Each cell is created when it is needed. A valid code point becomes a character that copies itself to the clipboard. Everything outside the range becomes an empty cell.

```js
function createCell(pos) {
    const cellEl = document.createElement("p");
    if (pos >= 0 && pos < CHARS) {
        const char = String.fromCharCode(pos);
        cellEl.innerText = char;
        cellEl.onclick = () => window.navigator.clipboard.writeText(char);
    } else {
        cellEl.className = "empty";
    }
    return cellEl;
}
```

## Making it usable

The demo works, but a few details make it worth leaving open. A larger cell size makes the characters easier to hit. Aria labels and alt text make the page usable with a screen reader. The content gets centered, the header blur goes away and the mobile header gets fixed.

That shows how far a static page can go with a small amount of JavaScript and no framework.

## Links

- [Source](https://github.com/lbirkert/UnicodeExplorer)
- [Demo](https://lbirkert.com/UnicodeExplorer)

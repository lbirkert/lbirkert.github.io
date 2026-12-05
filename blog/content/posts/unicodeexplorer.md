---
title: "UnicodeExplorer"
date: 2023-01-01
category: "Web toy"
summary: "An almost infinite scroller through every Unicode code point."
---

<img src="/blog/images/unicodeexplorer.webp" alt="UnicodeExplorer preview" />

There are 65,535 Unicode code points, and most of them never get seen. UnicodeExplorer is a page that scrolls through all of them and copies a character on click. No build step, no dependency.

## October 2022: a static one pager

Let's start with the first commit on 31 October 2022. It adds `index.html`, `css/index.css`, `js/index.js`, a README and a license. The page is dark themed with ASCII art branding and a header linking back to the site and the source. A background commit follows the same day. After that the project mostly sleeps until 2023.

## August 2023: the renderer rewrite

Next step is replacing the old page grid with row based virtualization. `PAGE_SIZE`, `PAGE_COUNT` and `PAGE_WIDTH` give way to a fixed cell size. Only rows near the viewport get rendered.

```js
const CELL_WIDTH = 44;
const CELL_HEIGHT = 44;
const CHARS = 65536;

// The amount of rows that will be padded to the start/end
const START_PADDING = 5;
const END_PADDING = 5;
```

Each cell is created on demand. A valid code point becomes a character that copies itself to the clipboard. Everything outside the range becomes an empty cell.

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

The same day the links change from KekOnTheWorld to lbirkert, the content is centered, bugs are fixed, the header blur goes away and the mobile header is repaired. On 2 August aria labels, alt text and a larger cell size follow. The last commit in August 2024 only fixes the source link. This shows how a small page can stay useful with very little upkeep.

## Links

- [Source](https://github.com/lbirkert/UnicodeExplorer)
- [Demo](https://lbirkert.com/UnicodeExplorer)

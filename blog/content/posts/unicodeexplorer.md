---
title: "UnicodeExplorer"
date: 2023-01-01
category: "Web toy"
summary: "An almost infinite scroller through every Unicode code point."
---

<img src="/blog/images/unicodeexplorer.webp" alt="UnicodeExplorer preview" />

I want a page where I can scroll through every Unicode code point and copy a character when one catches my eye. UnicodeExplorer is a static page that does exactly that, with no build step and no dependency.

## October 2022: a static one pager

The first commit on 31 October 2022 adds `index.html`, `css/index.css`, `js/index.js`, a README and a license. It is a dark themed page with ASCII art branding and a header linking back to my site and the source. A background commit follows the same day. After that the project mostly sleeps until 2023.

## August 2023: the renderer rewrite

On 1 August I replace the old page grid with row based virtualization. The old code used `PAGE_SIZE`, `PAGE_COUNT` and `PAGE_WIDTH`. The new code uses a fixed cell size and renders only the rows near the viewport.

```js
const CELL_WIDTH = 44;
const CELL_HEIGHT = 44;
const CHARS = 65536;

// The amount of rows that will be padded to the start/end
const START_PADDING = 5;
const END_PADDING = 5;
```

Each cell is created on demand. A valid code point becomes a character that copies itself to the clipboard on click. Everything outside the range becomes an empty cell.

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

The same day I change the links from KekOnTheWorld to lbirkert, center the content, fix bugs, remove the header blur and repair the mobile header. On 2 August I add aria labels, an alt text and increase the cell size from 35 to 44. The last commit in August 2024 only fixes the source link.

## Links

- [Source](https://github.com/lbirkert/UnicodeExplorer)
- [Demo](https://lbirkert.com/UnicodeExplorer)

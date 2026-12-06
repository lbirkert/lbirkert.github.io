---
title: "UnicodeExplorer – Exploring the magic of Unicode"
date: 2023-01-01
category: "Web toy"
summary: "An almost infinite scroller through the Unicode spectrum."
---

Did you know that Unicode defines over a million possible code points? Yet, most of them rarely get seen.

I built **UnicodeExplorer** as an experiment to make exploring this enormous character set a little more interesting. It provides a virtually endless scrolling experience where you can browse through Unicode characters, discover unfamiliar symbols, and copy any character to your clipboard with a single click.

<img src="/blog/images/unicodeexplorer.webp" alt="UnicodeExplorer preview" />

## Creating cells on demand

One of the main challenges was figuring out how to display such a large collection of characters without rendering everything at once.

Creating more than 65,000 DOM elements would be unnecessarily expensive. It would increase memory consumption, slow down rendering, and make scrolling less responsive.

Instead, I decided to use a technique called **virtual scrolling**.

The idea is simple: we only render the rows that are currently visible (plus a few extra rows as a buffer). Everything else is represented by empty space. As the user scrolls, rows are dynamically added and removed to keep the number of DOM elements relatively small.

### Building the scroll container

The first step is to create a container that represents the entire scrollable area.

Rather than adding all the characters to it, we give the inner list a height corresponding to the total number of rows. This allows the browser to calculate the scrollbar as if all rows were present.

```html
<div id="wrapper">
    <ul id="unicodes"></ul>
</div>
```

We can then calculate how many cells fit into a row and how many rows are needed to represent the entire character range.

```js
const CELL_WIDTH = 44;
const CELL_HEIGHT = 44;
const CHARS = 65536;

// The number of rows kept outside the visible area
const START_PADDING = 5;
const END_PADDING = 5;

let cellsPerRow;
let rowsPerView;
let rows;
let row = 0;
```

The `reconstruct()` function takes care of calculating the dimensions and preparing the initial set of rows.

```js
function reconstruct() {
    cellsPerRow = Math.floor(
        document.body.clientWidth / CELL_WIDTH
    );

    rowsPerView = Math.ceil(
        document.body.clientHeight / CELL_HEIGHT
    ) + START_PADDING + END_PADDING;

    rows = Math.ceil(CHARS / cellsPerRow) + 1;

    row = Math.min(row, rows - rowsPerView);

    unicodes.style.height = rows * CELL_HEIGHT + "px";
    unicodes.innerHTML = "";

    for (let i = 0; i < rowsPerView; i++) {
        unicodes.appendChild(createRow(i + row));
    }

    update();
}
```

Notice that the list receives its full height even though it only contains a handful of actual rows.

This is the key to making virtual scrolling work: **the scrollable area stays the same size, while its contents are constantly recycled.**

### Creating rows and cells

Each row consists of a fixed number of cells. We calculate the Unicode position of every cell based on its row and column.

```js
function createRow(pos) {
    const rowEl = document.createElement("li");

    for (let i = 0; i < cellsPerRow; i++) {
        rowEl.appendChild(
            createCell((pos - 2) * cellsPerRow + i)
        );
    }

    return rowEl;
}
```

The `createCell()` function takes care of turning a numeric position into an actual character.

If the position is within our supported range, we create the character and attach a clipboard action. Otherwise, we create an empty cell to preserve the grid layout.

```js
function createCell(pos) {
    const cellEl = document.createElement("p");

    if (pos >= 0 && pos < CHARS) {
        const char = String.fromCharCode(pos);

        cellEl.innerText = char;
        cellEl.onclick = () =>
            window.navigator.clipboard.writeText(char);
    } else {
        cellEl.className = "empty";
    }

    return cellEl;
}
```

This also means that cells outside the valid character range don't need any special treatment elsewhere in the application.

### Recycling rows while scrolling

Now comes the interesting part: keeping the rendered rows synchronized with the scroll position.

Whenever the user scrolls, we calculate which row should currently be at the top of the viewport.

If the user moves far enough down, we remove the first rendered row and append a new one at the bottom. When scrolling upwards, we do the opposite: remove the last row and prepend a new one at the beginning.

This way, we're constantly reusing a relatively small number of DOM elements instead of creating thousands of them.

```js
function update() {
    isUpdating = true;

    const scrollRow = Math.floor(
        scrollTop / CELL_HEIGHT
    );

    if (
        Math.abs(scrollRow - row) >
        rowsPerView + START_PADDING
    ) {
        row = Math.max(0, scrollRow - START_PADDING);
        reconstruct();
        isUpdating = false;
        return;
    }

    for (let i = 0; i < 5; i++) {
        // Scrolling down
        if (
            scrollRow - row > START_PADDING &&
            row < rows - rowsPerView
        ) {
            row += 1;

            unicodes.children[0].remove();

            unicodes.append(
                createRow(row + rowsPerView)
            );
        }

        // Scrolling up
        if (
            scrollRow - row < START_PADDING &&
            row > 0
        ) {
            row -= 1;

            unicodes.children[rowsPerView - 1].remove();

            unicodes.prepend(createRow(row));
        }
    }

    updatePadding();

    if (
        scrollRow - row != START_PADDING &&
        row > 0 &&
        row < rows - rowsPerView
    ) {
        requestAnimationFrame(update);
    } else {
        isUpdating = false;
    }
}
```

There is one more important detail. Since we're physically removing and inserting rows, we need to compensate for the missing content above the rendered rows.

That's what `updatePadding()` does:

```js
function updatePadding() {
    unicodes.style.paddingTop =
        row * CELL_HEIGHT + "px";
}
```

By adjusting the top padding, we maintain the correct position of the rendered rows within the full scrollable area.

Finally, we connect everything to the browser's scroll and resize events:

```js
window.onresize = reconstruct;

reconstruct();

wrapper.onscroll = () => {
    scrollTop = wrapper.scrollTop;

    if (!isUpdating) {
        update();
    }
};
```

The result is a scrollable grid that can represent tens of thousands of characters while keeping only a small portion of them in the DOM at any given time.

## What's next?

The current implementation covers the first 65,536 code points, which is the Basic Multilingual Plane. Unicode actually extends much further, up to U+10FFFF.

Extending the explorer to cover the entire Unicode range would be an interesting next step, especially when accounting for surrogate pairs, unassigned code points, and characters that require multiple UTF-16 code units.

For now, this little experiment demonstrates how virtual scrolling can make an otherwise expensive interface feel lightweight and responsive.

## Links

- [Source code](https://github.com/lbirkert/UnicodeExplorer)
- [Live demo](https://lbirkert.com/UnicodeExplorer)

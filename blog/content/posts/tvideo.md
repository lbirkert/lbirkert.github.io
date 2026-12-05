---
title: "TVideo"
date: 2023-04-01
category: "Systems"
summary: "A video player that draws frames inside a terminal with ANSI colours."
---

I want to see whether a terminal can play a video. TVideo is a small C program that extracts frames with ffmpeg, reads the PNGs with libpng and paints them with 24 bit ANSI colour escapes. There is no GUI and no real player, just a terminal full of half blocks.

## 6 November 2021: a placeholder

The first commit contains only a README with one line: `# TVideo`. Nothing else exists yet.

## 7 November: everything lands at once

The next commit adds the full program and its build files. CMake finds libpng, globs the sources and generates `include/git.h` from `git rev-parse` and `git describe`. A Windows libpng DLL is bundled next to it. The README gains the usage line.

The program checks for ffmpeg with a shell call. The test looks for exit code 32512, which is 127 shifted by eight bits, meaning the shell could not find the command.

```c
    if(system("ffmpeg -version") != 32512) {
```

If ffmpeg is there, the program extracts ten frames per second into `.cache`. It reads each PNG with libpng, samples every tenth row and every fifteenth pixel, and prints a half block. The top half takes the foreground colour, the bottom half the background colour.

```c
                    for (j = 0; j < height; j+=10) {
                        png_bytep row;
                        png_bytep row2;
                        row = rows[j+5];
                        row2 = rows[j];
                        for (i = 0; i < rowbytes; i+=15) {
                            printf("\e[48;2;%d;%d;%dm\e[38;2;%d;%d;%dm▀\e[0m", row[i], row[i+1], row[i+2], row2[i], row2[i+1], row2[i+2]);
                        }
                        printf ("\n");
                    }
```

A 100 ms sleep sets the playback rate, and the cache is deleted when the frames run out. Frame names are built by hand from `int_to_str`.

```c
char* int_to_str(int i) {
    char* str = (char*)malloc(((int)(i/10)+1)*sizeof(char));
    sprintf(str, "%d", i);
    return str;
}
```

## What stays rough

There are no follow up commits. The sampling strides assume three bytes per pixel, buffers are sized with fixed estimates, Windows forces UTF-8 with `chcp 65001`, and the committed `git.h` only contains `N/A`. I keep it because it is a complete, buildable program and a good example of doing something slightly absurd with escape codes.

## Links

- [Source](https://github.com/lbirkert/TVideo)

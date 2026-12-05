---
title: "TVideo"
date: 2023-04-01
category: "Systems"
summary: "A video player that draws frames inside a terminal with ANSI colours."
---

TVideo plays a video in a terminal. It is a small C program that extracts frames with ffmpeg, reads the PNGs with libpng and paints them using 24 bit ANSI colour escapes.

The pipeline is deliberately simple. Given an mp4 file, it asks ffmpeg for ten frames per second in a `.cache` folder. It then walks each PNG, samples every tenth row and every fifteenth pixel, and prints a half block character. The top half takes the foreground colour, the bottom half the background colour. A short sleep between frames sets the playback rate. When the frames run out it deletes the cache.

CMake builds the executable and links libpng. The Windows path sets the console to UTF-8 with `chcp 65001`, and the repository carries a libpng DLL for that case. The project is archived now, but it is a complete buildable program and a good example of doing something slightly absurd with escape codes.

## Links

- [Source](https://github.com/lbirkert/TVideo)

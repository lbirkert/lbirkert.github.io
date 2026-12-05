---
title: "TVideo"
date: 2023-04-01
category: "Systems"
summary: "A video player that draws frames inside a terminal with ANSI colours."
---

I want to see whether a terminal can play a video. TVideo is a small C program that extracts frames with ffmpeg, reads the PNGs with libpng and paints them with 24 bit ANSI colour escapes.

The pipeline is simple. Given an mp4 file, I ask ffmpeg for ten frames per second in a `.cache` folder. The program walks each PNG, samples every tenth row and every fifteenth pixel, and prints a half block character. The top half takes the foreground colour, the bottom half the background colour. A short sleep between frames sets the playback rate, and the cache is deleted when the frames run out.

CMake builds the executable and links libpng. On Windows the program sets the console to UTF-8 with `chcp 65001`, and the repo carries a libpng DLL for that case. The project is archived now, but it is a complete buildable program.

## Links

- [Source](https://github.com/lbirkert/TVideo)

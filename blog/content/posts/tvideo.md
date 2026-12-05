---
title: "TVideo"
date: 2023-04-01
category: "Systems"
summary: "A video player that draws frames inside a terminal with ANSI colours."
---

A terminal can draw pixels if you combine 24 bit colour escapes with half block characters. TVideo uses that trick to play a video file without a GUI player.

<img src="/blog/images/tvideo.webp" alt="TVideo rendering a pixelated video frame in a terminal" />

## Extracting the frames

ffmpeg handles the decoding. First it produces ten frames per second in a cache directory, then those PNG files get read one by one. Checking that ffmpeg exists before shelling out keeps the failure message simple.

```c
    if(system("ffmpeg -version") != 32512) {
```

The odd looking exit code is 127 shifted by eight bits, which is what the shell returns when a command is not found.

## Painting a frame

Each PNG gets read with libpng. Every tenth row and every fifteenth pixel is sampled, then printed as a half block. The top half takes the foreground colour, the bottom half the background colour.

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

The remaining pieces are small. Frame names are built by hand from `int_to_str`.

```c
char* int_to_str(int i) {
    char* str = (char*)malloc(((int)(i/10)+1)*sizeof(char));
    sprintf(str, "%d", i);
    return str;
}
```

## Playing and cleaning up

A short sleep between frames sets the playback rate. When the numbered PNGs run out, the cache is deleted. On Windows the program sets the console to UTF-8 with `chcp 65001` and bundles a libpng DLL. CMake links libpng and generates a header with build information.

You may think the rough edges are bugs, but they are part of the design: fixed sampling strides assume three bytes per pixel, buffers are sized with fixed estimates, and the generated git header only contains `N/A`. It is still a complete, buildable program and a good way to see what escape codes can do.

## Links

- [Source](https://github.com/lbirkert/TVideo)

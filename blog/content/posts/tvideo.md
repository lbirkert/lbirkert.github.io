---
title: "TVideo - Video Player for your Terminal written in C"
date: 2021-11-06
category: "Systems"
summary: "A video player that draws frames inside a terminal with ANSI colours."
---

Ever tried playing a video from your terminal? Well, the terminal supports 24 bit colour escapes and half block characters, so it is definitely possible. TVideo was my attempt at creating a simple video player for the terminal in C. It is actually not that difficult.

<img class="no-border" src="/blog/images/tvideo.webp" alt="TVideo rendering a pixelated video frame in a terminal" />

## Painting a frame

Videos are actually just a collection of images. So let's focus on drawing a single image first.

We read a PNG image using libpng. First, we need to create a PNG read structure and an info structure. We then open the file, initialize the reader and read the image:

```c
FILE *fp = fopen(filename, "rb");

png_structp png_ptr =
    png_create_read_struct(PNG_LIBPNG_VER_STRING, NULL, NULL, NULL);

png_infop info_ptr = png_create_info_struct(png_ptr);

png_init_io(png_ptr, fp);
png_read_png(png_ptr, info_ptr, 0, 0);
```

Now we can retrieve some information about the image, such as its width, height and pixel data:

```c
png_uint_32 width, height;
int bit_depth, color_type;
int interlace_method, compression_method, filter_method;

png_get_IHDR(
    png_ptr, info_ptr,
    &width, &height,
    &bit_depth, &color_type,
    &interlace_method, &compression_method,
    &filter_method
);

png_bytepp rows = png_get_rows(png_ptr, info_ptr);
int rowbytes = png_get_rowbytes(png_ptr, info_ptr);
```

The `rows` array contains pointers to the individual image rows. Each row contains the pixel data.

To draw the image, we can use the Unicode upper half block character (`▀`). It occupies one character cell but allows us to display two pixels. We can set the foreground and background colours independently, so the upper half represents one pixel and the lower half represents another.

The colours are set using ANSI 24 bit colour escape sequences. `38;2` sets the foreground colour and `48;2` sets the background colour.

Then we iterate over the image and print the pixels as half blocks:

```c
for (j = 0; j < height; j += 10) {
    png_bytep row = rows[j + 5];
    png_bytep row2 = rows[j];

    for (i = 0; i < rowbytes; i += 15) {
        printf(
            "\e[48;2;%d;%d;%dm\e[38;2;%d;%d;%dm▀\e[0m",
            row[i], row[i+1], row[i+2],
            row2[i], row2[i+1], row2[i+2]
        );
    }

    printf("\n");
}
```

We sample every fifteenth byte (five RGB pixels) horizontally and every tenth row vertically to reduce the image size.

## Extracting the frames

Now let's work on extracting the frames of a video.

For simplicity we can use FFmpeg to extract the individual frames of a video as PNG images and then use our existing code for painting these frames.

We call FFmpeg using `system()` and use its FPS filter to extract ten frames per second:

```c
char *cmd = malloc(39 + strlen(filename));

memcpy(cmd, "ffmpeg -i ", 10);
memcpy(cmd + 10, filename, strlen(filename));
memcpy(
    cmd + 10 + strlen(filename),
    " -vf fps=10 .cache/out%d.png",
    28
);

system(cmd);
free(cmd);
```

FFmpeg automatically numbers the extracted images, giving us files like `.cache/out1.png`, `.cache/out2.png` and so on.

The remaining pieces are small. Frame names are built by hand from `int_to_str`, a small helper function that converts an integer into a string:

```c
char* int_to_str(int i) {
    char* str = malloc(((int)(i / 10) + 1) * sizeof(char));
    sprintf(str, "%d", i);
    return str;
}
```

We can then construct the path to each frame by combining the cache directory, the frame number and the `.png` extension.

## Playing and cleaning up

Now we just need to put everything together. First, we extract the frames using FFmpeg. Then we loop over the generated PNGs, load each image, paint it and wait a short amount of time before displaying the next one.

```c
// Extract the video into PNG frames using FFmpeg
extract_frames(filename, ".cache/out%d.png", 10);

// Display all extracted frames
int frame = 1;
char *path;

while ((path = build_image_path(".cache/out", frame, ".png"))) {
    // Stop when there are no more frames
    if (!file_exists(path)) {
        free(path);
        break;
    }

    // Load and paint the current frame
    Image *image = load_image(path);
    paint_image(image);

    // Clean up before loading the next frame
    free_image(image);
    free(path);

    // Wait 100 milliseconds (10 FPS)
    usleep(100000);

    frame++;
}

// Remove the extracted frames
cleanup_frames(".cache/out*.png");
```

## Links

- [Source](https://github.com/lbirkert/TVideo)

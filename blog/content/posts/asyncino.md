---
title: "asyncino"
date: 2023-10-02
category: "Arduino library"
summary: "Non blocking delay, pulseIn and pin listeners for Arduino sketches."
---

I write asyncino because `delay()` stops everything on an Arduino. With this library a sketch can wait without freezing the rest of the program. I call `asyncino()` once in `loop()` and it runs the pending jobs.

Features are enabled with defines. `ASYNCINO_DELAY` adds callback based `delay` and `delayMicroseconds`. `ASYNCINO_PULSEIN` adds asynchronous `pulseIn` and `pulseInLong`. `ASYNCINO_LISTEN` watches a pin for LOW, HIGH, falling, rising or any change. `ASYNCINO_ID` gives each job an id so I can cancel it with `clearDelay` or `clearPulseIn`.

A delay looks like this:

```cpp
#define ASYNCINO_DELAY
#include "asyncino.h"

void setup() {
  delay([]() {
    Serial.println("1s later");
  }, 1000);
}

void loop() {
  asyncino();
}
```

Each feature has its own pool size setting, defaulting to one concurrent job. That keeps RAM use predictable on small boards. The README has examples for every feature, and a lint workflow checks the library.

## Links

- [Source](https://github.com/lbirkert/asyncino)
- [Arduino library docs](https://docs.arduino.cc/libraries/asyncino/)

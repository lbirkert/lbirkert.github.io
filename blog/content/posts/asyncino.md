---
title: "asyncino"
date: 2023-10-02
category: "Arduino library"
summary: "Non blocking delay, pulseIn and pin listeners for Arduino sketches."
---

`delay()` stops everything on an Arduino. asyncino gives you asynchronous versions, so a sketch can wait for half a second without freezing the rest of the program. Call `asyncino()` once in `loop()` and the library runs the pending jobs.

Features are enabled with defines. `ASYNCINO_DELAY` adds `delay(callback, ms)` and `delayMicroseconds(callback, us)`. `ASYNCINO_PULSEIN` adds callback based `pulseIn` and `pulseInLong`. `ASYNCINO_LISTEN` watches a pin for LOW, HIGH, falling, rising or any change. `ASYNCINO_ID` gives each scheduled job an id so it can be cancelled with `clearDelay` or `clearPulseIn`.

Each feature has its own pool size setting, defaulting to one concurrent job. That keeps RAM use predictable on small boards. The README has examples for every feature, and there is a release plus a lint workflow.

## Links

- [Source](https://github.com/lbirkert/asyncino)
- [Arduino library docs](https://docs.arduino.cc/libraries/asyncino/)

---
title: "asyncino"
date: 2023-10-02
category: "Arduino library"
summary: "Non blocking delay, pulseIn and pin listeners for Arduino sketches."
---

`delay()` freezes the whole sketch. The idea behind asyncino is to wait for half a second while the display and buttons keep working. One call in `loop()` runs every pending job.

## 30 September 2023: one big header

Let's start with the first commit. A single 189 line `src/asyncino.h` holds `delay`, `delayMicroseconds`, `pulseIn`, `pulseInLong`, two fixed size pools and the `asyncino()` loop. Examples cover an ultrasonic sensor and a repeating interval. The library is version 0.0.1.

The same day a gitignore arrives, examples get tidied and `README` becomes `README.md`. The file is deleted and re-added before it settles, then edited four more times. A version bump to 0.0.2 and an arduino-lint workflow follow, later tightened to strict compliance.

## 1 October: IDs force a refactor

Next step is cancellable jobs, which breaks the single header idea. The code splits into `delay.h`, `pulsein.h` and `id.h`. Every scheduled job returns an `AId`, and `clearDelay` or `clearPulseIn` can remove one before it runs.

```c
  for (int i = 0; i < asyncino_delay_len; i++) {
    auto entry = &asyncino_delay_pool[i];
    if (entry->stamp <= now) {
      clearDelayIndex(i);
      i -= 1;

      entry->cb();

      continue;
    }
  }
```

A clear example, SPDX headers and default pool size macros follow. The ID pool size changes from the sum of the pools plus one to just the sum, and the counter starts at one so zero can act as a sentinel.

## 2 October: listening to pins

The `ASYNCINO_LISTEN` feature adds `src/listen.h`, a debounce example and a loop in `asyncino()` that checks watched pins. The mode logic is small enough to read at a glance.

```c
bool listenShouldTrigger(int type, int last, int current) {
  switch(type) {
    case ALISTEN_LOW: case ALISTEN_HIGH:
      return current == type;
    case ALISTEN_FALLING:
      return last == HIGH && current == LOW;
    case ALISTEN_RISING:
      return last == LOW && current == HIGH;
    case ALISTEN_CHANGE:
      return last != current;
    default:
      return false;
  }
}
```

The last commit fixes the debounce example. It stores the returned delay ID, because before that `clearDelay(delayId)` could never cancel anything. This shows how easy it is to miss an API detail when the example ignores a return value.

Two rough edges stay. The ID ring buffer has a modulo after an early return, so it never wraps, and the safety bounds checks are optional and off by default. With sensible pool sizes, the library still does what the examples promise.

## Links

- [Source](https://github.com/lbirkert/asyncino)
- [Arduino library docs](https://docs.arduino.cc/libraries/asyncino/)

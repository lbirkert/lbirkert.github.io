---
title: "asyncino"
date: 2023-10-02
category: "Arduino library"
summary: "Non blocking delay, pulseIn and pin listeners for Arduino sketches."
---

`delay()` freezes the whole sketch. I want to wait for half a second while the display and buttons keep working, so asyncino gives Arduino non blocking delays, pulse measurement and pin listeners. One call in `loop()` runs everything that is pending.

## 30 September 2023: one big header

The first commit puts all of it into a single 189 line `src/asyncino.h`: `delay`, `delayMicroseconds`, `pulseIn`, `pulseInLong`, two fixed size pools and the `asyncino()` loop. The examples show an ultrasonic sensor and a repeating interval. The library is version 0.0.1.

The same day I add a gitignore, tidy the examples and rename `README` to `README.md`. The file is deleted and re-added before it settles, then edited four more times. I bump the version to 0.0.2 and add an arduino-lint workflow that later becomes strict.

## 1 October: IDs force a refactor

Adding cancellable jobs breaks the single header idea. I split it into `delay.h`, `pulsein.h` and `id.h`. Every scheduled job returns an `AId`, and `clearDelay` or `clearPulseIn` can remove one before it runs.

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

I add a clear example, SPDX headers and default pool size macros. The ID pool size changes from the sum of the pools plus one to just the sum, and the counter starts at one so zero can act as a sentinel.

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

The last commit in the repository fixes the debounce example. It stores the returned delay ID, because before that `clearDelay(delayId)` could never cancel anything.

Two rough edges stay. The ID ring buffer has a modulo after an early return, so it never wraps, and the safety bounds checks are optional and off by default. The library still does what the examples promise when the pool sizes are chosen carefully.

## Links

- [Source](https://github.com/lbirkert/asyncino)
- [Arduino library docs](https://docs.arduino.cc/libraries/asyncino/)

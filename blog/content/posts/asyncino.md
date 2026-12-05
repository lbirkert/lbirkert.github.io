---
title: "asyncino"
date: 2023-10-02
category: "Arduino library"
summary: "Non blocking delay, pulseIn and pin listeners for Arduino sketches."
---

`delay()` freezes the whole sketch. You may think a pause affects only one job, but actually it takes the display, buttons and sensors with it. A tiny scheduler is the fix: a sketch can wait without stopping any of them. One call in `loop()` runs every pending job.

## Starting with the event loop

The scheduler keeps a fixed size pool of jobs. Each job stores a timestamp and a callback. Every `asyncino()` call walks the pool and runs the jobs whose time has passed.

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

Removing the job before running the callback matters. A callback that schedules another delay will otherwise overwrite the entry it is running from.

## Adding cancellable jobs

Returning an id from every scheduled job comes next. With an id, `clearDelay` or `clearPulseIn` can remove a job before it runs. That pushes the single header into separate `delay.h`, `pulsein.h` and `id.h` files. A ring buffer holds ids and the counter starts at one so zero can act as a sentinel.

First, we have to look at memory. The pool size settings live in the main header, and defaults of one keep RAM use predictable on small boards.

## Listening to pins

Pin changes are the next piece. A listener stores the last pin value and compares it with the current one. The mode decides which transitions count.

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

A debounce example uses a delay job to ignore a second transition. The example needs to store the returned delay id, otherwise `clearDelay(delayId)` can never cancel anything. That is an easy API detail to miss.

## What to watch

Two rough edges remain. The id ring buffer has a modulo after an early return, so the read index never wraps, and the safety bounds checks are optional and off by default. With sensible pool sizes the library still does what the examples promise.

## Links

- [Source](https://github.com/lbirkert/asyncino)
- [Arduino library docs](https://docs.arduino.cc/libraries/asyncino/)

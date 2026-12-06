---
title: "asyncino: Non-blocking operations for Arduino"
date: 2023-10-02
category: "Arduino library"
summary: "Exploring non-blocking delays, pulseIn and pin listeners for Arduino sketches."
---

Everyone is familiar with the classic "Oops I used delay, now my code doesn't work correctly anymore!" issue in Arduino. Let's picture this example: We are trying to read a button and blink an LED at the same time.

```cpp
void loop() {
    // read the button
    if(digitalRead(BTN) == LOW) {
        Serial.println!("Button pressed!");
    }
    // blink the LED
    blink();
}

void blink() {
    digitalWrite(LED, HIGH);
    delay(1000);
    digitalWrite(LED, LOW);
    delay(1000);
}
```

Should work right? Well, actually the button does not detect presses reliably since we only read every two seconds. We could use a socalled "Blink without delay" here. But this makes our code wayy more complex and is prone to bugs.

This is why I wanted to experiment with non-blocking operations in Arduino sketches.
Here's a sneak peek of what we're going to build:

```cpp
void setup() {
    // ...

    blink();
}

void loop() {
    // read the button
    if(digitalRead(BTN) == LOW) {
        Serial.println!("Button pressed!");
    }
    asyncino();
}

void blink() {
    digitalWrite(LED, HIGH);
    delay([]() {
        digitalWrite(LED, LOW);
        delay(blink, 1000);
    }, 1000);
}
```

## Starting with the event loop

Let's start with the basic data structure. The scheduler uses a fixed-size array to store pending jobs. Each job contains a timestamp and a callback:

```cpp
typedef void (*ADelayCallback)();

typedef struct ADelay {
#ifdef ASYNCINO_ID
    AId id;
#endif
    unsigned long stamp;
    ADelayCallback cb;
} ADelay;
```

The `stamp` field contains the time at which the callback should execute. All timestamps use `micros()`, so the scheduler works with microsecond resolution.

The pool itself is allocated statically:

```cpp
ADelay asyncino_delay_pool[ASYNCINO_DELAY_POOL];
unsigned short asyncino_delay_len = 0;
```

`asyncino_delay_len` keeps track of the number of occupied entries. We only need to iterate over jobs that have actually been scheduled.

Let's look at `delayMicroseconds()`, which handles the actual scheduling:

```cpp
void delayMicroseconds(ADelayCallback cb, unsigned long us) {
    auto stamp = micros() + us;

    ADelay entry;
    entry.stamp = stamp;
    entry.cb = cb;

    asyncino_delay_pool[asyncino_delay_len++] = entry;
}
```

This is the simplified version without optional ID and safety handling.

We calculate the execution timestamp by adding the requested duration to the current time, then append the job to the pool.

The regular `delay()` function is a small wrapper that converts milliseconds to microseconds:

```cpp
delay(ADelayCallback cb, unsigned int ms) {
    return delayMicroseconds(cb, (long)ms * 1000);
}
```

This lets us use milliseconds in our sketches while keeping the internal implementation based on `micros()`.

## Processing scheduled jobs

Now let's look at how pending callbacks are executed.

The `asyncino()` function gets the current time and iterates over the delay pool:

```cpp
auto now = micros();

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

Whenever a job is due, we remove its entry from the pool and execute its callback.

Removing an entry shifts all subsequent entries one position to the left:

```cpp
asyncino_delay_len -= 1;

for (int j = i; j < asyncino_delay_len; j++) {
    asyncino_delay_pool[j] = asyncino_delay_pool[j + 1];
}
```

The `i -= 1` in the event loop accounts for this shift. Without it, we'd skip the entry that moved into the current position.

There's one detail in this implementation that needs attention: `entry` is a pointer into the pool. After `clearDelayIndex()` shifts the entries, that pointer refers to the next job occupying the same array position. We should therefore copy the callback before removing the entry:

```cpp
auto cb = entry->cb;

clearDelayIndex(i);
i -= 1;

cb();
```

This ensures that we execute the callback belonging to the job that was actually due. It also matters when callbacks schedule additional jobs.

## Adding job IDs and cancellation

Let's add a way to cancel scheduled operations.

The idea is to assign an ID to every job and return it when scheduling the operation. We can then pass that ID to `clearDelay()` or `clearPulseIn()` to remove the corresponding job before it executes.

The ID functionality is optional and enabled through `ASYNCINO_ID`:

```cpp
typedef struct ADelay {
#ifdef ASYNCINO_ID
    AId id;
#endif
    unsigned long stamp;
    ADelayCallback cb;
} ADelay;
```

When IDs are enabled, scheduling a job requests a new ID:

```cpp
AId id = aid_req();
```

The ID is stored alongside the timestamp and callback. We can then use `clearDelay()` to search for a matching entry:

```cpp
bool clearDelay(AId id) {
    for (int i = 0; i < asyncino_delay_len; i++) {
        if (id == asyncino_delay_pool[i].id) {
            clearDelayIndex(i);
            return true;
        }
    }

    return false;
}
```

The same general approach is used for pulse measurements through `clearPulseIn()`.

Let's also move the ID-related functionality into a separate `id.h` header. The implementation uses a ring buffer to manage IDs, with the counter starting at one so that zero can be reserved as a sentinel value.

## Configuring the memory pools

Let's make the memory requirements configurable.

The pool sizes are defined in the main header and can be overridden before including the library:

```cpp
#ifdef ASYNCINO_DELAY
#ifndef ASYNCINO_DELAY_POOL
#define ASYNCINO_DELAY_POOL 1
#endif
#endif
```

The same approach is used for pulse measurements and pin listeners:

```cpp
#ifdef ASYNCINO_PULSEIN
#ifndef ASYNCINO_PULSEIN_POOL
#define ASYNCINO_PULSEIN_POOL 1
#endif
#endif

#ifdef ASYNCINO_LISTEN
#ifndef ASYNCINO_LISTEN_POOL
#define ASYNCINO_LISTEN_POOL 1
#endif
#endif
```

Each pool defaults to one entry. This keeps the default memory allocation small, while allowing projects to increase the capacity when necessary.

I also added an optional `ASYNCINO_SAFE` configuration. When enabled, it checks whether there's still room in the delay pool before inserting another job:

```cpp
#ifdef ASYNCINO_SAFE
if (asyncino_delay_len < ASYNCINO_DELAY_POOL) {
    // Add job to pool
}
#endif
```

Without this option, the application is responsible for staying within the configured pool capacity.

## Adding pulse measurements

With the scheduler in place, let's look at another operation that could benefit from this approach: `pulseIn()`.

The regular Arduino `pulseIn()` function waits for a pulse and blocks execution while doing so. I wanted to experiment with an implementation that monitors a pin over multiple calls to `asyncino()`.

The pulse measurement pool stores the information needed to track each operation, including the pin, previous pin state, expected value, start timestamp and timeout timestamp.

The actual monitoring happens inside the main event loop:

```cpp
auto current = digitalRead(entry->pin);

if (current != entry->last) {
    entry->last = current;

    if (current != entry->value) {
        // Pulse completed
    } else {
        entry->start = now;
    }
}
```

The implementation polls the pin using `digitalRead()` and compares its current state with the previous reading.

When a transition is detected, we check whether it matches the expected pulse value. If it does, we update the start timestamp. Otherwise, the measurement is complete.

The callback receives the measured duration:

```cpp
entry->cb(now - entry->start);
```

There's also a timeout mechanism. Each measurement can have a timeout timestamp, which is checked during every iteration:

```cpp
if (entry->stamp != 0 && entry->stamp <= now) {
    // Timeout
    entry->cb(0);
}
```

A timeout results in a callback with a value of zero.

Since this implementation uses polling, the measurement resolution and reliability depend on how frequently `asyncino()` is called and how quickly the main loop executes.

## Listening for pin changes

Let's add another feature: a way to listen for changes on digital pins.

I wanted to support a few different modes:

- `ALISTEN_LOW`: Trigger while the pin is LOW.
- `ALISTEN_HIGH`: Trigger while the pin is HIGH.
- `ALISTEN_FALLING`: Trigger on a HIGH-to-LOW transition.
- `ALISTEN_RISING`: Trigger on a LOW-to-HIGH transition.
- `ALISTEN_CHANGE`: Trigger whenever the pin changes state.

Each listener stores its pin, listening mode, previous state and callback.

The decision whether a listener should trigger is handled by a separate function:

```cpp
bool listenShouldTrigger(int type, int last, int current) {
    switch(type) {
        case ALISTEN_LOW:
        case ALISTEN_HIGH:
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

We can then process all registered listeners inside `asyncino()`:

```cpp
for (int i = 0; i < asyncino_listen_len; i++) {
    auto entry = &asyncino_listen_pool[i];
    auto current = digitalRead(entry->pin);

    if (listenShouldTrigger(entry->type, entry->last, current)) {
        entry->cb(current);
    }

    entry->last = current;
}
```

Every call to `asyncino()` reads the current pin state and checks whether the configured condition is met.

One detail worth mentioning: `ALISTEN_LOW` and `ALISTEN_HIGH` are level-based modes. Their callbacks execute on every scheduler iteration while the corresponding level is present. The rising, falling and change modes react to transitions instead.

Since the implementation relies on polling, pin changes that occur between calls to `asyncino()` may go unnoticed.

### Exploring debounce

Let's also look at how pin listeners could be used for software debouncing.

Mechanical switches can produce several rapid transitions during a single press. We can use a scheduled delay to introduce a period during which additional transitions are ignored.

The job IDs introduced earlier are useful here. We can store the ID of the pending delay and cancel it using `clearDelay()` when appropriate.

This keeps the debounce logic separate from the pin listener itself and allows us to reuse the existing scheduler.

## Putting everything together

Let's take another look at the main `asyncino()` function. It brings all the individual components together:

```cpp
void asyncino() {
    auto now = micros();

#ifdef ASYNCINO_DELAY
    // Process scheduled delays
#endif

#ifdef ASYNCINO_PULSEIN
    // Process pulse measurements
#endif

#ifdef ASYNCINO_LISTEN
    // Process pin listeners
#endif
}
```

Each feature is enabled independently through its corresponding preprocessor definition. The pool-size settings are only introduced for enabled features, so applications can include just the functionality they need.

The main loop only needs to call `asyncino()` regularly:

```cpp
void loop() {
    asyncino();
}
```

The event loop checks pending operations and executes callbacks when their conditions are met. How often it runs determines how frequently these checks happen.

## Things to revisit

There are still a few implementation details I'd like to improve.

The first concerns the removal of pool entries. As mentioned earlier, the current implementation keeps a pointer to an entry while removing it from the array. Since subsequent entries are shifted, the pointer can end up referring to a different job. The callback and any other required data should be copied before clearing the entry.

The ID ring buffer also has an issue with its read index. An early return occurs before the modulo operation, preventing the index from wrapping around correctly.

The optional safety checks deserve another look as well. In the current delay implementation, an ID is requested before checking whether the pool has available space. If the pool is full, the job isn't inserted, even though an ID has already been requested.

Finally, the scheduler uses a direct timestamp comparison (`stamp <= now`). Since `micros()` eventually wraps around, timestamp comparisons should account for unsigned integer overflow.

These are some of the details I'd like to address in a future iteration.

## Source and documentation

The project is available here:

- [asyncino source code on GitHub](https://github.com/lbirkert/asyncino)
- [Arduino library documentation](https://docs.arduino.cc/libraries/asyncino/)

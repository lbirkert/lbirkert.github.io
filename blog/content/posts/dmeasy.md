---
title: "DMEasy"
date: 2026-05-12
category: "Embedded systems"
summary: "A digital pager with encrypted infrared messages and a 3D printed case."
---

<img src="/blog/images/dmeasy.webp" alt="DMEasy case render" />

A pager that anyone can trigger is useless. You may think any alert is better than none, but actually a stream of false alarms is worse. DMEasy is a digital alert receiver that responds only to its own base station, so nobody can flood the person carrying it with false alarms.

## Starting with the requirements

A real DME sits on the table first. It is robust, sealed, has four buttons, a backlit LCD and a clip. The receiver has to alert the user, check that a message is real and reject repeated messages. Resistance to jamming and decent range are nice to have.

The work splits in two: one side handles the circuit and menu plan, the other writes the program. The IR sender and receiver examples run first, then the parts list and the protocol log come together. That order keeps the hardware and software from blocking each other.

## Building the first prototype

A breadboard prototype follows. The first working version sends messages, encrypts them with AES-128, protects against replay with a transaction number, drives a buzzer and LED and shows the text on an LCD. Debugging happens on real hardware until the program runs.

## Adding the security layer

The packet has a few layers. The sender uses an incrementing TAN, the message and a CRC, then encrypts the whole thing.

```cpp
tan_counter++;
memcpy(plain, &tan_counter, 4);
memcpy(plain + 4, msg, length);
uint32_t crc = crc32(plain, 4 + length);
memcpy(plain + 4 + length, &crc, 4);
encryptAES_CBC(plain, 8 + length, payload, key, 16, iv);
```

The receiver checks the TAN before it alarms, so an old packet cannot trigger the device again.

```cpp
uint32_t packet_tan;
memcpy(&packet_tan, plain_payload, 4);
if (packet_tan <= tan_counter) return;     // replay / invalid TAN
tan_counter = packet_tan;
current_state = STATE_WARN;                // buzzer + LED + LCD
```

Transport is unmodulated infrared with Manchester encoding. Each bit is a fixed half bit on, then off, and the other way around for a one.

```cpp
void sendManchesterBit(bool bit) {
  digitalWrite(PIN_IR_SEND, bit ? HIGH : LOW);
  delayMicroseconds(HALF_BIT_US);
  digitalWrite(PIN_IR_SEND, bit ? LOW : HIGH);
  delayMicroseconds(HALF_BIT_US);
}
```

The receiver decodes edges in a `CHANGE` interrupt, which keeps the display and menu responsive while a message arrives. The AES routines start from generated code and get modified. The rest is written by hand. This shows that authentication can be added without a network stack.

## Finishing the device

The case comes last. A 3D printed enclosure comes out of OnShape. The daughter board gets soldered, the case gets printed and fitted, and the device is assembled and tested before the settings menu arrives.

<img src="/blog/images/dmeasy-field-detail.webp" alt="Field detail from the DMEasy archive" />

<img src="/blog/images/dmeasy-case.webp" alt="Finished orange DMEasy case with display and buttons" />

Four warning modes come next: normal, incremental, harmonic and silent, plus LCD backlight on or off. The maximum message length goes up and the IR threshold gets tuned for longer range.

One issue stays open in both sketches: the TAN counter lives in RAM. Power cycling the receiver resets it. More transmit power or LoRa and asymmetric keys are ideas for later.

## Links

- [Receiver code](https://pastebin.com/gbNP1Saw)
- [Sender code](https://pastebin.com/CTCx07xx)
- [Case on OnShape](https://cad.onshape.com/documents/ad4f84d5cbf4292a7e3808d5/w/a82a47e42d9acc55a2fd2f62/e/1d5589bff3499c15e7af7052)

---
title: "DMEasy"
date: 2026-05-12
category: "Embedded systems"
summary: "A digital pager with encrypted infrared messages and a 3D printed case."
---

<img src="/blog/images/dmeasy.webp" alt="DMEasy case render" />

A pager that anyone can trigger is useless. I want a digital alert receiver that only responds to its own base station, so nobody can flood the person carrying it with false alarms. DMEasy is the receiver and sender I build with Christian Girbardt from February to May 2026.

## February: parts and split

On 2 February Christian gets the IR sender and receiver examples running while I research parts, write the cost list and start the protocol log. On 9 February I email the shopping list for a vibration motor, an IR LED and a 38 kHz receiver. The email gets withdrawn because the school already has the parts. Christian starts the circuit diagram and the menu plan, and I take the program.

## March: a real device on the table

On 9 March we photograph a real DME for the documentation. It is robust, sealed, has four buttons, a backlit LCD and a clip. We split the critical work, Christian finishes the circuit and menu plans, and I start writing code.

On 16 March Christian builds the breadboard prototype while I finish most of the program. The first working version sends messages, encrypts them with AES-128, protects against replay with a transaction number, drives a buzzer and LED and shows the text on an LCD.

## April: making it secure

On 13 April I debug on real hardware until the program runs, and Christian starts the OnShape case. The sender builds a packet from an incrementing TAN, the message and a CRC, then encrypts the whole thing.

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

The receiver decodes edges in a `CHANGE` interrupt, which keeps the display and menu responsive while a message arrives. The AES routines start from generated code that I modify. The rest I write myself.

## May: finishing at home

On 11 May we finish the OnShape plan. Time is short, so I take the receiver home. On 12 May I solder the daughter board, print and fit the case, assemble and test the device, and add the settings menu. It offers four warning modes: normal, incremental, harmonic and silent, plus LCD backlight on or off. I raise the maximum message length and tune the IR threshold for longer range.

One issue stays open in both sketches: the TAN counter lives in RAM. Power cycling the receiver resets it. More transmit power or LoRa and asymmetric keys are ideas for later.

## Links

- [Receiver code](https://pastebin.com/gbNP1Saw)
- [Sender code](https://pastebin.com/CTCx07xx)
- [Case on OnShape](https://cad.onshape.com/documents/ad4f84d5cbf4292a7e3808d5/w/a82a47e42d9acc55a2fd2f62/e/1d5589bff3499c15e7af7052)

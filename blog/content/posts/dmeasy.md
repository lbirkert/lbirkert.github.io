---
title: "DMEasy"
date: 2026-05-12
category: "Embedded systems"
summary: "A digital pager with encrypted infrared messages and a 3D printed case."
---

<img src="/blog/images/dmeasy.webp" alt="DMEasy case render" />

I want a digital pager that alerts a person without letting anyone trigger it from outside. DMEasy is the receiver and base station I build with Christian Girbardt as a school project. The real devices call firefighters, so authentication matters more than the beep.

## Requirements

The receiver has to alert the user, check that a message is real and reject repeated messages. Resistance to jamming and decent range are nice to have.

## Transport

Messages travel over infrared. I skip the usual carrier modulation and send a plain on/off signal with Manchester encoding. The receiver decodes it in an interrupt handler, so the main loop keeps running the display, the buttons and the alarm. That matters when a message arrives while the menu is open.

## Security

Each message carries a transaction number. The receiver remembers which numbers it has seen and drops any repeat or out of order packet. The payload, including a CRC and the transaction number, is encrypted with AES-128. Without the key an attacker cannot read the message, forge a valid checksum or brute force a packet that the receiver accepts. I write most of the code myself, with the AES routines starting from a generated version that I modify.

## The device

The prototype starts on a breadboard and ends in a 3D printed case designed in OnShape. An LCD with four buttons handles setup. I pick one of four alarm modes: a constant tone, a rising tone, an exponentially rising tone or silence. Backlight is configurable, and a vibration motor is wired in.

After the first range tests I raise the message length limit and adjust the IR receiver threshold. The finished receiver fits together from a main board and a daughter board I solder at home.

## What I add next

More transmit power or LoRa would help with range. Asymmetric keys would remove the shared secret from every receiver. Logging and a network of receivers are also possible.

## Links

- [Receiver code](https://pastebin.com/gbNP1Saw)
- [Sender code](https://pastebin.com/CTCx07xx)
- [Case on OnShape](https://cad.onshape.com/documents/ad4f84d5cbf4292a7e3808d5/w/a82a47e42d9acc55a2fd2f62/e/1d5589bff3499c15e7af7052)

---
title: "DMEasy"
date: 2026-05-12
category: "Embedded systems"
summary: "A digital pager with encrypted infrared messages and a 3D printed case."
---

DMEasy is a digital message receiver and base station I built with Christian Girbardt as a school project in 2026. A real DME alerts people like firefighters, so the interesting part was not making a beeper. It was making sure nobody could trigger one from outside.

<img src="/blog/images/dmeasy.webp" alt="DMEasy enclosure" />

## Requirements

The receiver has to alert the user, check that a message is authentic and reject replayed messages. Resistance to jamming and decent range were nice to have.

## Transport

Messages travel over infrared. Instead of the usual carrier modulation we used a plain on/off signal with Manchester encoding. The receiver decodes it in an interrupt handler, so the main loop stays free for the display, buttons and alarm output. That matters when a message arrives while the menu is open.

## Security

Each message carries a transaction number. The receiver remembers which numbers it has seen and drops anything repeated or out of order, which stops replay attacks. The payload, including a CRC and the transaction number, is encrypted with AES-128. An attacker cannot read the message, forge a valid checksum or brute force their way to a packet that the receiver accepts without the key. I wrote most of the code myself, with the AES routines starting from a generated version that I modified.

## The device

The prototype started on a breadboard and ended in a 3D printed case designed in OnShape. An LCD with four buttons handles setup. You can pick one of four alarm modes: a constant tone, a rising tone, an exponentially rising tone or silence. LCD backlight is also configurable, and a vibration motor is wired in.

We raised the message length limit and adjusted the IR receiver threshold after the first range tests. The finished receiver fits together from a main board and a small daughter board I soldered at home.

## What is next

More transmit power or LoRa would help with range. Asymmetric keys would remove the shared secret from every receiver. Logging, redundant receivers and a network of devices are all possible follow-ups. The code for sender and receiver is linked from the project protocol, and the case revisions are in OnShape.

## Links

- [Receiver code](https://pastebin.com/gbNP1Saw)
- [Sender code](https://pastebin.com/CTCx07xx)
- [Case on OnShape](https://cad.onshape.com/documents/ad4f84d5cbf4292a7e3808d5/w/a82a47e42d9acc55a2fd2f62/e/1d5589bff3499c15e7af7052)

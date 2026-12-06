---
title: "DMEasy - Building a Secure Pager with Encryption and TAN"
date: 2026-05-12
category: "Embedded systems"
summary: "A digital pager with encrypted infrared messages and a 3D-printed case."
---

Pagers used in firefighting are critical infrastructure and must be robust against all kinds of attacks. This poses an interesting engineering question: How can we secure such a system?

My friend Christian (a real firefighter) and I decided to build our own pager that only responds to its own base station. This prevents anyone from flooding the person carrying it with false alarms. The project was part of an assignment under the topic "Build something that communicates over IR".

<img src="/blog/images/dmeasy-case.webp" alt="Finished orange DMEasy case with display and buttons" />

## Requirements

Christian owns a real DME. We examined it to collect requirements for our own pager.

- The pager needs to alarm the holder both visually and audibly.
- Communication must be error-tolerant. Random data must not trigger an alarm.
- The authenticity of messages must be checked by the pager.
- Alarms must not be replayable by a third party.
- Resistance to jamming and decent transmission range are nice to have.

My job was mainly to design and implement the fault-tolerant communication logic for this project.

## Encrypting Messages

First, we needed a way to ensure that only our own base station could send valid messages. For this, we used AES-128 encryption in CBC mode.

AES is a symmetric encryption algorithm, meaning that both the sender and receiver share the same secret key. The sender encrypts the message, while the receiver decrypts it using that key.

We also use PKCS#7 padding because AES operates on blocks of 16 bytes.

In our implementation, encryption also acts as a basic authenticity check: a message must decrypt into a valid payload using the shared key. Combined with the CRC check described below, this makes it very unlikely that random transmissions will be accepted.

The receiver decrypts incoming messages using the following code:

```cpp
CBC<AES128> cbc;
cbc.setKey(key, sizeof(key));
cbc.setIV(iv, 16);

cbc.decrypt(
    decryptedPaddedText,
    cipherText,
    cipherTextLen
);
```

The sender performs the corresponding encryption operation.

## Validating Messages

There was still one problem: random data could potentially decrypt into arbitrary bytes. We did not want such data to produce cryptic messages on the display or trigger an alarm.

To prevent this, we added a CRC32 checksum of the message content before encrypting it.

The receiver calculates the CRC32 again after decryption and compares it with the transmitted checksum. If they do not match, the message is rejected.

We use the polynomial `0xEDB88320` for our CRC32 implementation:

```cpp
uint32_t crc32(const uint8_t *data, size_t length)
{
    uint32_t crc = 0xFFFFFFFF;

    for (size_t i = 0; i < length; i++)
    {
        crc ^= data[i];

        for (uint8_t j = 0; j < 8; j++)
        {
            if (crc & 1)
                crc = (crc >> 1) ^ 0xEDB88320;
            else
                crc >>= 1;
        }
    }

    return ~crc;
}
```

The message and its CRC are then encrypted together. This way, random data is very unlikely to pass both decryption and checksum validation.

```mermaid
flowchart TD
    A["Message"] --> B["Calculate CRC32"]
    B --> C["Append CRC32"]
    C --> D["AES-128-CBC Encryption"]
    D --> E["IR Transmission"]
    E --> F["Decryption"]
    F --> G["Calculate CRC32"]
    G --> H{"Checksums match?"}
    H -->|Yes| I["Accept payload"]
    H -->|No| J["Reject message"]
```

## Adding a TAN Counter

One flaw remained: an attacker could record a valid message and replay it later. Since the encrypted message and CRC are still valid, the pager would accept it again. This would allow someone to flood the pager with previously recorded alarms.

To prevent this, we added a TAN (Transaction Number) counter.

The sender increments its TAN for every new message and includes it in the plaintext before encryption.

The resulting message layout looks like this:

```mermaid
flowchart TD
    A["TAN — 4 bytes"] --> B["Message — variable length"]
    B --> C["CRC32 — 4 bytes"]
    C --> D["PKCS#7 Padding"]
    D --> E["AES-128-CBC Encryption"]
    E --> F["Encrypted payload"]
```

The receiver maintains its own TAN counter. After decrypting and validating the CRC, it checks whether the received TAN is greater than its local counter.

- If the received TAN is smaller than or equal to the local counter, the message is rejected.
- If it is greater, the message is accepted and the local counter is updated.

This ensures that previously received messages cannot trigger another alarm.

The relevant receiver code looks like this:

```cpp
uint32_t packet_tan;

memcpy(
    &packet_tan,
    plain_payload,
    sizeof(packet_tan)
);

if (packet_tan <= tan_counter) {
    // Reject old or replayed message
    return;
}

tan_counter = packet_tan;
```

One limitation remains: the TAN counter is currently stored in RAM. Therefore, it resets when the pager loses power or restarts. Persistent storage would be needed to prevent replay attacks across restarts.

## Robust Transmission

We used Manchester encoding to make the IR transmission more robust.

Manchester encoding represents every bit using two signal halves. In our implementation:

- A logical `0` is represented by LOW-to-HIGH.
- A logical `1` is represented by HIGH-to-LOW.

This guarantees a transition in the middle of every bit, making it easier for the receiver to synchronize with the sender.

For example, the bit sequence `01001` looks like this:

```mermaid
xychart-beta
    title "Manchester Encoding — 01001"
    x-axis ["0a", "0b", "1a", "1b", "2a", "2b", "3a", "3b", "4a", "4b"]
    y-axis "Signal level" 0 --> 1
    line [0, 1, 1, 0, 0, 1, 0, 1, 1, 0]
```

We configured the receiver for a bit rate of 60 bits per second:

```cpp
#define BIT_RATE 60

#define HALF_BIT_US (1000000 / (BIT_RATE * 2))
#define FULL_BIT_US (1000000 / BIT_RATE)
#define TOLERANCE 5000
```

**Using interrupts**

We also use hardware interrupts to receive the IR signal. Instead of constantly polling the receiver pin, an interrupt is triggered whenever its state changes.

```cpp
attachInterrupt(
    digitalPinToInterrupt(PIN_IR_RECV),
    handleEdge,
    CHANGE
);
```

The interrupt handler measures the time between signal transitions and passes the received half-bits to the Manchester decoder.

```cpp
void processHalfBit(bool level)
{
    if (!halfBit)
    {
        firstHalf = level;
        halfBit = true;
        return;
    }

    halfBit = false;

    bool bit;

    if (firstHalf == LOW && level == HIGH)
        bit = 0;
    else if (firstHalf == HIGH && level == LOW)
        bit = 1;
    else
        return;

    processBit(bit);
}
```

Once eight bits have been received, they are combined into a byte.

Using interrupts allows us to receive data independently of the regular UI update loop. This means we can keep updating the display and handling user input while waiting for incoming messages.

## Receiver Algorithm

Finally, we combined all these components to build the actual receiver.

The processing pipeline looks like this:

```mermaid
flowchart TD
    A["IR Signal"] --> B["Manchester Decoder"]
    B --> C["Packet Reconstruction"]
    C --> D["AES Decryption"]
    D --> E["CRC32 Validation"]
    E --> F{"CRC valid?"}
    F -->|No| X["Reject"]
    F -->|Yes| G["TAN Validation"]
    G --> H{"TAN is newer?"}
    H -->|No| X
    H -->|Yes| I["Update TAN Counter"]
    I --> J["Display Message"]
    J --> K["Trigger Alarm"]
```
## Enclosure & Assembly 

We designed the enclosure using Onshape and 3D-printed it in orange. It houses the LCD, buttons, and all the electronics.

We also soldered a small daughterboard for the buttons, LED, and piezo speaker to keep the wiring organized.

<img src="/blog/images/dmeasy.webp" alt="DMEasy case render" />

To make the device independently usable, we integrated a power bank directly into the case. This saved us from having to design a custom battery circuit, which would have taken too much time for this project.

<img src="/blog/images/dmeasy-field-detail.webp" alt="Field detail from the DMEasy archive" />

## Finishing Touches

We also implemented a settings menu with several options.

The pager supports four warning modes:

- **Normal:** Standard alarm tone.
- **Incremental:** Alarm frequency increases in linear steps.
- **Harmonic:** Alarm frequency increases exponentially.
- **Silent:** No audible alarm.

Additionally, the LCD backlight can be switched on or off.

We also calibrated the receiver threshold to achieve the maximum possible transmission range. Finally, we increased the maximum supported message length to allow longer messages to be transmitted.

## Remaining Issues

While the project went very smoothly and we were happy with the results, our pager is still impractical for real firefighters for several reasons:

- The device is too large to fit comfortably into a pocket.
- The enclosure is not sufficiently resistant to dust or water.
- Battery life is too short due to relatively high power consumption.
- IR is impractical for long-distance transmission.
- Encryption is symmetric. Stealing a single pager could expose the shared secret key and compromise other devices.
- The TAN counter resets when the pager is power-cycled, allowing previously recorded messages to potentially be replayed.

Despite these limitations, we successfully built a functional digital pager with encrypted IR communication, message validation, replay protection, and a custom 3D-printed enclosure.

## Links

- [Receiver code](https://pastebin.com/gbNP1Saw)
- [Sender code](https://pastebin.com/CTCx07xx)
- [Case on OnShape](https://cad.onshape.com/documents/ad4f84d5cbf4292a7e3808d5/w/a82a47e42d9acc55a2fd2f62/e/1d5589bff3499c15e7af7052)

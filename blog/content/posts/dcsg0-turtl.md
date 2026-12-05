---
title: "DCSG0_TURTL"
date: 2024-02-15
category: "Arduino library"
summary: "The Arduino library behind the DCS G0 vehicles: radio, navigation, gyro, logging and flash."
---

DCSG0_TURTL is the Arduino library I wrote for the vehicles in the DCS project. It gives the rest of the team a small set of interfaces instead of having every sketch talk directly to the radio and sensors.

The library is split into five parts. `comm` wraps RF24 and RF24Network and holds the local and remote node addresses. `navg` handles wheel speed, motor power, encoder history and the vehicle's estimated x, y and heading. It also keeps a configurable speed table for each wheel. `gyro` reads an MPU6050. `flsh` exposes the SPI flash used for logging, and `logg` provides leveled log output that can be flushed to flash or serial.

Two examples show the intended use. `Drehzahlkorrektur` initializes the flash and navigation systems, sets both wheels to a target speed and prints the measured speeds. `Drive` adds the radio, receives a small struct with left and right wheel speeds from the network and applies them. The `diagrams` folder holds the sketches used to tune wheel speed and plot position error, each with a Python script next to the Arduino file.

It is version 0.0.1 and it was never published to the Arduino library index. For our prototype it was enough: radio control, dead reckoning and logging in one place. The mechanical design and the research paper are in the DCS write-up.

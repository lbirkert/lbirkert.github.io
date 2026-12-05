---
title: "Distributed Carrying System"
date: 2024-02-01
category: "Robotics"
summary: "A school robot built to carry loads alone or together, with its own Arduino library."
---

DCS was a Jugend forscht project by Lucas Birkert, Tu-Phong Le and Finn Drescher. The idea is a cluster of units that can move on their own or couple into one larger carrier.

## The question

Warehouse logistics rewards systems that scale without buying a new central controller for every extra vehicle. We wanted to know whether one radio network could coordinate the whole cluster. The answer shaped the architecture: a 2.4 GHz mesh using nRF24L01 modules, with peers talking to each other instead of through a master.

## A unit

Each unit runs on an Arduino UNO. Navigation uses wheel rotation counters, an MPU-6000 gyroscope and HC-SR04 ultrasonic sensors for obstacles. The same measurements feed lane correction, so the vehicle can hold its path when the ground or surroundings change.

The chassis was designed in OnShape. Most parts are 2.5D milled from wood, with a few 3D printed pieces where the geometry required it. That kept the build cheap and stiff enough to test coupling.

## Firmware

I wrote an Arduino library called DCSG0_TURTL for the vehicles. It hides the wiring behind a few interfaces: `comm` wraps RF24 and RF24Network, `navg` handles wheel speed, motor power, encoder history and the estimated position, `gyro` reads the MPU6050, and `flsh` and `logg` write logs to SPI flash.

Two examples came with it. `Drehzahlkorrektur` sets both wheels to a target speed and prints what the encoders measure. `Drive` receives a small struct with left and right wheel speeds over the mesh and applies it. A `diagrams` folder holds the sketches used to tune wheel speed and plot position error, each with a Python script next to the Arduino file.

## Status

At the time of the written paper, one unit was assembled and mobile. The radio link and full navigation sensor set were still being integrated, and building a second unit for coupling tests was the next milestone. The paper and OnShape drawing are in the archive. This is a prototype, not a finished product, but it is the most complete hardware project I worked on as a team.

## Links

- [Firmware source](https://github.com/lbirkert/DCSG0_TURTL)

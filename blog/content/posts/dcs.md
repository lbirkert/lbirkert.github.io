---
title: "Distributed Carrying System"
date: 2024-02-01
category: "Robotics"
summary: "A school robot that carries loads alone or coupled to another unit, and the library behind it."
---

<img src="/blog/images/dcs.webp" alt="DCS G0 unit seen from above" />

I start with one question: can a group of small robots coordinate over a single radio network and carry a load together? DCS is my answer. It is a school project I work on with Tu-Phong Le and Finn Drescher.

## The body

The unit turns in place and drives forward. I leave out reverse driving because there is no sensor at the back. The body is round, so its outline stays the same while it turns, and the load tray stays still while the chassis rotates. That detail matters when I couple two units.

Most parts are milled from wood in 2.5D, with a few 3D printed pieces where the shape needs it. An Arduino UNO controls everything.

## How I know where it is

Three sensor groups feed the navigation. Wheel sensors count rotations, a gyro measures heading, and ultrasound sensors look for obstacles. The controller uses the wheel data to keep both motors at the same speed and corrects the path when the gyro or ultrasound readings disagree with the estimate.

{{< mermaid >}}
flowchart LR
  W[Wheel sensors] --> N[Navigation]
  G[Gyro] --> N
  U[Ultrasound] --> N
  N --> M[Motor correction]
  N --> L[Logging]
{{< /mermaid >}}

For dead reckoning I use the standard differential drive equations. `R` is the wheel radius, `L` is the distance between the wheels, and `wL` and `wR` are the angular speeds of the two wheels.

```
x_dot = R / 2 * (wL + wR) * cos(theta)
y_dot = R / 2 * (wL + wR) * sin(theta)
theta_dot = R / L * (wL - wR)
```

To check the estimate I put ArUco markers on the floor and on the vehicle. A camera records the run, and I compare the measured path with the path the software calculates.

<img src="/blog/images/dcs-tracking.webp" alt="Camera setup with ArUco markers used to track the robot" />

## The firmware

I write an Arduino library called DCSG0_TURTL so the rest of the team does not have to touch the wiring. `comm` wraps RF24 and RF24Network. `navg` holds wheel speed, motor power, encoder history and the estimated position. `gyro` reads the MPU6050. `flsh` and `logg` write messages to SPI flash.

Two examples come with it. `Drehzahlkorrektur` sets both wheels to a target speed and prints what the encoders measure. `Drive` receives left and right wheel speeds over the mesh and applies them.

## Logging

Every log message has a scope such as `COMM` or `NAVG`, a level, a timestamp and a short description. I send the messages over serial USB and write them into a ring buffer on an 8 MByte flash chip. Older messages make room for new ones.

<img src="/blog/images/dcs-flash.webp" alt="Hand drawn diagram of the flash memory layout" />

The drawing splits the flash into a logging section and a cache section. The cache holds data that is too large for the Arduino RAM, such as measurement buffers. When I need the log, I read the newest messages back over serial USB.

## Status

At this point one unit is assembled and mobile. The radio link and the full navigation sensor set still need work, and a second unit is the next step before I can test coupling. The written paper, the analysis and the OnShape drawing are in the archive.

## Links

- [Firmware source](https://github.com/lbirkert/DCSG0_TURTL)

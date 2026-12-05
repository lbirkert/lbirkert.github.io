---
title: "Distributed Carrying System"
date: 2024-02-01
category: "Robotics"
summary: "A school robot that carries loads alone or coupled to another unit, and the library behind it."
---

<img src="/blog/images/dcs.webp" alt="DCS G0 unit seen from above" />

I want to know whether a group of small robots can coordinate over one radio network and carry a load together. DCS is the school project where Tu-Phong Le, Finn Drescher and I work on that question. It starts as a specification and ends with one driving unit and a library that the rest of the team can use.

## November 2023: writing the rules first

The G0 documentation from 15 November 2023 defines the vocabulary before any code exists. A DCS unit is one robot. A group is a colony. The first generation has to move, carry a load and sense its surroundings. Coupling, batteries and remote control sit one level lower, and logging, a hardware stop and a warning light are nice to have.

The body is round on purpose. The unit turns in place, so a round outline does not change while it rotates and the navigation sensors always face forward. The load tray is mounted so it stays still while the chassis turns. That is the detail that makes coupling possible later.

## February 2024: measuring motors

The firmware repository starts with measurement sketches, not with a library. `kekw.ino` carries the version string `E17-02-2024`. It steps motor power from 10 to 255 and prints power and speed for each wheel. Two days later the sketches `pw_sp`, `sp_err` and `dzk` appear with matching Python plotters that read the serial stream.

The correction that comes out of those runs is simple. A lookup table maps a wanted speed to a PWM value for each wheel.

```cpp
  // Power correction (DZK)
  navg_l_pw = copysign(navg_cf_get(&navg_l_cf, abs(navg_l)), navg_l);
  navg_r_pw = copysign(navg_cf_get(&navg_r_cf, abs(navg_r)), navg_r);
```

On 29 February I publish everything as one initial commit. The library is split into `comm`, `navg`, `gyro`, `flsh` and `logg`. The file `DCSG0_TURTL.h` pulls them together.

## Navigation and tracking

I use wheel sensors, a gyro and ultrasound sensors. The wheel data keeps both motors at the same speed, and the gyro and ultrasound readings correct the path when they disagree with the estimate.

{{< mermaid >}}
flowchart LR
  W[Wheel sensors] --> N[Navigation]
  G[Gyro] --> N
  U[Ultrasound] --> N
  N --> M[Motor correction]
  N --> L[Logging]
{{< /mermaid >}}

For dead reckoning I integrate the differential drive equations. `R` is the wheel radius, `L` the distance between the wheels, and `wL` and `wR` the angular speeds.

```
x_dot = R / 2 * (wL + wR) * cos(theta)
y_dot = R / 2 * (wL + wR) * sin(theta)
theta_dot = R / L * (wL - wR)
```

To check the estimate I place ArUco markers on the floor and on the vehicle. A camera records the run, and I compare the measured path with the path the software calculates.

<img src="/blog/images/dcs-tracking.webp" alt="Camera setup with ArUco markers used to track the robot" />

## Logging

Every message has a scope such as `COMM` or `NAVG`, a level, a timestamp and a short description. I send messages over serial USB and write them into a ring buffer on an 8 MByte flash chip. Old messages make room for new ones.

<img src="/blog/images/dcs-flash.webp" alt="Hand drawn diagram of the flash memory layout" />

The drawing splits the flash into a logging section and a cache section. The cache holds data that is too large for the Arduino RAM. The flash write code still has a TODO about an underflow, which is the kind of thing you notice after the first long run.

## Where it stops

The written paper describes one assembled and mobile unit. The radio link and full navigation sensor set still need work, and a second unit is the next step before I can test coupling. The written paper, the analysis and the OnShape drawing are in the archive.

## Links

- [Firmware source](https://github.com/lbirkert/DCSG0_TURTL)

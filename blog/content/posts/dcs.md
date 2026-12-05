---
title: "DCS"
date: 2024-02-01
category: "Robotics"
summary: "A cluster of small autonomous vehicles that can carry loads together."
---

DCS, the Distributed Carrying System, was a Jugend forscht project by Lucas Birkert, Tu-Phong Le and Finn Drescher. The idea is a cluster of units that can move on their own or couple into one larger carrier.

## The question

Warehouse logistics rewards systems that scale without buying a new central controller for every extra vehicle. We wanted to know whether one radio network could coordinate the whole cluster. The answer shaped the architecture: a 2.4 GHz mesh using nRF24L01 modules, with peers talking to each other instead of through a master.

## A unit

Each unit runs on an Arduino UNO. Navigation uses wheel rotation counters, an MPU-6000 gyroscope and HC-SR04 ultrasonic sensors for obstacles. The same measurements feed lane correction, so the vehicle can hold its path when the ground or surroundings change.

The chassis was designed in OnShape. Most parts are 2.5D milled from wood, with a few 3D printed pieces where the geometry required it. That kept the build cheap and stiff enough to test coupling.

## Status

At the time of the written paper, one unit was assembled and mobile. The radio link and full navigation sensor set were still being integrated, and building a second unit for coupling tests was the next milestone. The paper and OnShape drawing are in the archive. The firmware is a separate Arduino library, [DCSG0_TURTL](/blog/posts/dcsg0-turtl/), which handles radio, navigation, gyro and logging. This one is a prototype, not a finished product, but it is the most complete hardware project I worked on as a team.

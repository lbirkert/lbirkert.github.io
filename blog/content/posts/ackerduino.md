---
title: "Ackerduino"
date: 2025-07-01
category: "IoT"
summary: "Cheap soil monitoring stations that share measurements over a mesh network."
---

Ackerduino is an IoT measurement system for soil and climate data. It came out of the Schüler-Ingenieur-Akademie 2025 and is meant to make local differences in a field visible over time.

<img src="/blog/images/ackerduino.webp" alt="Ackerduino station renders" />

## Hardware

Each station is a Wemos D1 Mini with an ESP8266. The sensors are a DS18B20 temperature sensor in an IP68 stainless steel housing and a capacitive soil moisture sensor. Capacitive sensing avoids the corrosion problems of resistive probes. I skipped pH and conductivity sensors because they were too expensive for this build.

A station has three physical parts. The foot holds the sensors in the soil, the head holds the controller and three AA batteries, and a piece of PVC pipe connects them. Keeping the head above the crop improves the WiFi link and makes the station easier to see before a tractor runs over it.

## Communication and timing

Stations use painlessMesh. Messages hop from node to node until they reach the master, which stores everything on an SD card. One of the nodes is also a sensor.

The power budget drives the whole firmware. A station sleeps most of the time in deep sleep, wakes to take a reading, writes it to RTC memory, and goes back to sleep. After a set number of readings it joins the mesh for an exchange window, sends the batch to the master and receives a new capture instruction. That instruction carries the measurement interval, the number of readings per batch, the exchange window and a timestamp, so timing can be changed centrally.

All stations have to wake within the same exchange window. Sleep time is corrected by subtracting the time spent measuring. A station that misses the window waits for the next one, usually 10 to 20 minutes later.

## Field tests

The first run lasted about 50 hours with two stations, one in full sun and one in half shade, measuring every 30 seconds and exchanging every 20 readings. Both temperature curves bottomed out around 05:45 at roughly 14.5 C and peaked around 15:30. The sunny station reached 27.5 C, the shaded one 23 C. The gap closes overnight, which is what you would expect.

The moisture sensors were not calibrated in that run, so their voltages are not comparable between stations. The trend still lines up with temperature: warmer soil means less water. A second run with three stations got about 16 hours before the master ran out of power. We tried a two point calibration but learned that sensor depth, air gaps and soil compaction matter more than the calibration values.

## Runtime

I measured current with a CASSY unit in series with the battery pack. Deep sleep drew about 7 mA, reading the sensors about 25 mA and sending data about 87 mA. A reading took 2 seconds and an exchange about 15 seconds. With three AA cells at 1900 mAh, one 20 measurement period uses about 1.7 mAh, which works out to roughly 186 hours, or 7.8 days.

That is fine for a prototype and too short for long term field data. The next version should drop development boards, switch the sensors off outside of measurements, add a solar cell, increase the measurement interval and use a custom PCB with protected cables.

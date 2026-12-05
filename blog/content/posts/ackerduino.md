---
title: "Ackerduino"
date: 2025-07-01
category: "IoT"
summary: "Cheap soil monitoring stations that share measurements over a mesh network."
---

<img src="/blog/images/ackerduino.png" alt="Ackerduino station renders" />

I begin with a field and a question: what changes in the soil from one spot to another? Ackerduino is a low cost measurement system that answers it. It comes out of the Schüler-Ingenieur-Akademie 2025.

## The hardware

Each station is a Wemos D1 Mini with an ESP8266. I use a DS18B20 temperature sensor in an IP68 steel housing and a capacitive moisture sensor. The capacitive probe avoids the corrosion I get with resistive ones. I leave out pH and conductivity sensors because they cost too much for this build.

A station has three parts. The foot holds the sensors in the soil. The head holds the controller and three AA batteries. A PVC pipe connects them. Keeping the head above the crop improves the WiFi link and makes the station easier to see before a tractor reaches it.

## Timing and mesh

I use painlessMesh. Messages hop from node to node until they reach the master, which stores everything on an SD card. One of the nodes also takes readings.

The firmware follows a strict cycle because power is limited. A station sleeps in deep sleep, wakes to read the sensors, writes the values to RTC memory and sleeps again. After a set number of readings it joins the mesh for an exchange window, sends the batch and receives a new capture instruction. That instruction carries the measurement interval, the batch size, the exchange window and a timestamp, so I can change timing from the master.

Every station has to wake inside the same exchange window. I subtract the time spent measuring from the planned sleep time. A station that misses the window waits for the next one, usually 10 to 20 minutes later.

## Field runs

My first run lasts about 50 hours with two stations, one in full sun and one in half shade, measuring every 30 seconds and exchanging every 20 readings. Both temperature curves bottom out around 05:45 at roughly 14.5 C and peak around 15:30. The sunny station reaches 27.5 C, the shaded one 23 C. Overnight the gap closes.

The moisture sensors are not calibrated, so I do not compare absolute values between stations. The trend still lines up with temperature: warmer soil means less water. A second run with three stations reaches about 16 hours before the master runs out of power. I try a two point calibration there and learn that depth, air gaps and soil compaction matter more than the calibration constants.

## Runtime

I measure current with a CASSY unit in series with the battery pack. Deep sleep draws about 7 mA, reading the sensors about 25 mA and sending data about 87 mA. A reading takes 2 seconds and an exchange about 15 seconds. With three AA cells at 1900 mAh, one period of 20 measurements uses about 1.7 mAh, which gives roughly 186 hours or 7.8 days.

That is fine for a prototype. For long term field data I need a custom board, switched off sensors, a solar cell and longer intervals.

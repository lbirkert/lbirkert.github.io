---
title: "Ackerduino"
date: 2025-07-01
category: "IoT"
summary: "Cheap soil monitoring stations that share measurements over a mesh network."
---

<img src="/blog/images/ackerduino.webp" alt="Ackerduino stations in the field" />

A whole field rarely has the same soil everywhere. You may think one sensor can speak for all of it, but actually that view wastes water and hides local differences. Ackerduino is a low cost sensor network that asks what changes in the soil from one spot to another.

## Starting with the station

Now let's put together the hardware. Each station is a Wemos D1 Mini with an ESP8266 and painlessMesh for the radio. A DS18B20 in an IP68 steel housing measures temperature, and a capacitive probe measures moisture. pH and conductivity sensors cost too much for this build, so they stay out.

The physical design has three parts. The foot holds the sensors in the soil, the head holds the controller and three AA cells, and a PVC pipe connects them. The higher head improves WiFi and makes the station easier to see before a tractor reaches it.

<img src="/blog/images/ackerduino-unit.webp" alt="Diagram of an Ackerduino unit with head, pipe and sensors" />

<img src="/blog/images/ackerduino-master-internals.webp" alt="Ackerduino master electronics and batteries inside the case" />

In KiCad the schematic covers both slave and master, with the Wemos, DS18B20, two moisture sensors, an SD card reader, a 3.3 V regulator and the battery connections. The master also takes readings. Several PCB revisions lead up to that schematic, which is normal for a board that has to survive outdoors.

## Designing the timing model

The duty cycle follows from the hardware. The station spends most of its time in deep sleep. It wakes, reads the sensors into RTC memory, which survives sleep, and sleeps again. After a set number of readings it joins the mesh for an exchange window, sends the batch to the master and receives a new capture instruction. That instruction carries the measurement interval, the batch size, the exchange window and a timestamp.

<img src="/blog/images/ackerduino-states.webp" alt="State diagram showing capture, deep sleep and exchange modes" />

```c
start = micros();
read_sensors_into_RTC_memory();
if (++capture_count == CAPTURES_PER_EXCHANGE) {
  mesh_start(); send_buffered_values_to_master();
  wait_for_master_sleep_request(5000);       // 5 s added for the 3rd node
  sleep_us = planned_sleep - (micros() - start);
} else sleep_us = planned_sleep - (micros() - start);
ESP.deepSleep(sleep_us);
```

Every station has to wake inside the same exchange window. Subtracting the time already spent keeps them together. A station that misses the window waits for the next one, usually 10 to 20 minutes later. Adding a third station exposes a delay in the sleep request, so a five second wait goes in before the common sleep. Failed One-Wire reads get up to five retries.

## Reading the field data

Putting the runs together we get a clear picture. Two stations go into the field, one in full sun and one in half shade, with 30 second intervals and an exchange every 20 readings. The run lasts about 50 hours.

<img src="/blog/images/ackerduino-station.webp" alt="Ackerduino station in a protective bag in the field" />

<img src="/blog/images/ackerduino-temp.webp" alt="Temperature curves from the first field run" />

Both curves bottom out near 05:45 at roughly 14.5 C and peak around 15:30. The sunny station reaches 27.5 C, the shaded one 23 C. The moisture sensors are not calibrated, so the absolute values do not compare. The trend does: warmer soil means less water. This shows that local conditions are measurable even with cheap parts.

A run with three stations reveals the next set of problems. The master runs out of power after about 16 hours. A two point calibration cannot compensate for depth, air gaps and compaction. One station shows a sharp moisture drop, traced to weak batteries pulling the sensor supply below 3.3 V.

## Budgeting the runtime

The power budget comes next. A CASSY unit in series with the battery pack measures about 7 mA in sleep, 25 mA while reading and 87 mA while sending. Reading takes 2 seconds and sending 15.

```python
Q = 87*15 + 25*40 + 7*545          # mA*s = 6120 mAs = 1.7 mAh
periods = 1900 / 1.7               # ~1118
runtime_h = periods * 20 * 30 / 3600  # ~186 h ~ 7.8 d
```

That gives roughly 7.8 days. Good enough for a prototype, short for climate data. The next version needs a custom low power board, switched off sensors, solar, longer intervals and a wireless readout.

---
title: "Ackerduino"
date: 2025-07-01
category: "IoT"
summary: "Cheap soil monitoring stations that share measurements over a mesh network."
---

<img src="/blog/images/ackerduino.webp" alt="Ackerduino stations in the field" />

A whole field rarely has the same soil everywhere. Treating it as one uniform area wastes water and hides local differences. Ackerduino asks a simple question: what changes in the soil from one spot to another? The project builds a low cost sensor network that answers it. It comes out of the Schüler-Ingenieur-Akademie 2025.

## Starting with the station

Let's begin with the hardware. Each station is a Wemos D1 Mini with an ESP8266 and painlessMesh for the radio. A DS18B20 in an IP68 steel housing measures temperature, and a capacitive probe measures moisture. pH and conductivity sensors cost too much for this build, so they stay out.

The physical design has three parts. The foot holds the sensors in the soil, the head holds the controller and three AA cells, and a PVC pipe connects them. The higher head improves WiFi and makes the station easier to see before a tractor reaches it.

<img src="/blog/images/ackerduino-unit.webp" alt="Diagram of an Ackerduino unit with head, pipe and sensors" />

In KiCad the first PCB appears on 14 June 2025. Ten backups follow over 14 to 17 June, the custom symbol library lands on 16 June, and the schematic is finalized and exported on 17 June. It covers both slave and master, with the Wemos, DS18B20, two moisture sensors, an SD card reader, a 3.3 V regulator and the battery connections. The master also takes readings.

## The timing model

Next step is the duty cycle. The station spends most of its time in deep sleep. It wakes, reads the sensors into RTC memory, which survives sleep, and sleeps again. After a set number of readings it joins the mesh for an exchange window, sends the batch to the master and receives a new capture instruction. That instruction carries the measurement interval, the batch size, the exchange window and a timestamp.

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

## What the field runs show

On 20 June at 13:10 the first run starts with two stations, one in full sun and one in half shade. It lasts about 50 hours with 30 second intervals and an exchange every 20 readings.

<img src="/blog/images/ackerduino-temp.webp" alt="Temperature curves from the first field run" />

Both curves bottom out near 05:45 at roughly 14.5 C and peak around 15:30. The sunny station reaches 27.5 C, the shaded one 23 C. The moisture sensors are not calibrated, so the absolute values do not compare. The trend does: warmer soil means less water. This shows that local conditions are measurable even with cheap parts.

A second run with three stations ends after about 16 hours because the master runs out of power. A two point calibration attempts to fix the moisture values, but depth, air gaps and compaction matter more than the constants. Unit 1 shows a sharp drop after 40,000 seconds, traced to weak batteries pulling the sensor supply below 3.3 V.

## Runtime

Let's put numbers on the power budget. A CASSY unit in series with the battery pack measures about 7 mA in sleep, 25 mA while reading and 87 mA while sending. Reading takes 2 seconds and sending 15.

```python
Q = 87*15 + 25*40 + 7*545          # mA*s = 6120 mAs = 1.7 mAh
periods = 1900 / 1.7               # ~1118
runtime_h = periods * 20 * 30 / 3600  # ~186 h ~ 7.8 d
```

That gives roughly 7.8 days. Good enough for a prototype, short for climate data. The next version needs a custom low power board, switched off sensors, solar, longer intervals and a wireless readout.

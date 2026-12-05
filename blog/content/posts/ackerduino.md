---
title: "Ackerduino"
date: 2025-07-01
category: "IoT"
summary: "Cheap soil monitoring stations that share measurements over a mesh network."
---

<img src="/blog/images/ackerduino.png" alt="Ackerduino station renders" />

I want to see what happens in the soil at different places instead of watering a whole field the same way. Ackerduino is a low cost sensor network that maps soil temperature and moisture over time. It comes out of the Schüler-Ingenieur-Akademie 2025.

## June 2025: hardware first

I choose a Wemos D1 Mini with an ESP8266 and painlessMesh for the radio. A DS18B20 in an IP68 steel housing measures temperature, and a capacitive probe measures moisture. pH and conductivity sensors cost too much for this build, so they stay out.

The physical station has three parts. The foot holds the sensors in the soil, the head holds the controller and three AA cells, and a PVC pipe connects them. The higher head improves WiFi and makes the station easier to see before a tractor reaches it.

In KiCad the first PCB appears on 14 June. Ten backups follow over 14 to 17 June, the custom symbol library lands on 16 June, and the schematic is finalized and exported on 17 June. It covers both slave and master, with the Wemos, DS18B20, two moisture sensors, an SD card reader, a 3.3 V regulator and the battery connections. The master also takes readings.

## The duty cycle

The firmware spends most of its time in deep sleep. It wakes, reads the sensors into RTC memory, which survives sleep, and sleeps again. After a set number of readings it joins the mesh for an exchange window, sends the batch to the master and receives a new capture instruction. That instruction carries the measurement interval, the batch size, the exchange window and a timestamp.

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

I subtract the time already spent from the planned sleep time so all stations return to sleep together. A station that misses the window waits for the next one, usually 10 to 20 minutes later. When I add a third station the sleep request sometimes arrives too late, so I add a five second wait before the common sleep. Failed One-Wire reads get up to five retries.

## The field runs

On 20 June at 13:10 I start the first run with two stations, one in full sun and one in half shade. It lasts about 50 hours with 30 second intervals and an exchange every 20 readings. Both temperature curves bottom out near 05:45 at roughly 14.5 C and peak around 15:30. The sunny station reaches 27.5 C, the shaded one 23 C. The moisture sensors are not calibrated, so I read the trend instead of the absolute values: warmer soil means less water.

A second run with three stations ends after about 16 hours because the master runs out of power. I try a two point calibration but learn that depth, air gaps and compaction matter more than the constants. Unit 1 shows a sharp moisture drop after 40,000 seconds, which I trace to weak batteries pulling the sensor supply below 3.3 V.

## Runtime

I place a CASSY unit in series with the battery pack and measure about 7 mA in sleep, 25 mA while reading and 87 mA while sending. Reading takes 2 seconds and sending 15. With 1900 mAh cells the model gives roughly 7.8 days.

```python
Q = 87*15 + 25*40 + 7*545          # mA*s = 6120 mAs = 1.7 mAh
periods = 1900 / 1.7               # ~1118
runtime_h = periods * 20 * 30 / 3600  # ~186 h ~ 7.8 d
```

That is fine for a prototype and short for climate data. The next version needs a custom low power board, switched off sensors, solar, longer intervals and a wireless readout.

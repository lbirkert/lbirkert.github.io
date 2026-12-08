---
title: "Ackerduino - Cheap Soil Monitoring using Wireless Mesh Networking"
date: 2025-07-01
category: "IoT"
summary: "An inexpensive wireless sensor network for monitoring local soil conditions using ESP8266-based mesh communication."
---

What if you could monitor differences in soil conditions across an entire field instead of relying on measurements from a single location? Soil temperature and moisture can vary considerably depending on sunlight, vegetation and other local conditions. Measuring these differences could help farmers make better-informed decisions about irrigation and crop management.

Ackerduino is our attempt to explore this idea. Developed as part of the Schüler-Ingenieurs-Akademie (SIA) 2025, it is an inexpensive wireless sensor network designed to collect soil and climate data at multiple locations and transmit them to a central unit.

<img src="/blog/images/ackerduino.webp" alt="Ackerduino stations in the field" />

## Designing for low cost

The central idea behind Ackerduino was to make distributed soil monitoring affordable. Rather than building one sophisticated measuring station, we wanted to deploy several inexpensive units across the same area.

Each station measures soil temperature and moisture and communicates with the others through a wireless mesh network. This allows measurements from different locations to be collected centrally without requiring a separate cable connection to every station.

We deliberately limited the initial scope to two parameters. Although soil pH and electrical conductivity are also relevant to plant growth, suitable sensors were too expensive for our prototype. Temperature and moisture, on the other hand, could be measured with relatively inexpensive components.

The result is a modular system that prioritizes the number of measurement locations over the precision and variety of individual sensors.

## Building the sensor stations

Each Ackerduino unit is based on a Wemos D1 Mini with an ESP8266EX microcontroller. We use the painlessMesh library to handle wireless communication between stations.

For temperature measurements, we chose the DS18B20 digital temperature sensor in an IP68-rated stainless steel housing. It communicates through the One-Wire protocol and offers an accuracy of ±0.5 °C between -10 °C and +85 °C.

Soil moisture is measured using a capacitive sensor. Unlike resistive probes, capacitive sensors are less susceptible to corrosion. They measure changes in the soil's dielectric properties and provide an analog voltage that correlates with moisture content.

The physical station consists of three parts:

- **Foot:** Holds the temperature and moisture sensors in the soil.
- **Head:** Contains the Wemos D1 Mini, voltage regulator and three AA batteries.
- **Connecting pipe:** A PVC tube that protects and routes the sensor cables between the head and foot.

Raising the electronics above ground serves two purposes. It improves wireless communication by reducing signal obstruction from vegetation, and makes the stations easier to spot before agricultural machinery reaches them.

<img src="/blog/images/ackerduino-unit.webp" alt="Diagram of an Ackerduino unit with head, pipe and sensors" />

The electronics are powered by three 1.5 V AA batteries connected in series, providing a nominal voltage of 4.5 V. A voltage regulator supplies the required operating voltage.

We designed separate circuits for the master and slave units. Both contain the ESP8266, temperature sensor and moisture sensor. The master additionally includes an SD-card reader for storing incoming measurements.

<img src="/blog/images/ackerduino-master-internals.webp" alt="Ackerduino master electronics and batteries inside the case" />

The hardware architecture looks like this:

```mermaid
flowchart TB
    subgraph SLAVE["Slave node"]
        direction TB
        SB["3 × AA batteries"]
        SR["Voltage regulator"]
        SC["Wemos D1 Mini<br/>ESP8266EX"]
        ST["DS18B20<br/>Temperature"]
        SM["Capacitive sensor<br/>Soil moisture"]

        SB --> SR --> SC
        ST --> SC
        SM --> SC
    end

    subgraph MASTER["Master node"]
        direction TB
        MB["3 × AA batteries"]
        MR["Voltage regulator"]
        MC["Wemos D1 Mini<br/>ESP8266EX"]
        MT["DS18B20<br/>Temperature"]
        MM["Capacitive sensor<br/>Soil moisture"]
        SD[("SD card reader")]

        MB --> MR --> MC
        MT --> MC
        MM --> MC
        MC --> SD
    end

    SC <-->|"painlessMesh / Wi-Fi"| MC
```

Both types of station share the same basic measurement hardware. The additional SD-card reader makes the master responsible for collecting and storing the network's measurements.

## Designing the communication and timing model

The mesh network consists of multiple sensor stations, called *slave nodes*, and a central *master node*. Interestingly, the master is also equipped with sensors and therefore contributes its own measurements.

All nodes communicate using painlessMesh. Messages can be forwarded between individual nodes until they reach the master, allowing the network to cover a larger area than a single wireless connection would permit.

The master collects the measurements and stores them on an SD card.

The logical network architecture looks like this:

```mermaid
flowchart TB
    subgraph NETWORK["Ackerduino wireless sensor network"]
        direction TB

        S0["Slave node 0<br/>Temperature + moisture"]
        S1["Slave node 1<br/>Temperature + moisture"]
        S2["Slave node 2<br/>Temperature + moisture"]

        M["Master node<br/>Temperature + moisture"]

        S0 --- NET(("painlessMesh"))
        S1 --- NET
        S2 --- NET
        M --- NET
    end

    NET -->|"Collected measurements"| M
    M --> SD[("SD card<br/>Measurement storage")]
```

However, keeping a wireless network running continuously would quickly drain the batteries. We therefore designed the firmware around three operating modes:

1. **Capture mode:** The sensors are read and their measurements are stored in the ESP8266's RTC memory.
2. **Sleep mode:** The microcontroller enters deep sleep until the next measurement is due.
3. **Exchange mode:** The mesh network is initialized, buffered measurements are transmitted to the master, and the next measurement cycle is configured.

The RTC memory is particularly useful here because its contents survive deep sleep. This means we can collect multiple measurements locally without repeatedly initializing the comparatively power-hungry wireless connection.

<img src="/blog/images/ackerduino-states.webp" alt="State diagram showing capture, deep sleep and exchange modes" />

At the end of each exchange, the master distributes a new capture instruction. It contains the measurement interval, the number of measurements before the next exchange, the exchange window and a current timestamp.

This allows us to adjust the timing centrally without having to reprogram individual stations.

### Keeping all stations synchronized

Synchronization is one of the more interesting challenges of this architecture.

All stations need to wake up within the same exchange window. If one station wakes too late, it might miss the opportunity to communicate with the master. In that case, it has to wait for the next exchange period, which is typically 10–20 minutes later.

To prevent this, we dynamically compensate for the time spent reading the sensors.

Instead of simply sleeping for the configured interval, the firmware measures how much time has already passed and subtracts it from the planned sleep duration:

```c
start = micros();

read_sensors_into_RTC_memory();

if (++capture_count == CAPTURES_PER_EXCHANGE) {
    mesh_start();
    send_buffered_values_to_master();

    wait_for_master_sleep_request(5000);

    sleep_us = planned_sleep - (micros() - start);
} else {
    sleep_us = planned_sleep - (micros() - start);
}

ESP.deepSleep(sleep_us);
```

This keeps the measurement cycles aligned even when sensor reading and communication take slightly different amounts of time.

During development, adding a third station exposed another synchronization issue: the master's sleep request was not always reliably distributed throughout the mesh. We solved this by introducing an additional five-second waiting period before the stations returned to sleep.

We also implemented up to five retries when reading the DS18B20, as occasional One-Wire communication failures occurred during testing.

The complete measurement cycle can be summarized as follows:

```mermaid
flowchart TD
    A([Wake up]) --> B{"Measurements<br/>complete?"}

    B -->|No| C["Capture mode"]
    C --> D["Read temperature"]
    D --> E["Read soil moisture"]
    E --> F["Store readings in RTC memory"]
    F --> G["Calculate remaining sleep time"]
    G --> H["Deep sleep<br/>Wi-Fi disabled"]
    H --> A

    B -->|Yes| I["Exchange mode"]
    I --> J["Initialize mesh network"]
    J --> K["Transmit buffered measurements"]
    K --> L["Receive capture instruction"]
    L --> M["Synchronize sleep request"]
    M --> N["Deep sleep until next cycle"]
    N --> A
```

This approach minimizes the time spent with the radio active. Instead of transmitting every measurement immediately, stations collect a batch of readings and send them together during a short exchange window.

## Putting Ackerduino into the field

To evaluate the system, we conducted two test runs under real outdoor conditions.

<img src="/blog/images/ackerduino-station.webp" alt="Ackerduino station in a protective bag in the field" />

### First test: Sunlight versus shade

The first test began on June 20, 2025, at 13:10 and lasted approximately 50 hours.

We deployed two stations at different locations:

- **Station 0:** Exposed to direct sunlight for most of the day.
- **Station 1:** Positioned in partial shade.

Both stations measured soil temperature and moisture every 30 seconds. After every 20 measurements, they established the mesh network and exchanged their buffered data. Each exchange lasted approximately 15 seconds.

<img src="/blog/images/ackerduino-temp.webp" alt="Temperature curves from the first Ackerduino field test" />

The temperature measurements show a clear difference between the two locations.

Both stations reached their minimum temperature of approximately 14.5 °C around 05:45. Their maximum temperatures occurred around 15:30:

| Measurement | Direct sunlight | Partial shade |
|---|---:|---:|
| Minimum temperature | 14.5 °C | 14.5 °C |
| Maximum temperature | 27.5 °C | 23.0 °C |
| Temperature range | 13.0 °C | 8.5 °C |

The difference is particularly noticeable during the afternoon, when the sunny location becomes approximately 4.5 °C warmer than the shaded one.

This is exactly the kind of local variation we wanted to capture. Even within a relatively small area, the exposure to sunlight can produce substantially different soil temperature profiles.

The moisture measurements require a little more caution. Our sensors were not calibrated, so the diagrams show the raw sensor voltage rather than actual moisture percentages. Furthermore, the voltage depends on the individual sensor and its placement in the soil.

For our capacitive sensors, a lower output voltage corresponds to higher moisture. Despite the calibration limitations, the measurements show a recognizable daily pattern: the inferred soil moisture decreases as temperatures rise, particularly during the afternoon.

### Second test: Adding a third station

For the second test, we expanded the network to three stations.

This was an important step because it allowed us to test whether the mesh communication and synchronization would continue working with additional nodes.

The network integration was successful, although we had to make minor adjustments to the firmware, including the additional five-second waiting period before the coordinated transition into deep sleep.

Unfortunately, the second run ended after approximately 16 hours. The batteries had not been fully charged beforehand, and the master node eventually ran out of power.

The measurements also revealed some sensor-related problems. One station showed a sudden decrease in its moisture readings after approximately 40,000 seconds. We suspect that weak batteries caused the sensor supply voltage to fall below 3.3 V, affecting the voltage measurement.

These results demonstrate that collecting data from multiple locations works, but also highlight the importance of reliable power supplies and properly calibrated sensors.

## Measuring the actual power consumption

Battery life is particularly important for a system intended to operate unattended in agricultural fields.

To estimate the runtime, we measured the current consumption of the complete sensor system using a CASSY measurement setup. The measuring device was connected in series with the battery pack and voltage regulator.

The resulting measurements showed three distinct operating states:

| Operating mode | Current consumption | Duration |
|---|---:|---:|
| Deep sleep | 7 mA | Variable |
| Sensor reading | 25 mA | 2 seconds |
| Data transmission | 87 mA | 15 seconds |

The battery pack consists of three AA batteries connected in series, with a stated capacity of 1900 mAh.

For our configured measurement cycle, 19 ordinary measurement cycles are followed by one exchange cycle.

This gives the following total durations for one complete period:

- Sensor reading: 40 seconds
- Data transmission: 15 seconds
- Deep sleep: 545 seconds

We can now calculate the charge consumed during one period:

```python
Q = 87 * 15 + 25 * 40 + 7 * 545
# 6120 mAs = 1.7 mAh

periods = 1900 / 1.7
# approximately 1118 periods

runtime_h = periods * 20 * 30 / 3600
# approximately 186 hours = 7.8 days
```

The theoretical runtime is therefore approximately 7.8 days.

This is a reasonable result for a first prototype, but insufficient for longer-term agricultural monitoring. In particular, the measured sleep current of the complete system is considerably higher than the ESP8266EX's specified deep-sleep current of approximately 20 µA.

This indicates that other components, especially the sensors and development-board electronics, account for a significant portion of the power consumption.

## What comes next?

The project successfully demonstrates that inexpensive sensor stations can collect local soil measurements and transmit them through a wireless mesh network. However, the field tests also revealed several areas that need improvement.

**Reducing power consumption**

The most important improvement is replacing the development boards with a custom PCB. The Wemos D1 Mini contains additional components that are unnecessary for our application and increase power consumption.

We also want to switch off the sensors completely between measurements instead of leaving them powered during deep sleep. Combined with longer measurement intervals, this should significantly increase battery life.

A further possibility is adding solar cells. Besides charging the batteries, they could also serve as sensors for measuring incoming solar radiation.

**Improving measurement reliability**

Our calibration experiments showed that moisture measurements are highly dependent on sensor placement. Factors such as insertion depth, air gaps and soil compaction can significantly affect the readings.

Future versions will need a more reliable calibration procedure. We also identified occasional measurement outliers, potentially caused by electromagnetic interference affecting the relatively long sensor cables. Adding capacitors to stabilize the measured voltage could help reduce these effects.

**Making the system more robust**

The current prototypes are still vulnerable to environmental influences and animals, including martens. A custom PCB, improved enclosures and protective conduits for the sensor cables should make the stations more suitable for permanent outdoor installation.

**Simplifying data access**

Currently, measurements have to be retrieved manually from the master's SD card. We would like to replace this process with wireless data access and a smartphone application for viewing and visualizing the collected measurements.

Finally, we envision a modular sensor platform. Depending on the application, individual stations could be equipped with interchangeable sensors for parameters such as soil pH, electrical conductivity or light intensity.

## Conclusion

Ackerduino started with a straightforward idea: make distributed soil monitoring affordable enough to deploy multiple stations across a field.

The prototype demonstrates that this approach is technically feasible. We successfully built a mesh network, synchronized multiple ESP8266-based stations and collected temperature and moisture measurements under real outdoor conditions.

The first field test already showed measurable differences between sunny and shaded locations. At the same time, the second test and the power measurements made the remaining challenges clear: battery life, sensor calibration and environmental robustness.

There is still considerable room for improvement, but the project provides a working foundation for a more efficient and reliable soil monitoring system.

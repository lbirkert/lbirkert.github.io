---
title: "Water-PICS"
date: 2026-05-24
category: "Embedded systems"
summary: "An automated water pressure management system for controlling remote irrigation valves without batteries or separate control lines."
---

# Water-PICS: Controlling irrigation valves with water pressure

In precision irrigation, different parts of a field often need different amounts of water. Controlling these areas individually usually requires electrically operated valves. However, when irrigation stations are located far away from the central water supply, providing electricity becomes difficult. Batteries are a common solution, but they consume resources and eventually need to be replaced and disposed of.

What if the water itself could carry the control signal?

Water-PICS explores this idea by developing a Water Pressure Management System (WMS) that automatically controls pressure-dependent irrigation valves. Instead of transmitting electrical signals to remote valves, the system uses carefully controlled water pressure to operate them.

## The underlying principle: Water as an information carrier

The concept builds on pressure-dependent through-flow valves introduced by Spohrer et al. (2011). These valves can be controlled independently using relatively small pressure differences in the irrigation line.

Each valve operates within an adjustable pressure range. Below a certain pressure, the valve is closed. Once the pressure reaches its lower threshold, the valve opens. When the pressure reaches the upper threshold, it closes again.

For example, several valves could operate in different pressure ranges, allowing individual irrigation stations to be selected without separate control lines.

The problem with the existing approach was that the required pressures had to be adjusted manually. Water-PICS aims to automate this process.

## Understanding the pressure dynamics

Before designing the controller, it was necessary to understand what happens to the pressure in the irrigation line when a pressure-dependent valve opens and closes.

The first step was therefore to develop a functional model of the pressure dynamics during a continuous and uniform pressure increase.

<!-- Source: PDF page 4, Figure 1 (printed page 3): Functional model of pressure dynamics -->
<img src="/blog/images/water-pics-p4-fig1.png" alt="Functional model showing pressure changes when a pressure-dependent valve opens and closes." />

The lower boundary of a valve's operating range is called the **threshold pressure**. The upper boundary is called the **closing pressure**.

When the threshold pressure is reached, the valve starts opening. This causes a pressure drop in the irrigation line. If the pressure falls below the threshold again, the valve closes, causing the pressure to return to its previous value.

This process can repeat periodically. In the documentation, this behavior is referred to as *oscillation*.

When the pressure continues to increase and eventually reaches the closing pressure, the valve closes completely. This produces a sudden pressure increase. Interestingly, the magnitude of this increase is equal to the pressure drop that occurred when the valve opened.

By smoothing the measured pressure values, it is possible to obtain an average pressure curve without the oscillations. This provides a useful basis for detecting the individual valve events.

## Building the Water Pressure Management System

The WMS consists of four main components:

1. A pressure build-up valve
2. Two pressure sensors
3. A pressure release valve
4. A central control unit

<!-- Source: PDF page 5, Figure 2 (printed page 4): Water Pressure Management System architecture -->
<img src="/blog/images/water-pics-p5-fig1.png" alt="Water Pressure Management System showing the pressure sensors, pressure build-up valve, release valve and controller." />

The pressure build-up valve is a conventional solenoid valve. By opening and closing it in short, periodic pulses, the controller can gradually increase the pressure in the irrigation line.

The two pressure sensors continuously measure the input and output pressures. These measurements provide the information needed to control the valves and determine the behavior of the irrigation system.

The pressure release valve serves the opposite purpose: it reduces the pressure in the irrigation line when required.

The central control unit processes the sensor measurements and coordinates both valves.

The maximum achievable output pressure is limited by the input pressure. Consequently, the system can only regulate pressure up to the pressure available from the water supply.

## Four operating modes

The WMS uses four operating modes to manage the irrigation line:

- Idle
- Flooding
- Calibration
- Irrigation

The modes work together to keep the system ready, identify connected valves and control individual irrigation stations.

### 1. Idle mode

In idle mode, the system waits for an event that requires action.

Three conditions can trigger a mode change:

- If the irrigation line pressure falls below 0.5 bar, the system switches to flooding mode.
- If more than 10 minutes have passed since the last calibration, it switches to calibration mode.
- If irrigation is requested for a valve, it switches to irrigation mode.

### 2. Flooding mode

In flooding mode, the entire irrigation line is filled with water.

The pressure build-up valve opens until the line pressure exceeds 0.5 bar. The system then returns to idle mode.

### 3. Calibration mode

Calibration allows the system to identify the individual pressure characteristics of the connected valves.

First, the pressure release valve reduces the existing line pressure. The pressure build-up valve then gradually increases the pressure while the sensors continuously record the measurements.

From the resulting pressure curve, the controller determines the threshold pressure, closing pressure and pressure drop of each valve.

Once the calibration is complete, the system stores the identified parameters and returns to idle mode.

### 4. Irrigation mode

In irrigation mode, individual valves are selected by regulating the pressure in the line.

The controller adjusts the pressure to a value within the operating range of the requested valve. Once the planned irrigation period has elapsed, the system returns to idle mode.

The following diagrams illustrate the overall control logic.

<!-- Source: PDF page 7, Figure 3 (printed page 6): Idle and flooding mode flowcharts -->
<img src="/blog/images/water-pics-p7-fig1.png" alt="Program flowcharts for idle mode and flooding mode." />

<!-- Source: PDF page 7, Figure 4 (printed page 6): Calibration and irrigation mode flowcharts -->
<img src="/blog/images/water-pics-p7-fig2.png" alt="Program flowcharts for calibration mode and irrigation mode." />

The four operating modes can also be summarized as follows:

```mermaid
flowchart TD
    A([Start]) --> B[Idle mode]
    B --> C{Line pressure below 0.5 bar?}
    C -->|Yes| D[Flooding mode]
    D --> B
    C -->|No| E{Calibration overdue?}
    E -->|Yes| F[Calibration mode]
    F --> B
    E -->|No| G{Irrigation requested?}
    G -->|Yes| H[Irrigation mode]
    H --> B
    G -->|No| B
```

## Detecting valve events from noisy pressure measurements

One of the biggest challenges in developing the WMS was detecting valve switching events reliably.

At first glance, identifying a pressure threshold might seem straightforward. In practice, however, the measured pressure signal contains noise, oscillations and sudden changes. Simply looking for a particular pressure value is not sufficient.

The controller therefore needs to identify changes in the pressure curve itself.

### Analyzing the last 200 measurements

The detection algorithm uses the last 200 pressure measurements stored in the microcontroller.

These measurements are divided into two consecutive windows, with their boundary at the centre of the measurement history.

<!-- Source: PDF page 8, Figure 5 (printed page 7): Measurement windows for valve parameter detection -->
<img src="/blog/images/water-pics-p8-fig1.png" alt="Measurement windows showing the left and right regression windows and their comparison values." />

For each window, a linear least-squares regression calculates the average pressure slope.

This is equivalent to a first-order Savitzky-Golay differentiation method, as described by Savitzky and Golay (1964).

The difference between the two slopes indicates whether the pressure behavior has changed. Additionally, the average pressure values and their corresponding comparison values allow sudden pressure jumps to be detected.

### Choosing the window size

The window width is particularly important.

If the window is too small, the algorithm cannot sufficiently reduce measurement noise. If it is too large, short events such as the opening process of a valve may no longer be detected reliably.

The smallest event that needs to be identified is the valve opening process. Its duration depends on the average pressure ramp rate and the pressure drop caused by the valve.

The maximum window duration is therefore defined as:

\[
T_{\mathrm{window}} \leq
\frac{\Delta p_{\mathrm{valve}}}
{\langle \dot p \rangle}
\]

The corresponding number of samples is:

\[
n_{\mathrm{window}} =
T_{\mathrm{window}} \cdot f_s
\]

where \(f_s\) is the sampling frequency.

### Identifying the switching events

The algorithm distinguishes between two main types of changes.

**1. Pressure jumps**

The comparison pressure values on either side of the centre are compared. If their difference exceeds 40% of the expected valve pressure drop, the algorithm identifies a closing event.

\[
|p_{\mathrm{right}}-p_{\mathrm{left}}|
>
0.4 \cdot \Delta p_{\mathrm{valve}}
\]

**2. Changes in pressure slope**

The difference between the average slopes is compared against a threshold of 70% of the average pressure ramp rate.

\[
|\langle\dot p\rangle_{\mathrm{right}}
-
\langle\dot p\rangle_{\mathrm{left}}|
>
0.7 \cdot \langle\dot p\rangle
\]

The direction of the slope change determines the event:

- If the right-hand slope is smaller, the valve has started opening. The pressure increase temporarily stops.
- If the right-hand slope is larger, the valve has finished opening. The pressure starts increasing again.

There is one additional complication: a sudden pressure jump can produce two artificial slope changes with opposite signs.

The algorithm accounts for this by considering the order of the detected events. This makes it possible to distinguish actual valve events from artifacts caused by pressure jumps.

## Testing the algorithm with a simulation

Before implementing the controller in hardware, the detection algorithm was implemented and tested in Python.

The simulation uses NumPy for numerical calculations and Matplotlib for visualization. It models pressure-dependent valves and adds artificial noise to the pressure measurements to evaluate how reliably the algorithm works under imperfect conditions.

Three valves are simulated simultaneously:

| Valve | Threshold pressure | Closing pressure | Pressure drop |
|---|---:|---:|---:|
| 1 | 1.4 bar | 1.6 bar | 0.05 bar |
| 2 | 1.8 bar | 2.4 bar | 0.05 bar |
| 3 | 2.6 bar | 3.0 bar | 0.05 bar |

The remaining simulation parameters are:

- Pressure ramp rate: 0.1 bar/s
- Sampling frequency: 200 Hz
- Random noise: 0.05 bar
- Periodic noise: 0.01 bar at 100 Hz

The measurement window was set to its maximum permitted size.

<!-- Source: PDF page 11, Figure 7 (printed page 10): Simulated valve parameter detection for three valves -->
<img src="/blog/images/water-pics-p11-fig1.png" alt="Simulation results showing the pressure curve and detected opening and closing events of three pressure-dependent valves." />

The figure shows the simulated pressure curve and the detected valve events. It also displays the differences between the average slopes and the comparison pressures used by the detection algorithm.

### Running the simulation 1,000 times

A single successful simulation is not enough to establish whether the algorithm is reliable.

The simulation was therefore repeated 1,000 times. For each run, the Mean Absolute Error (MAE), Mean Squared Error (MSE) and Root Mean Squared Error (RMSE) were calculated for the detected valve parameters.

The results with 0.05 bar of random noise were:

| Error metric | Threshold pressure | Closing pressure | Pressure drop |
|---|---:|---:|---:|
| MAE [bar] | 0.026206 | 0.026539 | 0.003418 |
| MSE [bar²] | 0.003230 | 0.003663 | 0.000019 |
| RMSE [bar] | 0.056832 | 0.060519 | 0.004347 |

In fewer than 0.5% of the simulations, not all valves were detected. These missed detections explain why the RMSE is approximately twice as large as the MAE for the threshold and closing pressures.

The influence of measurement noise was also investigated. When the random noise was reduced from 0.05 bar to 0.025 bar, the detection accuracy improved considerably.

| Error metric | Threshold pressure | Closing pressure | Pressure drop |
|---|---:|---:|---:|
| MAE [bar] | 0.012464 | 0.012786 | 0.002147 |
| MSE [bar²] | 0.000159 | 0.000166 | 0.000007 |
| RMSE [bar] | 0.012590 | 0.012898 | 0.002644 |

The results demonstrate that the algorithm can identify the pressure characteristics of several valves even when the measurements contain considerable noise.

In particular, the pressure drop can be estimated with a relatively small error.

## What comes next?

The conceptual development of the Water Pressure Management System has demonstrated that pressure-dependent irrigation valves can potentially be controlled automatically using water pressure as the information carrier.

The system design uses commercially available technical and electronic components. Four operating modes define the control logic, while the developed detection algorithm identifies the individual valve parameters.

The simulations provide encouraging results, showing that the algorithm can handle noisy measurements and distinguish between several valves with different pressure ranges.

However, simulation results cannot replace practical testing.

The next major step is to build a functional controller and test the concept in a real irrigation line. In particular, it will be necessary to investigate whether the pressure oscillations observed in the functional model behave as expected in a real pipe.

If the measured pressure behavior differs significantly from the model, the detection algorithms may need to be adjusted or redesigned.

The concept is therefore a promising starting point, but its final validation depends on a practical implementation.

The goal remains simple: **use the water not only to irrigate the field, but also to control where and when irrigation takes place.**

---
title: "Water-PICS"
date: 2026-05-24
category: "Embedded systems"
summary: "Controlling irrigation valves with water pressure instead of batteries in the field."
---

<img src="/blog/images/water-pics.webp" alt="Water-PICS at the Jugend forscht booth" />

Remote irrigation valves normally need a battery or a separate water line. I want the water pressure itself to carry the command, and I want an automatic controller to set the pressures that a person used to set by hand. Water-PICS is the concept I develop for Jugend forscht.

## Starting from existing valves

Spohrer and others show in 2011 that a through-flow valve opens and closes inside an adjustable pressure band. Four example bands in my presentation are 1.5 to 1.8, 2.0 to 2.2, 2.4 to 2.6 and 2.8 to 3.0 bar. The gap is clear: there is no pressure management system that produces those different pressures automatically.

I write that down as the problem, then build a functional model from expert knowledge of manually switched valves. A valve opens at a threshold pressure. Opening causes a pressure drop, which can push the line below the threshold and close the valve again. That repeats, and I call it oscillating. Closing produces a spike of the same size as the drop. Smoothing the signal gives me a mean curve to work with.

## The system

I assemble a build-up valve, two pressure sensors, a release valve and a control unit, all from off-the-shelf parts. The build-up valve opens in short pulses to raise pressure slowly. The sensors watch input and output pressure. The release valve drops the line pressure when a cycle ends.

Four modes describe the whole behavior. Idle waits. Below 0.5 bar the system floods the line. Every ten minutes it calibrates by releasing pressure, ramping it up and recording when valves open and close. Irrigation holds the line inside the band of the valve I want.

## The detection algorithm

The hard part is reading valve events out of noisy pressure data. I keep the last 200 samples in the microcontroller and split them at the centre. A least squares fit gives the average slope in each window, which is a first order Savitzky-Golay derivative. The window width is bounded by the valve pressure drop divided by the average ramp rate.

```python
w = int(0.05 * fs)                     # window length from T_window <= dP/pdot
p_l, p_r = p[-200:-100], p[-100:]      # last 200 samples, split at centre
s_l = np.polyfit(np.arange(w), p_l, 1)[0]
s_r = np.polyfit(np.arange(w), p_r, 1)[0]
edge_l = p_l.mean() + 0.5 * (w/fs) * s_l
edge_r = p_r.mean() - 0.5 * (w/fs) * s_r

if abs(edge_r - edge_l) > 0.4 * dP_valve:
    print("valve just closed: pressure jump")
if s_r < s_l - 0.7 * pdot:
    print("valve opening")
if s_r > s_l + 0.7 * pdot:
    print("valve fully open")
```

A pressure jump means a valve closed. A slope change means one starts or finishes opening, and the sign of the difference separates the two. A jump also creates two slope artifacts with opposite signs, so I use the order of events to filter them.

## Simulation and handoff

On 13 October 2025 I start the simulation in Python with numpy and matplotlib. About 300 lines later I can run three valves with 0.05 bar drops and bands of 1.4 to 1.6, 1.8 to 2.4 and 2.6 to 3.0 bar. The input ramps at 0.1 bar per second, sampled at 200 Hz, with 0.05 bar random noise and 0.01 bar at 100 Hz.

Over 1000 runs the mean absolute error is about 0.026 bar for threshold and closing pressure and 0.003 bar for the pressure drop. In under 0.5% of runs one valve is missed, which explains the higher RMSE. Halving the noise roughly halves the error.

The JUFO material follows in February 2026, with three presentation revisions and a written paper. Supervisors are Dr. Jörg Morhard and Dr. Klaus Spohrer. The KiCad work exists but the practical controller is a follow-up project, so I stop at a concept that I believe can be built.

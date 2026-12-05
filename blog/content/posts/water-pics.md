---
title: "Water-PICS"
date: 2026-05-24
category: "Embedded systems"
summary: "Controlling irrigation valves with water pressure instead of batteries in the field."
---

<img src="/blog/images/water-pics.webp" alt="Water-PICS at the Jugend forscht booth" />

I start with a field that is split into zones with different water needs. Each zone needs its own valve. Near the head station that is easy, but further out I would need a separate water line or a battery powered valve. Batteries mean maintenance and disposal, so I look for another way.

Spohrer and others show in 2011 that a valve can open and close using small changes in line pressure. Each valve has its own adjustable pressure band. The missing part is automation: someone still has to set the pressures by hand. Water-PICS is my concept for taking over that job.

## The setup

The system has four parts. A pressure build-up valve opens in short pulses to raise the line pressure slowly. Two sensors watch the pressure before and after it. A release valve drops the pressure when a cycle ends. A control unit reads the sensors and drives both valves.

I define four modes. In idle mode the system waits. If line pressure falls below 0.5 bar it floods the line and returns to idle. Every ten minutes it calibrates: release the pressure, ramp it up evenly and record when each valve opens and closes. In irrigation mode it holds the line pressure inside the band of the valve I want to open.

## Finding the valve parameters

The hard part is reading valve events out of noisy pressure data. I keep the last 200 samples in the microcontroller and split them into two windows. A rolling least squares fit gives the average slope in each window, which is a first order Savitzky-Golay derivative. The window has to be wide enough to smooth noise but short enough to catch a valve opening.

Two comparisons tell me what happens. A jump in the average pressure means a valve just closed, and the jump size is its pressure drop. A change in slope means a valve starts or finishes opening. The sign of that change separates the two. Both thresholds scale with the measured ramp rate and the expected pressure drop, so the same code works at different speeds.

## Simulation

I implement the detection in Python with numpy and feed it simulated pressure traces with added noise. Three valves with drops of 0.05 bar and bands of 1.4 to 1.6, 1.8 to 2.4 and 2.6 to 3.0 bar run on a 0.1 bar per second ramp at 200 Hz.

Over 1000 runs the mean absolute error is about 0.026 bar for both threshold pressures and 0.003 bar for the pressure drop. In under 0.5% of runs one valve is missed, which explains why RMSE is roughly twice MAE. Halving the noise to 0.025 bar brings the threshold MAE down to about 0.012 bar.

## Status

This is still a concept and a simulation. The next step is to put the algorithms on real hardware and see whether pipe dynamics match the model. The full paper and the presentation are in the archive.

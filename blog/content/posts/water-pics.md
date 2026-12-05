---
title: "Water-PICS"
date: 2026-05-24
category: "Embedded systems"
summary: "Controlling irrigation valves with water pressure instead of batteries in the field."
---

Water-PICS is a concept for a water pressure management system in partial-area irrigation. I built it as a research project for Jugend forscht, supervised by Dr. Klaus Spohrer and Dr. Jörg Morhard.

<img src="/blog/images/water-pics.webp" alt="Water-PICS at the Jugend forscht booth" />

## The problem

Fields are split into zones with different water needs. Usually each zone gets a solenoid valve near the head station, which means one water line per zone. Further out in the field that gets impractical, so people use battery powered valves. Batteries mean maintenance, cost and a disposal problem.

Spohrer and others showed in 2011 that a valve can be opened and closed using only small changes in line pressure. Each valve has its own adjustable pressure band. The catch was that someone had to set those pressures by hand. My goal was to make the pressure side automatic, so one controller could address several valves with different bands.

## How it works

The system has four parts: a pressure build-up valve, two pressure sensors, a pressure release valve and a control unit. The build-up valve is a normal solenoid opened in short pulses to raise the line pressure slowly. The sensors watch pressure before and after it. The release valve drops the pressure again when the cycle is done.

There are four modes. In idle mode the system waits. If line pressure falls below 0.5 bar it floods the line, then goes back to idle. Every ten minutes it runs a calibration pass: release the pressure, ramp it up evenly and record when each valve opens and closes. In irrigation mode it holds the line at a pressure inside the target valve's band.

## Finding the valve parameters

The hard part was detecting valve events from noisy pressure readings. I kept the last 200 samples in the microcontroller and split them into two windows. A rolling least squares fit gives the average slope in each window, effectively a first order Savitzky-Golay derivative. The window width has to be big enough to smooth noise but small enough to catch the opening of a valve, which is the fastest event.

Two comparisons decide what happened. A jump in the average pressure means a valve just closed, and the jump size is its pressure drop. A change in slope means a valve started or finished opening. The sign of the slope difference separates the two. Thresholds scale with the measured ramp rate and the expected valve pressure drop, so the same code works at different speeds.

## Simulation

I implemented the detection in Python with numpy and ran it against simulated pressure traces with added noise. Three valves with drops of 0.05 bar and bands of 1.4 to 1.6, 1.8 to 2.4 and 2.6 to 3.0 bar were driven by a 0.1 bar per second ramp at 200 Hz.

Over 1000 runs, the mean absolute error was about 0.026 bar for both threshold pressures and 0.003 bar for the pressure drop. In under 0.5% of runs one valve was missed, which explains why RMSE is roughly twice MAE. Halving the noise to 0.025 bar brought the threshold MAE down to about 0.012 bar.

## Status

This is a concept and a simulation, not a built controller. The next step is to put the algorithms on real hardware and check whether actual pipe dynamics behave like the model. The full paper is in the archive, and the presentation covers the same work from the competition.

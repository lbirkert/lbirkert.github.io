---
title: "DCS - Making load carrying decentralized"
date: 2024-02-01
category: "Robotics"
summary: "Designing a robot that carries loads alone or coupled to another unit."
---

Can a group of small robots coordinate to carry a load together? This is the question we asked ourselves when building a school project with which we competed in Jugend forscht.

<img src="/blog/images/dcs-jufo.webp" alt="DCS team at Jugend forscht with two robot units" />

## The first prototype

Since we had a limited time budget it was important to move quickly. Using [scrumly](https://lbirkert.com/blog/posts/scrumly) we assigned tasks to everyone. The robot parts were first designed in Onshape and then cut using a wood router and 3D printed.

<img src="/blog/images/dcs.webp" alt="DCS G0 unit seen from above" />

I also made this exploded graphic, which I was quite proud of at the time:

<img src="/blog/images/dcs-exploded.webp" alt="Exploded view of a DCS unit with the top plate, load tray and sensor base" />

## Controlling the motors

The biggest challenge of this project actually was not to make these robots. It was to make them coordinate together. This is difficult because we used relatively cheap motors with cheap optical encoders.

To make the motors behave more predictably, I implemented a small adaptive motor controller. The idea was to build a cache of the voltage → motor speed relationship. This cache is continuously updated using the measurements we obtain from the motors.

We can then use this cached relationship to quickly estimate the voltage required to achieve a specified motor speed. This acts as a feedforward controller, giving us a good initial estimate without having to wait for the motor to accelerate and measure its speed.

However, since the cached relationship is only an approximation, we still need feedback to correct the remaining error.

For this, I implemented a simple proportional controller. We calculate the difference between the target and actual motor speed:

\[
e(t) = \omega_{\text{target}} - \omega_{\text{actual}}
\]

We then use this error to adjust the voltage:

\[
V_{\text{motor}} =
V_{\text{cache}}(\omega_{\text{target}})
+ K_p \cdot e(t)
\]

Here, \(K_p\) is the proportional gain. If the motor is running too slowly, the controller increases the voltage. If it is running too quickly, the voltage is reduced.

The resulting controller looks something like this:

```mermaid
flowchart LR
    A["Target motor speed"] --> B["Voltage lookup<br/>in cache"]
    B --> C["Add proportional<br/>correction"]
    C --> D["Motor"]
    D --> E["Optical encoder"]
    E --> F["Calculate actual<br/>motor speed"]
    F --> G["Calculate speed error"]
    G --> C
    F --> H["Update voltage →<br/>speed cache"]
    H --> B
```

This gives us a combination of feedforward and feedback control. The cache provides a good initial voltage estimate, while the proportional controller continuously corrects deviations.

## Approximating the vehicle position

Since we had issues driving our motors I developed a way of integrating the motor speed values to approximate where the motor is currently.

The robot uses a differential drive system, meaning that it has two independently controlled wheels. By measuring the rotational speed of both wheels, we can estimate the movement of the entire vehicle.

The vehicle's movement is described by the following differential equations:

\[
\dot{x} =
\frac{R}{2}(\omega_L+\omega_R)\cos(\theta)
\]

\[
\dot{y} =
\frac{R}{2}(\omega_L+\omega_R)\sin(\theta)
\]

\[
\dot{\theta} =
\frac{R}{L}(\omega_L-\omega_R)
\]

The variables represent:

- \(x\): Vehicle position along the X-axis.
- \(y\): Vehicle position along the Y-axis.
- \(\theta\): Vehicle orientation (heading angle).
- \(R\): Radius of the wheels.
- \(L\): Distance between the two wheels.
- \(\omega_L\): Angular velocity of the left wheel.
- \(\omega_R\): Angular velocity of the right wheel.
- \(\dot{x}, \dot{y}\): Velocity along the respective axes.
- \(\dot{\theta}\): Angular velocity of the vehicle.

The first two equations describe the translational movement of the vehicle, while the third describes its rotational movement.

Essentially, the average wheel speed determines how quickly the robot moves, while the difference between the wheel speeds determines how quickly it rotates.

We need to integrate these equations with constant left and right wheel speeds over a small timestep \(\Delta t\).

First, we calculate the distance traveled and the change in orientation:

\[
s = \frac{R}{2}(\omega_L+\omega_R)\Delta t
\]

\[
\Delta\theta =
\frac{R}{L}(\omega_L-\omega_R)\Delta t
\]

Since the robot follows a circular trajectory when the wheel speeds are constant, we can integrate its movement analytically.

For a nonzero change in orientation, the resulting position deltas are:

\[
\Delta x =
\frac{s}{\Delta\theta}
\left[
\sin(\theta+\Delta\theta)-\sin(\theta)
\right]
\]

\[
\Delta y =
\frac{s}{\Delta\theta}
\left[
\cos(\theta)-\cos(\theta+\Delta\theta)
\right]
\]

The new position and orientation can then be calculated as:

\[
x_{n+1}=x_n+\Delta x
\]

\[
y_{n+1}=y_n+\Delta y
\]

\[
\theta_{n+1}=\theta_n+\Delta\theta
\]

In the special case where both wheels have the same speed, the robot drives straight. The equations simplify to:

\[
\Delta x=s\cos(\theta)
\]

\[
\Delta y=s\sin(\theta)
\]

If we then feed the actual wheel speeds continuously into these equations and sum the position deltas, we can approximate where the vehicle is in space.

Pretty cool.

## Analyzing the accuracy

For analyzing the accuracy of the position approximation I built a quick test setup:

- Put an ArUco marker on the robot.
- Print four ArUco marker stands arranged in a rectangle.
- Place a camera at the top.

<img src="/blog/images/dcs-tracking.webp" alt="Camera setup with ArUco markers used to track the robot" />

This allows us to query the exact position and rotation of the robot, which we can then compare to the approximation algorithm.

<img src="/blog/images/dcs-test-area.webp" alt="Wide view of the test area with the camera tripod and ArUco markers" />

The camera tracking gives us an external reference for the robot's actual position, allowing us to measure how much error accumulates during movement.

## Issues with the approximation

The biggest issue we had was wheel slippage, which causes the position of the robot to drift strongly over time. Since wheel slippage is common due to imperfectly flat surfaces, this is probably a deal breaker for relying on wheel odometry alone.

Another issue is that it is mathematically impossible to approximate the position indefinitely using only wheel speeds without accumulating errors. This is a fundamental limitation of dead reckoning.

Small errors in the measured wheel speeds accumulate over time. Even more importantly, a small error in the estimated heading can result in significant positional drift over long distances.

For example, imagine that our robot has a heading error of just \(0.1^\circ\). If it drives 100 meters, the resulting lateral deviation is approximately:

\[
d = 100 \cdot \tan(0.1^\circ)
\]

\[
\boxed{d \approx 0.175\,\text{m}}
\]

That is almost 18 centimeters of positional error, despite the seemingly insignificant angular deviation.

This is related to the general principle behind the [Abbe error](https://en.wikipedia.org/wiki/Abbe_error): angular measurement errors can translate into significant positional errors when there is a sufficiently large distance or offset involved.

Classical Abbe error specifically describes positional errors caused by angular measurement errors combined with an offset between the measurement axis and the point being measured. Our example above illustrates the closely related problem of accumulated heading error in dead reckoning.

The following diagram illustrates the effect of a small heading error over a long distance:

```mermaid
flowchart TD
    A["Small heading error<br/>0.1°"] --> B["Robot drives<br/>100 meters"]
    B --> C["Estimated trajectory<br/>deviates from actual trajectory"]
    C --> D["Approximately 17.5 cm<br/>lateral deviation"]
```

Solutions to these issues would have been to add an absolute positioning system instead of relying exclusively on a relative one. For example, we could have used the camera-based tracking system from our test setup to periodically correct the estimated position.

Unfortunately, we ran out of time at this point and could not try this.

## Wrapping up

We did end up winning third place, which we were quite proud of. Also, this was a huge learning opportunity and actually got me employed at Würth part-time for developing Flutter applications. Can recommend :)

## Links

- [Firmware source](https://github.com/lbirkert/DCSG0_TURTL)

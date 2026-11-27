# Frame conventions

Camera Transform uses the **WPILib robot coordinate system**, the same one PhotonVision and Limelight use.

## Robot axes

| Axis | Direction |
|---|---|
| **+X** | Forward (out the front bumper) |
| **+Y** | Left |
| **+Z** | Up |

It's a right-handed frame: point your right index finger forward (X) and your middle finger left (Y), and your thumb points up (Z).

## Angles

| Value | Rotation about | Positive means |
|---|---|---|
| **Yaw** | Z (up) | Camera turned **left** (counter-clockwise seen from above) |
| **Tilt** | n/a (friendly version of pitch) | Camera pointed **up** |
| **Pitch** | Y (left) | Camera pointed **down**. WPILib's sign, equal to −Tilt |
| **Roll** | The camera's view axis | Right-hand rotation about where the camera is looking |

> **The most common mistake:** a camera tilted **up** has a **negative** WPILib pitch. That's because a positive rotation about +Y (left) tips the nose down. Camera Transform reports both values so nobody has to flip signs by hand.

## How the angles are found

From the camera's view direction **f**, expressed in the robot frame:

- **Yaw** = atan2(f<sub>y</sub>, f<sub>x</sub>)
- **Tilt** = atan2(f<sub>z</sub>, √(f<sub>x</sub>² + f<sub>y</sub>²)), and **Pitch** = −Tilt
- **Roll** compares the camera's "up" vector with a *level* up vector built from f. That's why roll needs a mate connector (which has an up direction) and can't come from a plane alone.

These match the order WPILib uses for `Rotation3d(roll, pitch, yaw)`: yaw about Z first, then pitch, then roll about the camera's own axis.

# Output & WPILib

Camera Transform reports the result in three places.

## 1. Feature info banner

A one-line summary on the feature itself:

```text
X 10 in, Y -6 in, Z 20 in  |  Yaw 0, Tilt up 15, Roll 0 deg
```

## 2. FeatureScript notices console

Open it from the **{✓}** icon at the top right. You get the full readout in inches, meters and millimeters, every angle, the view vector, and a WPILib line:

```text
================ CAMERA TRANSFORM ================
Translation (in):  X = 10   Y = -6   Z = 20
Translation (m):   X = 0.254   Y = -0.1524   Z = 0.508
Translation (mm):  X = 254   Y = -152.4   Z = 508
Yaw   = 0 deg   (+ = turned left)
Tilt  = 15 deg   (+ = pointed up)
Pitch = -15 deg   (WPILib sign: + = pointed down)
Roll  = 0 deg
View dir (origin frame): [0.9659, 0, 0.2588]
--- WPILib ---
new Transform3d(new Translation3d(0.254, -0.1524, 0.508), new Rotation3d(Math.toRadians(0), Math.toRadians(-15), Math.toRadians(0)));
==================================================
```

## 3. Part Studio variables

These can be used in other features or in configuration-driven designs:

| Variable | Meaning |
|---|---|
| `#camX` `#camY` `#camZ` | Translation in the origin's frame |
| `#camYaw` | + = turned left |
| `#camPitch` | WPILib sign (+ = pointed down) |
| `#camTilt` | Intuitive sign (+ = pointed up) |
| `#camRoll` | Right-hand rotation about the view axis (0 if a plane was picked) |

## Handing it to the programmers

The WPILib line is the **robot-to-camera transform** that pose estimators expect. Paste it into the robot code, for example in a constants file:

```java
// Robot-to-camera transform, measured in CAD with Camera Transform
public static final Transform3d ROBOT_TO_FRONT_CAM =
    new Transform3d(new Translation3d(0.254, -0.1524, 0.508),
                    new Rotation3d(Math.toRadians(0), Math.toRadians(-15), Math.toRadians(0)));
```

It's then passed to the vision library, e.g. PhotonVision's `PhotonPoseEstimator`. For a Limelight, enter the same values in its **Robot Space Pose** settings (forward, side, up in meters, and roll, pitch, yaw in degrees).

> Translations are in **meters** and `Rotation3d` takes **radians** in the order **(roll, pitch, yaw)**. The generated line already handles both.

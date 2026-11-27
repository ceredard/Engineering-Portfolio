# How to use

## 1. Set up the robot origin

Create a **mate connector** at the point your code treats as the robot's origin. This is usually the **center of the robot on the floor**.

Orient it so that:

- **X** points **robot-forward**
- **Z** points **up**

This gives you the WPILib robot frame (+X forward, +Y left, +Z up). See **Frame conventions** for details.

> You can pick a plain point instead, but then the feature uses Onshape's **world axes**, which might not match your robot's forward direction. The console prints a note when this happens.

## 2. Pick the camera

The **Camera** input accepts either a plane or a mate connector:

| Pick | What you get | When to use it |
|---|---|---|
| **Mate connector** on the lens | Full **yaw, pitch and roll** | Best option. Set **Z = view direction** and **Y = the top of the camera**. |
| **Plane or face** (e.g. the lens face) | Yaw and pitch only, **roll shows n/a** | Quick checks. The plane's normal is the view direction. |

With a plane, the camera location is the face's centroid. If that isn't the lens, also pick a **Lens point**.

## 3. Options

- **Flip view direction:** use this if the red debug line points backward (out the back of the camera).
- **Lens point (optional):** a vertex or mate connector at the exact lens position. It overrides the location from the camera input.

## 4. Read the results

While the feature dialog is open you'll see:

- a **blue line** from the origin to the camera
- a **red line** showing the view direction (4 in long)

Click ✓. The results show in three places, described in **Output & WPILib**.

> **Sanity check:** a camera at the front of the robot, pointed forward and tilted slightly up, should give **+X**, **Yaw ≈ 0°**, a **positive Tilt** and a **negative Pitch**.

<!-- TODO: add screenshots of the dialog and a mate connector set up on a camera -->

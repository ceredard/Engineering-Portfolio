# How it works

## Control flow

```text
Phone app → smart plug turns ON → Arduino Nano boots
        → servo drives pinion → rack presses PC power button → rack retracts
```

Using the smart plug as the trigger keeps the electronics simple: the Arduino doesn't need Wi-Fi. Being powered on *is* the command.

## Mechanism

![SolidWorks model of the actuator: servo plate, 18-tooth pinion and rack](../images/cad-render.png)

The servo turns an **18-tooth, 16 DP pinion**, which drives a **6″ rack** guided by a slot in the servo plate. Rotation of the servo becomes straight-line travel of the rack onto the button.

## Wiring

![Arduino Nano wired to the servo: signal on D9, 5V and GND](../images/wiring-diagram.png)

| Servo wire | Arduino Nano |
|---|---|
| Signal | **D9** |
| + (red) | **5V** |
| − (black/brown) | **GND** |

## Code

On power-up the sketch sets the servo to its start position, waits for it to settle, presses the button once and returns:

```cpp
#include <Servo.h>

Servo myServo;
int initialPosition = 10;   // rack retracted
bool hasRun = false;        // press only once per power-up

void setup() {
  myServo.attach(9);
  myServo.write(initialPosition);
  delay(10000);
}

void loop() {
  if (!hasRun) {
    myServo.write(initialPosition - 10);  // push the rack onto the button
    delay(500);
    myServo.write(initialPosition);       // retract
    hasRun = true;
  }
}
```

The full sketch is in the downloads, and the published version is on Arduino Cloud (**Arduino code** button above).

## Calibration notes

- The spur gear is **glued** to the servo horn instead of screwed, so it stays **clocked correctly** for the rack's required travel.
- Before running the code, set the rack **flush with the bottom of the servo holder**. The code expects to start from that position.

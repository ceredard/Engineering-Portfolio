# Build guide

## Parts list

| Qty | Part |
|---|---|
| 1 | Standard-size hobby servo |
| 1 | Servo plate (printed) |
| 1 | Pinion: spur gear, 18T, 16 DP (printed) |
| 1 | Rack, 6″, 16 DP (printed) |
| 1 | Arduino Nano |
| 1 | Wi-Fi smart plug |
| A/R | Super glue |
| A/R | Command strips |

## Print settings

- 0.16 mm layer height, 3 walls, 20% infill, tree (hybrid) supports
- PLA, about 38 g (about 2.4 h)

## Assembly

1. Wire the servo to the Arduino Nano (signal → **D9**, + → **5V**, − → **GND**; see *How it works*) and upload the sketch from the downloads.
2. Install the servo in the mount and fit the gear rack.
3. Set the rack **flush with the bottom of the servo holder**, then **glue** the spur gear to the servo so it's clocked correctly.
4. Stick the assembly on top of the PC with Command strips, with the rack centered over the power button.
5. Plug the Arduino's USB power into the smart plug and test from the phone app.

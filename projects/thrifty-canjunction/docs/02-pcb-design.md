# PCB design

## Schematic

![REV 1.0 schematic](../images/schematic-rev1.svg)

The circuit is simple by design. **CANH and CANL pass straight through** from one end of the board to the other, so the bus stays continuous. On the **terminated side**, a push button (**E-Switch TL2230**) toggles a **120 Ω resistor** across CANH and CANL, terminating the bus at that point.

Each side has the same three connection options, laid out so one board can be built as any variant:

| Ref | Part | Purpose |
|---|---|---|
| J5, J7 | Molex 70553-0036 (SL, 2-pin) | Molex variant |
| J6, J8 | WAGO 2601-1102 (lever push-in, 3.5 mm) | WAGO variant |
| J1–J4 | Solder pads | Solder-on variant |
| R1 | 120 Ω | Bus termination |
| SW1 | E-Switch TL2230 push button | Termination on/off |

## Layout

Explore the copper, solder mask and silkscreen layer by layer in the **PCB Layers** viewer above. You can flip to the bottom side or spread the layers apart.

- **15 × 55 mm, 2-layer, 1.6 mm FR-4**
- The silkscreen carries the product name, SKUs, revision, **CANH/CANL** at every connection, the **Continuous / Terminated** sides, and the termination button's function, so teams don't need a manual on the robot.

## Designed for manufacturing

- **One board, three products:** the Molex, WAGO and solder-pad versions share one PCB. Separate fabrication sets (BOM and pick-and-place) select which connectors get populated.
- **Assembly-friendly resistor options:** REV 1.0 comes in an **SMD 0805 resistor** version for fully assembled boards from JLCPCB, and a **through-hole resistor** version.
- Produced through **PCBWay** (Dec 2024 and May 2025 runs) and set up for **JLCPCB** assembly in REV 1.0.

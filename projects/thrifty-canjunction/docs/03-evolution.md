# Design evolution

The CANjunction went through four revisions in about 14 months. Each drawing below is generated from that revision's KiCad file in my git history.

| Prototype · Nov 2024 | REV 0.2 · Dec 2024 | REV 0.3 · Dec 2024 – Jun 2025 | REV 1.0 · Jan 2026 |
|---|---|---|---|
| ![Prototype](../images/evolution-proto.svg) | ![REV 0.2](../images/evolution-rev02.svg) | ![REV 0.3](../images/evolution-rev03.svg) | ![REV 1.0](../images/rev1-top.svg) |

## Prototype (Nov 2024)

- **15 × 45 mm**, labeled **CAN-IN / CAN-OUT**
- Molex and WAGO footprints with a 120 Ω terminator, switched by a **slide switch**

## REV 0.2 (Dec 2024)

- Board lengthened to **15 × 55 mm**
- Relabeled around how it's actually used: a **Continuous side** and a **Terminated side**
- Replaced the slide switch with a **TL2230 push button** for termination
- Track widths updated and silkscreen cleaned up for manufacturing, then reviewed with my co-designer

## REV 0.3 (Dec 2024 – Jun 2025): the version sold

- Cleaned the old slide switch out of the design entirely, so termination is **push button only**
- Updated the solder-pad locations
- Revised after **competition feedback at Champs** (May 2025), then finalized for **The Thrifty Bot** (June 2025)
- Built in PCBWay production runs

## REV 1.0 (Dec 2025 – Jan 2026)

- **Thrifty Bot SKUs** (TTB-308/309/310) on the silkscreen, plus an added termination chart
- Separate **WAGO** and **Molex** fabrication sets
- New **SMD-resistor** version for JLCPCB assembly, alongside a **through-hole** version

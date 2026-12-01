# Overview

## What it is

The **Thrifty CANjunction** is a small inline junction board for wiring the **CAN bus** on FRC robots. CAN wires go into both ends, and the board hard-mounts to the robot frame or electronics panel so the connections can't work loose.

It's sold by **[The Thrifty Bot](https://www.thethriftybot.com/products/canjunction)** as SKU **TTB-0308**, with three connector options so teams can match their wiring style:

| Option | Connection |
|---|---|
| **Molex SL** | Crimped Molex SL connectors (70553 series) |
| **WAGO** | Tool-free WAGO 2601 lever push-in terminals |
| **Solder pads** | Wires soldered directly to the board |

## Key features

- **Push-button termination:** a built-in button switches a **120 Ω** termination resistor onto the bus, closing the line on one side of the board. Teams can terminate the end of the bus, or troubleshoot it, without rewiring.
- **Clearly labeled sides:** the silkscreen marks the **Continuous** and **Terminated** sides and every CANH/CANL connection.
- **Frame mounting:** 3″ hole spacing with #10-32 clearance, so it's rivet- or screw-friendly on standard box-tube extrusion.

## My role

I **designed the PCB**: the schematic, the board layout, the silkscreen and labeling, and the fabrication outputs (Gerbers, BOM and pick-and-place files for each variant). I also iterated the design through four revisions with feedback from my co-designer, who designed the **3D-printed case**. The board went from a prototype to a product **sold by The Thrifty Bot**.

> Fabrication files aren't published here because this is a commercial product. Use the 3D viewer above to explore the board.

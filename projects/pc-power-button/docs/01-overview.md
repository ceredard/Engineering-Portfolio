# Overview

## The problem

I wanted to **turn my PC on from anywhere**, so I can remote into it while I'm away or have it booted and ready when I get home. My PC's power button is a physical momentary switch, so I needed something to press it.

## Solution

![The printed actuator: servo plate, pinion and rack](../images/cover.jpg)

A small 3D-printed **rack-and-pinion button pusher**, designed in SolidWorks, sits on top of the PC case:

- A **servo** turns a printed **spur gear** (the pinion)
- The pinion drives a printed **gear rack** straight down onto the power button
- An **Arduino Nano** runs the press sequence whenever it receives power
- The Arduino is plugged into a **Wi-Fi smart plug** (I use Kasa, but any app-controlled plug works). Switching the plug on from my phone powers the Arduino, which presses the button.

## Outcome

- Works from anywhere I have phone signal
- Mounted with Command strips, so it comes off if I want to use the button by hand
- Released on MakerWorld in May 2025 with the code and wiring diagram

![Wired to an Arduino Nano during testing](../images/photo-2.jpg)

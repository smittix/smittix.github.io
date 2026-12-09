---
title: "Lab"
description: "James Smith's lab: part radio shack, part security research lab, part workshop. A Proxmox cluster, a Yaesu FT-991A and Icom IC-745, RTL-SDR receivers, a KrakenRF Discovery dish, a Bambu Lab A1 and ESP32 projects."
layout: setup
aliases:
  - /setup/
header:
  src: "images/setup/header-dish"
  alt: "Illustration of James fitting a feed to a dish, with an SDR on the desk."
  width: 1254
  height: 1254
---

Part radio shack, part security research lab and part workshop.

Most of my projects end up here at some point. I've got a Proxmox cluster, a collection of radio equipment, SDRs, electronics and a 3D printer that gets used far more than I originally expected.

I'm usually experimenting with something, whether that's running AI models locally, receiving satellite signals, developing software or designing something to print because I can't find what I need commercially.

It's rarely finished, but that's half the fun.

## What's in here

- **Computers.** A Proxmox cluster for virtualisation, Linux, security research and software development, and an AMD Radeon RX 7900 XT (20GB) for running [AI models locally](/ai/).
- **Radio and satellites.** A Yaesu FT-991A, an Icom IC-745, handhelds, RTL-SDR Blog V3 and V4 receivers and a KrakenRF Discovery dish. The full station and antennas are on the [radio](/radio/) page.
- **Making things.** A Bambu Lab A1 for 3D printing radio and equipment enclosures, and ESP32-based electronics projects.

The rest of this page is a walk round with photos.

## The dish

The dish is a **KrakenRF Discovery**. It's for satellite signals: GOES, Elektro-L and Inmarsat are the targets.

{{< photo src="images/setup/room-dish" width="1600" height="1200" alt="The shack at night, with a perforated satellite dish on a stand in the middle of the room, neon ON AIR and Work hard play harder signs, and two chairs facing the desks." caption="The shack, with the Discovery dish on its stand." >}}

{{< photo src="images/setup/discovery-dish" width="1575" height="1600" alt="The perforated KrakenRF Discovery dish, seen from above on a kitchen worktop." caption="The Discovery dish, on the kitchen worktop before it went on the stand." >}}

## The main station

{{< photo src="images/setup/main-desk" width="1600" height="1200" alt="The main station desk: ESA ISS tracker on the left screen, a Yaesu FT-991A in a white 3D-printed NASA and JPL enclosure, an Icom IC-745 and power supplies on the right, a Radtel handheld, a keyboard and a MAD SCIENTIST desk mat." caption="The main station. ESA's ISS tracker is on the left screen." >}}

{{< photo src="images/setup/ft991a-enclosure" width="1600" height="1004" alt="Close-up of the Yaesu FT-991A in a white 3D-printed enclosure with NASA, JPL and Virginia Air and Space Science Center stickers, in front of a compact keyboard." caption="The FT-991A in the enclosure I printed." >}}

The FT-991A sits in an enclosure I designed and 3D printed to go round it and give the station a ground-station feel. The Icom IC-745 and the power supplies are to the right, and the Radtel RT-950 Pro in front is the handheld [radman](/projects/#radman) was written for.

## Lightning alert

{{< photo src="images/setup/esp32-lightning" width="1600" height="1200" alt="A round ESP32 display in a white 3D-printed stand, showing a lightning distance of 12 kilometres." caption="The lightning alert, showing 12 km." >}}

That's an ESP32 display I built, firmware included. It uses my Tempest weather station to warn me when lightning is close, so I can get the antennas down.

## Hardware research

Hardware bugs start on the bench. For the Gigastone travel router that meant a pry tool, a console on the UART pads (too limited to be useful) and then a Bus Pirate on the SPI flash chip to dump the firmware. Digging through the file system from there turned up [CVE-2024-44678](/research/cve-2024-44678/). The write-up has photos of the teardown.

## The other desk

{{< photo src="images/setup/desk-neon" width="1600" height="1200" alt="A neon-lit desk with an ON AIR sign, a Work hard play harder sign, a mechanical keyboard and a monitor showing a forest wallpaper." caption="The other desk, under the neon." >}}

{{< photo src="images/setup/desk-wide" width="1600" height="1200" alt="A wider view of the neon-lit desk at night, with the ON AIR and Work hard play harder signs. The right-hand screen is blurred." caption="Same desk, wider view." >}}

# Sensor prices in Pakistan for the smart chess board

Checked 21 December 2026. Every price below was read from the shop's own product page or its product data feed on that date. Prices are per piece unless a pack is stated. Nothing is estimated. colgroad.com was skipped because it doesn't stock reed switches.

Notes on the shops:
- hallroad.org now redirects to stem.pk, so the hallroad.org prices are listed under stem.pk.
- digilog.pk and hallroadlahore.pk use the same product names and URLs as stem.pk. They look like the same catalogue. digilog.pk shows "Sold out" next to the photos but still has an "Add to cart" button, so its stock status is unclear. stem.pk gives exact stock counts.

## 1. Reed switch, normally open (need 64)

| Shop | Product (exact name) | Price | Pack | Stock | Cost for 64 |
|---|---|---|---|---|---|
| stem.pk (hallroad.org) | [Y213 Reed Switch Magnetic Control Switch 2*14mm Normally Open Magnetic Induction Switch](https://stem.pk/product/y213-reed-switch-magnetic-control-switch-2-14mm-normally-open-magnetic-induction-switch/) | Rs 50 | 1 | 1797 in stock | Rs 3,200 |
| digilog.pk | [Y213 Reed Switch Magnetic Control Switch 2*14mm Normally Open Magnetic Induction Switch](https://digilog.pk/products/y213-reed-switch-magnetic-control-switch-2-14mm-normally-open-magnetic-induction-switch) | Rs 50 | 1 (none stated) | Unclear ("Sold out" label plus "Add to cart") | Rs 3,200 |
| stem.pk (hallroad.org) | [Reed Switch Sensor Reed Sensor Magneto Magnet Magnetic Switch Normally Open](https://stem.pk/product/reed-switch-sensor-reed-sensor-magneto-magnet-magnetic-switch/) | Rs 60 | 1 | In stock | Rs 3,840 |
| electronation.pk | [Reed Switch (Small)](https://electronation.pk/shop/switches-and-buttons/reed-switch/reed-switch-small/) | Rs 83 (was Rs 132) | 1 | In stock | Rs 5,312 |
| electronation.pk | [Reed Switch Big](https://electronation.pk/shop/switches-and-buttons/reed-switch/reed-switch-big/) | Rs 95 (was Rs 119) | 1 | Out of stock | Rs 6,080 |

- The Y213 is a glass, 2 x 14 mm, normally open switch. It's the one to buy.
- The stem.pk Rs 60 switch says "Normally Open" in its title but "Normally close Connection" in the description (20 mm long, 2.5 mm across). Check before ordering. electronation's "Reed Switch Big" description has the same text.
- electronation's "Reed Switch (Small)" is glass, but the page doesn't give its size or contact type.
- I found no plastic-encapsulated bare reed switches. The plastic items listed are door sensors (2-wire or 3-wire NO/NC), for example the stem.pk "NC NO 3-Wire Reed Switch Sensor" at Rs 210. These are far too big for a chess board.

## 2. Hall effect sensor, unipolar digital, bare TO-92 (need 64)

| Shop | Product (exact name) | Price | Pack | Stock | Cost for 64 |
|---|---|---|---|---|---|
| hallroadlahore.pk | [A3144E Hall Effect Sensor (44E) – Magnetic Switch IC for Speed, RPM & Position Sensing](https://hallroadlahore.pk/products/hall-effect-sensor-44e-in-pakistan) | Rs 29 (was Rs 30) | 1 | Not shown | Rs 1,856 |
| stem.pk (hallroad.org) | [A3144E Hall Effect Sensor 44E](https://stem.pk/product/hall-effect-sensor-44e-in-pakistan/) | Rs 30 | 1 | 804 in stock | Rs 1,920 |
| digilog.pk | [A3144E Hall Effect Sensor 44E](https://digilog.pk/products/hall-effect-sensor-44e-in-pakistan) | Rs 30 | not stated | Unclear ("Sold out" label plus "Add to cart") | Rs 1,920 |
| electronicstore.pk | [3144 Hall Effect Sensor Price in Pakistan](https://electronicstore.pk/product/3144-hall-effect-sensor-price-in-pakistan/) | Rs 50 (was Rs 65) | 1 | In stock | Rs 3,200 |
| electronation.pk | [Hall Sensor 44E](https://electronation.pk/shop/arduino-iot-boards/sensors/accelero-gyro-imu-magneto/hall-sensor-44e/) | Rs 175 (was Rs 198) | 1 | In stock | Rs 11,200 |

Other hall sensors I saw:
- stem.pk, [A1104E A04E New Original Hall Monopole Switch Small Volume TO-92uA](https://stem.pk/product/a1104e-hall-effect-sensor-module-in-pakistan/): Rs 30, out of stock. This one is also a unipolar digital switch, so it would work.
- stem.pk, [41F Hall Bipolar Element](https://stem.pk/product/41f-hall-bipolar-element-electric-car-motor-sensor-hall-sensor-buy-in-pakistan/): Rs 50, 1103 in stock. Wrong kind: it's bipolar.
- stem.pk, [Linear Hall Effect Sensor 49E OH49E SS49E](https://stem.pk/product/linear-hall-effect-sensor-49e-oh49e-ss49e-hall-element-in-pakistan/): Rs 40. electronicstore.pk, [49E Hall Effect Sensor](https://electronicstore.pk/product/49e-hall-effect-sensor-price-in-pakistan/): Rs 50. electronation.pk, [UGN3503 AH3503 Hall Effect Sensor](https://electronation.pk/shop/arduino-iot-boards/sensors/distance-proximity/ugn3503-ah3503-hall-effect-sensor/): Rs 175. All three are wrong kind: they're linear (analog output).
- electronation.pk, [AH175 Hall Sensor](https://electronation.pk/shop/arduino-iot-boards/sensors/others/ah175-hall-sensor/): Rs 263. The page doesn't say whether it is unipolar, bipolar or latching.
- OH137 and US1881: not listed at stem.pk, electronation.pk or electronicstore.pk. (The US1881 is a latching sensor anyway, so it's the wrong kind.)
- The A3144 has an open-collector output, so every sensor needs a pull-up resistor (about 10k). Those 64 resistors aren't priced here.

## 3. 74HC165 shift register (need 8 for the hall version)

| Shop | Product (exact name) | Price | Pack | Stock | Cost for 8 |
|---|---|---|---|---|---|
| stem.pk (hallroad.org) | [74HC165 Parallel To Serial 8 Bit Shift Register IC](https://stem.pk/product/74hc165-8-bit-shift-register-ic-in-pakistan/) | Rs 120 | 1 | 23 in stock | Rs 960 |
| digilog.pk | [74HC165 Parallel To Serial 8 Bit Shift Register IC](https://digilog.pk/products/74hc165-8-bit-shift-register-ic-in-pakistan) | Rs 120 | 1 | Unclear ("Sold out" label plus "Add to cart") | Rs 960 |
| electronicstore.pk | [SN74LS165AN DIP-16 Parallel Load 8-Bit Shift Register IC](https://electronicstore.pk/product/sn74ls165an-sn74ls165n-74ls165-dip-16-parallel-load-8-bit-shift-register-ic/) | Rs 90 (was Rs 120) | 1 | In stock | Rs 720 |
| electronation.pk | not listed (it has 74HC164, 74HC595 and CD4094 but no 165) | | | | |

The 74LS165 is the older LS family. It works at 5 V but isn't rated for 3.3 V, so the 74HC165 is the safer choice.

## 1N4148 diodes (for the reed matrix, need 64)

- colgroad.com: Rs 5 each (the figure you gave me). 64 cost Rs 320.
- electronicstore.pk, [1N4148 Signal Diode Fast Switching Diode](https://electronicstore.pk/product/1n4148-signal-diode-fast-switching-diode/): Rs 5 (was Rs 10), in stock.
- stem.pk, [IN4148 1N4148 Diode](https://stem.pk/product/in4148-1n-4148-diode/): Rs 10, 1525 in stock.
- electronation.pk, [IN4148 Diode 1N4148 / 1N914 Signal Diode](https://electronation.pk/shop/common-components/diodes/in4148-diode-1n4148-1n914-signal-diode/): Rs 11.

## Cheapest option for 64 squares

- **Reed version:** 64 x Y213 reed switch at stem.pk (Rs 3,200) plus 64 x 1N4148 from colgroad.com (Rs 320) comes to **Rs 3,520**.
- **Hall version:** 64 x A3144E at stem.pk (Rs 1,920) plus 8 x 74HC165 at stem.pk (Rs 960) comes to **Rs 2,880**. With the hallroadlahore.pk price of Rs 29 (stock not shown) it's Rs 2,816. This doesn't include the 64 pull-up resistors.

Both totals leave out delivery.

## Footnote: modules (too big for this build)

| Shop | Product | Price | Stock |
|---|---|---|---|
| stem.pk | [Ky 003 Hall Magnetic Force Sensor Module For Arduino Hall Effect](https://stem.pk/product/ky003-hall-magnetic-force-sensor-module-for-arduino-in-pakistan/) | Rs 110 | 54 in stock |
| stem.pk | [Hall Effect Sensor Module 3144](https://stem.pk/product/hall-effect-sensor-module-3144-in-pakistan/) | Rs 130 | 2 in stock |
| stem.pk | [Ky-025 Reed Switch Sensor](https://stem.pk/product/reed-switch-sensor-reed-sensor-module-magnetron-magnet-magnetic-switch/) | Rs 110 | 65 in stock |
| stem.pk | [Ky 021 Mini Magnetic Reed Sensor Module 3-pin](https://stem.pk/product/ky-021-mini-magnetic-reed-sensor-module-in-pakistan/) | Rs 90 | Out of stock |
| electronation.pk | [KY-021 Mini Magnetic Reed Module for Arduino](https://electronation.pk/shop/arduino-iot-boards/sensors/others/ky-021-mini-magnetic-reed-module-for-arduino/) | Rs 164 (was Rs 297) | In stock |
| electronation.pk | [Hall Effect Sensor Module](https://electronation.pk/shop/arduino-iot-boards/sensors/hall-effect-sensor-module/) | Rs 153 (was Rs 204) | In stock |
| electronicstore.pk | [KY-025 Reed Switch Module](https://electronicstore.pk/product/ky-025-reed-switch-module-price-in-pakistan/) | Rs 200 (was Rs 250) | In stock |

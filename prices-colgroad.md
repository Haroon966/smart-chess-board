# Smart chess board parts on colgroad.com

The 5 V adapter and DC barrel jack below were dropped on 22 December 2026 when the board switched to a built-in battery. See prices-battery.md for the battery parts.

Checked 21 December 2026. Prices in PKR, the current price shown on each product page (several items show a higher crossed-out regular price; the lower current price is used). Product pages list delivery as a flat Rs 350 across Pakistan, not included below. Found with the store's own product search (WooCommerce Store API and site search), prices confirmed on the product pages.

## Still to buy

| Part | Product name | URL | Price | Pack size | Qty needed | Line total |
| --- | --- | --- | --- | --- | --- | --- |
| Reed switch, normally open | Not found on colgroad.com | | | | 64 | |
| 1N4148 diode | 1N4148 Switching Diode (100V 0.2A) | https://colgroad.com/product/1n4148-zener-diode-100v-0-2a/ | Rs 5 | 1 piece (page says "Rs. 5 per piece") | 64 | Rs 320 |
| Neodymium disc magnet, about 10 x 3 mm | 10x4mm Mini Round Heavy Duty Neodymium Magnets | https://colgroad.com/product/10x4mm-mini-round-heavy-duty-neodymium-magnets/ | Rs 40 | 1 piece | 32 | Rs 1,280 |
| 5 V power supply, 4 A or more | 5V 4A Professional Adapter for Jetson Nano 5.5mm DC Barrel Jack | https://colgroad.com/product/5v-4a-professional-adapter-for-jetson-nano-5-5mm-dc-barrel-jack/ | Rs 850 | 1 | 1 | Rs 850 |
| 1000 µF capacitor | 1000μF 1000uF 25V Electrolytic Polarized Capacitor | https://colgroad.com/product/1000%ce%bcf-1000uf-25v-electrolytic-polarized-capacitor/ | Rs 40 | 1 | 1 | Rs 40 |
| 330 Ω resistor | Metal Film Resistors (1Ω – 820Ω) (1/4 Watt), option 330Ω | https://colgroad.com/product/metal-film-resistors-1%cf%89-820%cf%89-1-4-watt/ | Rs 2 | 1 piece (page says "Rs. 2 per piece") | 1 | Rs 2 |
| 74AHCT125 level shifter (substitute) | 74126 Quad 3-State Bus Buffer IC (DIP) | https://colgroad.com/product/74126-quad-3-state-bus-buffer-ic-dip/ | Rs 90 | 1 | 1 | Rs 90 |
| 10 kΩ resistor | Metal Film Resistors (1kΩ – 10MΩ) (1/4 Watt), option 10kΩ | https://colgroad.com/product/metal-film-resistors-1k%cf%89-10m%cf%89-1-4-watt/ | Rs 2 | 1 piece | 8 | Rs 16 |
| Buzzer | 5V Mini Electronic Passive Buzzer | https://colgroad.com/product/5v-mini-electronic-passive-buzzer/ | Rs 40 | 1 | 1 | Rs 40 |
| Push button | Tactile Push Button Switch (Big/Small), big | https://colgroad.com/product/tactile-push-button-switch-big-small/ | Rs 20 (big), Rs 5 (small) | 1 | 1 | Rs 20 |
| Hook-up wire | Hard Core Wire for Breadboard (1 Meter) | https://colgroad.com/product/hard-core-wire-for-breadboard-1-meter/ | Rs 50 | 1 metre | 10 m (estimate: 16 wires of about 45 cm, plus spare) | Rs 500 |
| DC barrel jack | DC Barrel Power Jack Female Connector Wire | https://colgroad.com/product/dc-barrel-power-jack-female-connector-wire/ | Rs 50 | 1 | 1 | Rs 50 |
| Perfboard | Big Dotted Veroboard (10cm x 24cm) | https://colgroad.com/product/big-dotted-veroboard-10cm-x-24cm/ | Rs 200 | 1 | 1 | Rs 200 |

Total for the priced parts still to buy: **Rs 3,408** (excludes reed switches, delivery, and the top sheet, base and chess set, which weren't looked up).

## Already have (reference only, not in the total)

| Part | Product name | URL | Price | Pack size | Qty needed | Line total |
| --- | --- | --- | --- | --- | --- | --- |
| ESP32 DevKit | ESP32 WiFi + Bluetooth Board Type-C (30 Pin) (Pre-Soldered) | https://colgroad.com/product/esp32-wifi-bluetooth-board-type-c-30-pin-pre-soldered/ | Rs 1,050 | 1 | 1 | Rs 1,050 |
| Arduino Uno | Arduino Uno R3 DIP ATMEGA328P Development Board | https://colgroad.com/product/arduino-uno-r3-dip-atmega328p-development-board/ | Rs 1,150 | 1 | 1 | Rs 1,150 |
| WS2812B LED strip, 64+ LEDs | Not found on colgroad.com | | | | 1 | |

## Notes

- Reed switches: the only reed listing is "Magnetic Door Sensor Wired Reed Switch" (https://colgroad.com/product/magnetic-door-sensor-wired-reed-switch/), out of stock and a door/window contact, not the small glass switch this board needs. Treated as not found.
- WS2812B / NeoPixel / addressable LED strip: no results for "ws2812", "ws2812b", "neopixel", "led strip", "addressable".
- 74AHCT125 and 74HCT125: no results. The 74126 is the same quad buffer family; its enable pins are active high (tie to 5 V, not ground). The page describes it as TTL on a 5 V supply, which accepts the ESP32's 3.3 V as a high input. Another option on the site: "I2C Bi-Directional Logic Level Converter Module", Rs 70 (https://colgroad.com/product/i2c-bi-directional-logic-level-converter-module/), but that MOSFET type is slower and less reliable for WS2812 data.
- Magnets: no 10 x 3 mm listing. 10x4mm (Rs 40) is closest; "8x3mm Mini Round Heavy Duty Neodymium Magnets" is Rs 30 (https://colgroad.com/product/8x3mm-mini-round-heavy-duty-neodymium-magnets/), which would make 32 cost Rs 960.
- Buzzer: passive chosen so the ESP32 can play different tones. "Electromagnetic Active Buzzer 5V (XHXDZ-TMB12A05)" is also Rs 40.
- The ESP32 listing showed "Only 1 left in stock".

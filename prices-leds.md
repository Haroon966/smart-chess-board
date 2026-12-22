# Smart chess board: 64 addressable 5 V LEDs

Checked 22 December 2026. Prices in PKR, the current price on each product page (Daraz shows a crossed-out price on many listings; the lower current price is used). Delivery is not included. Need: at least 64 WS2812B or compatible 5 V pixels, one under each 5 cm square, cut and rewired in a snake, so the LED spacing on the strip doesn't matter.

How each shop was searched: colgroad.com, stem.pk and electronation.pk through their WooCommerce store search (ws2812, neopixel, addressable, led strip, pixel, rgb led); digilog.pk and hallroadlahore.pk in a browser (curl gets a Cloudflare check), searching ws2812 and addressable; Daraz through its search JSON (ws2812b pages 1 to 3, ws2812, neopixel, sk6812), then each listing opened in a browser and every variant clicked to read its price, because Daraz only shows the default variant's price in search.

## Ranked: cheapest ways to get 64 usable LEDs

Only options that can be split into 64 separate pixels count here (sticks, rings and 8 x 8 panels can't be spread out to 5 cm).

1. **Rs 1,850, 90 LEDs.** Daraz, Fahad Rashid: 1 m (Rs 1,050) + 0.5 m (Rs 800) of "5V WS2812B Addressable LED Strip Light RGB (60 Leds/m) IP65 Pixel Led Strip Waterproof with Silicon Coating in Pakistan (High Quality)". 5 V, IP65 silicone coated, rated 5.0 from 23 ratings. https://www.daraz.pk/products/5-ws2812b-led-rgb-ip65-led-i936079792.html
2. **Rs 2,000, 120 LEDs.** Daraz, Sindh Electronics.: 2 x the IP30-1M-60LED variant (Rs 1,000 each) of "1M - WS2812B IP65, IP30, IP67 LED Pixel Strip Addressable Strip for Arduino 60-Led/M". 5 V, IP30 (bare, non-waterproof), rated 3.8 from 34 ratings (21 five-star, 8 one-star). https://www.daraz.pk/products/1m-ws2812b-ip65-ip30-ip67-led-pixel-strip-addressable-strip-for-arduino-60-ledm-i399003161.html
3. **Rs 2,600, 75 LEDs.** Daraz, Fahad Rashid: 2 x 1 m (Rs 950 each) + 0.5 m (Rs 700) of "5V WS2812B Addressable LED Strip Light RGB (30 Leds/m) IP65 Pixel Led Strip Waterproof with Silicon Coating in Pakistan". 5 V, IP65, rated 5.0 from 3 ratings. https://www.daraz.pk/products/5v-ws2812b-30-65-i939752515.html

Next after these: the round WS2812B boards with an aluminium heatsink (Daraz, AAM Online Store, Rs 2,750 for 65), then single silicone WS2812 beads from stem.pk or digilog.pk (Rs 3,200 for 64), then any 5 m reel (Rs 4,410 and up).

## Recommendation

Buy option 2: two 1 m pieces of the IP30 60/m strip from Sindh Electronics. on Daraz, Rs 2,000 for 120 LEDs.

- It's 5 V WS2812B.
- IP30 means bare copper pads with no silicone, so each cut piece takes wires straight away. The two IP65 options are cheaper (Rs 150 and more) but every one of the 64 pieces would need its silicone coating cut back before soldering, which is 128 extra fiddly jobs.
- One seller, one order, one variant at quantity 2 (Daraz allows up to 5).
- 120 LEDs leaves 56 spares for mistakes.
- Downside: the 3.8 rating includes 8 one-star ratings out of 34. The reviews shown first say it works. Test both metres with a few LEDs lit before cutting.

If you'd rather save the Rs 150, option 1 (Fahad Rashid, 5.0 from 23) is the cheapest and the better-rated seller, but plan on stripping silicone at every cut.

Photo of the recommended strip (from the Sindh Electronics. listing): /home/olufsen/whatsapp-bridge/outbox/chess-parts/led-option.jpg. The listing's photo shows a sleeved strip; the IP30 variant you'd order has the same LEDs and pads without the sleeve.

## Daraz

Ratings are the listing's average and count on 22 December 2026. Daraz caps each variant at 5 per order on these listings. Stock: every variant below could be added to cart except where noted.

| Product title | Seller | URL | Variant and price | LEDs per m or pack | Voltage, IP | Rating | Cost for 64+ LEDs |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 5V WS2812B Addressable LED Strip Light RGB (60 Leds/m) IP65 Pixel Led Strip Waterproof with Silicon Coating in Pakistan (High Quality) | Fahad Rashid | https://www.daraz.pk/products/5-ws2812b-led-rgb-ip65-led-i936079792.html | 0.5 m Rs 800; 1 m Rs 1,050; 5 m Rs 4,406 (was Rs 5,000) | 60/m | 5 V, IP65 | 5.0 (23) | 1 m + 0.5 m = Rs 1,850 (90 LEDs) |
| 1M - WS2812B IP65, IP30, IP67 LED Pixel Strip Addressable Strip for Arduino 60-Led/M | Sindh Electronics. | https://www.daraz.pk/products/1m-ws2812b-ip65-ip30-ip67-led-pixel-strip-addressable-strip-for-arduino-60-ledm-i399003161.html | IP30 1 m Rs 1,000; IP65 1 m Rs 1,100; IP67 1 m Rs 1,150 (out of stock) | 60/m | 5 V, IP30/IP65/IP67 | 3.8 (34) | 2 x IP30 1 m = Rs 2,000 (120 LEDs) |
| 5V WS2812B Addressable LED Strip Light RGB (30 Leds/m) IP65 Pixel Led Strip Waterproof with Silicon Coating in Pakistan | Fahad Rashid | https://www.daraz.pk/products/5v-ws2812b-30-65-i939752515.html | 0.5 m Rs 700; 1 m Rs 950; 5 m Rs 4,500 | 30/m | 5 V, IP65 | 5.0 (3) | 2 x 1 m + 0.5 m = Rs 2,600 (75 LEDs) |
| 5V WS2812B Addressable LEDs With Heatsink Board | AAM Online Store (Karachi) | https://www.daraz.pk/products/5-ws2812b-leds-i485260888.html | 2 pcs Rs 150; 3 pcs Rs 180; 5 pcs Rs 250; 10 pcs Rs 400 | 1 LED per round board | 5 V, non-waterproof | 5.0 (2) | 5 x 10 pcs + 3 x 5 pcs = Rs 2,750 (65 LEDs); the 5-per-variant cap stops 7 x 10 pcs |
| 300 LED WS2812B Addressable RGB Strip 5M 5V Digital Pixel Lights (60/m) IP30 5M | Sindh Electronics. | https://www.daraz.pk/products/300-led-ws2812b-addressable-rgb-strip-5m-5v-digital-pixel-lights-60m-ip30-5m-i509629344.html | 5 m Rs 4,600 (was Rs 5,200) | 60/m, 300 LEDs | 5 V, IP30 | No ratings | Rs 4,600 (300 LEDs) |
| 5 Meter WS2812B 5V Pixel Led IP30 Non Waterproof Strip | ZALMI WATCHES AND WALLET | https://www.daraz.pk/products/5-ws2812b-5v-30-i936961987.html | Rs 4,800 | Page says "Led/m. 60" | 5 V, IP30 | No ratings | Rs 4,800 |
| 5V WS2812B Addressable Pixel RGB Led Strip Light IP65 Waterproof | ZALMI WATCHES AND WALLET | https://www.daraz.pk/products/5v-ws2812b-ip65-i938336082.html | Rs 1,000 | 60/m; the page doesn't give the length | 5 V, IP65 | No ratings | Not counted: length not stated |
| 1-10pcs Electronic Building Block One RGB 1Bit Low Power Long Life WS2812B Serial 5050 Full Color LED Module | Buy More Save More Store (overseas) | https://www.daraz.pk/products/1-10-rgb-1-ws2812b-5050-i1964242353.html | 1 pc Rs 566; 5 pcs Rs 985; 10 pcs Rs 1,720 | 1 LED per module | 5 V | No ratings | 5 x 10 pcs + 3 x 5 pcs = Rs 11,555 (65) |
| 10/5/1PC 5V 1Bit WS2812 5050 RGB LED Ring Lamp Light + Integrated Drivers For Arduino Diy | Buy More Save More Store (overseas) | https://www.daraz.pk/products/5v-1bit-ws2812-5050-rgb-led-arduino-diy-1510-i1990048406.html | 1 pc Rs 612; 5 pcs Rs 876; 10 pcs Rs 1,154 | 1 LED per board | 5 V | No ratings | 5 x 10 + 3 x 5 = Rs 8,398 (65) |
| 1-10pcs WS2812 RGB LED Breakout Module For Arduino Diy Kit | Buy More Save More Store (overseas) | https://www.daraz.pk/products/1-10pcs-ws2812-rgb-led-arduino-diy-diy-i1954240678.html | 1 pc Rs 515; 5 pcs Rs 813; 10 pcs Rs 1,378 | 1 LED per board | 5 V | 5.0 (1) | 5 x 10 + 3 x 5 = Rs 9,329 (65) |
| WS2812 LED Breakout Board Module RGB | Arduinopak | https://www.daraz.pk/products/ws2812-led-rgb-i253905082.html | Rs 230 each | 1 LED | 5 V | 5.0 (1) | 64 x Rs 230 = Rs 14,720 |
| NeoPixel Stick 8x5050 RGB LED+Integrated WS2812 driver led strip stick 8-bit PWM | Arduinopak | https://www.daraz.pk/products/8x5050-rgb-led-ws2812-led-8-pwm-i253905135.html | Rs 310 | 8 LEDs on one stick | 5 V | 5.0 (1) | Not usable: the 8 LEDs sit on one small board and can't be spread to 5 cm |
| WS2812 5050 8Bit RGB LED Module Built-In Full Color-Driven Development Board For DIY Electronics | Buy More Save More Store (overseas) | https://www.daraz.pk/products/ws2812-5050-8-rgb-led-diy-i1964369876.html | 5 pcs Rs 840 (white) to 15 pcs Rs 1,630 (black) | 8 LEDs per stick | 5 V | No ratings | Not usable (stick) |
| WS2812 5050 RGB LED Strip Built-in Driver - Round/Square Multi-Shape Multi-Size 1/3/4/7/8/16/25/64-bit Square / Round | Buy More Save More Store (overseas) | https://www.daraz.pk/products/ws2812-5050-rgb-13478162564-i1961782995.html | Square 64-bit Rs 1,534; Round 1 bit Rs 589 | 8 x 8 panel or single | 5 V | No ratings | 64-bit panel not usable (LEDs too close together) |

Also seen in Daraz search, not useful: 12 V WS2811 strips (Fahad Rashid Rs 700, Fareed Branded Items Rs 5,000), and 8 x 8 WS2812 matrix panels from Rs 1,112 (LEDs about 1 cm apart, can't be spread to 5 cm). Daraz showed standard delivery as Rs 165 on one listing, for its default location; your own charge shows at checkout.

## stem.pk

| Product title | URL | Price | LEDs per m or pack | Voltage, IP | Stock | Cost for 64+ LEDs |
| --- | --- | --- | --- | --- | --- | --- |
| 5V 5 Meter Addressable LED Strip WS2812B 30 LED Per Meter | https://stem.pk/product/5v-5-meter-addressable-led-strip-ws2812b/ | Rs 4,540 | 30/m, 150 LEDs | 5 V, not waterproof | 1 in stock | Rs 4,540 |
| Neopixel WS2812B Addressable LED Strip 60 LED/meter With Remote And Power Supply | https://stem.pk/product/5-meter-reel-ws2812b-addressable-led-strip-60-led-per-meter-ip20/ | Rs 7,060 | 60/m, 300 LEDs, with 5 V 2 A supply, remote, controller | 5 V, IP20 | 2 in stock | Rs 7,060 |
| 2812 LED Strip | https://stem.pk/product/2812-led-strip/ | Rs 4,540 | 60/m, 5 m | 5 V | Out of stock | |
| 1 Piece RGB Waterproof WS2812 Addressable LED Strip For Arduino (individually Controllable!) | https://stem.pk/product/1-piece-rgb-waterproof-ws2812-addressable-led-strip-for-arduino-individually-controllable/ | Rs 50 | 1 LED (photos show one silicone bead on thin wires, cut from a string) | Voltage not stated, waterproof | 85 in stock | 64 x Rs 50 = Rs 3,200 |
| WS2812 RGB LED Breakout Board Module, Smart Addressable LED for Arduino & Projects | https://stem.pk/product/ws2812-rgb-led-breakout-board-module-smart-addressable-led-for-arduino-amp-projects/ | Rs 140 | 1 LED | 5 V | 267 in stock | 64 x Rs 140 = Rs 8,960 |
| NeoPixel Stick 8×5050 RGB LED with WS2812 Driver, 8-Bit LED Strip Module | https://stem.pk/product/neopixel-stick-8x5050-rgb-led-with-ws2812-driver-8-bit-led-strip-module/ | Rs 210 | 8 LEDs on one stick | 5 V | 336 in stock | 8 x Rs 210 = Rs 1,680, but not usable (can't spread to 5 cm) |
| 5V Addressable LEDS Strip 10 meter | https://stem.pk/product/5v-5meter-addressable-leds-strip/ | Rs 2,020 | Not stated | 5 V | 4 in stock | Not counted: the page gives no chip or LED count, and the photos show a USB fairy-light kit with remote, not a WS2812B strip |
| 50 LED's Pack 12mm Neo Pixels Addressable LED Diffused Digital RGB Pixel LED Light | https://stem.pk/product/addressable-led-in-pakistan-ws2811-compatible-ws1903-ucs1903b/ | Rs 2,020 | 50 pixels, 80 mm apart | 5 V, IP68 | In stock | 2 packs = Rs 4,040 (100); WS2811-compatible 12 mm pixels, not 5050 |

Excluded: "12V WS2811 LED Strip Lights, RGB LED Pixel Strip 5m 300 LEDS IP30..." (Rs 6,050), 12 V.

## digilog.pk

Same catalogue and prices as stem.pk.

| Product title | URL | Price | Pack | Stock | Cost for 64+ LEDs |
| --- | --- | --- | --- | --- | --- |
| 1 Piece RGB Waterproof WS2812 Addressable LED Strip For Arduino (individually Controllable!) | https://digilog.pk/products/1-piece-rgb-waterproof-ws2812-addressable-led-strip-for-arduino-individually-controllable | Rs 50 | 1 LED | Pickup available at the store | Rs 3,200 |
| WS2812 RGB LED Breakout Board Module, Smart Addressable LED for Arduino & Projects | https://digilog.pk/products/ws2812-rgb-led-breakout-board-module-smart-addressable-led-for-arduino-amp-projects | Rs 140 (was Rs 180) | 1 LED | In stock | Rs 8,960 |
| NeoPixel Stick 8x5050 RGB LED with WS2812 Driver - 8-Bit LED Strip Module | https://digilog.pk/products/neopixel-stick-8x5050-rgb-led-with-ws2812-driver-8-bit-led-strip-module | Rs 210 | 8 LEDs | In stock | Not usable (stick) |
| 5V Addressable LEDS Strip 10 meter | https://digilog.pk/products/5v-5meter-addressable-leds-strip | Rs 2,020 | Not stated | Pickup available | Not counted (see stem.pk) |
| 5V 5 Meter Addressable LED Strip WS2812B 30 LED Per Meter | https://digilog.pk/products/5v-5-meter-addressable-led-strip-ws2812b | Rs 4,540 (search page) | 150 LEDs | Sold out | |
| Neopixel WS2812B Addressable LED Strip 60 LED/meter With Remote And Power Supply | https://digilog.pk/products/5-meter-reel-ws2812b-addressable-led-strip-60-led-per-meter-ip20 | Rs 7,060 (search page) | 300 LEDs | In stock (search page) | Rs 7,060 |

## hallroadlahore.pk

| Product title | URL | Price | LEDs | Voltage, IP | Stock | Cost for 64+ LEDs |
| --- | --- | --- | --- | --- | --- | --- |
| WS2812B Addressable RGB LED Strip 5 Meter – 5V, 30 LEDs/m, IP65 Waterproof, Arduino & ESP32 | https://hallroadlahore.pk/products/1-meter-30-addressable-leds-strip-ws2812b-in-pakistan | Rs 4,410 | 30/m, 150 LEDs | 5 V, IP65 | In stock | Rs 4,410 (the web address says 1 meter, but the page sells a 5 m roll) |
| DC 5V WS2812B 5 Meter 60 Strip Addressable LEDs | https://hallroadlahore.pk/products/dc-5v-ws2812b-5-meter-60-strip-addressable-leds | Rs 6,500 | 60/m, 5 m | 5 V, IP not stated | In stock | Rs 6,500 |
| WS2812 RGB LED Breakout Board Module, Smart Addressable LED for Arduino & Projects | https://hallroadlahore.pk/products/ws2812-rgb-led-breakout-board-module-smart-addressable-led-for-arduino-amp-projects | Rs 140 (was Rs 176), search page | 1 LED | 5 V | Add to cart shown | Rs 8,960 |
| NeoPixel Stick 8x5050 RGB LED with WS2812 Driver - 8-Bit LED Strip Module | https://hallroadlahore.pk/products/neopixel-stick-8x5050-rgb-led-with-ws2812-driver-8-bit-led-strip-module | Rs 206 (was Rs 210), search page | 8 LEDs | 5 V | Add to cart shown | Not usable (stick) |

## colgroad.com and electronation.pk

- colgroad.com: nothing for ws2812, neopixel, addressable or pixel.
- electronation.pk: nothing for ws2812, neopixel or addressable. Its "Multicolor LED Strip" (Rs 1,704) and "KY-009 RGB LED SMD module" (Rs 76) aren't addressable.

## Not found

- No shop sells WS2812B strip by the metre at 144/m, or as 2 m or 3 m lengths; the shortest pieces found were 0.5 m and 1 m on Daraz.
- No SK6812 strips turned up at any of the shops.

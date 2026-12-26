# Smart chess board build plan

Two players, new board, ESP32. No screen on the board: a phone app connected over Bluetooth (BLE) shows the messages and the move list.

## What the board does

- Lift a piece and the squares it can legally move to light up.
- Put it on an illegal square and that square blinks red until you put it back.
- Check: the king's square turns red. Checkmate and stalemate each get their own light pattern and buzzer sound.
- It handles castling, en passant and promotion. When a pawn reaches the last row, the board waits while you swap it for the new piece, a queen unless you choose another piece in the phone app. The turn passes once the new piece is down.
- It knows the draw rules, and it recovers from slides, knocked-over pieces and castling with the rook first (see Firmware).
- It knows whose turn it is and refuses moves by the wrong side.
- The phone app shows the last move, whose turn it is, the move list, and messages like "Check" or "Illegal: king would be in check". The board still works with only its lights and buzzer if no phone is connected.

How it knows the pieces: every piece has a magnet underneath, and every square has a reed switch. The board only knows that a square has something on it, not which piece. So each game starts from the normal setup, and the board tracks every move from there. If someone knocks a piece over, the board waits until the position matches again.

## Colours

| Where | Colour |
| --- | --- |
| Side walls and the border around the squares | Matte black, #121212, painted. The MDF inside stays raw |
| Light squares | #F4F5F6, printed on the translucent vinyl |
| Dark squares | Graphite grey, #6B7078, printed on the translucent vinyl |
| Legal move light | Blue, #1D4ED8 |
| Finish the move light (castling rook, pawn to take off, promotion swap, knocked piece) | Amber, #D99400 |
| Illegal move or check light | Red, #E4002B. Illegal squares also blink |

The dark squares are grey because grey tints the LED light less than brown does, so blue, amber and red stay closer to their own colour.

Print a small sample of both squares and check it over a lit LED before the full print. The colour on a screen won't match the print exactly, and the light has to come through the dark squares.

Don't rely on colour alone: illegal squares blink, and the phone says in words what each light means.

## Parts

This is everything for one board, in exact quantities. You have the ESP32; everything else, the LED strip included, is still to buy. The board only uses the ESP32 (it has Bluetooth and enough pins), so your Arduino Uno isn't needed. Check you also have:

- 64 reed switches, normally open (chosen over hall sensors on 21 Dec 2026: simpler wiring, no power needed). Y213 2 x 14 mm glass, Rs 50 each, ordered from digilog.pk. Bend the legs gently, away from the glass
- 64 small signal diodes, 1N4148 (these stop false readings when several pieces are down)
- 32 neodymium disc magnets, about 10 mm x 3 mm, one glued under each piece. Bought now for testing; if the magnetic chess set's own magnets trigger the reed switches, the board doesn't need them
- 1 WS2812B LED strip, at least 64 LEDs (we cut it and use one LED per square). Ordered: the 5V 5 Meter Addressable LED Strip WS2812B 30 LED Per Meter from digilog.pk, Rs 4,540 (150 LEDs, cut 64). Daraz has a cheaper 2 m strip (2 x 1 m, 60 LED/m IP30, Sindh Electronics., Rs 2,000, prices-leds.md), but the 5 m reel was chosen
- 2 x 18650 Li-ion cells, wired in parallel (1S2P). Priced: Li-Ion 3.7V 18650 2000mAh at colgroad.com, Rs 300 each
- 2 x single 18650 holders, wired plus to plus and minus to minus (two-cell holders usually come wired in series, which is wrong here)
- 1 USB-C charge and 5 V boost module for one lithium cell, 5 V at 2 A out. Ordered: IP5306 5V 2A Type-C module from digilog.pk, Rs 210 (colgroad.com doesn't sell one)
- 1 on/off switch between the module's 5 V out and the board. Priced: 2-Pin On/Off Rocker Switch (Big) at colgroad.com, Rs 30
- 1 x 1000 µF capacitor across the LED power, and 1 x 330 Ω resistor on the LED data line
- 1 level shifter chip for the LED data line, planned as a 74AHCT125 (the ESP32 sends 3.3 V and the strip wants 5 V; it often works without one, but a suitable chip stops flicker). The order has a 74126 instead, which isn't a straight swap. Still an open choice, see Level shifter below
- 8 x 10 kΩ resistors (pull-ups for the column pins)
- Hook-up wire, 8 m (16 row and column wires of about 45 cm, plus the power wires)
- 1 perfboard for the ESP32, level shifter, capacitor and resistors
- 1 buzzer and 1 push button (new game). No screen; the phone app takes its place
- Top sheet: 1 piece, 18 x 18 in (45.7 cm), 3 mm white frosted (opal) acrylic. It has to let the LED light through, so plain MDF or plywood won't show the lights unless you cut a window over every square. 3 mm also keeps the magnet close enough to the reed switch (build step 1 checks this)
- Square pattern: a printed translucent vinyl sticker, 40 x 40 cm, with the 8 x 8 light (#F4F5F6) and dark (#6B7078) squares, stuck on top of the acrylic. A sign or print shop can make it (or paint the dark squares thinly instead)
- Light dividers: an egg-crate grid of 3 mm MDF or plywood strips, 2 cm tall, 7 strips each way (14 in all), 40 cm long, slotted halfway so they lock together. It stops each LED lighting its neighbours and holds the top sheet up
- Base: 1 piece, 18 x 18 in (45.7 cm), 6 to 7 mm MDF or plywood. The LED strip pieces, switches and wiring sit on it
- Side walls: 4 strips of wood about 1 cm thick and 3 cm tall, two at 45.7 cm and two at 43.7 cm. One wall gets holes for the USB-C port, the rocker switch and the push button
- Matte black paint (#121212) for the outside of the side walls and the border of the top sheet around the squares. Not priced
- Wood glue (Fevicol) to hold the walls to the base. The top sheet sits on the walls and dividers, held by a strip of double-sided tape so it can come off for repairs
- 1 chess set: a standard set with a king about 7 to 8 cm tall and piece bases no wider than about 3.5 cm, so each piece fits inside a 5 cm square

Optional, dropped from the order on 22 December 2026: wood screws (the walls are glued), rubber feet (nice to have), felt pads (the magnetic set has felt bottoms) and super glue (only for gluing magnets under pieces, which the magnetic set doesn't need).

The board parts and the chess set are priced on Daraz (prices-daraz.md, checked 22 December 2026). Picks:

- Top sheet: AAM Online Store, 18x18 in acrylic sheet, Milky White 3mm, Rs 760 (https://www.daraz.pk/products/18x18-inches-plastic-acrylic-sheet-plexiglass-board-i198470971.html). It's 45.7 cm, the same as the 18 x 18 in base, so only its corners need cutting, to a 15 mm radius. The 24x24 in sheet from the same seller (Rs 1,550) would only be needed to cut a full 46 cm
- Square pattern: Premium Mart custom vinyl print, Rs 2,000. Ask for translucent (backlit) vinyl printed 40 x 40 cm, the listing doesn't say it is. A local print shop may be cheaper
- Light dividers: Smart Accessories, 4 pcs 16x12 in 3.2 mm MDF, Rs 699 (list price, may be less at checkout)
- Base: R.Awan Traders, 18 x 18 in 3.5 mm MDF, pack of 2, Rs 850. No 6 mm sheet this size on Daraz, so glue the two sheets for a 7 mm base. It's 45.7 cm, the same as the top sheet
- Side walls: not on Daraz, a timber shop or cut from MDF. No price
- Wood glue: Fevicol MR from Shop top, Rs 350
- Chess set: Bis Millah fitness, 32 magnetic pieces, 77 mm, Rs 875. The pieces are magnetic: in build step 1, test whether their own magnets trigger a reed switch through the acrylic. If they do, the board doesn't need the 32 magnets. It can be bought early for that test

Board and pieces from Daraz: Rs 5,534, not counting the side walls.

Dropped from the order, with the Daraz price seen: wood screws (DreamsMart.Pk, Rs 169), rubber feet (NY STORE, Rs 314.88), felt pads (Home Store Imports, 25 mm, Rs 325) and ELFY 20 g super glue (Waseem HardWare Karachi, Rs 189). Not in any total.

## The order (decided 22 December 2026)

Two parts: the electronics now, for a test build on the bench, and the board body later, once the test works. The ESP32 is already here, so it isn't in any cart.

### Buy now for the test build: Rs 11,088

digilog.pk, subtotal Rs 7,950 (delivery shown at checkout). colgroad.com doesn't sell these three, its store said unavailable:

| Item | Qty | Price | Line total |
| --- | --- | --- | --- |
| 5V 5 Meter Addressable LED Strip WS2812B 30 LED Per Meter | 1 | Rs 4,540 | Rs 4,540 |
| IP5306 5V 2A Type-c USB High Precision Lithium Battery Charge Protection Converter Booster USB Port Without Soldering | 1 | Rs 210 | Rs 210 |
| Y213 Reed Switch Magnetic Control Switch 2*14mm Normally Open | 64 | Rs 50 | Rs 3,200 |

colgroad.com, 13 items, subtotal Rs 3,138 (delivery chosen at checkout; it was a flat Rs 350 when checked):

| Item | Qty | Price | Line total |
| --- | --- | --- | --- |
| 1N4148 diode | 64 | Rs 5 | Rs 320 |
| 10x4mm neodymium magnets | 32 | Rs 40 | Rs 1,280 |
| 18650 2000mAh cell | 2 | Rs 300 | Rs 600 |
| Single 18650 holder | 2 | Rs 50 | Rs 100 |
| 2-pin rocker switch (big) | 1 | Rs 30 | Rs 30 |
| 1000uF 25V capacitor | 1 | Rs 40 | Rs 40 |
| 330 Ω metal film resistor | 1 | Rs 2 | Rs 2 |
| 10 kΩ metal film resistor | 8 | Rs 2 | Rs 16 |
| 74126 quad bus buffer (DIP), open choice, see Level shifter | 1 | Rs 90 | Rs 90 |
| 5V passive buzzer | 1 | Rs 40 | Rs 40 |
| Tactile push button (big) | 1 | Rs 20 | Rs 20 |
| Hard core wire, 1 m | 8 | Rs 50 | Rs 400 |
| Big dotted veroboard 10 x 24 cm | 1 | Rs 200 | Rs 200 |

The 32 magnets are bought now for testing. If the Daraz chess set's magnets trigger the reed switches (build step 1), the board doesn't need them.

### Buy later for the board body: Rs 5,534

Daraz, several sellers, delivery extra per seller:

| Item | Seller | Price |
| --- | --- | --- |
| Milky white acrylic 3 mm, 18 x 18 in | AAM Online Store | Rs 760 |
| Custom vinyl chessboard print, 40 x 40 cm (ask for translucent, backlit vinyl) | Premium Mart | Rs 2,000 |
| MDF 3.2 mm, 4 pcs 16 x 12 in (light dividers) | Smart Accessories | Rs 699 |
| MDF 18 x 18 in, 3.5 mm, pack of 2 (base) | R.Awan Traders | Rs 850 |
| Fevicol MR wood glue | Shop top | Rs 350 |
| Magnetic chess pieces, 77 mm, set of 32 | Bis Millah fitness | Rs 875 |

The chess set can be bought early, to test its magnets on the reed switches.

Local timber shop: wood strips for the side walls. Not priced.

Local paint shop: matte black paint for the side walls and the border. Not priced.

Dropped, optional, not in the totals: felt pads (Rs 325; the magnetic set's listing says felt bottoms), wood screws (Rs 169; the walls are glued with Fevicol), ELFY super glue (Rs 189; only for gluing magnets under pieces, not needed with the magnetic set), rubber feet (Rs 314.88; nice to have, skipped for now).

### Totals

- Buy now, test build: Rs 11,088 (digilog.pk Rs 7,950 plus colgroad.com Rs 3,138)
- Buy later, board body: Rs 5,534 (was Rs 7,321.88 before the trim)
- Whole project: Rs 16,622, plus delivery from each shop and the wall wood

The shop-by-shop comparison (colgroad.com, stem.pk, Daraz, digilog.pk) is still in the Parts tab, prices-stem.md and prices-leds.md. Buying each part from the cheapest shop would come to Rs 14,024 (it was Rs 15,811.88 before the trim), mostly because of the cheaper Daraz LED strip, but the order above is what's being bought.

## Board size

8 x 8 squares of 5 cm make a 40 x 40 cm playing area. A 3 cm border all round makes the board about 46 x 46 cm outside (45.7 cm, 18 x 18 in, with the Daraz sheets). The walls are 3 cm tall. The button, the on/off switch and the USB-C port sit in one side wall. That's a normal size for home sets. Pick the pieces first and make sure their bases (no wider than about 3.5 cm) fit inside a square with room to spare.

Rounded edges (these radii are chosen design values, not measurements from a part):

- Outer corners, seen from above: 15 mm radius on the base, the side walls and the acrylic top sheet, so they line up. The inside corners of the walls stay square. With 1 cm walls that leaves about 8 mm of wood across the corner diagonal
- Top edge of the acrylic: about 1.5 mm
- Bottom outer edge of the base: about 3 mm
- The 40 x 40 cm playing area and its 64 squares stay square, and the outside stays 45.7 cm

Order of work: glue the walls to the base first and let the glue dry. Cut a 15 mm radius template from paper, mark the four corners and sand the base and walls together to the line. Paint after that. The acrylic corners need the same radius: ask the shop to cut them, or cut and sand them slowly yourself. No price for this yet.

## How it's wired

Reed switches as an 8 x 8 grid (matrix):

- Each square has one reed switch and one diode in series. The diode's black-band side points toward the row wire.
- 8 row wires go to ESP32 outputs. The firmware pulls one row LOW at a time.
- 8 column wires go to ESP32 inputs, each held HIGH by a 10 kΩ pull-up. A column reading LOW means that square in the active row has a piece.

Suggested ESP32 pins (DevKit v1):

| Job | Pins |
| --- | --- |
| Rows 1 to 8 (outputs) | 4, 13, 14, 16, 17, 18, 19, 23 |
| Columns a to h (inputs, external 10 kΩ pull-ups to 3.3 V) | 25, 26, 27, 32, 33, 34, 35, 39 |
| LED data (through 330 Ω and the level shifter) | 5 |
| Buzzer | 2 |
| Button (to ground, internal pull-up) | 15 (new game) |

### Level shifter: an open choice

The plan asks for a 74AHCT125. The order has a 74126, because none of colgroad.com, digilog.pk or stem.pk lists a 74AHCT125 or 74HCT125 (stem.pk checked 22 December 2026, the other two 26 December 2026).

- The pins are the same, but the enable works the opposite way: to 5 V on a 74126, to ground on a 74AHCT125. Wired like the other chip, it sends nothing.
- colgroad.com calls its 74126 "TTL" and gives no full marking. A TTL chip hears the ESP32's 3.3 V (it needs 2 V), but the 74LS126 datasheet only promises 2.4 V out, and the WS2812B asks for 3.5 V on a 5 V supply. So it may not help.
- A 74HCT or 74AHCT chip, 125 or 126, does the job both ways. A plain 74HC one wants about 3.5 V in, so 3.3 V isn't certain.
- When the chip arrives, read its marking. HCT or AHCT is fine. If it says LS or nothing, test it in build step 2 with 8 LEDs, through the chip and without it, and keep whichever runs without flicker. If neither does, find a 74AHCT125 or 74HCT125 before soldering.

LEDs: cut 64 single LEDs off the strip and wire them in a snake, a1 to h1, then h2 back to a2, and so on, each one centred under its square.

## Power: a battery inside the board

The board runs from a built-in battery, so there's no wall adapter or cable while you play.

- Two 18650 cells sit in two single holders, wired in parallel (plus to plus, minus to minus). The pack stays at 3.7 V and lasts twice as long as one cell. Use two of the same cell, at the same charge, before you join them.
- The holders go to the battery pads of the USB-C charge and boost module. It charges the cells from any USB-C phone charger and turns their 3.7 V into 5 V, up to 2 A (stem.pk page: boost output 5 V, 2 A, charging current 2.4 A). Use a phone charger that gives 2 A or more.
- The module's 5 V out goes through the on/off switch. After the switch, the 5 V and ground go straight to both ends of the LED snake, with the 1000 µF capacitor across them, and to the ESP32's 5V (VIN) pin. Nothing high-current goes through the ESP32.
- The ESP32 ground, the LED ground and the module ground are all joined.
- Put the module's USB-C port and the switch in the board's edge, so you can charge it and switch it off without opening it.
- Before you plug the ESP32 into the laptop over USB, unplug its 5V wire. Switching the board off isn't enough, because the laptop's 5 V would come out of the 5V pin and try to run the LEDs.

The code caps the brightness. Each WS2812B draws about 60 mA at full white, so all 64 would want about 3.8 A. The module gives 2 A at most, and the ESP32 shares it. The rule: keep the whole board under the module's 2 A. In the firmware, FastLED's power limit (`FastLED.setMaxPowerInVoltsAndMilliamps(5, 1500)`) holds the LEDs to 1500 mA and leaves the rest for the ESP32 and buzzer. In a normal game only a few squares are lit, so the cap rarely shows.

The stem.pk page doesn't say whether the module can charge and power the board at the same time. Test it once: with the board on, plug in a charger and check the LEDs and the ESP32 stay up. If they don't, switch off to charge.

How long it runs is a rough guess. Two 2000 mAh cells at 3.7 V hold about 14.8 Wh. At the module's listed 92.5% efficiency that's about 13.7 Wh of 5 V. If the board averages 0.5 A at 5 V (an assumption, 2.5 W), that's about 5 hours of play. Lots of bright lights will shorten it.

## Build order

1. Test one square. Put a reed switch under your top sheet, slide a piece with a magnet over it and check it switches through the sheet thickness. Try different magnets and sheet thicknesses until it switches reliably on its own square and not from the next one. This step decides everything else, so do it first. If you read the switch with the ESP32, run it from a phone charger or the laptop through its own USB port.
2. Test one row and the LEDs on a breadboard: 8 switches + diodes and 8 LEDs. The ESP32 still runs from a phone charger or the laptop through its own USB port; the 8 test LEDs can take 5 V from its 5V pin if the sketch keeps them dim. The sketch `sketches/2-grid-test` prints the grid to the serial monitor and lights a square when a piece is on it.
3. Build the full 8 x 8 grid under the board, lay the LED snake, and fit the battery, the charge and boost module and the switch. Run the same test sketch on all 64 squares, now on battery power. Then glue the walls, sand the outer corners to 15 mm with a paper template, paint the outside, and lay the top sheet on (see Board size).
4. Flash the chess firmware: rules, lights and buzzer.
5. Phone app over Bluetooth: messages, move list, promotion choice, draw claim, new game. Later it can add clocks and play against the computer.

## Test sketches

The `sketches` folder has a small test for the build steps, also shown on the Build steps tab. They compile for the ESP32 DevKit v1 (Arduino core 2.0.17, FastLED 3.9.0, NimBLE-Arduino 2.1.0) but haven't been run on the hardware yet. The chess firmware and the phone app aren't written yet.

- `1-one-square`: one reed switch
- `2-grid-test`: one row, then all 64 squares with lights
- `3-led-snake`: the LED order
- `4-button-buzzer`: the new game button and buzzer
- `5-bluetooth-hello`: the Bluetooth link

## Firmware

Arduino framework on the ESP32 (Arduino IDE or PlatformIO), FastLED for the LEDs, NimBLE-Arduino for Bluetooth. The chess rules engine is written for the board in C++ and tested on the laptop with standard move-count tests (perft) before it goes on the ESP32.

How a turn works in the firmware:

- Piece lifted: if it belongs to the side to move, light its legal squares. If it's an opponent piece, the board treats it as the start of a capture.
- Piece placed on a lit square: the move is made, lights clear, the turn passes.
- Piece placed back where it came from: nothing happens.
- Anything else: blink red and wait until the board matches the last good position.
- A piece only counts as placed once it has stayed on a square for half a second. A rook sliding across the board passes over other squares, and those don't count.
- Castling: move the king two squares and the board lights the rook's square and where the rook should go.
- Castling with the rook first: a rook next to the king counts as a rook move. If the same king is lifted before the next move, and castling was legal, the board lights the castling square. Putting the king there turns the rook move into castling. Tournament rules ask for the king first.
- En passant: the board lights the pawn that has to be removed.
- Promotion: the pawn lands on the last row and that square lights up. The player takes the pawn off and puts the new piece on the same square. The phone can choose queen, rook, bishop or knight until the piece is down, and it's a queen if nobody chooses. Only then does the turn pass and check get tested. Undo during the swap puts the pawn back on the row before. New game cancels it.
- Knocked-over pieces: if more pieces are missing than a move or a capture explains, or a piece turns up where none should be, the game pauses. Amber squares need their piece back, red squares need clearing. The board can't tell pieces apart, so the phone names which piece goes where. When the squares match the last good position, play goes on.
- Automatic draws: stalemate, not enough pieces to checkmate (bare kings, one extra bishop or knight, or only bishops on one square colour), the same position five times, 75 moves each without a capture or pawn move. Rarer dead positions aren't detected.
- Draws a player has to claim: the same position three times, 50 moves each without a capture or pawn move. The phone shows a claim button and play goes on if nobody presses it. Without a phone, the players agree the draw and press new game. The same position means the same pieces, side to move, castling rights and en passant chance.

## Phone app

Bluetooth Low Energy (BLE) fits best: the ESP32 has it built in, it needs no Wi-Fi router, and it works anywhere you take the board. With the battery inside, the board and a phone are all you need, at a table, in the garden or on a trip. Charge the board with the same USB-C charger as the phone. Wi-Fi would only matter for online play, which can come later.

- The board sends each event to the phone: move made (in chess notation), check, checkmate, stalemate, draw, illegal move with the reason.
- The phone sends back: new game, promotion choice, undo, draw claim.
- First version: a web page using Web Bluetooth in Chrome on Android, so nothing needs installing. (iPhone Safari doesn't support Web Bluetooth, so an iPhone would need an app.)
- On the board: the ESP32 advertises as "Smart chess board" with one BLE service, a notify characteristic for events and a write characteristic for commands.

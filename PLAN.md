# Smart chess board build plan

Two players, new board, ESP32. No screen on the board: a phone app connected over Bluetooth (BLE) shows the messages and the move list.

## What the board does

- Lift a piece and the squares it can legally move to light up.
- Put it on an illegal square and that square blinks red until you put it back.
- Check: the king's square turns red. Checkmate and stalemate each get their own light pattern and buzzer sound.
- It handles castling, en passant and promotion (promotion picks a queen unless you choose another piece in the phone app).
- It knows whose turn it is and refuses moves by the wrong side.
- The phone app shows the last move, whose turn it is, the move list, and messages like "Check" or "Illegal: king would be in check". The board still works with only its lights and buzzer if no phone is connected.

How it knows the pieces: every piece has a magnet underneath, and every square has a reed switch. The board only knows that a square has something on it, not which piece. So each game starts from the normal setup, and the board tracks every move from there. If someone knocks a piece over, the board waits until the position matches again.

## Parts

You have the ESP32, Arduino Uno and LED strip. Check you also have:

- 64 reed switches, normally open (chosen over hall sensors on 21 Dec 2026: simpler wiring, no power needed). Y213 2 x 14 mm glass, Rs 50 each at stem.pk. Bend the legs gently, away from the glass
- 64 small signal diodes, 1N4148 (these stop false readings when several pieces are down)
- 32 neodymium disc magnets, about 10 mm x 3 mm, one glued under each piece
- WS2812B LED strip, at least 64 LEDs (we cut it and use one LED per square)
- 5 V power supply, 4 A or more (64 LEDs at full white draw almost that; we'll cap the brightness)
- 1000 µF capacitor across the LED power, and a 330 Ω resistor on the LED data line
- 74AHCT125 level shifter for the LED data line (the ESP32 sends 3.3 V and the strip wants 5 V; it often works without one, but this stops flicker)
- 8 x 10 kΩ resistors (pull-ups for the column pins)
- A buzzer and 1 push button (new game). No screen; the phone app takes its place
- Board material: a 3 to 6 mm top sheet (MDF, plywood or acrylic) with the squares on it, and a base underneath with room for the wiring
- A chess set with flat felt bases that you can glue magnets under

## Board size

5 cm squares make a 40 cm playing area, plus a border for the button and the ESP32 cable. That's a normal size for home sets. Pick the pieces first and make sure their bases fit inside a square with room to spare.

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

LEDs: cut 64 single LEDs off the strip and wire them in a snake, a1 to h1, then h2 back to a2, and so on, each one centred under its square. The 5 V and ground go to the supply directly, with power fed in at both ends of the snake, not through the ESP32. The ESP32 ground and LED ground must be joined. Power the ESP32 from the same 5 V supply into its 5V (VIN) pin. While it's plugged into the laptop over USB for flashing, unplug that 5V wire so the two supplies don't fight.

## Build order

1. Test one square. Put a reed switch under your top sheet, slide a piece with a magnet over it and check it switches through the sheet thickness. Try different magnets and sheet thicknesses until it switches reliably on its own square and not from the next one. This step decides everything else, so do it first.
2. Test one row and the LEDs on a breadboard: 8 switches + diodes and 8 LEDs. I'll give you a test sketch that prints the grid to the serial monitor and lights a square when a piece is on it.
3. Build the full 8 x 8 grid under the board and run the same test sketch on all 64 squares.
4. Flash the chess firmware: rules, lights and buzzer.
5. Phone app over Bluetooth: messages, move list, promotion choice, new game. Later it can add clocks and play against the computer.

## Firmware

Arduino framework on the ESP32 (Arduino IDE or PlatformIO), FastLED for the LEDs, NimBLE-Arduino for Bluetooth. The chess rules engine is written for the board in C++ and tested on the laptop with standard move-count tests (perft) before it goes on the ESP32.

How a turn works in the firmware:

- Piece lifted: if it belongs to the side to move, light its legal squares. If it's an opponent piece, the board treats it as the start of a capture.
- Piece placed on a lit square: the move is made, lights clear, the turn passes.
- Piece placed back where it came from: nothing happens.
- Anything else: blink red and wait until the board matches the last good position.
- Castling: move the king two squares and the board lights the rook's square and where the rook should go.
- En passant: the board lights the pawn that has to be removed.

## Phone app

Bluetooth Low Energy (BLE) fits best: the ESP32 has it built in, it needs no Wi-Fi router, and it works anywhere you take the board. Wi-Fi would only matter for online play, which can come later.

- The board sends each event to the phone: move made (in chess notation), check, checkmate, stalemate, draw, illegal move with the reason.
- The phone sends back: new game, promotion choice, undo.
- First version: a web page using Web Bluetooth in Chrome on Android, so nothing needs installing. (iPhone Safari doesn't support Web Bluetooth, so an iPhone would need an app.)
- On the board: the ESP32 advertises as "Smart chess board" with one BLE service, a notify characteristic for events and a write characteristic for commands.

# Smart chess board

A DIY chess board that lights up legal moves from underneath, blinks red on an illegal move and shows check. Each piece has a magnet, each square has a reed switch and an LED, and an ESP32 runs the rules. A phone app over Bluetooth shows the move list and messages.

Project page: https://haroon966.github.io/smart-chess-board/

- `index.html`: the project page, with a 3D model, a play demo, wiring, parts with prices and build steps
- `PLAN.md`: the build plan
- `sketches/`: Arduino test sketches for the build steps, not yet run on the hardware
- `computer/`: the demo's computer player
- `model3d/`: the 3D board model, written in three.js
- `vendor/three/`: three.js 0.160.0 for the 3D views, MIT licence
- `prices-colgroad.md`: part prices from colgroad.com, checked 21 December 2026
- `prices-battery.md`: battery, charger module and switch prices, checked 22 December 2026
- `prices-stem.md`: stem.pk prices for every part, checked 22 December 2026
- `prices-daraz.md`: Daraz prices for the board, the top sheet, the vinyl print, glue, screws, feet, felt and the chess set, checked 22 December 2026
- `prices-leds.md`: WS2812B LED strip options from Daraz and other shops, checked 22 December 2026
- `prices-sensors.md`: reed switch and hall sensor prices from other shops, checked 21 December 2026

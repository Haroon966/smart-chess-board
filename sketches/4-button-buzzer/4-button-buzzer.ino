// Smart chess board, step 8: test the new game button and the buzzer.
// Wiring: button between pin 15 and GND, passive buzzer between pin 2 and GND.
// Press the button and the buzzer plays two notes.
// Open the Serial Monitor at 115200.

const int BUTTON_PIN = 15;
const int BUZZER_PIN = 2;

bool wasDown = false;
int presses = 0;

void setup() {
  Serial.begin(115200);
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  pinMode(BUZZER_PIN, OUTPUT);
  Serial.println("Press the new game button.");
}

void loop() {
  bool down = digitalRead(BUTTON_PIN) == LOW;
  if (down && !wasDown) {
    presses++;
    Serial.printf("Button pressed, count %d\n", presses);
    tone(BUZZER_PIN, 880, 120);
    delay(150);
    tone(BUZZER_PIN, 1320, 180);
    delay(200);
  }
  wasDown = down;
  delay(20);
}

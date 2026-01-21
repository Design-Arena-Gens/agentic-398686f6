// Traffic Signal with Ambulance Detection - Arduino Uno

// Traffic Light 1 Pins
#define RED1 2
#define YELLOW1 3
#define GREEN1 4

// Traffic Light 2 Pins
#define RED2 5
#define YELLOW2 6
#define GREEN2 7

// Ambulance Detection Pin
#define IR_SENSOR 8

// Buzzer Pin (Optional)
#define BUZZER 9

// Timing Constants (milliseconds)
#define GREEN_TIME 5000
#define YELLOW_TIME 2000
#define RED_TIME 5000
#define AMBULANCE_CLEAR_TIME 10000

void setup() {
  // Initialize Traffic Light 1
  pinMode(RED1, OUTPUT);
  pinMode(YELLOW1, OUTPUT);
  pinMode(GREEN1, OUTPUT);

  // Initialize Traffic Light 2
  pinMode(RED2, OUTPUT);
  pinMode(YELLOW2, OUTPUT);
  pinMode(GREEN2, OUTPUT);

  // Initialize Sensor and Buzzer
  pinMode(IR_SENSOR, INPUT);
  pinMode(BUZZER, OUTPUT);

  // Start with all lights off
  allLightsOff();

  Serial.begin(9600);
}

void loop() {
  // Check for ambulance
  if (digitalRead(IR_SENSOR) == LOW) {
    handleAmbulance();
  } else {
    normalTrafficCycle();
  }
}

void normalTrafficCycle() {
  // Traffic Light 1: Green, Traffic Light 2: Red
  digitalWrite(GREEN1, HIGH);
  digitalWrite(RED1, LOW);
  digitalWrite(YELLOW1, LOW);

  digitalWrite(RED2, HIGH);
  digitalWrite(GREEN2, LOW);
  digitalWrite(YELLOW2, LOW);
  delay(GREEN_TIME);

  // Check ambulance during delay
  if (checkAmbulanceDuringDelay(YELLOW_TIME)) return;

  // Traffic Light 1: Yellow
  digitalWrite(GREEN1, LOW);
  digitalWrite(YELLOW1, HIGH);
  delay(YELLOW_TIME);

  if (checkAmbulanceDuringDelay(500)) return;

  // Traffic Light 1: Red, Traffic Light 2: Green
  digitalWrite(YELLOW1, LOW);
  digitalWrite(RED1, HIGH);

  digitalWrite(RED2, LOW);
  digitalWrite(GREEN2, HIGH);
  delay(GREEN_TIME);

  if (checkAmbulanceDuringDelay(YELLOW_TIME)) return;

  // Traffic Light 2: Yellow
  digitalWrite(GREEN2, LOW);
  digitalWrite(YELLOW2, HIGH);
  delay(YELLOW_TIME);

  if (checkAmbulanceDuringDelay(500)) return;

  // Traffic Light 2: Red
  digitalWrite(YELLOW2, LOW);
  digitalWrite(RED2, HIGH);
}

void handleAmbulance() {
  Serial.println("AMBULANCE DETECTED!");

  // Turn all lights red
  digitalWrite(RED1, HIGH);
  digitalWrite(GREEN1, LOW);
  digitalWrite(YELLOW1, LOW);

  digitalWrite(RED2, HIGH);
  digitalWrite(GREEN2, LOW);
  digitalWrite(YELLOW2, LOW);

  // Activate buzzer
  digitalWrite(BUZZER, HIGH);
  delay(500);
  digitalWrite(BUZZER, LOW);
  delay(500);
  digitalWrite(BUZZER, HIGH);
  delay(500);
  digitalWrite(BUZZER, LOW);

  // Clear path - all green
  digitalWrite(RED1, LOW);
  digitalWrite(GREEN1, HIGH);
  digitalWrite(RED2, LOW);
  digitalWrite(GREEN2, HIGH);

  // Wait for ambulance to pass
  unsigned long startTime = millis();
  while (millis() - startTime < AMBULANCE_CLEAR_TIME) {
    if (digitalRead(IR_SENSOR) == HIGH) {
      delay(2000); // Wait 2 more seconds after sensor clears
      break;
    }
    delay(100);
  }

  Serial.println("Ambulance cleared. Resuming normal operation.");
  allLightsOff();
  delay(1000);
}

bool checkAmbulanceDuringDelay(int delayTime) {
  unsigned long startTime = millis();
  while (millis() - startTime < delayTime) {
    if (digitalRead(IR_SENSOR) == LOW) {
      handleAmbulance();
      return true;
    }
    delay(50);
  }
  return false;
}

void allLightsOff() {
  digitalWrite(RED1, LOW);
  digitalWrite(YELLOW1, LOW);
  digitalWrite(GREEN1, LOW);
  digitalWrite(RED2, LOW);
  digitalWrite(YELLOW2, LOW);
  digitalWrite(GREEN2, LOW);
  digitalWrite(BUZZER, LOW);
}

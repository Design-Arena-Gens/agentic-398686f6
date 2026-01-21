import { useState, useEffect } from 'react';

export default function Home() {
  const [showCircuit, setShowCircuit] = useState(true);

  return (
    <div style={{
      fontFamily: 'monospace',
      padding: '20px',
      backgroundColor: '#1e1e1e',
      color: '#d4d4d4',
      minHeight: '100vh'
    }}>
      <h1 style={{ color: '#4ec9b0' }}>Traffic Signal with Ambulance Detection - Arduino Uno</h1>

      <div style={{ marginBottom: '20px' }}>
        <button
          onClick={() => setShowCircuit(true)}
          style={{
            padding: '10px 20px',
            marginRight: '10px',
            backgroundColor: showCircuit ? '#007acc' : '#3e3e3e',
            color: 'white',
            border: 'none',
            cursor: 'pointer',
            borderRadius: '4px'
          }}
        >
          Circuit Diagram
        </button>
        <button
          onClick={() => setShowCircuit(false)}
          style={{
            padding: '10px 20px',
            backgroundColor: !showCircuit ? '#007acc' : '#3e3e3e',
            color: 'white',
            border: 'none',
            cursor: 'pointer',
            borderRadius: '4px'
          }}
        >
          Arduino Code
        </button>
      </div>

      {showCircuit ? (
        <div style={{
          backgroundColor: '#2d2d2d',
          padding: '20px',
          borderRadius: '8px',
          whiteSpace: 'pre-wrap',
          fontSize: '14px'
        }}>
          <h2 style={{ color: '#4ec9b0' }}>CIRCUIT DIAGRAM</h2>
          <div style={{ color: '#ce9178' }}>
{`
TRAFFIC LIGHTS:
--------------
Red LED 1    -> Pin 2  -> 220Ω Resistor -> GND
Yellow LED 1 -> Pin 3  -> 220Ω Resistor -> GND
Green LED 1  -> Pin 4  -> 220Ω Resistor -> GND

Red LED 2    -> Pin 5  -> 220Ω Resistor -> GND
Yellow LED 2 -> Pin 6  -> 220Ω Resistor -> GND
Green LED 2  -> Pin 7  -> 220Ω Resistor -> GND

AMBULANCE DETECTION:
-------------------
IR Sensor VCC  -> 5V
IR Sensor GND  -> GND
IR Sensor OUT  -> Pin 8

BUZZER (Optional):
-----------------
Buzzer (+) -> Pin 9  -> GND
Buzzer (-) -> GND

POWER:
------
Arduino 5V  -> Common VCC for sensors
Arduino GND -> Common Ground

CONNECTIONS SUMMARY:
-------------------
Pin 2  = Red LED (Traffic Light 1)
Pin 3  = Yellow LED (Traffic Light 1)
Pin 4  = Green LED (Traffic Light 1)
Pin 5  = Red LED (Traffic Light 2)
Pin 6  = Yellow LED (Traffic Light 2)
Pin 7  = Green LED (Traffic Light 2)
Pin 8  = IR Sensor Input (Ambulance Detection)
Pin 9  = Buzzer Output
`}
          </div>
        </div>
      ) : (
        <div style={{
          backgroundColor: '#2d2d2d',
          padding: '20px',
          borderRadius: '8px',
          fontSize: '14px',
          overflowX: 'auto'
        }}>
          <h2 style={{ color: '#4ec9b0' }}>ARDUINO CODE (traffic_signal_ambulance.ino)</h2>
          <pre style={{ margin: 0 }}>
{`// Traffic Signal with Ambulance Detection - Arduino Uno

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
}`}
          </pre>
        </div>
      )}

      <div style={{
        marginTop: '30px',
        padding: '20px',
        backgroundColor: '#2d2d2d',
        borderRadius: '8px'
      }}>
        <h3 style={{ color: '#4ec9b0' }}>Upload Instructions:</h3>
        <ol style={{ lineHeight: '1.8' }}>
          <li>Open Arduino IDE</li>
          <li>Copy the code from the Arduino Code tab</li>
          <li>Connect Arduino Uno via USB</li>
          <li>Select Tools → Board → Arduino Uno</li>
          <li>Select correct COM port</li>
          <li>Click Upload</li>
        </ol>
      </div>
    </div>
  );
}

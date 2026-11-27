#include <Servo.h>

Servo myServo;  // Create a servo object

int initialPosition = 10;  // Variable to store the initial position
bool hasRun = false;  // Flag to ensure the sequence runs only once


void setup() {
  myServo.attach(9);       // Attach the servo on pin 9 to the servo object
  myServo.write(initialPosition);  // Set the servo to the initial position (0 degrees)
  delay(10000);             // Wait for a second to ensure the servo is at 0 degrees
}
void loop() {
  if (!hasRun) {
    myServo.write(initialPosition - 10);  // Move the servo to 10 degrees from initial position
    delay(500);              // Wait for half a second
    myServo.write(initialPosition);  // Move the servo back to the initial position (0 degrees)
    hasRun = true;  // Set the flag to true to prevent running again
  }
  // Nothing else to do here
}
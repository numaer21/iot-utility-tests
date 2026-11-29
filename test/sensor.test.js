/**
 * @file sensor.test.js
 * Unit tests for two selected temperature-dashboard utilities.
 * Covers finite-number validation and Celsius-to-Fahrenheit conversion.
 */

import { expect } from "chai";
import { isFiniteNumber } from "../src/validation/numberValidationUtils.js";
import { celsiusToFahrenheit } from "../src/conversion/temperatureUtils.js";

describe("isFiniteNumber", () => {
  for (let value of [0, 25, -10, 21.5]) {
    it(`accepts the finite number ${value}`, () => {
      expect(isFiniteNumber(value)).to.equal(true);
    });
  }

  // Reject non-finite numbers and values with other data types.
  for (let [name, value] of [
    ["NaN", NaN],
    ["positive infinity", Infinity],
    ["negative infinity", -Infinity],
    ["a numeric string", "25"],
    ["null", null],
    ["undefined", undefined],
    ["a boolean", true],
    ["an array", []],
    ["an object", {}]
  ]) {
    it(`rejects ${name}`, () => {
      expect(isFiniteNumber(value)).to.equal(false);
    });
  }
});

describe("celsiusToFahrenheit", () => {
  // Known reference values include zero, negatives and a decimal.
  for (let [celsius, fahrenheit] of [
    [0, 32],
    [100, 212],
    [-40, -40],
    [-10, 14],
    [37.5, 99.5]
  ]) {
    it(`converts ${celsius} C to ${fahrenheit} F`, () => {
      // Allow a small tolerance for floating-point calculations.
      expect(celsiusToFahrenheit(celsius))
        .to.be.closeTo(fahrenheit, 0.0000000001);
    });
  }
});
/**
 * @file sensor.test.js
 * Unit tests for exactly ten selected factory-temperature-monitor utilities.
 * Tests use explicit reference values, inclusive boundaries and input-preservation
 * checks. Floating-point results use a tolerance; dates use explicit UTC/offsets.
 * See TEST_PLAN.md for requirements, MoSCoW priorities and empty-input decisions.
 */

import { expect } from "chai";
import { isFiniteNumber, inRange } from "../src/validation/numberValidationUtils.js";
import { toNumber } from "../src/conversion/stringConversionUtils.js";
import { celsiusToFahrenheit } from "../src/conversion/temperatureUtils.js";
import { sum, average, min, max } from "../src/math/statisticsUtils.js";
import { sortAscending } from "../src/arrays/sortArrayUtils.js";
import { getTimestamp } from "../src/dates/basicDateUtils.js";

let tolerance = 0.0000000001;

/**
 * Compare numeric fixtures, including the explicit NaN/infinity sentinels.
 * @param {number} actual - Function result.
 * @param {number} expected - Independently specified reference value.
 */
function expectNumber(actual, expected) {
  if (Number.isNaN(expected)) {
    expect(actual).to.be.NaN;
  } else if (!Number.isFinite(expected)) {
    expect(actual).to.equal(expected);
  } else {
    expect(actual).to.be.closeTo(expected, tolerance);
  }
}

describe("isFiniteNumber", () => {
  for (let [name, value] of [
    ["zero", 0],
    ["negative zero", -0],
    ["a positive integer", 25],
    ["a negative integer", -10],
    ["a fractional reading", 21.5],
    ["the largest finite number", Number.MAX_VALUE],
    ["the smallest positive finite number", Number.MIN_VALUE]
  ]) {
    it("accepts " + name, () => {
      expect(isFiniteNumber(value)).to.equal(true);
    });
  }

  for (let [name, value] of [
    ["NaN", NaN],
    ["positive infinity", Infinity],
    ["negative infinity", -Infinity],
    ["a numeric string", "25"],
    ["an empty string", ""],
    ["whitespace", " "],
    ["null", null],
    ["undefined", undefined],
    ["true", true],
    ["false", false],
    ["an empty array", []],
    ["a numeric array", [25]],
    ["a plain object", {}],
    ["a boxed number", new Number(25)],
    ["a BigInt", 25n],
    ["a Symbol", Symbol("temperature")]
  ]) {
    it("rejects " + name, () => {
      expect(isFiniteNumber(value)).to.equal(false);
    });
  }
});

describe("toNumber", () => {
  for (let [name, text, expected] of [
    ["an integer", "25", 25],
    ["a negative integer", "-10", -10],
    ["zero", "0", 0],
    ["a positive fraction", "23.75", 23.75],
    ["a negative fraction", "-0.25", -0.25],
    ["a leading decimal point", ".5", 0.5],
    ["surrounding whitespace", " \t21.5\n", 21.5],
    ["positive exponent notation", "1e2", 100],
    ["negative exponent notation", "2e-1", 0.2],
    ["leading zeroes", "0025", 25],
    ["an explicit plus sign", "+25.5", 25.5],
    ["a hexadecimal number", "0x10", 16],
    ["an empty string", "", NaN],
    ["whitespace-only text", " \t\n", NaN],
    ["non-numeric text", "sensor", NaN],
    ["a number followed by a unit", "23C", NaN],
    ["an incomplete exponent", "1e", NaN],
    ["multiple decimal points", "1.2.3", NaN],
    ["the NaN literal", "NaN", NaN],
    ["positive infinity text", "Infinity", Infinity],
    ["negative infinity text", "-Infinity", -Infinity]
  ]) {
    it("converts " + name + " according to the numeric-text contract", () => {
      expectNumber(toNumber(text), expected);
    });
  }

  it("preserves a negative zero representation", () => {
    expect(Object.is(toNumber("-0"), -0)).to.equal(true);
  });
});

describe("inRange", () => {
  for (let [name, value, lower, upper, expected] of [
    ["inside the interval", 25, 10, 90, true],
    ["at the lower endpoint", 10, 10, 90, true],
    ["at the upper endpoint", 90, 10, 90, true],
    ["just below the interval", 9.999, 10, 90, false],
    ["just above the interval", 90.001, 10, 90, false],
    ["zero inside a signed interval", 0, -10, 10, true],
    ["a negative reading inside negative bounds", -15, -20, -10, true],
    ["a decimal at a decimal endpoint", 20.5, 20.5, 21.5, true],
    ["a single-value interval", 5, 5, 5, true],
    ["outside a single-value interval", 5.1, 5, 5, false],
    ["reversed bounds", 15, 20, 10, false],
    ["NaN as a reading", NaN, 10, 90, false],
    ["a very large reading outside the limits", Number.MAX_VALUE, 10, 90, false],
    ["a negative reading below the limits", -11, -10, 10, false]
  ]) {
    it("handles " + name, () => {
      expect(inRange(value, lower, upper)).to.equal(expected);
    });
  }
});

describe("celsiusToFahrenheit", () => {
  for (let [name, celsius, fahrenheit] of [
    ["freezing point", 0, 32],
    ["boiling point", 100, 212],
    ["equal Celsius/Fahrenheit value", -40, -40],
    ["a negative temperature", -10, 14],
    ["a fractional temperature", 37.5, 99.5],
    ["one degree Celsius", 1, 33.8],
    ["absolute zero reference", -273.15, -459.67],
    ["negative zero", -0, 32],
    ["NaN propagation", NaN, NaN],
    ["positive infinity propagation", Infinity, Infinity],
    ["negative infinity propagation", -Infinity, -Infinity]
  ]) {
    it("handles " + name, () => {
      expectNumber(celsiusToFahrenheit(celsius), fahrenheit);
    });
  }
});

// Every expected statistic is an explicit fixture, not another implementation.
let statisticsCases = [
  ["empty history", [], {sum: 0, average: NaN, min: Infinity, max: -Infinity}],
  ["one reading", [25], {sum: 25, average: 25, min: 25, max: 25}],
  ["positive readings", [10, 20, 30], {sum: 60, average: 20, min: 10, max: 30}],
  ["negative readings", [-30, -10, -20], {sum: -60, average: -20, min: -30, max: -10}],
  ["mixed signs and zero", [-10, 0, 10], {sum: 0, average: 0, min: -10, max: 10}],
  ["zero readings", [0, 0], {sum: 0, average: 0, min: 0, max: 0}],
  ["fractional readings", [20.1, 20.2], {sum: 40.3, average: 20.15, min: 20.1, max: 20.2}],
  ["repeated readings", [2, 2, 8], {sum: 12, average: 4, min: 2, max: 8}],
  ["higher temperatures", [80, 90, 100], {sum: 270, average: 90, min: 80, max: 100}],
  ["NaN propagation", [1, NaN], {sum: NaN, average: NaN, min: NaN, max: NaN}]
];

for (let [name, fn] of Object.entries({sum, average, min, max})) {
  describe(name, () => {
    for (let [label, values, expected] of statisticsCases) {
      it("handles " + label, () => {
        expectNumber(fn(values), expected[name]);
      });
    }

    it("preserves the input readings and their order", () => {
      let readings = [3, 1, 2];
      fn(readings);
      expect(readings).to.deep.equal([3, 1, 2]);
    });

    it("accepts a frozen array without modifying it", () => {
      let readings = Object.freeze([1, 2, 3]);
      let expected = {sum: 6, average: 2, min: 1, max: 3};
      expectNumber(fn(readings), expected[name]);
    });
  });
}

describe("getTimestamp", () => {
  for (let [name, text, expected] of [
    ["the UTC epoch", "1970-01-01T00:00:00.000Z", 0],
    ["one second after the epoch", "1970-01-01T00:00:01.000Z", 1000],
    ["millisecond precision", "1970-01-01T00:00:00.123Z", 123],
    ["one millisecond before the epoch", "1969-12-31T23:59:59.999Z", -1],
    ["a positive timezone offset", "1970-01-01T02:00:00.000+02:00", 0],
    ["a negative timezone offset", "1969-12-31T19:00:00.000-05:00", 0],
    ["the year 2000", "2000-01-01T00:00:00.000Z", 946684800000],
    ["an invalid Date", "not-a-date", NaN]
  ]) {
    it("handles " + name, () => {
      expectNumber(getTimestamp(new Date(text)), expected);
    });
  }

  it("preserves the input Date", () => {
    let date = new Date("2000-01-01T00:00:00.123Z");
    getTimestamp(date);
    expect(date.toISOString()).to.equal("2000-01-01T00:00:00.123Z");
  });
});

describe("sortAscending", () => {
  for (let [name, readings, expected] of [
    ["an empty array", [], []],
    ["one reading", [25], [25]],
    ["different digit widths", [2, 10, 1], [1, 2, 10]],
    ["negative readings", [-2, -10, -1], [-10, -2, -1]],
    ["mixed signs and decimals", [10.2, -5, 0, 2.5], [-5, 0, 2.5, 10.2]],
    ["duplicate readings", [3, 1, 3, 1], [1, 1, 3, 3]],
    ["already sorted readings", [-1, 0, 1], [-1, 0, 1]],
    ["reverse-sorted readings", [30, 20, 10], [10, 20, 30]]
  ]) {
    it("sorts " + name, () => {
      expect(sortAscending(readings)).to.deep.equal(expected);
    });
  }

  it("preserves the original history order", () => {
    let readings = [3, 1, 2];
    expect(sortAscending(readings)).to.deep.equal([1, 2, 3]);
    expect(readings).to.deep.equal([3, 1, 2]);
  });

  it("returns a fresh array even when already sorted", () => {
    let readings = [1, 2, 3];
    let result = sortAscending(readings);
    expect(result).to.deep.equal([1, 2, 3]);
    expect(result).not.to.equal(readings);
  });

  it("accepts a frozen reading history", () => {
    expect(sortAscending(Object.freeze([3, 1, 2]))).to.deep.equal([1, 2, 3]);
  });
});

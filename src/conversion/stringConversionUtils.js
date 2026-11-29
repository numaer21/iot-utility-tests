/**
 * @file stringConversionUtils.js
 * String conversion helpers. Numeric conversion preserves decimal readings.
 */

/**
 * Converts a non-blank numeric string to a number without truncating fractions.
 * Surrounding whitespace is allowed. Blank or malformed text returns NaN.
 * Non-finite representations are converted; callers can use isFiniteNumber.
 * @param {string} str - Numeric text.
 * @returns {number} Converted value, or NaN for blank/malformed text.
 */
export function toNumber(str) {
  if (str.trim() === "") return NaN;
  return Number(str);
}

/**
 * Converts a string to boolean.
 * @param {string} str
 * @returns {boolean}
 */
export function toBoolean(str) {
  return !!str;
}

/**
 * Converts a string into an array of characters.
 * @param {string} str
 * @returns {string[]}
 */
export function toArray(str) {
  return str.split(" ");
}

/**
 * Converts a value to JSON string.
 * @param {*} obj
 * @returns {string}
 */
export function toJSON(obj) {
  return JSON.stringify(obj);
}


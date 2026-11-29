/**
 * @file statisticsUtils.js
 * Numeric summaries that preserve the input array.
 * Empty-input identities are documented on each exported function.
 */

/**
 * Calculates the average of an array.
 * @param {number[]} arr - Input numbers.
 * @returns {number} Average value, or NaN for an empty array.
 */
export function average(arr) {
  return sum(arr) / arr.length;
}

/**
 * Returns the minimum value.
 * @param {number[]} arr - Input numbers.
 * @returns {number} Minimum value, or Infinity for an empty array.
 */
export function min(arr) {
  return Math.min(...arr);
}

/**
 * Returns the maximum value.
 * @param {number[]} arr - Input numbers.
 * @returns {number} Maximum value, or -Infinity for an empty array.
 */
export function max(arr) {
  return Math.max(...arr);
}

/**
 * Calculates the sum of all values.
 * @param {number[]} arr - Input numbers.
 * @returns {number} Sum of values; zero for an empty array.
 */
export function sum(arr) {
  return arr.reduce((total, value) => total + value, 0);
}


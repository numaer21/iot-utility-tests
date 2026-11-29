# IoT utility tests

[![Unit tests and coverage](https://github.com/numaer21/iot-utility-tests/actions/workflows/tests.yml/badge.svg)](https://github.com/numaer21/iot-utility-tests/actions/workflows/tests.yml)
[![Coverage Status](https://coveralls.io/repos/github/numaer21/iot-utility-tests/badge.svg?branch=main)](https://coveralls.io/github/numaer21/iot-utility-tests?branch=main)

Unit tests for selected functions from the [provided JavaScript utility library](https://github.com/petri-rantanen/AT00CK37-3004).

**Scope:** 138 independently named unit-test cases directly target exactly ten functions across six source files. The application is an imaginary factory machine temperature monitor; no dashboard or hardware is implemented.

## Application and priorities

[TEST_PLAN.md](TEST_PLAN.md) records requirements R1–R6 and the MoSCoW classification of all 47 source files and 185 exports: 8 Must, 2 Should, 83 Could and 92 Won't this time. The ten Must/Should functions are the direct test targets.

| Function | Source file | Priority |
| --- | --- | --- |
| `toNumber` | `src/conversion/stringConversionUtils.js` | Must |
| `isFiniteNumber` | `src/validation/numberValidationUtils.js` | Must |
| `inRange` | `src/validation/numberValidationUtils.js` | Must |
| `min` | `src/math/statisticsUtils.js` | Must |
| `max` | `src/math/statisticsUtils.js` | Must |
| `sum` | `src/math/statisticsUtils.js` | Must |
| `average` | `src/math/statisticsUtils.js` | Must |
| `getTimestamp` | `src/dates/basicDateUtils.js` | Must |
| `celsiusToFahrenheit` | `src/conversion/temperatureUtils.js` | Should |
| `sortAscending` | `src/arrays/sortArrayUtils.js` | Should |

`sum` is selected because `average` depends on it. Incoming measurements are Celsius; Fahrenheit input conversion is outside the current requirements.

## Run locally

CI uses Node.js 24.21.0 and installs the committed dependency lockfile.

```bash
npm ci
npm test
npm run coverage
```

In Windows PowerShell, use `npm.cmd` in place of `npm` if script execution is restricted. The tests and their file documentation are in `test/sensor.test.js`.

## Test design and coverage

Tests cover normal and boundary values, invalid numeric text/types, empty/single/multiple reading histories, decimals and negative readings, duplicate values, frozen input, non-mutation and known UTC timestamps. Floating-point comparisons use an explicit tolerance.

- Coverage includes all JavaScript files under `src/`, including the 41 files without direct test targets.
- Console: the coverage table printed by `npm run coverage`.
- LCOV: `coverage/lcov.info`.
- HTML: `coverage/index.html`.
- [Coveralls reports for main](https://coveralls.io/github/numaer21/iot-utility-tests?branch=main).
- Coveralls includes branch coverage in its aggregate percentage, so the aggregate can differ from line coverage.

Generated reports and installed packages are excluded from Git. Untested functions are not certified by passing tests for the selected functions.

## Continuous integration

[GitHub Actions](https://github.com/numaer21/iot-utility-tests/actions) runs on every push and supports manual runs. It installs locked dependencies with `npm ci`, runs tests and coverage, uploads LCOV to Coveralls, and retains coverage artifacts for 14 days.

The Coveralls step uses GitHub's built-in `GITHUB_TOKEN`. No personal token or Coveralls repository token is stored in source files.

## Findings and evidence

The expanded tests were run against the original implementations first: [112 passing and 26 failing](https://github.com/numaer21/iot-utility-tests/actions/runs/46292180940). The failures identify four root causes:

- [Issue #2: toNumber truncates decimal readings and accepts incomplete numeric text](https://github.com/numaer21/iot-utility-tests/issues/2).
- [Issue #3: min returns NaN for an array containing multiple numeric readings](https://github.com/numaer21/iot-utility-tests/issues/3).
- [Issue #4: sum throws for an empty array and also makes average([]) throw](https://github.com/numaer21/iot-utility-tests/issues/4).
- [Issue #5: sortAscending orders numeric readings lexicographically](https://github.com/numaer21/iot-utility-tests/issues/5).

Source corrections retain the same regression expectations. The latest workflow and issue comments provide verification; no test case is skipped.

[Issue #1: test-tool dependency audit warnings](https://github.com/numaer21/iot-utility-tests/issues/1) remains open and is separate from the supplied library's functional defects.

## Original library

The original documentation is in [javascript-utility-library-readme.md](javascript-utility-library-readme.md). The supplied library's Apache 2.0 licence notice is retained in [LICENSE](LICENSE).

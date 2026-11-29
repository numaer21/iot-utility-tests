# IoT utility tests

[![Unit tests and coverage](https://github.com/numaer21/iot-utility-tests/actions/workflows/tests.yml/badge.svg)](https://github.com/numaer21/iot-utility-tests/actions/workflows/tests.yml)
[![Coverage Status](https://coveralls.io/repos/github/numaer21/iot-utility-tests/badge.svg?branch=main)](https://coveralls.io/github/numaer21/iot-utility-tests?branch=main)

Unit tests for selected functions from the [provided JavaScript utility library](https://github.com/petri-rantanen/AT00CK37-3004).

**Work in progress:** the current baseline has 18 test cases for two functions. The exercise requires ten selected functions; application prioritization and the remaining tests are still to be completed.

## Run locally

CI uses Node.js 24.21.0.

```bash
npm ci
npm test
npm run coverage
```

In Windows PowerShell, use `npm.cmd` in place of `npm` if script execution is restricted.

## Current direct test targets

| Function | Source file |
| --- | --- |
| `isFiniteNumber` | `src/validation/numberValidationUtils.js` |
| `celsiusToFahrenheit` | `src/conversion/temperatureUtils.js` |

Test cases and their file documentation are in `test/sensor.test.js`.

## Coverage reports

- Coverage includes all JavaScript source files under `src/`, including untested files.
- Console: coverage table printed by `npm run coverage`.
- LCOV: `coverage/lcov.info`.
- HTML: `coverage/index.html`.
- [Coveralls reports for main](https://coveralls.io/github/numaer21/iot-utility-tests?branch=main).
- Coveralls currently includes branch coverage in its aggregate percentage. Its aggregate can differ from the line coverage percentage.

Generated coverage reports and installed packages are excluded from Git.

## Continuous integration

[GitHub Actions](https://github.com/numaer21/iot-utility-tests/actions) runs on every push and supports manual runs. The workflow installs locked dependencies with `npm ci`, runs tests and coverage, uploads LCOV to Coveralls, and saves coverage reports as a workflow artifact for 14 days.

The Coveralls step uses GitHub's built-in `GITHUB_TOKEN`. No personal token or Coveralls repository token is stored in the source files.

## Known findings

[Issue #1: test-tool dependency audit warnings](https://github.com/numaer21/iot-utility-tests/issues/1) remains open. These warnings concern dependencies of the testing tools and are separate from functional defects in the supplied utility library.

## Original library

The original library documentation is in [javascript-utility-library-readme.md](javascript-utility-library-readme.md). The supplied library's Apache 2.0 licence notice is retained in [LICENSE](LICENSE).

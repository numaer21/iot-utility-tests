# Factory temperature monitor: requirements and test plan

Planning notes for the unit-testing exercise. This is an imaginary application; no dashboard, sensors or hardware control are implemented.

## Application requirements

| ID | Requirement | Priority |
| --- | --- | --- |
| R1 | Receive one Celsius temperature field as text, preserve fractions, and reject blank/malformed/non-finite readings before calculations. | Must |
| R2 | Check a valid reading against a configured inclusive operating interval and flag values outside it. Limits are application settings, not a claimed safe range for real machinery. | Must |
| R3 | Summarize a history using minimum, maximum and average; retain repeated, zero and negative readings. An empty history is shown as no data. sum is a dependency of average. | Must |
| R4 | Associate readings with millisecond timestamps. | Must |
| R5 | Offer a Fahrenheit view for operators who prefer that unit; calculations use Celsius. | Should |
| R6 | Offer a numeric ascending view while preserving the raw history's original order. | Should |

Inputs to statistics and sorting are finite numeric arrays after R1/R2 checks. Incoming sensor values are Celsius. Display formatting, multiple machines and extra imports are possible later extensions.

## MoSCoW interpretation

- Must: a core requirement or a dependency needed for it.
- Should: the two important operator views, after the core calculations and validation.
- Could: optional presentation, metadata or future import features.
- Won't this time: no requirement, a duplicate of a selected capability, or a transformation unsuitable for measurement data.

## The ten selected functions

| Rank | Function | File | Priority | Reason |
| --- | --- | --- | --- | --- |
| 1 | `toNumber` | `src/conversion/stringConversionUtils.js` | Must (R1) | Preserve decimal readings when converting sensor text. |
| 2 | `isFiniteNumber` | `src/validation/numberValidationUtils.js` | Must (R1) | Reject NaN, infinities and values of the wrong type. |
| 3 | `inRange` | `src/validation/numberValidationUtils.js` | Must (R2) | Check inclusive configured temperature limits. |
| 4 | `min` | `src/math/statisticsUtils.js` | Must (R3) | Show the lowest reading without a wrong minimum. |
| 5 | `max` | `src/math/statisticsUtils.js` | Must (R3) | Show the highest reading. |
| 6 | `sum` | `src/math/statisticsUtils.js` | Must (R3) | Support average calculation, including an empty history. |
| 7 | `average` | `src/math/statisticsUtils.js` | Must (R3) | Summarize readings and preserve fractional temperatures. |
| 8 | `getTimestamp` | `src/dates/basicDateUtils.js` | Must (R4) | Associate readings with millisecond timestamps. |
| 9 | `celsiusToFahrenheit` | `src/conversion/temperatureUtils.js` | Should (R5) | Provide a consistent Fahrenheit display for operators who use it. |
| 10 | `sortAscending` | `src/arrays/sortArrayUtils.js` | Should (R6) | Provide a numeric sorted view without changing raw reading order. |

sum is selected because average depends on it. Celsius-only sensor input does not require fahrenheitToCelsius; celsiusToFahrenheit supports the Fahrenheit display requirement.

## Complete source inventory and prioritization

All 47 source files and 185 exported functions are accounted for: 8 Must, 2 Should, 83 Could and 92 Won't. Only the ten Must/Should functions are direct unit-test targets.

| Source file | Must | Should | Could | Won't this time | Reason | Directly tested file? |
| --- | --- | --- | --- | --- | --- | --- |
| `src/arrays/basicArrayUtils.js` | — | — | `first`, `last`, `isEmpty`, `clone` | — | Optional inspection and copying of a reading history. | No |
| `src/arrays/filterArrayUtils.js` | — | — | — | `removeFalsy`, `onlyEven`, `onlyOdd`, `removeDuplicates` | Zero and repeated temperatures are valid; parity filtering and dropping falsy values would not meet the reading-history requirements. | No |
| `src/arrays/searchArrayUtils.js` | — | — | — | `contains`, `indexOf`, `count`, `unique` | The current monitor does not search for or count exact repeated temperature values; duplicate readings must be retained. | No |
| `src/arrays/sortArrayUtils.js` | — | `sortAscending` | `sortDescending`, `reverseArray` | `sortStrings` | Ascending numeric inspection is R6. Descending/reversed views are optional; alphabetical sorting is outside the numeric-reading scope. | Yes; only selected exports |
| `src/arrays/transformArrayUtils.js` | — | — | `toStrings`, `flattenOneLevel` | `doubleNumbers`, `squareNumbers` | Optional presentation/import helpers. Doubling and squaring would alter measured temperatures without a current requirement. | No |
| `src/collections/arrayCollectionUtils.js` | — | — | `flatten`, `chunk` | `unique`, `intersection` | Optional batching/pagination. Set-style uniqueness and intersections are not part of the current history model. | No |
| `src/collections/frequencyCollectionUtils.js` | — | — | — | `frequency`, `mostFrequent`, `countUnique`, `hasDuplicates` | Frequency, mode and uniqueness summaries are outside R3; repeated sensor values are not errors by themselves. | No |
| `src/collections/groupCollectionUtils.js` | — | — | `groupBy`, `partition`, `map`, `filter` | — | Optional multi-machine grouping and views; the first version monitors one configured machine. | No |
| `src/collections/mapCollectionUtils.js` | — | — | `toMap`, `fromMap`, `get`, `set` | — | Optional machine-metadata lookup when extending to multiple machines. | No |
| `src/collections/setCollectionUtils.js` | — | — | — | `toSet`, `fromSet`, `contains`, `union` | A set of values would lose repeated readings; the application retains time-associated measurements. | No |
| `src/conversion/numberConversionUtils.js` | — | — | `toString` | `toBinary`, `parseInteger` | Optional text display. Integer-only parsing loses decimal readings; binary output has no application requirement. | No |
| `src/conversion/stringConversionUtils.js` | `toNumber` | — | `toJSON` | `toBoolean`, `toArray` | R1 requires numeric text conversion. JSON export is optional; character arrays and boolean conversion are outside the input contract. | Yes; only selected exports |
| `src/conversion/temperatureUtils.js` | — | `celsiusToFahrenheit` | `fahrenheitToCelsius` | `celsiusToKelvin`, `kelvinToCelsius` | R5 adds a Fahrenheit display. Incoming readings use Celsius; importing Fahrenheit is a possible extension. Kelvin is outside scope. | Yes; only selected exports |
| `src/conversion/timeConversionUtils.js` | — | — | `secondsToMinutes`, `minutesToSeconds`, `hoursToMinutes`, `daysToHours` | — | Optional human-readable durations and interval settings. | No |
| `src/dates/addDateUtils.js` | — | — | `addDays`, `addHours`, `addMinutes`, `addSeconds` | — | Optional historical time-window navigation. | No |
| `src/dates/basicDateUtils.js` | `getTimestamp` | — | `getYear`, `getMonth`, `getDay` | — | R4 requires an absolute timestamp. Calendar breakdown is an optional display feature. | Yes; only selected exports |
| `src/dates/compareDateUtils.js` | — | — | `isBefore`, `isAfter`, `isSameDay`, `differenceInDays` | — | Optional calendar/history filtering; R4's initial scope stores timestamps. | No |
| `src/dates/formatDateUtils.js` | — | — | `formatISO`, `formatDate`, `formatTime`, `getWeekday` | — | Useful display formatting that does not determine validity or temperature calculations. | No |
| `src/logic/booleanUtils.js` | — | — | — | `and`, `or`, `not`, `xor` | No separate wrapper-based boolean processing feature is required. | No |
| `src/logic/comparisonUtils.js` | — | — | — | `greaterThan`, `lessThan`, `equal`, `notEqual` | The chosen inRange validator covers R2; generic comparison wrappers are not additional application capabilities. | No |
| `src/logic/guardUtils.js` | — | — | `isDefined` | `isBoolean`, `isTruthy`, `isFalsy` | Optional metadata checks. Temperature validity specifically requires isFiniteNumber, not truthiness. | No |
| `src/logic/rangeUtils.js` | — | — | — | `clamp`, `between`, `randomInt`, `randomFloat` | inRange is the selected inclusive validator. Clamping could hide a real out-of-range reading; random generation is outside this monitoring scope. | No |
| `src/logic/truthTableUtils.js` | — | — | — | `andTable`, `orTable`, `xorTable` | Truth-table generation is unrelated to the application requirements. | No |
| `src/math/advancedMathUtils.js` | — | — | `absolute` | `power`, `factorial`, `fibonacci` | Absolute deviation could be added later; powers, factorials and Fibonacci numbers are outside scope. | No |
| `src/math/basicMathUtils.js` | — | — | `add`, `subtract`, `multiply`, `divide` | — | Possible future calibration offsets/gains; the selected conversion/statistics functions cover the current requirements. | No |
| `src/math/numberUtils.js` | — | — | — | `isEven`, `isOdd`, `isPositive`, `isNegative` | Temperatures may be fractional, zero or negative; parity and sign alone do not establish validity. | No |
| `src/math/roundingUtils.js` | — | — | `floor`, `ceil`, `roundTo` | — | Optional display rounding. Calculations retain the unrounded readings. | No |
| `src/math/statisticsUtils.js` | `average`, `min`, `max`, `sum` | — | — | — | R3 requires mean, minimum and maximum. sum is also Must because average calls it internally. | Yes; only selected exports |
| `src/misc/colorUtils.js` | — | — | `rgbToHex`, `hexToRgb`, `isHexColor` | `randomColor` | Optional fixed status-colour configuration; random colours are not required. | No |
| `src/misc/fileUtils.js` | — | — | — | `getExtension`, `removeExtension`, `hasExtension`, `normalizeFilename` | No filename or file-upload feature is included in the application. | No |
| `src/misc/formatUtils.js` | — | — | `label` | `bytesToKB`, `bytesToMB`, `toPercent` | Optional labels; byte-size and percentage output are not temperature requirements. | No |
| `src/misc/idUtils.js` | — | — | — | `generateId`, `generateNumericId`, `generateUUIDLike`, `isValidId` | The machine/sensor supplies its identifier; this version does not generate new IDs. | No |
| `src/misc/urlUtils.js` | — | — | — | `getProtocol`, `getHostname`, `getPathname`, `isSecureUrl` | Endpoint transport and URL administration are outside the described utility use. | No |
| `src/objects/basicObjectUtils.js` | — | — | `keys`, `values`, `entries`, `clone` | — | Optional configuration/metadata inspection. | No |
| `src/objects/compareObjectUtils.js` | — | — | `shallowEqual`, `isEmptyObject`, `countKeys`, `hasProperty` | — | Optional configuration comparison and metadata checks. | No |
| `src/objects/mergeObjectUtils.js` | — | — | `merge`, `hasKey`, `removeKey`, `pick` | — | Optional configuration management. | No |
| `src/objects/pathObjectUtils.js` | — | — | `get`, `set`, `exists`, `remove` | — | Optional access to nested metadata; R1's input is already the temperature field. | No |
| `src/objects/transformObjectUtils.js` | — | — | `mapValues`, `invert`, `toPairs`, `fromPairs` | — | Optional metadata/export transformations. | No |
| `src/strings/caseUtils.js` | — | — | `capitalize`, `lowercase`, `uppercase` | `swapCase` | Optional machine-label formatting. Swapping every character's case is not required. | No |
| `src/strings/formatUtils.js` | — | — | `padLeft`, `padRight` | `repeat`, `reverseString` | Optional aligned display labels; repeating/reversing text is outside scope. Names here follow the actual source exports. | No |
| `src/strings/searchUtils.js` | — | — | — | `contains`, `startsWith`, `endsWith`, `countOccurrences` | No label-search feature is required by this version. | No |
| `src/strings/splitUtils.js` | — | — | — | `splitWords`, `splitLines`, `splitByComma`, `chunkString` | The input is one numeric temperature string, not CSV, multiline text or chunks. | No |
| `src/strings/trimUtils.js` | — | — | `trim`, `trimLeft`, `trimRight`, `removeExtraSpaces` | — | Optional label cleanup; toNumber itself handles numeric surrounding whitespace. | No |
| `src/validation/emailValidationUtils.js` | — | — | — | `isEmail`, `hasAtSymbol`, `hasDomain`, `hasValidLength` | No email/account feature is part of the described monitor. | No |
| `src/validation/numberValidationUtils.js` | `inRange`, `isFiniteNumber` | — | — | `isNumber`, `isInteger` | R1/R2 require finite-number and inclusive-range checks. isNumber alone accepts infinity, and integer-only checks would reject valid decimals. | Yes; only selected exports |
| `src/validation/passwordValidationUtils.js` | — | — | — | `hasUppercase`, `hasLowercase`, `hasNumber`, `hasMinimumLength` | No password-processing feature is included in this exercise's application description. | No |
| `src/validation/stringValidationUtils.js` | — | — | `isEmptyString` | `isAlphabetic`, `isNumeric`, `isAlphanumeric` | Optional text-label validation. Numeric readings allow signs and decimals; the selected numeric conversion/validation functions implement R1. | No |

## Test design

- Number conversion: signed integers, fractions, whitespace, exponent notation, zero, blank and malformed text. Conversion and finite-value validation are separate responsibilities.
- Finite-number validation: finite values across the number range; NaN, infinities, strings, booleans, collections, boxed numbers and other types.
- Range checks: inclusive endpoints, values immediately outside them, fractional/negative bounds, a single-value interval and reversed bounds.
- Statistics: empty/single/multiple readings, negatives, zero, fractions, duplicates, mixed signs, NaN propagation, frozen input and preservation of the input.
- Temperature conversion: independent reference pairs, negative/fractional temperatures and propagation of non-finite inputs. Use an explicit tolerance for floating-point comparisons.
- Timestamps: known UTC epoch values, offsets, millisecond precision, dates before the epoch, an invalid Date and preservation of the Date object.
- Sorting: numeric order across digit widths, negatives, decimals, duplicates, empty/single/already sorted inputs, a fresh returned array and non-mutation.

Each data case becomes an independently named unit test. Expected outputs are explicit fixtures. No UI, hardware, network or complete-application tests are included.

## Edge-case decisions

- Empty sum: 0, the additive identity.
- Empty average: NaN, because an average is undefined with no readings.
- Empty minimum/maximum: Infinity/-Infinity, matching JavaScript's Math.min/Math.max identities; these are not real readings. A consumer must show no data for an empty history.
- Blank numeric text: NaN rather than a false zero-temperature reading. Surrounding whitespace on a non-blank number is allowed.
- Non-string arguments to toNumber and non-array arguments to statistics are outside their declared parameter types.
- Infinities may be produced by numeric conversion; isFiniteNumber rejects them before application calculations.

## Scope and evidence

Exactly six source files contain direct test targets. The other 41 files receive no direct unit tests because their functions are Could or Won't for this application. Unselected exports inside a selected file are not additional test targets.

Coverage deliberately includes all src/**/*.js files, including untested files. A percentage for this scope is not a claim that the entire library has been tested. GitHub Actions and Coveralls provide the executed results; the dependency audit warning is tracked separately in issue #1.

These are implementation notes, not a student's final reflection or production-readiness verdict. The final LAB report needs the student's own explanation and judgment, supported by the actual test and issue evidence.

## Recorded test-first result

The expanded tests at commit `9d10c72012e7c349db88d27217a127663af66336` produced **112 passing and 26 failing** cases out of 138 in [GitHub Actions](https://github.com/numaer21/iot-utility-tests/actions/runs/46292180940). The four causes are tracked in issues #2–#5. The source fixes retain these expected outputs; no tests are skipped.

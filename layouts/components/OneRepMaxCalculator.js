import { useState } from "react";

// Formulas for estimating a one-rep max from w (weight) and r (reps), as listed
// on https://en.wikipedia.org/wiki/One-repetition_maximum.
//
// The headline matches the GYM app's 1RM Calculator (GYMApp spec
// tracking/one-rep-max-calculator, R3–R8): the mean of the unrounded Brzycki,
// Epley and Lombardi estimates, every displayed number rounded to a whole number.
// Someone who uses both must see the same numbers, so change them together.
const BRZYCKI = { name: "Brzycki", estimate: (w, r) => (w * 36) / (37 - r) };
const EPLEY = { name: "Epley", estimate: (w, r) => w * (1 + r / 30) };
const LOMBARDI = { name: "Lombardi", estimate: (w, r) => w * Math.pow(r, 0.1) };

// The three averaged into the headline, in the app's order, with its wording.
const HEADLINE_FORMULAS = [
  {
    ...BRZYCKI,
    description:
      "Best if you want a conservative estimate from a 2–6 rep set so you don't overshoot your working weights.",
  },
  {
    ...EPLEY,
    description:
      "Best as an all-around default (and easy to do in your head: add 10% for every 3 reps).",
  },
  {
    ...LOMBARDI,
    description:
      "Best if you are estimating from higher-rep sets (8–12 reps) and want to avoid inflated numbers.",
  },
];

// Every formula, for the comparison table.
const ALL_FORMULAS = [
  BRZYCKI,
  EPLEY,
  LOMBARDI,
  {
    name: "Mayhew et al.",
    estimate: (w, r) => w / (0.522 + 0.419 * Math.exp(-0.055 * r)),
  },
  { name: "O'Conner et al.", estimate: (w, r) => w * (1 + 0.025 * r) },
  {
    name: "Wathen",
    estimate: (w, r) => w / (0.488 + 0.538 * Math.exp(-0.075 * r)),
  },
  { name: "Landers", estimate: (w, r) => w / (1.013 - 0.0267123 * r) },
];

const MAX_REPS = 20;
const MAX_WEIGHT = 9999;
const RELIABLE_REPS = 10;
const REP_TABLE = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const PERCENT_TABLE = [100, 95, 90, 85, 80, 75, 70, 65, 60, 55, 50];

const WEIGHT_ERROR = `Enter a weight above 0, up to ${MAX_WEIGHT}.`;
const REPS_ERROR = `Enter reps from 1 to ${MAX_REPS}.`;
const HINT = "Enter a weight and reps to estimate your 1RM.";

// Digits with at most one ".", at least one digit and at most 2 decimals.
const WEIGHT_PATTERN = /^(\d+\.?\d{0,2}|\.\d{1,2})$/;

// The weight as a number, or null when the text isn't a valid weight.
// "," is read as a decimal point, as some keyboards type it.
export const parseWeight = (text) => {
  const cleaned = text.trim().replace(/,/g, ".");
  if (!WEIGHT_PATTERN.test(cleaned)) return null;
  const value = Number(cleaned);
  return value > 0 && value <= MAX_WEIGHT ? value : null;
};

// The reps as a whole number from 1 to MAX_REPS, or null.
export const parseReps = (text) => {
  const cleaned = text.trim();
  if (!/^\d+$/.test(cleaned)) return null;
  const value = Number(cleaned);
  return value >= 1 && value <= MAX_REPS ? value : null;
};

// One set of 1 rep is already a max: every formula would add a few percent to it.
const estimateWith = (formula, weight, reps) =>
  reps === 1 ? weight : formula.estimate(weight, reps);

// The headline: the mean of the three unrounded estimates.
export const estimateOneRepMax = (weight, reps) =>
  HEADLINE_FORMULAS.reduce(
    (sum, formula) => sum + estimateWith(formula, weight, reps),
    0
  ) / HEADLINE_FORMULAS.length;

// Weight you could expect to lift for `reps` reps, using Epley's rep curve.
const repMax = (oneRepMax, reps) =>
  reps === 1 ? oneRepMax : oneRepMax / (1 + reps / 30);

// A whole number (halves round up), with an en-US thousands separator.
export const format = (value) => Math.round(value).toLocaleString("en-US");

const OneRepMaxCalculator = () => {
  const [weight, setWeight] = useState("225");
  const [reps, setReps] = useState("5");
  const [unit, setUnit] = useState("lb");

  const w = parseWeight(weight);
  const r = parseReps(reps);
  const weightError = weight.trim() !== "" && w === null;
  const repsError = reps.trim() !== "" && r === null;
  const valid = w !== null && r !== null;
  const oneRepMax = valid ? estimateOneRepMax(w, r) : 0;

  const inputClass = (error) =>
    `form-input w-full rounded text-lg text-dark ${
      error ? "border-red-600 focus:border-red-600" : "border-border focus:border-primary"
    }`;

  return (
    <div className="rounded-[4px] border border-border bg-white p-6 shadow md:p-8">
      <form
        className="grid gap-5 sm:grid-cols-3"
        onSubmit={(event) => event.preventDefault()}
        noValidate
      >
        <div>
          <label htmlFor="orm-weight" className="mb-2 block font-bold text-dark">
            Weight lifted
          </label>
          <input
            id="orm-weight"
            className={inputClass(weightError)}
            type="text"
            inputMode="decimal"
            autoComplete="off"
            placeholder="e.g. 185"
            value={weight}
            onChange={(event) => setWeight(event.target.value)}
            aria-invalid={weightError}
            aria-describedby={weightError ? "orm-weight-error" : undefined}
          />
          {weightError && (
            <p id="orm-weight-error" className="mt-2 text-sm text-red-700">
              {WEIGHT_ERROR}
            </p>
          )}
        </div>
        <div>
          <label htmlFor="orm-reps" className="mb-2 block font-bold text-dark">
            Reps
          </label>
          <input
            id="orm-reps"
            className={inputClass(repsError)}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            placeholder="e.g. 5"
            value={reps}
            onChange={(event) => setReps(event.target.value)}
            aria-invalid={repsError}
            aria-describedby={repsError ? "orm-reps-error" : undefined}
          />
          {repsError && (
            <p id="orm-reps-error" className="mt-2 text-sm text-red-700">
              {REPS_ERROR}
            </p>
          )}
        </div>
        <fieldset>
          <legend className="mb-2 block font-bold text-dark">Unit</legend>
          <div className="flex overflow-hidden rounded border border-border">
            {["lb", "kg"].map((option) => (
              <label
                key={option}
                className={`flex-1 cursor-pointer py-[10px] text-center text-lg transition ${
                  unit === option ? "bg-primary text-white" : "text-dark"
                }`}
              >
                <input
                  type="radio"
                  name="orm-unit"
                  value={option}
                  checked={unit === option}
                  onChange={() => setUnit(option)}
                  className="sr-only"
                />
                {option}
              </label>
            ))}
          </div>
        </fieldset>
      </form>

      <div className="mt-8" aria-live="polite">
        {valid ? (
          <>
            <div className="text-center">
              <p className="text-sm uppercase tracking-wide">Estimated 1RM</p>
              <p className="mt-1 font-primary text-[56px] font-bold leading-none text-dark">
                {format(oneRepMax)} <span className="text-2xl">{unit}</span>
              </p>
              <p className="mt-3 text-sm">
                Average of the three formulas below, which smooths out each
                one&apos;s bias.
              </p>
              {r > RELIABLE_REPS && (
                <p className="mt-3 text-sm text-dark">
                  Heads up: past {RELIABLE_REPS} reps the formulas disagree a lot,
                  so treat this as a rough guess.
                </p>
              )}
            </div>
            <ul className="mt-6 grid gap-4 md:grid-cols-3">
              {HEADLINE_FORMULAS.map((formula) => (
                <li
                  key={formula.name}
                  className="rounded-[4px] border border-border p-4"
                >
                  <div className="flex items-baseline justify-between">
                    <span className="font-bold text-dark">{formula.name}</span>
                    <span className="text-xl font-bold text-dark">
                      {format(estimateWith(formula, w, r))} {unit}
                    </span>
                  </div>
                  <p className="mt-2 text-sm">{formula.description}</p>
                </li>
              ))}
            </ul>
          </>
        ) : (
          !weightError &&
          !repsError && <p className="text-center text-dark">{HINT}</p>
        )}
      </div>

      {valid && (
        <div className="mt-10 grid gap-8 lg:grid-cols-3">
          <div>
            <h2 className="h4 mb-3">Percentage chart</h2>
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-border text-dark">
                  <th className="py-2 font-bold">% of 1RM</th>
                  <th className="py-2 text-right font-bold">Weight</th>
                </tr>
              </thead>
              <tbody>
                {PERCENT_TABLE.map((percent) => (
                  <tr key={percent} className="border-b border-border">
                    <td className="py-1">{percent}%</td>
                    <td className="py-1 text-right text-dark">
                      {format((oneRepMax * percent) / 100)} {unit}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div>
            <h2 className="h4 mb-3">Rep max chart</h2>
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-border text-dark">
                  <th className="py-2 font-bold">Reps</th>
                  <th className="py-2 font-bold">% of 1RM</th>
                  <th className="py-2 text-right font-bold">Weight</th>
                </tr>
              </thead>
              <tbody>
                {REP_TABLE.map((count) => {
                  const value = repMax(oneRepMax, count);
                  return (
                    <tr key={count} className="border-b border-border">
                      <td className="py-1">{count}</td>
                      <td className="py-1">
                        {Math.round((value / oneRepMax) * 100)}%
                      </td>
                      <td className="py-1 text-right text-dark">
                        {format(value)} {unit}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div>
            <h2 className="h4 mb-3">By formula</h2>
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-border text-dark">
                  <th className="py-2 font-bold">Formula</th>
                  <th className="py-2 text-right font-bold">1RM</th>
                </tr>
              </thead>
              <tbody>
                {ALL_FORMULAS.map((formula) => (
                  <tr key={formula.name} className="border-b border-border">
                    <td className="py-1">{formula.name}</td>
                    <td className="py-1 text-right text-dark">
                      {format(estimateWith(formula, w, r))} {unit}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default OneRepMaxCalculator;

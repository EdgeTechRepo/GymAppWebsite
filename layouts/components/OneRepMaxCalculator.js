import { useState } from "react";

// Formulas for estimating a one-rep max from w (weight) and r (reps), as listed
// on https://en.wikipedia.org/wiki/One-repetition_maximum. Epley comes first: it
// is the headline result, and the formula the GYM app charts.
export const FORMULAS = [
  { name: "Epley", estimate: (w, r) => w * (1 + r / 30) },
  { name: "Brzycki", estimate: (w, r) => (w * 36) / (37 - r) },
  { name: "Lombardi", estimate: (w, r) => w * Math.pow(r, 0.1) },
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
const RELIABLE_REPS = 10;
const REP_TABLE = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const PERCENT_TABLE = [100, 95, 90, 85, 80, 75, 70, 65, 60, 55, 50];

// One set of 1 rep is already a max: every formula would add a few percent to it.
const estimateWith = (formula, weight, reps) =>
  reps === 1 ? weight : formula.estimate(weight, reps);

// Weight you could expect to lift for `reps` reps, by inverting Epley.
const repMax = (oneRepMax, reps) =>
  reps === 1 ? oneRepMax : oneRepMax / (1 + reps / 30);

// Pounds to the nearest pound; kilograms to the nearest half kilo.
const format = (value, unit) => {
  const rounded = unit === "kg" ? Math.round(value * 2) / 2 : Math.round(value);
  return rounded.toLocaleString("en-US");
};

const OneRepMaxCalculator = () => {
  const [weight, setWeight] = useState("225");
  const [reps, setReps] = useState("5");
  const [unit, setUnit] = useState("lb");

  const w = Number(weight);
  const r = Number(reps);
  const weightValid = weight !== "" && w > 0 && w < 10000;
  const repsValid = Number.isInteger(r) && r >= 1 && r <= MAX_REPS;
  const valid = weightValid && repsValid;
  const oneRepMax = valid ? estimateWith(FORMULAS[0], w, r) : 0;

  const inputClass =
    "form-input w-full rounded border-border text-lg text-dark focus:border-primary";

  return (
    <div className="rounded-[4px] border border-border bg-white p-6 shadow md:p-8">
      <form
        className="grid gap-5 sm:grid-cols-3"
        onSubmit={(event) => event.preventDefault()}
      >
        <div>
          <label htmlFor="orm-weight" className="mb-2 block font-bold text-dark">
            Weight lifted
          </label>
          <input
            id="orm-weight"
            className={inputClass}
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            value={weight}
            onChange={(event) => setWeight(event.target.value)}
            aria-invalid={!weightValid}
          />
        </div>
        <div>
          <label htmlFor="orm-reps" className="mb-2 block font-bold text-dark">
            Reps
          </label>
          <input
            id="orm-reps"
            className={inputClass}
            type="number"
            inputMode="numeric"
            min="1"
            max={MAX_REPS}
            step="1"
            value={reps}
            onChange={(event) => setReps(event.target.value)}
            aria-invalid={!repsValid}
          />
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

      <div className="mt-8 text-center" aria-live="polite">
        {valid ? (
          <>
            <p className="text-sm uppercase tracking-wide">
              Your estimated one rep max
            </p>
            <p className="mt-1 font-primary text-[56px] font-bold leading-none text-dark">
              {format(oneRepMax, unit)} <span className="text-2xl">{unit}</span>
            </p>
            <p className="mt-3 text-sm">
              {r === 1
                ? "One rep is already a max, so your 1RM is the weight you lifted."
                : `Epley formula: ${format(w, unit)} × (1 + ${r} ÷ 30)`}
            </p>
            {r > RELIABLE_REPS && (
              <p className="mt-3 text-sm text-dark">
                Heads up: past {RELIABLE_REPS} reps the formulas disagree a lot, so
                treat this as a rough guess.
              </p>
            )}
          </>
        ) : (
          <p className="text-dark">
            Enter the weight you lifted and between 1 and {MAX_REPS} reps.
          </p>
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
                      {format((oneRepMax * percent) / 100, unit)} {unit}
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
                        {format(value, unit)} {unit}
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
                {FORMULAS.map((formula) => (
                  <tr key={formula.name} className="border-b border-border">
                    <td className="py-1">{formula.name}</td>
                    <td className="py-1 text-right text-dark">
                      {format(estimateWith(formula, w, r), unit)} {unit}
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

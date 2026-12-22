import { useState } from "react";
import { useAsync } from "@luffyts/react-honey-hooks";
import { Button, Field, Pill, Readout } from "../components/demo";

const WEATHER: Record<string, string> = { cairo: "24°C and sunny", london: "12°C and rainy" };

/** Stands in for a request to a weather API: answers after 600 ms, or stops when aborted. */
function fetchWeather(signal: AbortSignal, city: string) {
  return new Promise<string>((resolve, reject) => {
    const timer = setTimeout(() => {
      const weather = WEATHER[city.trim().toLowerCase()];
      if (weather) resolve(`${city}: ${weather}`);
      else reject(new Error(`No weather for ${city}`));
    }, 600);
    signal.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(new Error("Aborted"));
    });
  });
}

const STATUS = {
  idle: { tone: "neutral", text: "Idle" },
  pending: { tone: "info", text: "Loading" },
  success: { tone: "success", text: "Done" },
  error: { tone: "danger", text: "Failed" },
} as const;

/** A weather lookup that shows loading and error states. Try Cairo, London or anywhere else. */
export default function UseAsyncDemo() {
  const [city, setCity] = useState("");
  const { status, data, error, run } = useAsync(fetchWeather);

  let message = "Enter a city to look up";
  if (status === "pending") message = "Loading…";
  if (status === "success" && data) message = data;
  if (status === "error" && error) message = error.message;

  return (
    <div className="demo-stack">
      <form
        className="demo-row demo-row--end"
        onSubmit={(event) => {
          event.preventDefault();
          void run(city);
        }}
      >
        <Field label="City">
          <input
            placeholder="Cairo, London…"
            value={city}
            onChange={(event) => {
              setCity(event.target.value);
            }}
          />
        </Field>
        <Button variant="primary" type="submit">
          Look up
        </Button>
      </form>
      <Readout label="Weather">{message}</Readout>
      <Pill tone={STATUS[status].tone}>{STATUS[status].text}</Pill>
    </div>
  );
}

import { useEffect, useState } from "react";
import { fetchMetrics } from "./api";

export default function Metrics() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchMetrics().then(setData).catch((e) => setError(e.message));
  }, []);

  return (
    <section className="panel">
      <h2>How good is the model?</h2>
      {error && <p>Could not load the results ({error}).</p>}
      {data && (
        <>
          <p className="hint">{data.split} split. Lower MAE and RMSE are better; higher R² is better.</p>
          <table>
            <thead><tr><th>Model</th><th>MAE</th><th>RMSE</th><th>R²</th></tr></thead>
            <tbody>
              {data.models.map((m) => (
                <tr key={m.name}><td>{m.name}</td><td>{m.mae}</td><td>{m.rmse}</td><td>{m.r2}</td></tr>
              ))}
            </tbody>
          </table>
          <p>Limitations: a linear model misses some rush-hour peaks and overestimates night-time demand.
            Estimates are not a live forecast.</p>
        </>
      )}
    </section>
  );
}

import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { fetchSummary, predictDemand, askAssistant } from "./api";
import "./App.css";
import Charts from "./Charts";
import Metrics from "./Metrics";

const TABS = ["Overview", "Explore Data", "EDA & Insights", "Predictions", "AI Assistant", "About"];

const TAB_INFO = {
  "Overview": "The big picture: total rentals, average demand per hour and the busiest hour. Use the filters to narrow the data by season, day type, weather or date.",
  "Explore Data": "Average rentals for each hour and weather condition. Search for an hour or a weather type, or sort to find the busiest and quietest times.",
  "EDA & Insights": "Patterns found in the data: demand by month, weekdays against weekends, the effect of weather and a day-by-hour heatmap.",
  "Predictions": "Describe a scenario (hour, temperature, humidity and weather) to get the model's estimate of rentals. It is an estimate, not a live forecast.",
  "AI Assistant": "Ask questions about what affects bike demand. Answers come from research documents and list their sources.",
  "About": "Where the data comes from, how the model and assistant work, and what their limits are.",
};

const EXAMPLES = [
  "How does weather affect bike demand?",
  "What factors influence bike-sharing ridership?",
  "How can a campus start a bike share program?",
  "What is the total number of rentals?",
];

export default function App() {
  const [tab, setTab] = useState("Overview");
  const [filters, setFilters] = useState({
    season: "",
    weather: "",
    workingday: "",
    start_date: "",
    end_date: "",
  });

  const [summary, setSummary] = useState(null);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [summaryError, setSummaryError] = useState("");

  const [simInput, setSimInput] = useState({
    hr: 8,
    temp: 28,
       hum: 60,
    weather: 1,
    date: "2012-06-15",
    holiday: 0,
  });
  const [prediction, setPrediction] = useState(null);
  const [simError, setSimError] = useState("");
  const [scenarios, setScenarios] = useState([]);

  const [question, setQuestion] = useState("");
  const [chatReply, setChatReply] = useState(null);
  const [chatError, setChatError] = useState("");

  async function loadDashboard(nextFilters = filters) {
    setLoadingSummary(true);
    setSummaryError("");
    try {
      const data = await fetchSummary(nextFilters);
      setSummary(data);
    } catch (err) {
      setSummaryError(err.message);
    } finally {
      setLoadingSummary(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  async function handlePredict(e) {
    e.preventDefault();
    setSimError("");
    try {
      const input = {
        date: simInput.date,
        hr: Number(simInput.hr),
        temp: Number(simInput.temp),
        hum: Number(simInput.hum),
        weather: Number(simInput.weather),
        holiday: Number(simInput.holiday),
      };
      const data = await predictDemand(input);
      setPrediction(data);
      setScenarios((old) => [...old, { ...input, rentals: data.predicted_rentals }].slice(-5));
    } catch (err) {
      setSimError(err.message);
    }
  }

  async function handleChat(e) {
    e.preventDefault();
    if (!question.trim()) return;
    setChatError("");
    try {
      const data = await askAssistant(question.trim());
      setChatReply(data);
    } catch (err) {
      setChatError(err.message);
    }
  }

  const kpis = summary?.kpis || {};
  const series = summary?.series || [];
  const rows = summary?.records || [];
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("");
  const shown = rows.filter((r) =>
    `${r.period} ${r.weather}`.toLowerCase().includes(search.toLowerCase()));
  if (sortBy === "high") shown.sort((a, b) => b.rentals - a.rentals);
  if (sortBy === "low") shown.sort((a, b) => a.rentals - b.rentals);
  return (
    <div className="app">
      <header className="hero">
        <svg className="bike" viewBox="0 0 120 70" aria-hidden="true">
          <g fill="none" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
            <circle className="wheel" cx="24" cy="46" r="20" />
            <circle className="wheel" cx="96" cy="46" r="20" />
            <path d="M24 46 46 20H80L60 46ZM46 20 60 46M96 46 76 10H66M40 14H54" />
          </g>
        </svg>
        <div>
          <h1>CampusCycle</h1>
          <p>See when campus riders need bikes, and why.</p>
        </div>
      </header>

      <nav className="tabs">
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)} aria-current={tab === t ? "page" : undefined}>
            {t}
          </button>
        ))}
      </nav>
      <p className="tab-info">{TAB_INFO[tab]}</p>

      {["Overview", "Explore Data", "EDA & Insights"].includes(tab) && (
      <section className="filters">
        <select
          value={filters.season}
          onChange={(e) => setFilters({ ...filters, season: e.target.value })}
        >
          <option value="">All Seasons</option>
          <option value="1">Spring</option>
          <option value="2">Summer</option>
          <option value="3">Fall</option>
          <option value="4">Winter</option>
        </select>

        <select
          value={filters.workingday}
          onChange={(e) => setFilters({ ...filters, workingday: e.target.value })}
        >
          <option value="">All Days</option>
          <option value="1">Working Day</option>
          <option value="0">Weekend / Holiday</option>
        </select>

        <select
          value={filters.weather}
          onChange={(e) => setFilters({ ...filters, weather: e.target.value })}
        >
          <option value="">All Weather</option>
          <option value="1">Clear</option>
          <option value="2">Mist/Cloudy</option>
          <option value="3">Light rain/snow</option>
          <option value="4">Heavy rain/snow</option>
        </select>

        <input
          type="date"
          value={filters.start_date}
          onChange={(e) => setFilters({ ...filters, start_date: e.target.value })}
        />
        <input
          type="date"
          value={filters.end_date}
          onChange={(e) => setFilters({ ...filters, end_date: e.target.value })}
        />
        <button onClick={() => loadDashboard(filters)}>Apply Filters</button>
      </section>
      )}

      {loadingSummary && <p>Loading live backend data...</p>}
      {summaryError && (
        <p style={{ color: "crimson" }}>
          Could not connect to the backend ({summaryError}). Check VITE_API_BASE_URL and make sure the FastAPI server is running.
        </p>
      )}

      {["Overview", "Explore Data", "EDA & Insights"].includes(tab) && (
      <section className="kpis">
        <div><strong>Total Rentals:</strong> {kpis.total_rentals ?? "—"}</div>
        <div><strong>Avg / Hour:</strong> {kpis.avg_per_hour ?? "—"}</div>
        <div><strong>Peak Period:</strong> {kpis.peak_period ?? "—"}</div>
        <div><strong>Date Range:</strong> {kpis.date_range ?? "—"}</div>
      </section>
      )}

      {tab === "Overview" && (
      <section className="panel trend">
        <h2>Demand by hour</h2>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={series}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="label" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="rentals" fill="#5ee0b5" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </section>
      )}

      {tab === "EDA & Insights" && (
        <div>
          <h2>Key Findings (full dataset)</h2>
          <ul>
            <li>Weekdays have sharp peaks around 8 AM and 5 PM, which suggests commuting.</li>
            <li>Weekends rise around midday and stay busy in the afternoon.</li>
            <li>Clear weather has a higher average demand than mist or light rain.</li>
          </ul>
          <Charts data={summary} />
        </div>
      )}

      {tab === "Explore Data" && (
      <section className="panel">
        <h2>Records</h2>
                <input placeholder="Search hour or weather..." value={search}
          onChange={(e) => setSearch(e.target.value)} />{" "}
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
          <option value="">Sort by time</option>
          <option value="high">Rentals: high to low</option>
          <option value="low">Rentals: low to high</option>
        </select>
        <table>
          <thead>
            <tr>
              <th>Period</th>
              <th>Weather</th>
              <th>Rentals</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((r, i) => (
              <tr key={i}>
                <td>{r.period ?? r.label ?? "-"}</td>
                <td>{r.weather ?? "-"}</td>
                <td>{r.rentals ?? r.cnt ?? "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      )}

      {tab === "Predictions" && (
      <section className="panel">
        <h2>Scenario Simulator</h2>
        <p style={{ fontStyle: "italic" }}>
          Model estimate, not a live operational forecast.
        </p>
        <form onSubmit={handlePredict} style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <label>
            Hour:{" "}
            <input
              type="number"
              min="0"
              max="23"
              value={simInput.hr}
              onChange={(e) => setSimInput({ ...simInput, hr: e.target.value })}
            />
          </label>
          <label>
            Temperature °C:{" "}
            <input
              type="number"
              step="0.01"
              value={simInput.temp}
              onChange={(e) => setSimInput({ ...simInput, temp: e.target.value })}
            />
          </label>
          <label>
            Date:{" "}
            <input type="date" required value={simInput.date}
              onChange={(e) => setSimInput({ ...simInput, date: e.target.value })} />
          </label>
          <label>
            Holiday:{" "}
            <select value={simInput.holiday}
              onChange={(e) => setSimInput({ ...simInput, holiday: e.target.value })}>
              <option value="0">No</option>
              <option value="1">Yes</option>
            </select>
          </label>
                    <label>
            Humidity %:{" "}
            <input type="number" min="0" max="100" value={simInput.hum}
              onChange={(e) => setSimInput({ ...simInput, hum: e.target.value })} />
          </label>
          <label>
            Weather:{" "}
            <select value={simInput.weather}
              onChange={(e) => setSimInput({ ...simInput, weather: e.target.value })}>
              <option value="1">Clear</option>
              <option value="2">Mist/Cloudy</option>
              <option value="3">Light rain/snow</option>
              <option value="4">Heavy rain/snow</option>
            </select>
          </label>
          <button type="submit">Predict</button>
        </form>
        {simError && <p style={{ color: "crimson" }}>{simError}</p>}
        {prediction && (
          <p>
            <strong>Estimated Rentals:</strong>{" "}
            {prediction.predicted_rentals ?? prediction.prediction ?? JSON.stringify(prediction)}
          </p>
        )}
        {scenarios.length > 0 && (
          <>
            <h3>Compare scenarios</h3>
            <p className="hint">Change an input and press Predict again. The last five results are compared with the first one shown.</p>
            <div style={{ overflowX: "auto" }}>
              <table>
                <thead>
                  <tr><th>Date</th><th>Hour</th><th>°C</th><th>Humidity</th><th>Weather</th><th>Holiday</th><th>Rentals</th><th>Difference</th></tr>
                </thead>
                <tbody>
                  {scenarios.map((r, i) => {
                    const diff = r.rentals - scenarios[0].rentals;
                    return (
                      <tr key={i}>
                        <td>{r.date}</td><td>{r.hr}:00</td><td>{r.temp}</td><td>{r.hum}%</td>
                        <td>{["Clear", "Mist/Cloudy", "Light rain/snow", "Heavy rain/snow"][r.weather - 1]}</td>
                        <td>{r.holiday ? "Yes" : "No"}</td><td>{r.rentals}</td>
                        <td>{i === 0 ? "Base" : diff > 0 ? `+${diff}` : diff}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <button type="button" onClick={() => setScenarios([])}>Clear comparison</button>
          </>
        )}
      </section>
      )}

      {tab === "Predictions" && <Metrics />}

      {tab === "AI Assistant" && (
      <section className="panel">
        <h2>RAG Assistant</h2>
        <form onSubmit={handleChat} style={{ display: "flex", gap: 8, marginBottom: 12 }}>
          <input
            type="text"
            placeholder="Ask about CampusCycle patterns..."
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            style={{ flex: 1 }}
          />
          <button type="submit">Ask</button>
        </form>
        <p className="hint">Try one of these, then press Ask:</p>
        <div className="examples">
          {EXAMPLES.map((q) => (
            <button key={q} type="button" onClick={() => setQuestion(q)}>{q}</button>
          ))}
        </div>
        {chatError && <p style={{ color: "crimson" }}>{chatError}</p>}
        {chatReply && (
          <div>
            <p className="answer">{chatReply.answer.replace(/\*\*/g, "")}</p>
            {Array.isArray(chatReply.sources) && chatReply.sources.length > 0 && (
              <ul>
                {chatReply.sources.map((src, i) => (
                  <li key={i}>
                    {src.title || src.source || `Source ${i + 1}`}{" "}
                    {src.snippet || src.text || ""}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </section>
      )}
      {tab === "About" && (
        <section className="panel">
          <h2>About and Methodology</h2>
          <p><strong>Dataset:</strong> Kaggle Bike Sharing Demand, hourly records from 2011 and 2012.</p>
          <p><strong>Model:</strong> Linear Regression with time, calendar and weather features,
            tested on a chronological 80/20 split.</p>
          <p><strong>Assistant:</strong> Retrieval-Augmented Generation with LangChain, FAISS and Gemini.
            Answers from documents list their sources.</p>
          <h3>Limitations</h3>
          <ul>
            <li>The training file covers only days 1 to 19 of each month.</li>
            <li>The linear model overestimates night-time demand.</li>
            <li>Predictions are estimates, not a live forecast.</li>
          </ul>
        </section>
      )}
    </div>
  );
}
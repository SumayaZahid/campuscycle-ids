import {
  ResponsiveContainer, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, Tooltip, Legend, CartesianGrid,
} from "recharts";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const HOURS = [...Array(24).keys()];

function Card({ title, children }) {
  return (
    <section style={{ marginBottom: 32 }}>
      <h2>{title}</h2>
      <ResponsiveContainer width="100%" height={260}>{children}</ResponsiveContainer>
    </section>
  );
}

function SimpleBar({ title, data, xKey }) {
  return (
    <Card title={title}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey={xKey} />
        <YAxis />
        <Tooltip />
        <Bar dataKey="average" name="Average rentals per hour" fill="#8884d8" />
      </BarChart>
    </Card>
  );
}

export default function Charts({ data }) {
  if (!data?.monthly?.length) return null;
  const max = Math.max(...data.heatmap.map((c) => c.average));
  const cells = new Map(data.heatmap.map((c) => [`${c.day}-${c.hour}`, c.average]));

  return (
    <div style={{ marginTop: 56 }}>
      <SimpleBar title="Monthly Demand" data={data.monthly} xKey="month" />

      <Card title="Weekday vs Weekend">
        <LineChart data={data.day_type}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="hour" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Line dataKey="weekday" name="Weekday" stroke="#8884d8" dot={false} />
          <Line dataKey="weekend" name="Weekend" stroke="#ff9f40" dot={false} />
        </LineChart>
      </Card>

      <SimpleBar title="Weather Impact" data={data.weather_impact} xKey="weather" />

      <section style={{ marginBottom: 32 }}>
        <h2>Demand Heatmap (Day and Hour)</h2>
        <p>Darker cells mean more rentals. Hover over a cell to see the average.</p>
        <div style={{ overflowX: "auto" }}>
          <table style={{ borderCollapse: "collapse", margin: "0 auto", fontSize: 12 }}>
            <thead>
              <tr>
                <th></th>
                {HOURS.map((h) => <th key={h} style={{ width: 26 }}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {DAYS.map((name, d) => (
                <tr key={name}>
                  <th style={{ paddingRight: 8 }}>{name}</th>
                  {HOURS.map((h) => {
                    const value = cells.get(`${d}-${h}`);
                    return (
                      <td key={h}
                        title={value === undefined ? "No data" : `${name} ${h}:00: ${value}`}
                        style={{
                          height: 22,
                          border: "1px solid #555",
                          background: value === undefined
                            ? "transparent"
                            : `rgba(136, 132, 216, ${0.08 + 0.92 * (value / max)})`,
                        }} />
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

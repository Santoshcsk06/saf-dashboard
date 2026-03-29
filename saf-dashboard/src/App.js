import React, { useState } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

export default function App() {
  const [data, setData] = useState({
    grade: "",
    t1: "", t2: "", t3: "",
    i1: "", i2: "", i3: "",
    l1: "", l2: "", l3: ""
  });

  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [logData, setLogData] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);
  const [maxDay, setMaxDay] = useState(null);
  const [bestGrade, setBestGrade] = useState(null);

  const handleChange = (e) => {
    setData({ ...data, [e.target.name]: e.target.value });
  };

  const analyze = () => {
    const t1 = +data.t1, t2 = +data.t2, t3 = +data.t3;
    const i1 = +data.i1, i2 = +data.i2, i3 = +data.i3;
    const l1 = +data.l1, l2 = +data.l2, l3 = +data.l3;

    const avgTemp = (t1 + t2 + t3) / 3;

    let status = "NORMAL";
    let alerts = [];

    // 🔥 Temperature
    if (avgTemp >= 250) {
      status = "DANGER";
      alerts.push("🔥 Temperature in DANGER zone");
    } else if (avgTemp > 225) {
      status = "CRITICAL";
      alerts.push("High temperature (CRITICAL)");
    } else if (avgTemp > 200) {
      status = "WARNING";
      alerts.push("Temperature rising (WARNING)");
    }

    // ⚡ Current
    [i1, i2, i3].forEach((v, i) => {
      if (v < 175 || v > 185) alerts.push(`E${i + 1} current out of range`);
    });

    // ⚙️ Level
    [l1, l2, l3].forEach((v, i) => {
      if (v < 80 || v > 100) alerts.push(`E${i + 1} level out of range`);
    });

    // 🤖 Risk
    let risk = Math.min(100, (avgTemp / 250) * 100);
    let riskLevel = risk > 70 ? "HIGH" : risk > 40 ? "MEDIUM" : "LOW";

    setResult({ avg: avgTemp, status, alerts, risk, riskLevel });

    setHistory([...history, { time: history.length + 1, avgTemp }]);

    const today = new Date().toISOString().split("T")[0];
    const newEntry = { date: today, grade: data.grade, avgTemp };
    const updatedLog = [...logData, newEntry];
    setLogData(updatedLog);

    // Monthly aggregation
    const grouped = {};
    updatedLog.forEach(r => {
      const key = r.date + "_" + r.grade;
      if (!grouped[key]) grouped[key] = { ...r, total: 0, count: 0 };
      grouped[key].total += r.avgTemp;
      grouped[key].count++;
    });

    setMonthlyData(Object.values(grouped).map(g => ({
      date: g.date,
      grade: g.grade,
      avgTemp: g.total / g.count
    })));

    // Highest day
    setMaxDay(updatedLog.reduce((a, b) => a.avgTemp > b.avgTemp ? a : b));

    // Best grade
    const stats = {};
    updatedLog.forEach(r => {
      if (!stats[r.grade]) stats[r.grade] = { total: 0, count: 0 };
      stats[r.grade].total += r.avgTemp;
      stats[r.grade].count++;
    });

    let best = null, lowest = Infinity;
    for (let g in stats) {
      const avg = stats[g].total / stats[g].count;
      if (avg < lowest) { lowest = avg; best = g; }
    }

    setBestGrade({ grade: best, avgTemp: lowest });
  };

  const getStatusColor = () => {
    if (!result) return "#1e293b";
    return result.status === "NORMAL" ? "#14532d" :
           result.status === "WARNING" ? "#78350f" :
           result.status === "CRITICAL" ? "#7f1d1d" :
           "#450a0a";
  };

  return (
    <div style={{ padding: 20, background: "#0f172a", color: "white", minHeight: "100vh" }}>

      <h1 style={{ textAlign: "center", color: "#38bdf8" }}>
        ⚡ SAF Smart Furnace Dashboard
      </h1>

      {/* INPUT CARDS */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 20 }}>

        <div style={{ background: "#1e293b", padding: 15, borderRadius: 10 }}>
          <h3 style={{ color: "#f97316" }}>🌡️ Temperature</h3>
          <input name="t1" placeholder="E1" onChange={handleChange} /><br />
          <input name="t2" placeholder="E2" onChange={handleChange} /><br />
          <input name="t3" placeholder="E3" onChange={handleChange} />
        </div>

        <div style={{ background: "#1e293b", padding: 15, borderRadius: 10 }}>
          <h3 style={{ color: "#22c55e" }}>⚡ Current</h3>
          <input name="i1" placeholder="E1" onChange={handleChange} /><br />
          <input name="i2" placeholder="E2" onChange={handleChange} /><br />
          <input name="i3" placeholder="E3" onChange={handleChange} />
        </div>

        <div style={{ background: "#1e293b", padding: 15, borderRadius: 10 }}>
          <h3 style={{ color: "#a78bfa" }}>⚙️ Level</h3>
          <input name="l1" placeholder="E1" onChange={handleChange} /><br />
          <input name="l2" placeholder="E2" onChange={handleChange} /><br />
          <input name="l3" placeholder="E3" onChange={handleChange} />
        </div>
      </div>

      <input
        name="grade"
        placeholder="Enter Grade"
        onChange={handleChange}
        style={{ marginTop: 20, padding: 8 }}
      />

      <br />
      <button onClick={analyze} style={{
        marginTop: 15,
        padding: "10px 20px",
        background: "#38bdf8",
        border: "none",
        borderRadius: 6
      }}>
        Analyze
      </button>

      {/* RESULT */}
      {result && (
        <div style={{
          marginTop: 20,
          padding: 20,
          borderRadius: 10,
          background: getStatusColor()
        }}>
          <h2>Status: {result.status}</h2>
          <p>Avg Temp: {result.avg.toFixed(2)}</p>
          <p>Risk: {result.risk.toFixed(1)}% ({result.riskLevel})</p>

          <ul>
            {result.alerts.map((a, i) => <li key={i}>{a}</li>)}
          </ul>
        </div>
      )}

      {/* GRAPH */}
      <h2 style={{ marginTop: 30, color: "#38bdf8" }}>📈 Monthly Trend</h2>
      <LineChart width={700} height={300} data={monthlyData}>
        <CartesianGrid stroke="#334155" />
        <XAxis dataKey="date" stroke="#94a3b8" />
        <YAxis />
        <Tooltip />
        <Line dataKey="avgTemp" stroke="#22c55e" />
      </LineChart>

      {/* ANALYTICS */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginTop: 20 }}>

        {maxDay && (
          <div style={{ background: "#7f1d1d", padding: 15, borderRadius: 10 }}>
            <h3>🔥 Highest Temp Day</h3>
            <p>{maxDay.date}</p>
            <p>{maxDay.grade}</p>
            <p>{maxDay.avgTemp}</p>
          </div>
        )}

        {bestGrade && (
          <div style={{ background: "#14532d", padding: 15, borderRadius: 10 }}>
            <h3>🤖 Best Grade</h3>
            <p>{bestGrade.grade}</p>
            <p>{bestGrade.avgTemp.toFixed(2)}</p>
          </div>
        )}

      </div>

    </div>
  );
}
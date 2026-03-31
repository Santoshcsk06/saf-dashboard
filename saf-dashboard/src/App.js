import React, { useState, useEffect } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";

export default function App() {
  const [data, setData] = useState({
    grade: "",
    date: "",
    t1: "", t2: "", t3: "",
    i1: "", i2: "", i3: "",
    l1: "", l2: "", l3: "",
  });

  const [history, setHistory] = useState([]);

  useEffect(() => {
    const saved = localStorage.getItem("furnaceData");
    if (saved) setHistory(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem("furnaceData", JSON.stringify(history));
  }, [history]);

  const handleChange = (e) => {
    setData({ ...data, [e.target.name]: e.target.value });
  };

  const analyze = () => {
    const t1 = +data.t1, t2 = +data.t2, t3 = +data.t3;
    const i1 = +data.i1, i2 = +data.i2, i3 = +data.i3;
    const l1 = +data.l1, l2 = +data.l2, l3 = +data.l3;

    const avgTemp = (t1 + t2 + t3) / 3;
    const avgCurrent = (i1 + i2 + i3) / 3;
    const avgLevel = (l1 + l2 + l3) / 3;

    let status = "NORMAL";

    if (avgTemp >= 250) status = "DANGER";
    else if (avgTemp >= 225) status = "CRITICAL";
    else if (avgTemp >= 200) status = "WARNING";

    if (avgCurrent < 175 || avgCurrent > 185) status = "WARNING";
    if (avgLevel < 80 || avgLevel > 100) status = "WARNING";

    const newEntry = {
      ...data,
      avgTemp,
      avgCurrent,
      avgLevel,
      status,
    };

    setHistory((prev) => [...prev, newEntry]);

    setData({
      grade: "",
      date: "",
      t1: "", t2: "", t3: "",
      i1: "", i2: "", i3: "",
      l1: "", l2: "", l3: "",
    });
  };

  const clearData = () => {
    if (window.confirm("Delete all data?")) {
      localStorage.removeItem("furnaceData");
      setHistory([]);
    }
  };

  const chartData = history.map((d) => ({
    name: `${d.grade} (${d.date})`,
    avgTemp: d.avgTemp || 0,
  }));

  return (
    <div style={styles.page}>
      <h1 style={styles.title}>⚡ SAF Composite Dashboard</h1>

      {/* TOP SECTION */}
      <div style={styles.topGrid}>

        {/* LEFT PANEL */}
        <div style={styles.glassCard}>
          <h2>⚙️ Furnace Inputs</h2>

          <div style={styles.kpiGrid}>
            <Input label="Grade" name="grade" value={data.grade} onChange={handleChange} />
            <Input label="Date" type="date" name="date" value={data.date} onChange={handleChange} />

            <Input label="Temp E1" name="t1" value={data.t1} onChange={handleChange} />
            <Input label="Temp E2" name="t2" value={data.t2} onChange={handleChange} />
            <Input label="Temp E3" name="t3" value={data.t3} onChange={handleChange} />

            <Input label="Current E1" name="i1" value={data.i1} onChange={handleChange} />
            <Input label="Current E2" name="i2" value={data.i2} onChange={handleChange} />
            <Input label="Current E3" name="i3" value={data.i3} onChange={handleChange} />

            <Input label="Level E1" name="l1" value={data.l1} onChange={handleChange} />
            <Input label="Level E2" name="l2" value={data.l2} onChange={handleChange} />
            <Input label="Level E3" name="l3" value={data.l3} onChange={handleChange} />
          </div>

          <button style={styles.primaryBtn} onClick={analyze}>Analyze</button>
          <button style={styles.dangerBtn} onClick={clearData}>Clear Data</button>
        </div>

        {/* RIGHT GRAPH */}
        <div style={styles.glassCard}>
          <h2>📊 Temperature Trend</h2>

          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={chartData}>
              <CartesianGrid stroke="#333" />
              <XAxis dataKey="name" stroke="#aaa" />
              <YAxis stroke="#aaa" />
              <Tooltip />
              <Line type="monotone" dataKey="avgTemp" stroke="#00eaff" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        </div>

      </div>

      {/* DATA TABLE */}
      <div style={styles.glassCard}>
        <h2>📋 Data Log</h2>

        <table style={styles.table}>
          <thead>
            <tr>
              <th>Grade</th>
              <th>Date</th>
              <th>Temp</th>
              <th>Current</th>
              <th>Level</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {history.map((d, i) => (
              <tr key={i}>
                <td>{d.grade}</td>
                <td>{d.date}</td>
                <td>{d.avgTemp?.toFixed(2)}</td>
                <td>{d.avgCurrent?.toFixed(2)}</td>
                <td>{d.avgLevel?.toFixed(2)}</td>
                <td style={{ color: getColor(d.status) }}>{d.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* INPUT COMPONENT */
const Input = ({ label, ...props }) => (
  <div style={styles.inputBox}>
    <label style={styles.label}>{label}</label>
    <input style={styles.input} {...props} />
  </div>
);

/* STATUS COLOR */
const getColor = (s) => {
  if (s === "DANGER") return "#ff4d4d";
  if (s === "CRITICAL") return "#ffa500";
  if (s === "WARNING") return "#ffd700";
  return "#00ff9f";
};

/* STYLES */
const styles = {
  page: {
    background: "radial-gradient(circle at top,#0a0f2c,#020617)",
    minHeight: "100vh",
    padding: "20px",
    color: "white",
    fontFamily: "Segoe UI",
  },

  title: {
    textAlign: "center",
    color: "#00eaff",
    marginBottom: "20px",
    letterSpacing: "1px",
  },

  topGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "20px",
  },

  glassCard: {
    background: "rgba(15,23,42,0.6)",
    backdropFilter: "blur(10px)",
    borderRadius: "16px",
    padding: "20px",
    boxShadow: "0 0 25px rgba(0,255,255,0.2)",
    border: "1px solid rgba(255,255,255,0.05)",
  },

  kpiGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3,1fr)",
    gap: "10px",
  },

  inputBox: {
    display: "flex",
    flexDirection: "column",
  },

  label: {
    fontSize: "11px",
    color: "#94a3b8",
    marginBottom: "3px",
  },

  input: {
    padding: "10px",
    borderRadius: "8px",
    border: "none",
    background: "#020617",
    color: "white",
  },

  primaryBtn: {
    marginTop: "15px",
    padding: "12px",
    width: "100%",
    background: "linear-gradient(90deg,#00eaff,#6366f1)",
    border: "none",
    borderRadius: "10px",
    color: "white",
    fontWeight: "bold",
  },

  dangerBtn: {
    marginTop: "10px",
    padding: "12px",
    width: "100%",
    background: "#ef4444",
    border: "none",
    borderRadius: "10px",
    color: "white",
    fontWeight: "bold",
  },

  table: {
    width: "100%",
    borderCollapse: "collapse",
  },
};
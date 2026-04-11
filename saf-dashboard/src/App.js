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
  production: "",
  barytes: "",
  quartz: "",          // ✅ NEW
  charcoal: "",        // ✅ NEW
});

  const [history, setHistory] = useState([]);

  // ✅ LOAD DATA
  useEffect(() => {
    try {
      const saved = localStorage.getItem("furnaceData");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setHistory(parsed);
      }
    } catch (e) {
      console.log("Load error", e);
    }
  }, []);

  const handleChange = (e) => {
    setData({ ...data, [e.target.name]: e.target.value });
  };

  // ✅ ANALYZE + SAVE
  const analyze = () => {
    if (!data.grade || !data.date) {
      alert("Enter Grade & Date");
      return;
    }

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
  production: +data.production || 0,
  barytes: +data.barytes || 0,
  quartz: +data.quartz || 0,        // ✅ NEW
  charcoal: +data.charcoal || 0,    // ✅ NEW
  status,
};

    setHistory((prev) => {
      const updated = [...prev, newEntry];
      localStorage.setItem("furnaceData", JSON.stringify(updated));
      return updated;
    });

    setData({
  grade: "",
  date: "",
  t1: "", t2: "", t3: "",
  i1: "", i2: "", i3: "",
  l1: "", l2: "", l3: "",
  production: "",
  barytes: "",
  quartz: "",        // ✅ NEW
  charcoal: "",      // ✅ NEW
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
      <h1 style={styles.title}>SAF MONITORING DASHBOARD</h1>

      <div style={styles.topGrid}>

        {/* INPUT PANEL */}
        <div style={styles.glassCard}>
          <h2>⚙️ Furnace Inputs</h2>

          <div style={styles.row}>
            <Input label="Grade" name="grade" value={data.grade} onChange={handleChange} />
            <Input label="Date" type="date" name="date" value={data.date} onChange={handleChange} />
          </div>

          {/* 3 COLUMN GRID */}
          <div style={styles.mainGrid}>

            {/* TEMP */}
            <div>
              <h4 style={styles.sub}>🌡️ Temperature</h4>
              <Input label="E1" name="t1" value={data.t1} onChange={handleChange} />
              <Input label="E2" name="t2" value={data.t2} onChange={handleChange} />
              <Input label="E3" name="t3" value={data.t3} onChange={handleChange} />
            </div>

            {/* CURRENT */}
            <div>
              <h4 style={styles.sub}>⚡ Current</h4>
              <Input label="E1" name="i1" value={data.i1} onChange={handleChange} />
              <Input label="E2" name="i2" value={data.i2} onChange={handleChange} />
              <Input label="E3" name="i3" value={data.i3} onChange={handleChange} />
            </div>

            {/* LEVEL */}
            <div>
              <h4 style={styles.sub}>⚙️ Level</h4>
              <Input label="E1" name="l1" value={data.l1} onChange={handleChange} />
              <Input label="E2" name="l2" value={data.l2} onChange={handleChange} />
              <Input label="E3" name="l3" value={data.l3} onChange={handleChange} />
            </div>

          </div>

          <div style={styles.row}>
  <Input label="Production (kgs)" name="production" value={data.production} onChange={handleChange} />
  <Input label="Barytes (kgs)" name="barytes" value={data.barytes} onChange={handleChange} />
</div>

<div style={styles.row}>
  <Input label="Quartz (kgs)" name="quartz" value={data.quartz} onChange={handleChange} />
  <Input label="Charcoal (kgs)" name="charcoal" value={data.charcoal} onChange={handleChange} />
</div>

          <button style={styles.primaryBtn} onClick={analyze}>Analyze</button>
          <button style={styles.dangerBtn} onClick={clearData}>Clear Data</button>
        </div>

        {/* GRAPH */}
        <div style={styles.glassCard}>
          <h2>📊 Temperature Trend</h2>
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={chartData}>
              <CartesianGrid stroke="#2a2a2a" />
              <XAxis dataKey="name" stroke="#aaa" />
              <YAxis stroke="#aaa" />
              <Tooltip />
              <Line dataKey="avgTemp" stroke="#00eaff" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        </div>

      </div>

      {/* TABLE */}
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
      <th>Production</th>
      <th>Barytes</th>
      <th>Quartz</th>
      <th>Charcoal</th>
      <th>Status</th>
    </tr>
  </thead>

  <tbody>
    {history.map((d, i) => (
      <tr key={i} style={styles.tableRow}>
        <td>{d.grade}</td>
        <td>{d.date}</td>
        <td>{d.avgTemp?.toFixed(2)}</td>
        <td>{d.avgCurrent?.toFixed(2)}</td>
        <td>{d.avgLevel?.toFixed(2)}</td>
        <td>{d.production}</td>
        <td>{d.barytes}</td>
        <td>{d.quartz}</td>
        <td>{d.charcoal}</td>
        <td style={{ color: getColor(d.status), fontWeight: "bold" }}>
          {d.status}
        </td>
      </tr>
    ))}
  </tbody>
</table>
      </div>
    </div>
  );
}

/* COMPONENT */
const Input = ({ label, ...props }) => (
  <div style={styles.inputBox}>
    <label style={styles.label}>{label}</label>
    <input style={styles.input} {...props} />
  </div>
);

const getColor = (s) => {
  if (s === "DANGER") return "#ff4d4d";
  if (s === "CRITICAL") return "#ffa500";
  if (s === "WARNING") return "#ffd700";
  return "#00ff9f";
};

/* SAME UI STYLE */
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
    letterSpacing: "2px",
  },

  topGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "20px",
  },

  glassCard: {
  background: "rgba(15,23,42,0.6)",
  backdropFilter: "blur(12px)",
  borderRadius: "16px",
  padding: "20px",
  boxShadow: "0 0 20px rgba(0,255,255,0.15)",
},  // ✅ ADD THIS COMMA

mainGrid: {
  display: "grid",
  gridTemplateColumns: "1fr 1fr 1fr",
  gap: "10px",
},

  row: { display: "flex", gap: "10px" },

  sub: { color: "#94a3b8" },

  inputBox: { display: "flex", flexDirection: "column" },

  label: { fontSize: "11px", color: "#94a3b8" },

  input: {
    padding: "8px",
    borderRadius: "6px",
    border: "none",
    background: "#020617",
    color: "white",
  },

  primaryBtn: {
    marginTop: "10px",
    padding: "10px",
    width: "100%",
    background: "#00eaff",
    borderRadius: "8px",
  },

  dangerBtn: {
    marginTop: "5px",
    padding: "10px",
    width: "100%",
    background: "#ef4444",
    borderRadius: "8px",
    color: "white",
  },

  table: {
  width: "100%",
  borderCollapse: "collapse",
  textAlign: "center",
},

th: {
  padding: "12px",
  color: "#94a3b8",
  fontSize: "14px",
  borderBottom: "1px solid #1e293b",
},

td: {
  padding: "12px",
  fontSize: "14px",
  borderBottom: "1px solid #0f172a",
},

// Apply to all th & td
tableRow: {
  whiteSpace: "nowrap",   // 🔥 prevents wrapping
},
};
import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

const Dashboard = () => {
  const [originalData, setOriginalData] = useState([]);

  const [chartData, setChartData] = useState([]);
  const [vesselData, setVesselData] = useState([]);
  const [pieData, setPieData] = useState([]);
  const [compareData, setCompareData] = useState([]);

  const [selectedVessel, setSelectedVessel] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#A569BD"];

  // ================= GROUP FUNCTIONS =================
  const groupByRegion = (data) => {
    const result = {};

    data.forEach((item) => {
      const region = item.region || item.region_name || "Unknown";
      const market = Number(item.market_rate ?? 0);

      if (!result[region]) result[region] = { total: 0, count: 0 };

      result[region].total += market;
      result[region].count++;
    });

    return Object.keys(result).map((region) => ({
      region,
      avgRate: Number((result[region].total / result[region].count).toFixed(2)),
    }));
  };

  const groupByVessel = (data) => {
    const result = {};

    data.forEach((item) => {
      const vessel = item.vessel || item.vessel_name || "Unknown";
      const market = Number(item.market_rate ?? 0);

      if (!result[vessel]) result[vessel] = { total: 0, count: 0 };

      result[vessel].total += market;
      result[vessel].count++;
    });

    return Object.keys(result).map((vessel) => ({
      vessel,
      avgRate: Number((result[vessel].total / result[vessel].count).toFixed(2)),
    }));
  };

  const groupForPie = (data) => {
    const result = {};

    data.forEach((item) => {
      const region = item.region || item.region_name || "Unknown";
      result[region] = (result[region] || 0) + 1;
    });

    return Object.keys(result).map((region) => ({
      name: region,
      value: result[region],
    }));
  };

  const groupComparison = (data) => {
    const result = {};

    data.forEach((item) => {
      const region = item.region || item.region_name || "Unknown";

      const market = Number(item.market_rate ?? 0);
      const hire = Number(item.hire_rate ?? 0);

      if (!result[region]) {
        result[region] = { marketTotal: 0, hireTotal: 0, count: 0 };
      }

      result[region].marketTotal += market;
      result[region].hireTotal += hire;
      result[region].count++;
    });

    return Object.keys(result).map((region) => ({
      region,
      marketAvg: Number((result[region].marketTotal / result[region].count).toFixed(2)),
      hireAvg: Number((result[region].hireTotal / result[region].count).toFixed(2)),
    }));
  };

  // ================= FETCH API =================
  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/market-data/")
      .then((res) => res.json())
      .then((data) => {
        setOriginalData(data);

        setChartData(groupByRegion(data));
        setVesselData(groupByVessel(data));
        setPieData(groupForPie(data));
        setCompareData(groupComparison(data));
      })
      .catch((err) => console.log(err));
  }, []);

  // ================= APPLY FILTER =================
  const applyFilters = () => {
    let temp = [...originalData];

    if (selectedVessel) {
      temp = temp.filter(
        (item) =>
          item.vessel === selectedVessel ||
          item.vessel_name === selectedVessel
      );
    }

    if (fromDate) {
      temp = temp.filter(
        (item) => new Date(item.date) >= new Date(fromDate)
      );
    }

    if (toDate) {
      temp = temp.filter(
        (item) => new Date(item.date) <= new Date(toDate)
      );
    }

    setChartData(groupByRegion(temp));
    setVesselData(groupByVessel(temp));
    setPieData(groupForPie(temp));
    setCompareData(groupComparison(temp));
  };

  // ================= RESET FILTER =================
  const resetFilters = () => {
    setSelectedVessel("");
    setFromDate("");
    setToDate("");

    setChartData(groupByRegion(originalData));
    setVesselData(groupByVessel(originalData));
    setPieData(groupForPie(originalData));
    setCompareData(groupComparison(originalData));
  };

  // ================= UI =================
  return (
    <div style={styles.container}>

      <h1 style={styles.title}>📊 Market Dashboard</h1>
      <p style={styles.subtitle}>Vessel Performance Analytics</p>

      {/* FILTERS */}
      <div style={styles.filters}>

        <select
          value={selectedVessel}
          onChange={(e) => setSelectedVessel(e.target.value)}
        >
          <option value="">All Vessels</option>
          {vesselData.map((v, i) => (
            <option key={i} value={v.vessel}>
              {v.vessel}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={fromDate}
          onChange={(e) => setFromDate(e.target.value)}
        />

        <input
          type="date"
          value={toDate}
          onChange={(e) => setToDate(e.target.value)}
        />

        <button onClick={applyFilters} style={styles.button}>
          Apply
        </button>

        <button onClick={resetFilters} style={styles.resetButton}>
          Reset
        </button>
      </div>

      {/* GRID */}
      <div style={styles.grid}>

        {/* REGION */}
        <div style={styles.card}>
          <h3>📍 Region Wise Market Rate</h3>
          <div style={styles.chartBox}>
            <ResponsiveContainer>
              <BarChart data={chartData}>
                <XAxis dataKey="region" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="avgRate" fill="#4CAF50" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* VESSEL */}
        <div style={styles.card}>
          <h3>🚢 Vessel Wise Market Rate</h3>
          <div style={styles.chartBox}>
            <ResponsiveContainer>
              <BarChart data={vesselData}>
                <XAxis dataKey="vessel" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="avgRate" fill="#2196F3" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* PIE */}
        <div style={{ ...styles.card, gridColumn: "span 2" }}>
          <h3>🥧 Region Distribution</h3>
          <div style={styles.chartBox}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={120}
                  label
                >
                  {pieData.map((_, index) => (
                    <Cell
                      key={index}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* COMPARE */}
        <div style={{ ...styles.card, gridColumn: "span 2" }}>
          <h3>📊 Market vs Hire Rate</h3>
          <div style={styles.chartBox}>
            <ResponsiveContainer>
              <BarChart data={compareData}>
                <XAxis dataKey="region" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="marketAvg" fill="#4CAF50" name="Market Rate" />
                <Bar dataKey="hireAvg" fill="#FF5722" name="Hire Rate" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;

/* ================= STYLES ================= */
const styles = {
  container: {
    padding: "20px",
    background: "#f4f6f8",
    minHeight: "100vh",
    fontFamily: "Arial",
  },

  title: { marginBottom: "5px" },

  subtitle: { marginBottom: "20px", color: "#666" },

  filters: {
    display: "flex",
    gap: "10px",
    marginBottom: "20px",
  },

  button: {
    padding: "6px 12px",
    background: "#333",
    color: "#fff",
    border: "none",
    cursor: "pointer",
  },

  resetButton: {
    padding: "6px 12px",
    background: "red",
    color: "#fff",
    border: "none",
    cursor: "pointer",
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, 1fr)",
    gap: "20px",
  },

  card: {
    background: "#fff",
    padding: "15px",
    borderRadius: "12px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
  },

  chartBox: {
    width: "100%",
    height: 300,
  },
};
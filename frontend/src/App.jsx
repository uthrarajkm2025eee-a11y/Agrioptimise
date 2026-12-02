
import { useCallback, useState } from "react";
import { analyzeFarm } from "./api";
import generateReport from "./generateReport";
import "./App.css";
import SatelliteFarm from "./SatelliteFarm";
import FarmHistory from "./FarmHistory";
import WeatherWidget from "./WeatherWidget";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";

const initialForm = {
  farmer_name: "",
  land_area: 4,
  water_available: 15000,
  fertilizer_available: 500,
  budget: 100000,
  nitrogen: 80,
  phosphorus: 40,
  potassium: 40,
  soil_ph: 6.5,
  temperature: 28,
  humidity: 65,
  rainfall: 800,
};

const fields = [
  ["farmer_name", "Farmer Name", "text"],
  ["land_area", "Land Area (hectares)", "number"],
  ["water_available", "Available Water (m³)", "number"],
  ["fertilizer_available", "Fertilizer (kg)", "number"],
  ["budget", "Available Budget (₹)", "number"],
  ["nitrogen", "Nitrogen (N)", "number"],
  ["phosphorus", "Phosphorus (P)", "number"],
  ["potassium", "Potassium (K)", "number"],
  ["soil_ph", "Soil pH", "number"],
  ["temperature", "Temperature (°C)", "number"],
  ["humidity", "Humidity (%)", "number"],
  ["rainfall", "Rainfall (mm)", "number"],
];

const currency = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 0,
  })}`;

function App() {
  const [form, setForm] = useState(initialForm);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activePage, setActivePage] = useState("dashboard");

  // Update land area received from Satellite Farm
  const handleSatelliteAreaChange = useCallback((area) => {
    const roundedArea = Number(area.toFixed(2));

    setForm((previous) => ({
      ...previous,
      land_area: roundedArea,
    }));
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const farmData = { ...form };

      [
        "land_area",
        "water_available",
        "fertilizer_available",
        "budget",
        "nitrogen",
        "phosphorus",
        "potassium",
        "soil_ph",
        "temperature",
        "humidity",
        "rainfall",
      ].forEach((key) => {
        farmData[key] = Number(form[key]);
      });

      const data = await analyzeFarm(farmData);

      setResult(data);
      setActivePage("dashboard");
    } catch (err) {
      setError(err.message || "Unable to analyze your farm.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setForm(initialForm);
    setResult(null);
    setError("");
  };

  const navigate = (page) => {
    setActivePage(page);

    document.getElementById(page)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const recommendedCrop = result?.crop_analysis?.find(
    (crop) => crop.crop === result.recommended_crop
  );

  const navItems = [
    { id: "dashboard", icon: "▦", label: "Dashboard" },
    { id: "farm-input", icon: "⌘", label: "Farm Details" },
    { id: "recommendations", icon: "✦", label: "Crop Insights" },
    { id: "analytics", icon: "▥", label: "Analytics" },
    { id: "farm-history", icon: "◷", label: "Farm History" },
  ];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-logo">A</div>

          <div className="brand-copy">
            <h2>AgriOptimize</h2>
            <span>INTELLIGENT FARMING</span>
          </div>
        </div>

        <div className="sidebar-section-label">WORKSPACE</div>

        <nav className="side-nav">
          {navItems.map((item) => (
            <button
              type="button"
              key={item.id}
              className={`nav-item ${
                activePage === item.id ? "active" : ""
              }`}
              onClick={() => navigate(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>

              {activePage === item.id && (
                <span className="nav-active-dot" />
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-promo">
            <div className="promo-icon">✦</div>
            <h3>Grow smarter.</h3>

            <p>
              Make every resource count with data-driven farm planning.
            </p>

            <span>SMART FARMING, BETTER TOMORROWS</span>
          </div>

          <div className="sidebar-footer">
            <span className="footer-dot" />
            AGRIOPTIMIZE AI · V1.0
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">
            <span>Workspace</span>
            <span className="breadcrumb-divider">/</span>

            <strong>
              {navItems.find((item) => item.id === activePage)?.label ||
                "Dashboard"}
            </strong>
          </div>

          <div className="topbar-right">
            <div className="system-status">
              <span className="status-dot" />
              System ready
            </div>

            <div className="profile">
              <div className="profile-avatar">
                {(form.farmer_name || "F").charAt(0).toUpperCase()}
              </div>

              <div className="profile-info">
                <strong>{form.farmer_name || "Farmer"}</strong>
                <span>Farm Manager</span>
              </div>
            </div>
          </div>
        </header>

        <div className="page-content">
          <section className="hero-section" id="dashboard">
            <div className="hero-copy">
              <div className="eyebrow">
                <span className="eyebrow-line" />
                AGRICULTURE INTELLIGENCE PLATFORM
              </div>

              <h1>
                Cultivate better.
                <br />
                <span>Harvest smarter.</span>
              </h1>

              <p>
                Your intelligent farm workspace for better crop decisions,
                efficient resource planning and improved profitability.
              </p>

              <button
                type="button"
                className="primary-button"
                onClick={() => navigate("farm-input")}
              >
                <span>✦</span> Analyze your farm
                <span className="button-arrow">→</span>
              </button>
            </div>

            <div className="hero-visual">
              <div className="hero-circle circle-one" />
              <div className="hero-circle circle-two" />
              <div className="hero-leaf">🌿</div>

              <div className="hero-visual-caption">
                <span>INTELLIGENCE MEETS AGRICULTURE</span>
                <strong>Rooted in data.</strong>
              </div>

              <div className="hero-floating-card">
                <span className="floating-icon">✦</span>

                <div>
                  <strong>Smarter decisions</strong>
                  <span>For every growing season</span>
                </div>
              </div>
            </div>
          </section>

          <section className="stats-grid">
            <article className="stat-card">
              <div className="stat-card-top">
                <span>Total Land</span>
                <span className="stat-icon">⌂</span>
              </div>

              <h2>
                {Number(form.land_area).toLocaleString("en-IN")}
                <small>ha</small>
              </h2>

              <p>Registered farm area</p>
            </article>

            <article className="stat-card">
              <div className="stat-card-top">
                <span>Available Water</span>
                <span className="stat-icon blue-icon">≈</span>
              </div>

              <h2 className="stat-number">
                {Number(form.water_available).toLocaleString("en-IN")}
                <small>m³</small>
              </h2>

              <p>Water resource capacity</p>
            </article>

            <article className="stat-card">
              <div className="stat-card-top">
                <span>Recommended Crop</span>
                <span className="stat-icon lime-icon">✦</span>
              </div>

              <h2 className="stat-text">
                {result?.recommended_crop || "—"}
              </h2>

              <p>
                {result ? "Based on farm analysis" : "Awaiting analysis"}
              </p>
            </article>

            <article className="stat-card">
              <div className="stat-card-top">
                <span>Expected Profit</span>
                <span className="stat-icon lime-icon">↗</span>
              </div>

              <h2 className="stat-text">
                {recommendedCrop
                  ? currency(recommendedCrop.expected_profit)
                  : "—"}
              </h2>

              <p>
                {result ? "Recommended crop estimate" : "Awaiting analysis"}
              </p>
            </article>
          </section>

          <WeatherWidget />

          <section className="main-grid">
            <article className="panel input-panel" id="farm-input">
              <div className="panel-heading">
                <div>
                  <div className="eyebrow">STEP 01 · FARM PROFILE</div>
                  <h2>Farm Information</h2>

                  <p>
                    Enter your soil, land and environmental details.
                  </p>
                </div>

                <div className="panel-heading-icon">⌘</div>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="form-grid">
                  {fields.map(([name, label, type]) => (
                    <label className="field" key={name}>
                      <span>{label}</span>

                      <input
                        type={type}
                        name={name}
                        value={form[name]}
                        onChange={handleChange}
                        min={type === "number" ? "0" : undefined}
                        max={
                          name === "soil_ph"
                            ? "14"
                            : name === "humidity"
                              ? "100"
                              : undefined
                        }
                        step="any"
                        required
                      />
                    </label>
                  ))}
                </div>

                {error && (
                  <div className="error-message">
                    <strong>Analysis failed:</strong> {error}
                  </div>
                )}

                <div className="form-actions">
                  <button
                    type="submit"
                    className="primary-button"
                    disabled={loading}
                  >
                    {loading
                      ? "Analyzing farm..."
                      : "✦ Generate farm analysis"}

                    {!loading && (
                      <span className="button-arrow">→</span>
                    )}
                  </button>

                  <button
                    type="button"
                    className="secondary-button"
                    onClick={handleReset}
                  >
                    Reset
                  </button>
                </div>
              </form>
            </article>

            <article
              className="panel recommendation-panel"
              id="recommendations"
            >
              <div className="panel-heading">
                <div>
                  <div className="eyebrow">SMART CROP SELECTION</div>
                  <h2>Crop Recommendation</h2>
                  <p>Your farm's suggested crop.</p>
                </div>

                <div className="panel-heading-icon lime-icon">✦</div>
              </div>

              {result && recommendedCrop ? (
                <div className="recommendation-content">
                  <div className="crop-visual">🌾</div>

                  <span className="recommendation-label">
                    TOP RECOMMENDATION
                  </span>

                  <h3>{result.recommended_crop}</h3>

                  <p>
                    Recommended based on the supplied farm conditions and
                    resource availability.
                  </p>

                  <div className="recommendation-metrics">
                    <div>
                      <span>Suitability</span>
                      <strong>{recommendedCrop.suitability}%</strong>
                    </div>

                    <div>
                      <span>Expected yield</span>
                      <strong>{recommendedCrop.expected_yield} tons</strong>
                    </div>

                    <div>
                      <span>Expected profit</span>
                      <strong>
                        {currency(recommendedCrop.expected_profit)}
                      </strong>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="empty-state">
                  <div className="empty-state-icon">🌱</div>

                  <h3>Your next harvest starts here.</h3>

                  <p>
                    Submit your farm details to discover suitable crops and
                    resource estimates.
                  </p>

                  <button
                    type="button"
                    className="text-button"
                    onClick={() => navigate("farm-input")}
                  >
                    Enter farm details →
                  </button>
                </div>
              )}
            </article>
          </section>

          {result && (
            <>
              <section className="panel crop-panel">
                <div className="panel-heading">
                  <div>
                    <div className="eyebrow">STEP 02 · CROP COMPARISON</div>
                    <h2>Crop Performance</h2>

                    <p>
                      Compare estimated performance across crop options.
                    </p>
                  </div>

                  <span className="result-badge">
                    <span className="status-dot" />
                    ANALYSIS COMPLETE
                  </span>

                  <button
                    type="button"
                    className="download-report-button"
                    onClick={() => generateReport(form, result)}
                    style={{
                      border: "none",
                      borderRadius: "10px",
                      padding: "12px 18px",
                      background: "#059669",
                      color: "#ffffff",
                      fontWeight: 700,
                      cursor: "pointer",
                      marginLeft: "12px",
                    }}
                  >
                    📄 Download PDF Report
                  </button>
                </div>

                <div className="crop-grid">
                  {result.crop_analysis.map((crop) => (
                    <article
                      className={`crop-card ${
                        crop.crop === result.recommended_crop
                          ? "crop-card-selected"
                          : ""
                      }`}
                      key={crop.crop}
                    >
                      {crop.crop === result.recommended_crop && (
                        <span className="recommended-tag">
                          ✦ Recommended
                        </span>
                      )}

                      <h3>{crop.crop}</h3>

                      <div className="crop-score">
                        {crop.suitability}
                        <span>%</span>
                        <small> suitability</small>
                      </div>

                      <div className="crop-detail-list">
                        <div>
                          <span>Land allocated</span>
                          <strong>{crop.land_allocated} ha</strong>
                        </div>

                        <div>
                          <span>Expected yield</span>
                          <strong>{crop.expected_yield} tons</strong>
                        </div>

                        <div>
                          <span>Water used</span>
                          <strong>{crop.water_used} m³</strong>
                        </div>

                        <div>
                          <span>Fertilizer</span>
                          <strong>{crop.fertilizer_used} kg</strong>
                        </div>

                        <div>
                          <span>Estimated cost</span>
                          <strong>{currency(crop.estimated_cost)}</strong>
                        </div>

                        <div>
                          <span>Expected revenue</span>
                          <strong>{currency(crop.expected_revenue)}</strong>
                        </div>
                      </div>

                      <div className="profit-row">
                        <span>Expected profit</span>
                        <strong>{currency(crop.expected_profit)}</strong>
                      </div>
                    </article>
                  ))}
                </div>
              </section>

              <section className="analytics-section" id="analytics">
                <div className="analytics-heading">
                  <div>
                    <div className="eyebrow">STEP 03 · FARM INTELLIGENCE</div>
                    <h2>Farm Analytics</h2>

                    <p>
                      Understand crop profitability and resource consumption.
                    </p>
                  </div>

                  <span className="analytics-mark">✦ INSIGHTS</span>
                </div>

                <div className="chart-grid">
                  <article className="panel chart-card">
                    <div className="chart-heading">
                      <div>
                        <h3>Profit Comparison</h3>
                        <p>Estimated profit by crop</p>
                      </div>

                      <span className="chart-icon">↗</span>
                    </div>

                    <ResponsiveContainer width="100%" height={290}>
                      <BarChart
                        data={result.crop_analysis}
                        margin={{ top: 12, right: 10, left: 0, bottom: 5 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                          stroke="#E8EEE9"
                        />

                        <XAxis
                          dataKey="crop"
                          tick={{ fill: "#718078", fontSize: 12 }}
                          axisLine={false}
                          tickLine={false}
                        />

                        <YAxis
                          tick={{ fill: "#718078", fontSize: 11 }}
                          axisLine={false}
                          tickLine={false}
                        />

                        <Tooltip
                          formatter={(value) => currency(value)}
                          contentStyle={{
                            borderRadius: 12,
                            border: "1px solid #E5ECE6",
                          }}
                        />

                        <Legend />

                        <Bar
                          dataKey="expected_profit"
                          name="Expected Profit"
                          fill="#059669"
                          radius={[7, 7, 0, 0]}
                          maxBarSize={58}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </article>

                  <article className="panel chart-card">
                    <div className="chart-heading">
                      <div>
                        <h3>Water Consumption</h3>
                        <p>Estimated water usage by crop</p>
                      </div>

                      <span className="chart-icon blue-chart-icon">≈</span>
                    </div>

                    <ResponsiveContainer width="100%" height={290}>
                      <BarChart
                        data={result.crop_analysis}
                        margin={{ top: 12, right: 10, left: 0, bottom: 5 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                          stroke="#E8EEE9"
                        />

                        <XAxis
                          dataKey="crop"
                          tick={{ fill: "#718078", fontSize: 12 }}
                          axisLine={false}
                          tickLine={false}
                        />

                        <YAxis
                          tick={{ fill: "#718078", fontSize: 11 }}
                          axisLine={false}
                          tickLine={false}
                        />

                        <Tooltip
                          formatter={(value) =>
                            `${Number(value).toLocaleString("en-IN")} m³`
                          }
                          contentStyle={{
                            borderRadius: 12,
                            border: "1px solid #E5ECE6",
                          }}
                        />

                        <Legend />

                        <Bar
                          dataKey="water_used"
                          name="Water Used (m³)"
                          fill="#65A30D"
                          radius={[7, 7, 0, 0]}
                          maxBarSize={58}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </article>
                </div>
              </section>
            </>
          )}

          {/* Farm History Section */}
          <section id="farm-history" className="farm-history-section">
            <FarmHistory />
          </section>

          <footer className="page-footer">
            <SatelliteFarm
              onAreaChange={handleSatelliteAreaChange}
            />

            <span>© 2026 AgriOptimize AI</span>
            <span>
              Intelligent agriculture for a sustainable future.
            </span>
          </footer>
        </div>
      </main>
    </div>
  );
}

export default App;

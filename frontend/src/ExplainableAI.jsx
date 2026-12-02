
import React from "react";

export default function ExplainableAI({ analysis }) {
  if (!analysis || !analysis.crop_analysis) {
    return (
      <div className="explainable-card">
        <h2>🤖 Explainable AI</h2>
        <p>Analyze your farm to see why a crop is recommended.</p>
      </div>
    );
  }

  const crops = analysis.crop_analysis;

  const recommended = crops.find(
    (crop) => crop.crop === analysis.recommended_crop
  );

  const styles = {
    card: {
      background: "#ffffff",
      border: "1px solid #e5eee9",
      borderRadius: "18px",
      padding: "24px",
      marginTop: "20px",
      color: "#173b2e",
    },
    heading: {
      fontSize: "21px",
      fontWeight: 800,
      marginBottom: "8px",
    },
    subtitle: {
      color: "#718579",
      fontSize: "13px",
      marginBottom: "22px",
    },
    crop: {
      background: "#ecfdf5",
      border: "1px solid #a7f3d0",
      borderRadius: "14px",
      padding: "18px",
      marginBottom: "20px",
    },
    reason: {
      background: "#f7faf8",
      borderRadius: "10px",
      padding: "11px 13px",
      marginTop: "9px",
      fontSize: "13px",
      color: "#426052",
    },
    barBackground: {
      height: "9px",
      background: "#e8f0eb",
      borderRadius: "20px",
      overflow: "hidden",
      marginTop: "8px",
    },
  };

  return (
    <section style={styles.card}>
      <h2 style={styles.heading}>🤖 Explainable AI</h2>

      <p style={styles.subtitle}>
        Understand why AgriOptimize AI selected this crop for your farm.
      </p>

      {recommended && (
        <div style={styles.crop}>
          <div style={{ fontSize: "12px", color: "#059669", fontWeight: 800 }}>
            BEST MATCH FOR YOUR FARM
          </div>

          <h3 style={{ fontSize: "25px", margin: "8px 0" }}>
            🌾 {recommended.crop}
          </h3>

          <strong style={{ color: "#047857" }}>
            {recommended.suitability}% Suitability
          </strong>

          <div style={styles.barBackground}>
            <div
              style={{
                width: `${recommended.suitability}%`,
                height: "100%",
                background: "#10b981",
                borderRadius: "20px",
              }}
            />
          </div>
        </div>
      )}

      <h3 style={{ fontSize: "16px", marginBottom: "12px" }}>
        Why this crop was recommended
      </h3>

      {recommended?.suitability_reasons?.length > 0 ? (
        recommended.suitability_reasons.map((reason, index) => (
          <div key={index} style={styles.reason}>
            <span style={{ color: "#059669", marginRight: "8px" }}>✓</span>
            {reason}
          </div>
        ))
      ) : (
        <p>No explanation details available.</p>
      )}

      <h3 style={{ fontSize: "16px", margin: "24px 0 12px" }}>
        Crop Suitability Comparison
      </h3>

      {crops.map((crop) => (
        <div key={crop.crop} style={{ marginBottom: "16px" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: "13px",
              fontWeight: 700,
            }}
          >
            <span>{crop.crop}</span>
            <span>{crop.suitability}%</span>
          </div>

          <div style={styles.barBackground}>
            <div
              style={{
                width: `${crop.suitability}%`,
                height: "100%",
                background:
                  crop.crop === analysis.recommended_crop
                    ? "#10b981"
                    : "#a3e635",
                borderRadius: "20px",
              }}
            />
          </div>
        </div>
      ))}
    </section>
  );
}

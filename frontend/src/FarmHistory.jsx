
import { useEffect, useState } from "react";

export default function FarmHistory() {
  const [farms, setFarms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("http://127.0.0.1:8000/farms")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Unable to load farm records");
        }
        return response.json();
      })
      .then((data) => {
        setFarms(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  return (
    <section className="farm-history">
      <h2>Farm History</h2>
      <p>Previously submitted farm records</p>

      {loading && <p>Loading farm records...</p>}
      {error && <p>{error}</p>}

      {!loading && !error && farms.length === 0 && (
        <p>No farm records found.</p>
      )}

      {!loading && !error && farms.length > 0 && (
        <div style={{ overflowX: "auto" }}>
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Farmer</th>
                <th>Land (ha)</th>
                <th>Water</th>
                <th>Budget (₹)</th>
                <th>Soil pH</th>
              </tr>
            </thead>
            <tbody>
              {farms.map((farm) => (
                <tr key={farm.id}>
                  <td>{farm.id}</td>
                  <td>{farm.farmer_name}</td>
                  <td>{farm.land_area}</td>
                  <td>{farm.water_available}</td>
                  <td>{farm.budget}</td>
                  <td>{farm.soil_ph}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

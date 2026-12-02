
import { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Polygon,
  useMap,
  useMapEvents,
} from "react-leaflet";
import { area } from "@turf/area";
import "leaflet/dist/leaflet.css";
import "./SatelliteFarm.css";

const DEFAULT_CENTER = [20.5937, 78.9629];

function MapUpdater({ center, zoom }) {
  const map = useMap();

  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);

  return null;
}

function MapClickHandler({ onPoint }) {
  useMapEvents({
    click(event) {
      onPoint([event.latlng.lat, event.latlng.lng]);
    },
  });

  return null;
}

export default function SatelliteFarm({ onAreaChange }) {
  const [points, setPoints] = useState([]);
  const [center, setCenter] = useState(DEFAULT_CENTER);
  const [zoom, setZoom] = useState(5);
  const [location, setLocation] = useState("");
  const [searching, setSearching] = useState(false);
  const [message, setMessage] = useState("");
  const [image, setImage] = useState(null);
  const [imageName, setImageName] = useState("");

  // Calculate selected farm area in hectares
  const selectedArea = (() => {
    if (points.length < 3) return 0;

    const ring = [...points, points[0]].map(([lat, lng]) => [
      lng,
      lat,
    ]);

    const polygon = {
      type: "Feature",
      properties: {},
      geometry: {
        type: "Polygon",
        coordinates: [ring],
      },
    };

    return area(polygon) / 10000;
  })();

  // Send calculated area to the main App component
  useEffect(() => {
    if (points.length >= 3 && selectedArea > 0) {
      onAreaChange?.(selectedArea);
    }
  }, [points, selectedArea, onAreaChange]);

  // Search farm location
  const searchLocation = async (event) => {
    event.preventDefault();

    if (!location.trim()) {
      setMessage("Enter a farm location first.");
      return;
    }

    setSearching(true);
    setMessage("");

    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(location)}`;

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error("Location search failed.");
      }

      const results = await response.json();

      if (!results.length) {
        setMessage("Location not found. Try another search.");
        return;
      }

      const lat = Number(results[0].lat);
      const lng = Number(results[0].lon);

      setCenter([lat, lng]);
      setZoom(17);
      setPoints([]);

      setMessage(
        "Location found. Click the map to mark your land boundary."
      );
    } catch (error) {
      setMessage(error.message || "Unable to search location.");
    } finally {
      setSearching(false);
    }
  };

  // Add boundary point
  const addPoint = (point) => {
    setPoints((previous) => [...previous, point]);
    setMessage("");
  };

  // Clear boundary
  const clearBoundary = () => {
    setPoints([]);
    setMessage("Farm boundary cleared.");
  };

  // Undo last point
  const undoPoint = () => {
    setPoints((previous) => previous.slice(0, -1));
  };

  // Handle image upload
  const handleImage = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessage("Please select a valid image file.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setMessage("Image size must be 10 MB or less.");
      return;
    }

    const previewUrl = URL.createObjectURL(file);

    setImage((previous) => {
      if (previous) URL.revokeObjectURL(previous);
      return previewUrl;
    });

    setImageName(file.name);
    setMessage("Image uploaded successfully.");
  };

  // Clean up uploaded image preview
  useEffect(() => {
    return () => {
      if (image) {
        URL.revokeObjectURL(image);
      }
    };
  }, [image]);

  return (
    <section className="satellite-section" id="satellite-farm">
      <div className="satellite-heading">
        <div>
          <div className="satellite-eyebrow">
            STEP 04 · SATELLITE INTELLIGENCE
          </div>

          <h2>Satellite Farm Monitoring</h2>

          <p>
            Locate your farmland, mark its boundary and upload a farm image.
          </p>
        </div>

        <div className="satellite-heading-icon">⌖</div>
      </div>

      <div className="satellite-layout">
        <div className="satellite-map-card">
          <form
            className="satellite-search"
            onSubmit={searchLocation}
          >
            <input
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              placeholder="Search village, town or farm location..."
            />

            <button type="submit" disabled={searching}>
              {searching ? "Searching..." : "Search location"}
            </button>
          </form>

          <div className="satellite-map">
            <MapContainer
              center={center}
              zoom={zoom}
              scrollWheelZoom
              className="farm-leaflet-map"
            >
              <MapUpdater center={center} zoom={zoom} />

              <TileLayer
                attribution='Imagery © <a href="https://www.esri.com/">Esri</a>'
                url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                maxZoom={19}
              />

              <MapClickHandler onPoint={addPoint} />

              {points.length >= 3 && (
                <Polygon
                  positions={points}
                  pathOptions={{
                    color: "#A3E635",
                    fillColor: "#65A30D",
                    fillOpacity: 0.3,
                    weight: 3,
                  }}
                />
              )}
            </MapContainer>
          </div>

          <div className="map-instructions">
            <span className="map-instruction-icon">⌖</span>

            Click on the map to add boundary points. Add at least 3 points
            to calculate your farm area.
          </div>

          <div className="boundary-actions">
            <button
              type="button"
              className="satellite-secondary"
              onClick={undoPoint}
              disabled={points.length === 0}
            >
              Undo last point
            </button>

            <button
              type="button"
              className="satellite-danger"
              onClick={clearBoundary}
              disabled={points.length === 0}
            >
              Clear boundary
            </button>
          </div>
        </div>

        <aside className="satellite-side">
          <div className="satellite-info-card">
            <span className="satellite-card-label">
              SELECTED FARM AREA
            </span>

            <div className="satellite-area-value">
              {selectedArea >= 0.01
                ? selectedArea.toFixed(2)
                : selectedArea.toFixed(4)}

              <small>ha</small>
            </div>

            <p>
              {points.length < 3
                ? `${points.length} boundary points added · Need at least 3`
                : `${points.length} boundary points marked`}
            </p>

            <div className="satellite-progress">
              <span
                style={{
                  width: `${Math.min(
                    (points.length / 4) * 100,
                    100
                  )}%`,
                }}
              />
            </div>
          </div>

          <div className="satellite-upload-card">
            <div className="upload-icon">↑</div>

            <h3>Upload Farm Image</h3>

            <p>
              Add a satellite image or aerial image of your agricultural land.
            </p>

            <label className="upload-button">
              Choose image

              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleImage}
              />
            </label>

            <span className="upload-hint">
              JPG, PNG or WEBP · Maximum 10 MB
            </span>

            {image && (
              <div className="uploaded-preview">
                <img src={image} alt="Uploaded farm preview" />
                <span>{imageName}</span>
              </div>
            )}
          </div>

          <div className="satellite-note">
            <strong>ⓘ About this feature</strong>

            <p>
              The map helps you mark the land boundary and calculate
              its area. The calculated area is automatically shared
              with Farm Information. Uploaded images are currently
              previewed locally; automated image analysis and
              satellite health detection will be added separately.
            </p>
          </div>
        </aside>
      </div>

      {message && (
        <div className="satellite-message" role="status">
          {message}
        </div>
      )}
    </section>
  );
}

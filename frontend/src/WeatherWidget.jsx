
import { useState } from "react";

export default function WeatherWidget() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const getWeatherDescription = (code) => {
    if (code === 0) return "Clear Sky ☀️";
    if ([1, 2, 3].includes(code)) return "Partly Cloudy ⛅";
    if ([45, 48].includes(code)) return "Foggy 🌫️";
    if ([51, 53, 55, 61, 63, 65].includes(code)) return "Rainy 🌧️";
    if ([71, 73, 75].includes(code)) return "Snowy ❄️";
    if ([80, 81, 82].includes(code)) return "Rain Showers 🌦️";
    if ([95, 96, 99].includes(code)) return "Thunderstorm ⛈️";
    return "Weather Update 🌤️";
  };

  const searchWeather = async () => {
    if (!city.trim()) {
      setError("Please enter a city name.");
      return;
    }

    setLoading(true);
    setError("");
    setWeather(null);

    try {
      const locationResponse = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
      );

      if (!locationResponse.ok) throw new Error("Location search failed.");

      const locationData = await locationResponse.json();

      if (!locationData.results?.length) {
        throw new Error("City not found. Try another city.");
      }

      const place = locationData.results[0];

      const weatherResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,weather_code&timezone=auto&forecast_days=7`
      );

      if (!weatherResponse.ok) throw new Error("Weather data unavailable.");

      const data = await weatherResponse.json();

      setWeather({ ...data, place });
    } catch (err) {
      setError(err.message || "Unable to load weather.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="weather-widget">
      <div className="weather-header">
        <div>
          <h2>🌤️ Live Weather Forecast</h2>
          <p>Weather insights for smarter farm planning</p>
        </div>
        <span className="weather-live">LIVE DATA</span>
      </div>

      <div className="weather-search">
        <input
          value={city}
          onChange={(e) => setCity(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && searchWeather()}
          placeholder="Enter your city name..."
        />
        <button onClick={searchWeather} disabled={loading}>
          {loading ? "Loading..." : "Get Weather"}
        </button>
      </div>

      {error && <p className="weather-error">{error}</p>}

      {weather && (
        <>
          <div className="weather-current">
            <div>
              <p className="weather-location">
                📍 {weather.place.name}, {weather.place.country}
              </p>
              <h3>{Math.round(weather.current.temperature_2m)}°C</h3>
              <p>{getWeatherDescription(weather.current.weather_code)}</p>
              <small>
                Feels like {Math.round(weather.current.apparent_temperature)}°C
              </small>
            </div>

            <div className="weather-details">
              <div>💧 Humidity <strong>{weather.current.relative_humidity_2m}%</strong></div>
              <div>🌧️ Rainfall <strong>{weather.current.precipitation} mm</strong></div>
              <div>💨 Wind <strong>{weather.current.wind_speed_10m} km/h</strong></div>
            </div>
          </div>

          <h3 className="forecast-title">7-Day Forecast</h3>

          <div className="forecast-grid">
            {weather.daily.time.map((day, index) => (
              <div className="forecast-day" key={day}>
                <strong>
                  {new Date(day + "T00:00:00").toLocaleDateString("en", {
                    weekday: "short",
                  })}
                </strong>
                <span>{getWeatherDescription(weather.daily.weather_code[index])}</span>
                <b>
                  {Math.round(weather.daily.temperature_2m_max[index])}° /
                  {Math.round(weather.daily.temperature_2m_min[index])}°
                </b>
                <small>🌧️ {weather.daily.precipitation_sum[index]} mm</small>
              </div>
            ))}
          </div>
        </>
      )}

      {!weather && !loading && !error && (
        <p className="weather-empty">
          Enter your farm's nearest city to view live weather information.
        </p>
      )}

      <small className="weather-source">Weather data: Open-Meteo</small>
    </section>
  );
}

import React, { useState } from "react";
import './App.css'


export default function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const getWeather = async () => {
    if (!city.trim()) {
      setError("Please enter a city name.");
      setWeather(null);
      return;
    }

    setLoading(true);
    setError("");
    setWeather(null);

    try {
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${city}`
      );
      const geoData = await geoRes.json();

      if (!geoData.results || geoData.results.length === 0) {
        setError("City not found. Try another one.");
        setLoading(false);
        return;
      }

      const { latitude, longitude, name, country } = geoData.results[0];

      const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`
      );
      const weatherData = await weatherRes.json();

      const { temperature, windspeed, weathercode } =
        weatherData.current_weather;

      setWeather({ name, country, temperature, windspeed, weathercode });
    } catch (err) {
      setError("Something went wrong. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-r from-sky-400 to-cyan-300 text-gray-900 p-6">
      <h1 className="text-4xl font-bold mb-6">🌤️ Weather Now</h1>

      <div className="flex flex-col sm:flex-row gap-3 items-center mb-6">
        <input
          type="text"
          placeholder="Enter city name..."
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-64"
        />
        <button
          onClick={getWeather}
          className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-md"
        >
          {loading ? "Loading..." : "Get Weather"}
        </button>
      </div>

      {error && (
        <p className="bg-red-100 text-red-600 px-4 py-2 rounded-md mb-4">
          {error}
        </p>
      )}

      {weather && (
        <div className="bg-white/80 backdrop-blur-md rounded-2xl shadow-xl p-6 w-80 text-center transition-transform hover:scale-105">
          <h2 className="text-2xl font-semibold mb-2">
            {weather.name}, {weather.country}
          </h2>
          <p className="text-xl">🌡️ {weather.temperature}°C</p>
          <p>💨 Wind: {weather.windspeed} km/h</p>
          <p>☁️ Code: {weather.weathercode}</p>
        </div>
      )}
    </div>
  );
}


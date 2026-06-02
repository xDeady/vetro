import { useState, useEffect } from 'react';

const useWeather = (config) => {
  // Всегда вызываем хуки, даже если config не полный
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const getWeatherCondition = (main) => {
    const conditions = {
      'Clear': 'clear',
      'Clouds': 'clouds',
      'Rain': 'rain',
      'Drizzle': 'rain',
      'Thunderstorm': 'rain',
      'Snow': 'snow',
      'Mist': 'clouds',
      'Fog': 'clouds',
      'Haze': 'clouds',
    };
    return conditions[main] || 'clouds';
  };

  useEffect(() => {
    // Проверяем наличие config и его свойств
    if (!config || !config.weather) {
      return;
    }

    const { enabled, location, apiKey, scale } = config.weather;

    if (!enabled || !apiKey) {
      // Если погода отключена, устанавливаем тестовые данные
      setWeather({
        temp: 20,
        condition: 'clear',
        city: location || 'Moscow',
      });
      return;
    }

    const fetchWeather = async () => {
      setLoading(true);
      try {
        const encodedLocation = encodeURIComponent(location);

        const response = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?q=${encodedLocation}&appid=${apiKey}&units=${scale === 'C' ? 'metric' : 'imperial'}`
        );

        if (!response.ok) {
          throw new Error('Ошибка загрузки погоды');
        }

        const data = await response.json();

        setWeather({
          temp: Math.round(data.main.temp),
          feelsLike: Math.round(data.main.feels_like),
          humidity: data.main.humidity,
          condition: getWeatherCondition(data.weather[0].main),
          description: data.weather[0].description,
          icon: data.weather[0].icon,
          city: data.name,
        });

        setError(null);
      } catch (err) {
        setError(err.message);
        console.error('Ошибка загрузки погоды:', err);
        // Устанавливаем тестовые данные при ошибке
        setWeather({
          temp: 20,
          condition: 'clear',
          city: location,
        });
      } finally {
        setLoading(false);
      }
    };

    fetchWeather();
    const interval = setInterval(fetchWeather, 10 * 60 * 1000);
    return () => clearInterval(interval);
  }, [config?.weather?.enabled, config?.weather?.location, config?.weather?.apiKey, config?.weather?.scale]); // eslint-disable-line react-hooks/exhaustive-deps

  return { weather, loading, error };
};

export default useWeather;
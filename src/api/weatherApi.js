import axios from "axios";
import { Observable } from "rxjs";

// One axios instance for OpenWeatherMap so the base URL lives in one place
const api = axios.create({
  baseURL: "https://api.openweathermap.org/data/2.5",
  timeout: 8000,
});

const API_KEY = import.meta.env.VITE_OWM_API_KEY;

// Turns an axios error into a short message the user can understand
const toMessage = (error) => {
  const status = error.response?.status;
  if (status === 404)
    return "City not found. Check the spelling and try again.";
  if (status === 401) return "The API key is not active yet or is wrong.";
  if (status === 429) return "Too many requests. Wait a minute and try again.";
  if (error.code === "ECONNABORTED")
    return "The request took too long. Try again.";
  return "Could not reach the weather service. Check your connection.";
};

// Wraps the axios call in an Observable so RxJS can cancel it when a newer search starts
export const getWeather$ = (city) =>
  new Observable((subscriber) => {
    if (API_KEY === undefined || API_KEY === "") {
      subscriber.error(
        new Error("Missing API key. Add VITE_OWM_API_KEY to .env.local"),
      );
      return undefined;
    }

    const controller = new AbortController();

    api
      .get("/weather", {
        params: { q: city, appid: API_KEY },
        signal: controller.signal,
      })
      .then((response) => {
        subscriber.next(response.data);
        subscriber.complete();
      })
      .catch((error) => {
        if (axios.isCancel(error)) return;
        subscriber.error(new Error(toMessage(error)));
      });

    // Runs when RxJS unsubscribes (a newer search started or the app closed)
    return () => controller.abort();
  });

import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";

import {
  generateItinerary,
  saveTrip,
  getWeather,
  estimateTripCost,
} from "../services/api.js";

import { useAuth } from "../context/AuthContext.jsx";
import TripMap from "../components/TripMap.jsx";
import WeatherCard from "../components/WeatherCard.jsx";

const PENDING_KEY = "travelmate_pending_trip";

const INTERESTS = [
  "Food",
  "History",
  "Nature",
  "Shopping",
  "Nightlife",
  "Adventure",
];

const inputClass =
  "mt-2 w-full rounded-xl border border-white/10 bg-[#1E2936] px-4 py-3 text-white placeholder:text-gray-500 outline-none transition focus:border-[#A3FF12] focus:ring-2 focus:ring-[#A3FF12]/20";

const labelClass = "font-semibold text-gray-200";

export default function TripPlanner() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [destination, setDestination] = useState(params.get("to") || "");
  const [days, setDays] = useState(3);
  const [budget, setBudget] = useState("Mid-range");
  const [interests, setInterests] = useState([]);

  const [loading, setLoading] = useState(false);
  const [trip, setTrip] = useState(null);
  const [forecast, setForecast] = useState(null);
  const [error, setError] = useState("");

  const [startingCity, setStartingCity] = useState("");
  const [travellers, setTravellers] = useState(1);
  const [travelMode, setTravelMode] = useState("Flight");
  const [accommodation, setAccommodation] = useState("Standard");

  const [costEstimate, setCostEstimate] = useState(null);
  const [costError, setCostError] = useState("");
  const [costLoading, setCostLoading] = useState(false);

  const toggle = (i) =>
    setInterests((current) =>
      current.includes(i)
        ? current.filter((x) => x !== i)
        : [...current, i]
    );

  async function submit(e) {
    e.preventDefault();

    setLoading(true);
    setCostLoading(true);
    setError("");
    setCostError("");
    setCostEstimate(null);
    setForecast(null);

    try {
      const result = await generateItinerary({
        destination,
        days: Number(days),
        budget,
        interests,
      });

      setTrip(result);

      getWeather(result.destination, result.days)
        .then(setForecast)
        .catch(() => setForecast(null));

      try {
        const cost = await estimateTripCost({
          destination,
          startingCity,
          days: Number(days),
          travellers: Number(travellers),
          travelMode,
          accommodation,
          budget,
        });

        setCostEstimate(cost);
      } catch (err) {
        setCostError(
          err.message || "Could not estimate trip cost."
        );
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setCostLoading(false);
    }
  }

  useEffect(() => {
    const pending = sessionStorage.getItem(PENDING_KEY);

    if (!pending || !user) return;

    sessionStorage.removeItem(PENDING_KEY);

    const t = JSON.parse(pending);

    setTrip(t);

    getWeather(t.destination, t.days)
      .then(setForecast)
      .catch(() => setForecast(null));
  }, [user]);

  async function save() {
    const tripData = {
      ...trip,
      travelDetails: {
        startingCity,
        travellers: Number(travellers),
        travelMode,
        accommodation,
      },
      costEstimate,
    };

    if (!user) {
      sessionStorage.setItem(
        PENDING_KEY,
        JSON.stringify(tripData)
      );

      navigate("/login", {
        state: { from: "/plan" },
      });

      return;
    }

    try {
      await saveTrip(tripData);
      navigate("/my-trips");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="min-h-screen bg-[#0B0F14] text-white">

      {/* Page Header */}
      <section className="border-b border-white/10 bg-[#0B0F14]">
        <div className="mx-auto max-w-7xl px-5 py-10">

          <div className="flex flex-wrap items-center justify-between gap-4">

            <div>
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#A3FF12]">
                Your next adventure
              </p>

              <h1 className="mt-2 text-3xl font-extrabold text-white md:text-4xl">
                Plan Your Perfect Trip.
              </h1>

              <p className="mt-2 text-gray-400">
                Tell us your preferences and let AI create your journey.
              </p>
            </div>

            <div className="hidden rounded-2xl border border-[#A3FF12]/20 bg-[#151B23] px-5 py-4 text-[#A3FF12] sm:block">
              <span className="text-3xl">✈️</span>
              <p className="mt-1 text-sm font-bold">
                Travel smarter with AI
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* Main Layout */}
      <div className="mx-auto grid max-w-7xl items-start gap-8 px-5 py-10 lg:grid-cols-[420px_1fr]">

        {/* LEFT: TRIP FORM */}
        <form
          onSubmit={submit}
          className="overflow-hidden rounded-3xl border border-white/10 bg-[#151B23] shadow-xl shadow-black/20"
        >

          <div className="border-b border-white/10 bg-[#1E2936] px-7 py-6">

            <p className="text-sm font-semibold uppercase tracking-wider text-[#A3FF12]">
              Customize your journey
            </p>

            <h2 className="mt-2 text-2xl font-bold text-white">
              Trip Details
            </h2>

            <p className="mt-2 text-sm text-gray-400">
              Complete your preferences below.
            </p>

          </div>

          <div className="space-y-6 p-6">

            {/* Destination */}
            <div>
              <label htmlFor="d" className={labelClass}>
                Destination *
              </label>

              <input
                id="d"
                required
                className={inputClass}
                placeholder="Where do you want to go?"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
              />
            </div>

            {/* Days and Budget */}
            <div className="grid grid-cols-2 gap-4">

              <div>
                <label htmlFor="n" className={labelClass}>
                  Days *
                </label>

                <input
                  id="n"
                  type="number"
                  min="1"
                  max="14"
                  required
                  className={inputClass}
                  value={days}
                  onChange={(e) => setDays(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="b" className={labelClass}>
                  Budget
                </label>

                <select
                  id="b"
                  className={inputClass}
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                >
                  <option>Budget</option>
                  <option>Mid-range</option>
                  <option>Luxury</option>
                </select>
              </div>

            </div>

            {/* Starting City */}
            <div>
              <label htmlFor="startingCity" className={labelClass}>
                Starting City *
              </label>

              <input
                id="startingCity"
                required
                className={inputClass}
                placeholder="e.g. Jaipur"
                value={startingCity}
                onChange={(e) => setStartingCity(e.target.value)}
              />
            </div>

            {/* Travellers and Travel Mode */}
            <div className="grid grid-cols-2 gap-4">

              <div>
                <label htmlFor="travellers" className={labelClass}>
                  Travellers
                </label>

                <input
                  id="travellers"
                  type="number"
                  min="1"
                  max="20"
                  className={inputClass}
                  value={travellers}
                  onChange={(e) => setTravellers(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="travelMode" className={labelClass}>
                  Travel Mode
                </label>

                <select
                  id="travelMode"
                  className={inputClass}
                  value={travelMode}
                  onChange={(e) => setTravelMode(e.target.value)}
                >
                  <option>Flight</option>
                  <option>Train</option>
                  <option>Bus</option>
                  <option>Car</option>
                </select>
              </div>

            </div>

            {/* Accommodation */}
            <div>
              <label htmlFor="accommodation" className={labelClass}>
                Accommodation
              </label>

              <select
                id="accommodation"
                className={inputClass}
                value={accommodation}
                onChange={(e) => setAccommodation(e.target.value)}
              >
                <option>Budget</option>
                <option>Standard</option>
                <option>Luxury</option>
              </select>
            </div>

            {/* Interests */}
            <fieldset>

              <legend className="mb-3 font-semibold text-gray-200">
                Your Interests
              </legend>

              <div className="flex flex-wrap gap-2">

                {INTERESTS.map((i) => (
                  <button
                    type="button"
                    key={i}
                    aria-pressed={interests.includes(i)}
                    onClick={() => toggle(i)}
                    className={`rounded-xl border px-4 py-2 text-sm font-semibold transition ${
                      interests.includes(i)
                        ? "border-[#A3FF12] bg-[#A3FF12] text-[#0B0F14] shadow-md shadow-[#A3FF12]/10"
                        : "border-white/10 bg-[#1E2936] text-gray-300 hover:border-[#A3FF12]/50 hover:text-[#A3FF12]"
                    }`}
                  >
                    {i}
                  </button>
                ))}

              </div>
            </fieldset>

            {/* Generate Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#A3FF12] px-6 py-4 font-bold text-[#0B0F14] shadow-lg shadow-[#A3FF12]/10 transition hover:-translate-y-1 hover:bg-[#8BE000] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? "✦ Creating Your Itinerary..."
                : "✦ Generate AI Itinerary →"}
            </button>

            {error && (
              <p
                role="alert"
                className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300"
              >
                {error}
              </p>
            )}

          </div>
        </form>

        {/* RIGHT: ITINERARY RESULTS */}
        <section
          aria-live="polite"
          className="min-w-0 space-y-6"
        >

          {!trip ? (

            /* Empty State */
            <div className="flex min-h-[520px] flex-col items-center justify-center overflow-hidden rounded-3xl border border-white/10 bg-[#151B23] p-8 text-center shadow-xl shadow-black/20">

              <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full border border-[#A3FF12]/20 bg-[#1E2936] text-5xl">
                ✈️
              </div>

              <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#A3FF12]">
                TravelMate AI
              </p>

              <h2 className="mt-4 text-3xl font-extrabold text-white">
                Your Journey Starts Here.
              </h2>

              <p className="mt-4 max-w-md leading-7 text-gray-400">
                Complete your trip preferences and let our AI
                create a personalized travel itinerary just for you.
              </p>

              <div className="mt-8 grid w-full max-w-lg grid-cols-1 gap-3 sm:grid-cols-3">

                <div className="rounded-xl border border-white/5 bg-[#1E2936] p-4">
                  <span className="text-2xl">🤖</span>
                  <p className="mt-2 text-sm font-semibold text-gray-200">
                    AI Planning
                  </p>
                </div>

                <div className="rounded-xl border border-white/5 bg-[#1E2936] p-4">
                  <span className="text-2xl">💰</span>
                  <p className="mt-2 text-sm font-semibold text-gray-200">
                    Cost Estimation
                  </p>
                </div>

                <div className="rounded-xl border border-white/5 bg-[#1E2936] p-4">
                  <span className="text-2xl">🌤️</span>
                  <p className="mt-2 text-sm font-semibold text-gray-200">
                    Weather Updates
                  </p>
                </div>

              </div>

            </div>

          ) : (

            /* Generated Trip */
            <div className="space-y-6">

              {/* Trip Heading */}
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#151B23] p-6 shadow-xl">

                <div>
                  <p className="text-sm font-semibold text-[#A3FF12]">
                    YOUR PERSONALIZED ITINERARY
                  </p>

                  <h2 className="mt-2 text-3xl font-extrabold text-white">
                    {trip.days} Days in {trip.destination}
                  </h2>

                  <p className="mt-2 text-sm text-gray-400">
                    Created with TravelMate AI
                  </p>
                </div>

                <button
                  type="button"
                  onClick={save}
                  className="rounded-xl bg-[#A3FF12] px-6 py-3 font-bold text-[#0B0F14] transition hover:bg-[#8BE000]"
                >
                  {user ? "Save Trip" : "Log in to Save"}
                </button>

              </div>

              {/* Cost Loading */}
              {costLoading && (
                <div className="rounded-2xl border border-white/10 bg-[#151B23] p-6">
                  <p className="font-semibold text-gray-300">
                    Calculating your estimated trip cost...
                  </p>
                </div>
              )}

              {/* Cost Error */}
              {costError && (
                <p className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
                  Cost estimation: {costError}
                </p>
              )}

              {/* Cost Estimate */}
              {costEstimate && (
                <article className="rounded-3xl border border-white/10 bg-[#151B23] p-6 shadow-xl">

                  <div className="mb-6">
                    <p className="text-sm font-bold uppercase tracking-wider text-[#A3FF12]">
                      Your travel budget
                    </p>

                    <h3 className="mt-2 text-2xl font-extrabold text-white">
                      Estimated Trip Cost
                    </h3>
                  </div>

                  <div className="rounded-2xl border border-[#A3FF12]/20 bg-[#1E2936] p-6">

                    <p className="text-sm text-gray-400">
                      Total estimated cost
                    </p>

                    <p className="mt-2 text-4xl font-extrabold text-[#A3FF12]">
                      ₹{costEstimate.totalINR.toLocaleString("en-IN")}
                    </p>

                    <div className="mt-4 border-t border-white/10 pt-4">
                      <p className="text-sm text-gray-400">
                        Cost per person
                      </p>

                      <p className="mt-1 text-xl font-bold text-white">
                        ₹{costEstimate.perPersonINR.toLocaleString("en-IN")}
                      </p>
                    </div>

                  </div>

                  <h4 className="mb-4 mt-6 font-bold text-white">
                    Cost Breakdown (INR)
                  </h4>

                  <div className="space-y-4">

                    {Object.entries(costEstimate.expensesINR).map(
                      ([name, amount]) => (
                        <div
                          key={name}
                          className="flex items-center justify-between border-b border-white/10 pb-3"
                        >
                          <span className="capitalize text-gray-400">
                            {name}
                          </span>

                          <span className="font-bold text-gray-200">
                            ₹{amount.toLocaleString("en-IN")}
                          </span>
                        </div>
                      )
                    )}

                  </div>

                  <p className="mt-5 text-xs text-gray-500">
                    Original estimate: {costEstimate.currency} (
                    {costEstimate.currencyName})
                    {costEstimate.exchangeRate &&
                      ` · Exchange rate: ${costEstimate.exchangeRate}`}
                  </p>

                  <p className="mt-2 text-xs text-gray-500">
                    {costEstimate.disclaimer}
                  </p>

                </article>
              )}

              {/* Weather and Map */}
              {forecast && (
                <div className="space-y-6">
                  <TripMap
                    lat={forecast.place.latitude}
                    lon={forecast.place.longitude}
                    name={forecast.place.name}
                  />

                  <WeatherCard forecast={forecast} />
                </div>
              )}

              {/* Template Notice */}
              {trip.source === "template" && (
                <p className="rounded-xl border border-[#A3FF12]/20 bg-[#A3FF12]/10 p-4 text-sm text-[#A3FF12]">
                  The AI service is unavailable, so this is a basic
                  plan. Try again in a moment.
                </p>
              )}

              {/* Daily Itinerary */}
              <div>
                <p className="text-sm font-bold uppercase tracking-wider text-[#A3FF12]">
                  Your day-by-day guide
                </p>

                <h3 className="mb-5 mt-2 text-2xl font-extrabold text-white">
                  Your Travel Itinerary
                </h3>

                <div className="space-y-4">

                  {trip.plan.map((d) => (
                    <article
                      key={d.day}
                      className="rounded-2xl border border-white/10 bg-[#151B23] p-6 shadow-lg transition hover:border-[#A3FF12]/30"
                    >

                      <div className="mb-4 flex items-center gap-4">

                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#A3FF12]/10 font-extrabold text-[#A3FF12]">
                          {d.day}
                        </div>

                        <div>
                          <p className="text-xs font-bold uppercase tracking-wider text-[#A3FF12]">
                            Day {d.day}
                          </p>

                          <h4 className="text-xl font-bold text-white">
                            {d.title}
                          </h4>
                        </div>

                      </div>

                      <ul className="space-y-3 pl-2 text-sm leading-7 text-gray-300">

                        {d.items.map((it) => (
                          <li
                            key={it}
                            className="flex gap-3"
                          >
                            <span className="font-bold text-[#A3FF12]">
                              ✓
                            </span>

                            <span>{it}</span>
                          </li>
                        ))}

                      </ul>

                    </article>
                  ))}

                </div>
              </div>

            </div>
          )}

        </section>

      </div>
    </main>
  );
}
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getTrips, deleteTrip } from "../services/api.js";

export default function MyTrips() {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getTrips()
      .then((data) => setTrips(Array.isArray(data) ? data : []))
      .catch((err) => setError(err.message || "Unable to load trips."))
      .finally(() => setLoading(false));
  }, []);

  async function remove(id) {
    if (!window.confirm("Are you sure you want to delete this trip?")) {
      return;
    }

    try {
      await deleteTrip(id);
      setTrips((current) => current.filter((trip) => trip.id !== id));
    } catch (err) {
      setError(err.message || "Unable to delete this trip.");
    }
  }

  const formatINR = (amount) =>
    Number(amount || 0).toLocaleString("en-IN");

  const totalSpent = trips.reduce(
    (total, trip) =>
      total + (Number(trip.costEstimate?.totalINR) || 0),
    0
  );

  const destinations = new Set(
    trips.map((trip) => trip.destination?.trim().toLowerCase()).filter(Boolean)
  ).size;

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B0F14]">
        <p className="text-lg font-semibold text-white">
          Loading your adventures...
        </p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#0B0F14] text-white">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">

        {/* Header */}
        <section className="mb-9 flex flex-col justify-between gap-6 rounded-3xl border border-white/10 bg-[#151B23] p-8 shadow-lg sm:flex-row sm:items-center sm:p-10">
          <div>
            <p className="text-sm font-bold uppercase tracking-[3px] text-[#A3FF12]">
              YOUR TRAVEL COLLECTION
            </p>

            <h1 className="mt-3 text-3xl font-extrabold text-white sm:text-4xl">
              My Trips
            </h1>

            <p className="mt-3 text-sm text-gray-400 sm:text-base">
              All your planned adventures in one place.
            </p>
          </div>

          <Link
            to="/plan"
            className="inline-flex items-center justify-center rounded-xl bg-[#A3FF12] px-6 py-4 font-bold text-[#0B0F14] transition hover:bg-[#8BE000]"
          >
            + Plan New Trip
          </Link>
        </section>

        {/* Summary Cards */}
        <section className="mb-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

          <div className="rounded-2xl border border-white/10 bg-[#151B23] p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="font-semibold text-gray-400">Total Trips</p>
              <span className="rounded-xl bg-[#A3FF12]/10 p-3 text-2xl">
                ✈️
              </span>
            </div>

            <h2 className="mt-4 text-4xl font-extrabold text-[#A3FF12]">
              {trips.length}
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              Saved adventures
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#151B23] p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="font-semibold text-gray-400">Destinations</p>
              <span className="rounded-xl bg-[#A3FF12]/10 p-3 text-2xl">
                🌍
              </span>
            </div>

            <h2 className="mt-4 text-4xl font-extrabold text-[#A3FF12]">
              {destinations}
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Unique places
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#151B23] p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="font-semibold text-gray-400">Estimated Total</p>
              <span className="rounded-xl bg-[#A3FF12]/10 p-3 text-2xl">
                💰
              </span>
            </div>

            <h2 className="mt-4 text-3xl font-extrabold text-[#A3FF12]">
              ₹{formatINR(totalSpent)}
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Combined saved trip estimates
            </p>
          </div>

        </section>

        {/* Error Message */}
        {error && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-400"
          >
            {error}
          </div>
        )}

        {/* Trips Heading */}
        <section>
          <div className="mb-6">
            <h2 className="text-2xl font-extrabold text-white">
              Your Adventures
            </h2>

            <p className="mt-1 text-sm text-gray-400">
              Manage your saved itineraries and travel budgets.
            </p>
          </div>

          {/* Empty State */}
          {trips.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-white/20 bg-[#151B23] px-6 py-16 text-center">

              <div className="text-6xl">🧳</div>

              <h3 className="mt-5 text-2xl font-bold text-white">
                No trips saved yet
              </h3>

              <p className="mt-3 text-gray-400">
                Your next adventure is waiting to be planned.
              </p>

              <Link
                to="/plan"
                className="mt-7 inline-flex rounded-xl bg-[#A3FF12] px-7 py-3 font-bold text-[#0B0F14] transition hover:bg-[#8BE000]"
              >
                Plan Your First Trip
              </Link>

            </div>
          ) : (

            <div className="grid gap-6 lg:grid-cols-2">

              {trips.map((t) => {
                const details = t.travelDetails || {};
                const cost = t.costEstimate;

                return (
                  <article
                    key={t.id}
                    className="overflow-hidden rounded-3xl border border-white/10 bg-[#151B23] shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#A3FF12]/30 hover:shadow-xl"
                  >

                    {/* Destination Banner */}
                    <div className="relative overflow-hidden border-b border-white/10 bg-gradient-to-r from-[#172638] to-[#1E2936] px-6 py-7 text-white">

                      <div className="absolute right-5 top-3 text-6xl opacity-20">
                        🌍
                      </div>

                      <p className="text-xs font-bold uppercase tracking-[2px] text-[#A3FF12]">
                        YOUR DESTINATION
                      </p>

                      <h3 className="mt-2 text-2xl font-extrabold capitalize text-white">
                        {t.destination}
                      </h3>

                      <p className="mt-2 text-sm text-gray-400">
                        {t.days} days · {t.budget}
                      </p>

                    </div>

                    <div className="p-6">

                      {/* Trip Information */}
                      <div className="flex flex-wrap items-center justify-between gap-3">

                        <div className="flex flex-wrap gap-2">

                          <span className="rounded-full bg-[#A3FF12]/10 px-3 py-1.5 text-xs font-bold text-[#A3FF12]">
                            📅 {t.days} Days
                          </span>

                          <span className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold text-gray-300">
                            💼 {t.budget}
                          </span>

                        </div>

                        <button
                          onClick={() => remove(t.id)}
                          className="rounded-lg border border-red-500/30 px-4 py-2 text-sm font-semibold text-red-400 transition hover:bg-red-500/10"
                        >
                          Delete
                        </button>

                      </div>

                      {/* Interests */}
                      {t.interests?.length > 0 && (
                        <div className="mt-5">
                          <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
                            Your Interests
                          </p>

                          <div className="mt-2 flex flex-wrap gap-2">
                            {t.interests.map((interest, index) => (
                              <span
                                key={index}
                                className="rounded-lg bg-[#1E2936] px-3 py-1.5 text-xs font-medium capitalize text-gray-300"
                              >
                                {interest}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Travel Details */}
                      {details.startingCity && (
                        <div className="mt-6 rounded-2xl border border-white/10 bg-[#1E2936] p-4">

                          <h4 className="mb-4 font-bold text-white">
                            Travel Details
                          </h4>

                          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">

                            <div>
                              <p className="text-xs text-gray-500">
                                Starting City
                              </p>
                              <p className="mt-1 text-sm font-semibold text-white">
                                {details.startingCity}
                              </p>
                            </div>

                            <div>
                              <p className="text-xs text-gray-500">
                                Travellers
                              </p>
                              <p className="mt-1 text-sm font-semibold text-white">
                                {details.travellers || 1}
                              </p>
                            </div>

                            <div>
                              <p className="text-xs text-gray-500">
                                Transport
                              </p>
                              <p className="mt-1 text-sm font-semibold capitalize text-white">
                                {details.travelMode || "Not specified"}
                              </p>
                            </div>

                            <div>
                              <p className="text-xs text-gray-500">
                                Stay
                              </p>
                              <p className="mt-1 text-sm font-semibold capitalize text-white">
                                {details.accommodation || "Not specified"}
                              </p>
                            </div>

                          </div>
                        </div>
                      )}

                      {/* Cost Estimate */}
                      {cost && (
                        <div className="mt-5 rounded-2xl border border-[#A3FF12]/20 bg-[#0B0F14] p-5 text-white">

                          <p className="text-sm font-medium text-gray-400">
                            Estimated Total Trip Cost
                          </p>

                          <div className="mt-2 flex flex-wrap items-end justify-between gap-3">

                            <h4 className="text-3xl font-extrabold text-[#A3FF12]">
                              ₹{formatINR(cost.totalINR)}
                            </h4>

                            <p className="text-sm text-gray-400">
                              Per person: ₹{formatINR(cost.perPersonINR)}
                            </p>

                          </div>

                          {cost.expensesINR && (
                            <div className="mt-5 grid grid-cols-2 gap-4 border-t border-white/10 pt-4 sm:grid-cols-3">

                              {Object.entries(cost.expensesINR).map(
                                ([name, amount]) => (
                                  <div key={name}>
                                    <p className="text-xs capitalize text-gray-500">
                                      {name}
                                    </p>

                                    <p className="mt-1 font-bold text-white">
                                      ₹{formatINR(amount)}
                                    </p>
                                  </div>
                                )
                              )}

                            </div>
                          )}

                          <p className="mt-4 text-xs text-gray-500">
                            Estimated prices only. Actual travel costs may vary.
                          </p>

                        </div>
                      )}

                      {/* Itinerary */}
                      <details className="mt-6 border-t border-white/10 pt-5">

                        <summary className="cursor-pointer list-none font-bold text-white transition hover:text-[#A3FF12]">
                          <span className="flex items-center justify-between">
                            View Travel Itinerary
                            <span className="text-[#A3FF12]">＋</span>
                          </span>
                        </summary>

                        {t.plan?.length > 0 ? (
                          <div className="mt-5 space-y-5">

                            {t.plan.map((day) => (
                              <div
                                key={day.day}
                                className="rounded-xl border border-white/10 bg-[#1E2936] p-4"
                              >

                                <h4 className="font-bold text-white">
                                  Day {day.day}: {day.title}
                                </h4>

                                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-gray-300">
                                  {day.items?.map((item, index) => (
                                    <li key={index}>{item}</li>
                                  ))}
                                </ul>

                              </div>
                            ))}

                          </div>
                        ) : (
                          <p className="mt-4 text-sm text-gray-400">
                            No itinerary details available.
                          </p>
                        )}

                      </details>

                    </div>
                  </article>
                );
              })}

            </div>
          )}
        </section>

      </div>
    </main>
  );
}
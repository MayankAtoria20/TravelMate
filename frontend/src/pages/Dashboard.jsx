import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getTrips } from "../services/api.js";

export default function Dashboard() {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    getTrips()
      .then((data) => {
        if (active) setTrips(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (active) setError("Unable to load your trips. Please try again.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const totalDays = trips.reduce(
    (total, trip) => total + (Number(trip.days) || 0),
    0
  );

  const places = new Set(
    trips.map((trip) => trip.destination?.trim().toLowerCase()).filter(Boolean)
  ).size;

  const stats = [
    {
      label: "Trips Saved",
      value: trips.length,
      icon: "✈️",
      description: "Your travel plans",
    },
    {
      label: "Days Planned",
      value: totalDays,
      icon: "📅",
      description: "Days of adventure",
    },
    {
      label: "Destinations",
      value: places,
      icon: "🌍",
      description: "Unique destinations",
    },
  ];

  return (
    <main className="min-h-screen bg-[#0B0F14] text-white">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">

        {/* Welcome Section */}
        <section className="flex flex-col justify-between gap-5 rounded-3xl border border-white/10 bg-[#151B23] p-8 shadow-lg sm:flex-row sm:items-center sm:p-10">
          <div>
            <p className="text-sm font-bold uppercase tracking-[3px] text-[#A3FF12]">
              YOUR TRAVEL OVERVIEW
            </p>

            <h1 className="mt-3 text-3xl font-extrabold text-white sm:text-4xl">
              Welcome to Your Dashboard!
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-7 text-gray-400 sm:text-base">
              Keep track of your journeys, explore new destinations and
              plan your next unforgettable adventure.
            </p>
          </div>

          <Link
            to="/plan"
            className="inline-flex shrink-0 items-center justify-center rounded-xl bg-[#A3FF12] px-6 py-4 font-bold text-[#0B0F14] transition hover:bg-[#8BE000]"
          >
            + Plan New Trip
          </Link>
        </section>

        {/* Statistics */}
        <section className="mt-9">
          <h2 className="mb-5 text-2xl font-extrabold text-white">
            Your Travel Statistics
          </h2>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-white/10 bg-[#151B23] p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#A3FF12]/40"
              >
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-gray-400">
                    {stat.label}
                  </p>

                  <div className="rounded-xl bg-[#A3FF12]/10 p-3 text-2xl">
                    {stat.icon}
                  </div>
                </div>

                <h3 className="mt-4 text-4xl font-extrabold text-[#A3FF12]">
                  {loading ? "..." : stat.value}
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                  {stat.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Recent Trips */}
        <section className="mt-12">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-extrabold text-white">
                Recent Trips
              </h2>
              <p className="mt-1 text-sm text-gray-400">
                Your latest saved travel plans.
              </p>
            </div>

            <Link
              to="/my-trips"
              className="font-bold text-[#A3FF12] transition hover:text-[#8BE000]"
            >
              View All Trips →
            </Link>
          </div>

          {loading ? (
            <div className="rounded-2xl bg-[#151B23] p-10 text-center text-gray-400">
              Loading your trips...
            </div>
          ) : error ? (
            <div className="rounded-2xl bg-[#151B23] p-8 text-center text-red-400">
              {error}
            </div>
          ) : trips.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/20 bg-[#151B23] p-12 text-center">
              <div className="text-5xl">🧳</div>

              <h3 className="mt-4 text-xl font-bold text-white">
                Your journey starts here!
              </h3>

              <p className="mt-2 text-gray-400">
                You haven't saved any trips yet.
              </p>

              <Link
                to="/plan"
                className="mt-6 inline-block rounded-xl bg-[#A3FF12] px-6 py-3 font-bold text-[#0B0F14] transition hover:bg-[#8BE000]"
              >
                Create Your First Trip
              </Link>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {trips.slice(0, 5).map((trip) => (
                <article
                  key={trip.id}
                  className="group flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#151B23] p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#A3FF12]/40 sm:flex-row sm:items-center"
                >
                  <div className="flex items-start gap-4">
                    <div className="rounded-xl bg-[#A3FF12]/10 p-4 text-2xl">
                      🌍
                    </div>

                    <div>
                      <h3 className="text-lg font-bold capitalize text-white">
                        {trip.destination}
                      </h3>

                      <p className="mt-2 text-sm text-gray-400">
                        📅 {trip.days} days
                      </p>

                      <span className="mt-2 inline-block rounded-full bg-[#A3FF12]/10 px-3 py-1 text-xs font-bold text-[#A3FF12]">
                        {trip.budget}
                      </span>
                    </div>
                  </div>

                  <Link
                    to="/my-trips"
                    className="font-bold text-[#A3FF12] transition group-hover:translate-x-1"
                  >
                    View Trip →
                  </Link>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Quick Actions */}
        <section className="mt-12">
          <h2 className="mb-5 text-2xl font-extrabold text-white">
            Quick Actions
          </h2>

          <div className="grid gap-5 sm:grid-cols-2">
            <Link
              to="/plan"
              className="rounded-2xl border border-white/10 bg-[#151B23] p-6 shadow-sm transition hover:-translate-y-1 hover:border-[#A3FF12]/40"
            >
              <span className="text-3xl">✈️</span>
              <h3 className="mt-4 text-lg font-bold text-white">
                Plan a New Trip
              </h3>
              <p className="mt-2 text-sm text-gray-400">
                Let AI create your personalized travel itinerary.
              </p>
            </Link>

            <Link
              to="/explore"
              className="rounded-2xl border border-white/10 bg-[#151B23] p-6 shadow-sm transition hover:-translate-y-1 hover:border-[#A3FF12]/40"
            >
              <span className="text-3xl">🗺️</span>
              <h3 className="mt-4 text-lg font-bold text-white">
                Explore Destinations
              </h3>
              <p className="mt-2 text-sm text-gray-400">
                Discover amazing places for your next adventure.
              </p>
            </Link>
          </div>
        </section>

      </div>
    </main>
  );
}

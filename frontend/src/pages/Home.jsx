import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import DestinationCard from "../components/DestinationCard.jsx";
import { getDestinations } from "../services/api.js";

export default function Home() {
  const [to, setTo] = useState("");
  const [destinations, setDestinations] = useState([]);

  const navigate = useNavigate();

  useEffect(() => {
    getDestinations()
      .then(setDestinations)
      .catch(() => {});
  }, []);

  const features = [
    {
      icon: "✦",
      title: "AI-Powered Planning",
      description:
        "Get personalized travel itineraries designed around your budget, interests and travel style.",
    },
    {
      icon: "☀",
      title: "Real-Time Weather",
      description:
        "Stay informed about weather conditions at your destination and plan your journey confidently.",
    },
    {
      icon: "⌖",
      title: "Discover Amazing Places",
      description:
        "Explore beautiful destinations with interactive maps, travel information and stunning photography.",
    },
  ];

  return (
    <main className="overflow-hidden bg-[#0B0F14] text-white">

      {/* HERO SECTION */}
      <section className="relative flex min-h-[650px] items-center overflow-hidden md:min-h-[720px]">

        {/* Background Image */}
        <div
          className="absolute inset-0 scale-105 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=2000')",
          }}
        />

        {/* Dark Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0F14]/95 via-[#0B0F14]/80 to-[#0B0F14]/40" />

        <div className="relative mx-auto w-full max-w-7xl px-5 py-24 md:px-10 md:py-32">

          <div className="max-w-3xl">

            <div className="inline-flex items-center gap-2 rounded-full border border-[#A3FF12]/30 bg-black/30 px-5 py-2 text-sm font-semibold tracking-wide text-[#A3FF12] backdrop-blur-md">
              <span>✦</span>
              YOUR NEXT ADVENTURE STARTS HERE
            </div>

            <h1 className="mt-8 text-5xl font-extrabold leading-tight tracking-tight sm:text-6xl md:text-7xl">
              Discover the World.
              <br />
              <span className="text-[#A3FF12]">
                Travel Beyond Ordinary.
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-white/80 md:text-lg">
              Explore extraordinary destinations, create unforgettable
              memories and let AI take care of your travel planning.
              Your perfect journey begins with TravelMate.
            </p>

            {/* Destination Search */}
            <form
              className="mt-10 flex max-w-2xl flex-col gap-3 rounded-2xl border border-white/10 bg-[#151B23] p-3 shadow-2xl sm:flex-row sm:items-center"
              onSubmit={(e) => {
                e.preventDefault();

                if (to.trim()) {
                  navigate(`/plan?to=${encodeURIComponent(to.trim())}`);
                }
              }}
            >
              <div className="flex min-w-0 flex-1 items-center gap-3 px-3">
                <span className="text-2xl text-[#A3FF12]">⌖</span>

                <input
                  className="w-full min-w-0 border-0 bg-transparent py-3 text-white outline-none placeholder:text-gray-500 focus:ring-0"
                  placeholder="Where would you like to go?"
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                  aria-label="Destination"
                />
              </div>

              <button
                type="submit"
                className="rounded-xl bg-[#A3FF12] px-8 py-4 font-bold text-[#0B0F14] shadow-md transition duration-300 hover:-translate-y-1 hover:bg-[#8BE000]"
              >
                Plan My Trip →
              </button>
            </form>

            {/* Action Buttons */}
            <div className="mt-8 flex flex-wrap gap-4">

              <Link
                to="/explore"
                className="rounded-xl bg-[#A3FF12] px-7 py-4 font-bold text-[#0B0F14] transition duration-300 hover:-translate-y-1 hover:bg-[#8BE000]"
              >
                Explore Destinations →
              </Link>

              <Link
                to="/plan"
                className="rounded-xl border border-white/30 bg-white/10 px-7 py-4 font-bold text-white backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:border-[#A3FF12] hover:text-[#A3FF12]"
              >
                ✦ Create AI Itinerary
              </Link>

            </div>

            {/* Highlights */}
            <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-4 text-sm font-medium text-white/80">
              <span>✦ Smart AI Planning</span>
              <span>✦ Personalized Trips</span>
              <span>✦ Explore the World</span>
            </div>

          </div>
        </div>
      </section>

      {/* STATISTICS SECTION */}
      <section className="border-b border-white/10 bg-[#0B0F14]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-5 py-12 text-center md:grid-cols-4 md:px-10">

          {[
            ["6+", "Featured Destinations"],
            ["AI", "Smart Trip Planning"],
            ["24/7", "Travel Inspiration"],
            ["100%", "Personalized Experience"],
          ].map(([number, label]) => (
            <div key={label}>
              <h3 className="text-3xl font-extrabold text-[#A3FF12] md:text-4xl">
                {number}
              </h3>

              <p className="mt-2 text-sm text-gray-400">
                {label}
              </p>
            </div>
          ))}

        </div>
      </section>

      {/* DESTINATIONS SECTION */}
      <section className="mx-auto max-w-7xl px-5 py-20 md:px-10 md:py-24">

        <div className="mb-12 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">

          <div>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#A3FF12]">
              Explore the world
            </p>

            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-white md:text-5xl">
              Find Your Next Escape
            </h2>

            <p className="mt-4 max-w-xl leading-7 text-gray-400">
              From iconic cities to breathtaking landscapes, discover
              destinations that make every journey memorable.
            </p>
          </div>

          <Link
            to="/explore"
            className="inline-flex items-center gap-2 font-bold text-[#A3FF12] transition hover:gap-3"
          >
            View All Destinations →
          </Link>

        </div>

        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {destinations.slice(0, 3).map((d) => (
            <DestinationCard key={d.id} destination={d} />
          ))}
        </div>

      </section>

      {/* WHY TRAVELMATE SECTION */}
      <section className="border-y border-white/5 bg-[#111820] px-5 py-20 md:px-10 md:py-24">

        <div className="mx-auto max-w-7xl">

          <div className="mx-auto max-w-2xl text-center">

            <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#A3FF12]">
              The TravelMate Experience
            </p>

            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-white md:text-5xl">
              Travel Smarter. Explore Further.
            </h2>

            <p className="mt-5 leading-7 text-gray-400">
              Everything you need to make your travel experience easier,
              smarter and more memorable.
            </p>

          </div>

          <div className="mt-14 grid gap-7 md:grid-cols-3">

            {features.map((feature) => (
              <div
                key={feature.title}
                className="group rounded-3xl border border-white/10 bg-[#151B23] p-8 shadow-lg transition duration-300 hover:-translate-y-2 hover:border-[#A3FF12]/40 hover:shadow-xl"
              >

                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#A3FF12]/20 bg-[#A3FF12]/10 text-3xl text-[#A3FF12]">
                  {feature.icon}
                </div>

                <h3 className="mt-7 text-xl font-bold text-white">
                  {feature.title}
                </h3>

                <p className="mt-4 leading-7 text-gray-400">
                  {feature.description}
                </p>

                <div className="mt-7 h-1 w-12 rounded-full bg-[#A3FF12] transition-all duration-300 group-hover:w-20" />

              </div>
            ))}

          </div>
        </div>
      </section>

      {/* FINAL CALL TO ACTION */}
      <section className="px-5 py-20 md:px-10">

        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] border border-white/10 bg-[#151B23] px-7 py-16 text-center text-white md:px-16 md:py-20">

          <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-[#A3FF12]/10 blur-3xl" />

          <div className="absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-blue-500/10 blur-3xl" />

          <div className="relative">

            <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#A3FF12]">
              Your adventure awaits
            </p>

            <h2 className="mx-auto mt-5 max-w-3xl text-3xl font-extrabold leading-tight text-white md:text-5xl">
              The World Is Waiting.
              <br />
              Where Will You Go Next?
            </h2>

            <p className="mx-auto mt-5 max-w-xl leading-7 text-gray-400">
              Turn your travel dreams into a personalized journey
              with the power of TravelMate.
            </p>

            <Link
              to="/plan"
              className="mt-9 inline-flex items-center rounded-xl bg-[#A3FF12] px-8 py-4 font-bold text-[#0B0F14] transition hover:-translate-y-1 hover:bg-[#8BE000]"
            >
              Start Planning Your Journey →
            </Link>

          </div>
        </div>
      </section>

    </main>
  );
}

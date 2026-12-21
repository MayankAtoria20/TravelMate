import { useEffect, useState } from "react";
import DestinationCard from "../components/DestinationCard.jsx";
import DestinationMap from "../components/DestinationMap.jsx";
import { getDestinations } from "../services/api.js";

export default function Explore() {
  const [all, setAll] = useState([]);
  const [q, setQ] = useState("");
  const [tag, setTag] = useState("All");
  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => {
    getDestinations()
      .then((data) => {
        setAll(data);
        if (data.length > 0) {
          setSelectedId(data[0].id);
        }
      })
      .catch(() => {});
  }, []);

  const tags = ["All", ...new Set(all.map((d) => d.tag))];

  const shown = all.filter(
    (d) =>
      (tag === "All" || d.tag === tag) &&
      `${d.name} ${d.country}`.toLowerCase().includes(q.toLowerCase())
  );

  const selected = shown.find((d) => d.id === selectedId) || shown[0];

  return (
    <main className="min-h-screen bg-[#0B0F14] text-slate-100">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-white/10">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-25"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1800')",
          }}
        />

        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0F14] via-[#0B0F14]/90 to-[#0B0F14]/60" />

        <div className="relative mx-auto max-w-7xl px-4 py-20 md:py-28">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#A3FF12]/30 bg-[#A3FF12]/10 px-4 py-2 text-sm font-semibold text-[#A3FF12]">
            <span>✦</span> DISCOVER YOUR NEXT ADVENTURE
          </span>

          <h1 className="mt-6 max-w-3xl text-4xl font-extrabold leading-tight md:text-6xl">
            Explore the World.
            <br />
            <span className="text-[#A3FF12]">Find Your Escape.</span>
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-400 md:text-lg">
            Discover incredible destinations, explore them on the map, and
            start planning your next unforgettable journey with TravelMate.
          </p>

          <div className="mt-8 flex flex-wrap gap-6 text-sm text-slate-300">
            <span>✈️ Unique destinations</span>
            <span>🌍 Interactive map</span>
            <span>🤖 AI-powered trip planning</span>
          </div>
        </div>
      </section>

      {/* Search and Filter Section */}
      <section className="mx-auto max-w-7xl px-4 py-12">
        <div className="rounded-3xl border border-white/10 bg-[#151B23] p-5 shadow-xl md:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#A3FF12]">
                FIND YOUR DESTINATION
              </p>
              <h2 className="mt-2 text-2xl font-bold md:text-3xl">
                Where would you like to go?
              </h2>
            </div>

            <div className="relative w-full lg:max-w-md">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl text-slate-400">
                ⌕
              </span>

              <input
                className="w-full rounded-xl border border-white/10 bg-[#0B0F14] py-4 pl-12 pr-4 text-white outline-none transition placeholder:text-slate-500 focus:border-[#A3FF12] focus:ring-2 focus:ring-[#A3FF12]/20"
                placeholder="Search city or country..."
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setSelectedId(null);
                }}
                aria-label="Search destinations"
              />
            </div>
          </div>

          <div className="mt-7">
            <p className="mb-3 text-sm font-semibold text-slate-400">
              EXPLORE BY CATEGORY
            </p>

            <div className="flex flex-wrap gap-3">
              {tags.map((t) => (
                <button
                  key={t}
                  onClick={() => {
                    setTag(t);
                    setSelectedId(null);
                  }}
                  aria-pressed={tag === t}
                  className={`rounded-full px-5 py-2.5 text-sm font-semibold transition duration-200 ${
                    tag === t
                      ? "bg-[#A3FF12] text-[#0B0F14] shadow-lg shadow-[#A3FF12]/10"
                      : "border border-white/10 bg-[#1E2631] text-slate-300 hover:border-[#A3FF12]/50 hover:text-[#A3FF12]"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-7 flex items-center justify-between border-t border-white/10 pt-5">
            <p className="text-sm text-slate-400">
              Showing{" "}
              <span className="font-bold text-[#A3FF12]">{shown.length}</span>{" "}
              destinations
            </p>

            {(q || tag !== "All") && (
              <button
                onClick={() => {
                  setQ("");
                  setTag("All");
                  setSelectedId(null);
                }}
                className="text-sm font-semibold text-[#A3FF12] transition hover:underline"
              >
                Clear filters ✕
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Destination Map */}
      {shown.length === 0 ? (
        <section className="mx-auto max-w-7xl px-4 pb-12">
          <div className="rounded-3xl border border-white/10 bg-[#151B23] px-6 py-16 text-center">
            <div className="text-5xl">🌍</div>
            <h3 className="mt-5 text-2xl font-bold">No destinations found</h3>
            <p className="mt-3 text-slate-400">
              Try another city, country, or category.
            </p>
          </div>
        </section>
      ) : (
        <>
          <section className="mx-auto max-w-7xl px-4 pb-12">
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-bold uppercase tracking-widest text-[#A3FF12]">
                  EXPLORE THE MAP
                </p>
                <h2 className="mt-1 text-2xl font-bold">
                  Discover places around the world
                </h2>
              </div>

              <select
                className="w-full rounded-xl border border-white/10 bg-[#151B23] px-4 py-3 text-white outline-none focus:border-[#A3FF12] sm:max-w-xs"
                value={selected?.id ?? ""}
                onChange={(e) => setSelectedId(Number(e.target.value))}
                aria-label="Select a destination"
              >
                {shown.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}, {d.country}
                  </option>
                ))}
              </select>
            </div>

            {selected && (
              <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#151B23] p-2 shadow-2xl">
                <DestinationMap
                  name={selected.name}
                  country={selected.country}
                  latitude={selected.latitude}
                  longitude={selected.longitude}
                  destinations={shown}
                />
              </div>
            )}
          </section>

          {/* Destination Cards */}
          <section className="mx-auto max-w-7xl px-4 pb-20">
            <div className="mb-8">
              <p className="text-sm font-bold uppercase tracking-widest text-[#A3FF12]">
                YOUR NEXT ADVENTURE
              </p>
              <h2 className="mt-2 text-3xl font-extrabold md:text-4xl">
                Popular Destinations
              </h2>
              <p className="mt-3 text-slate-400">
                Find inspiration for your next journey.
              </p>
            </div>

            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {shown.map((d) => (
                <DestinationCard key={d.id} destination={d} />
              ))}
            </div>
          </section>
        </>
      )}
    </main>
  );
}
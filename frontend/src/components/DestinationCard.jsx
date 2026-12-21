import { Link } from "react-router-dom";

const destinationImages = {
  Paris:
    "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=900",
  London:
    "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=900",
  Udaipur:
    "https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?w=900",
  Dubai:
    "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=900",
  "New York":
    "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=900",
  Melbourne:
    "https://images.unsplash.com/photo-1514395462725-fb4566210144?w=900",
};

const fallbackImage =
  "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=900";

export default function DestinationCard({ destination: d }) {
  const image = destinationImages[d.name] || fallbackImage;

  return (
    <article className="group overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-md transition-all duration-500 hover:-translate-y-2 hover:border-orange-300 hover:shadow-2xl">

      {/* Destination Image */}
      <div className="relative h-64 overflow-hidden">

        <img
          src={image}
          alt={`${d.name}, ${d.country}`}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = fallbackImage;
          }}
        />

        {/* Image Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-slate-950/10" />

        {/* Destination Tag */}
        {d.tag && (
          <span className="absolute left-5 top-5 rounded-full border border-orange-300/40 bg-slate-950/70 px-4 py-2 text-xs font-bold uppercase tracking-wider text-orange-300 backdrop-blur-md">
            {d.tag}
          </span>
        )}

        {/* Destination Name */}
        <div className="absolute bottom-5 left-5">
          <p className="text-sm font-medium text-white/80">
            ✦ Discover destination
          </p>

          <h3 className="mt-1 text-3xl font-extrabold text-white">
            {d.name}
          </h3>
        </div>
      </div>

      {/* Destination Details */}
      <div className="p-6">

        {/* Country */}
        <p className="flex items-center gap-2 text-sm font-semibold text-slate-600">
          <span className="text-lg text-orange-500">📍</span>
          {d.country}
        </p>

        {/* Description */}
        <p className="mt-4 min-h-[48px] text-sm leading-7 text-slate-500">
          {d.blurb}
        </p>

        {/* Button */}
        <div className="mt-6 border-t border-slate-100 pt-5">

          <Link
            to={`/plan?to=${encodeURIComponent(d.name)}`}
            className="flex w-full items-center justify-between rounded-xl bg-orange-500 px-5 py-4 font-bold text-white transition-all duration-300 hover:-translate-y-1 hover:bg-orange-600 hover:shadow-lg hover:shadow-orange-500/25"
          >
            <span>Plan Your Trip</span>

            <span className="text-xl transition-transform duration-300 group-hover:translate-x-2">
              →
            </span>
          </Link>

        </div>
      </div>
    </article>
  );
}

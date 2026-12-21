export default function WeatherCard({ forecast }) {
  const fmt = (d) => new Date(d + "T00:00").toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm">
      <h3 className="text-lg font-bold">Weather in {forecast.place.name}</h3>
      <p className="text-sm text-ink/60">Forecast for the next {forecast.daily.length} days, starting today</p>
      <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {forecast.daily.map((d) => (
          <li key={d.date} className="rounded-xl bg-mist p-3">
            <p className="text-sm font-bold">{fmt(d.date)}</p>
            <p className="text-sm text-ink/80">{d.summary}</p>
            <p className="font-display text-xl font-bold text-lagoon">{d.max}° <span className="text-sm text-ink/50">{d.min}°</span></p>
            {d.rainChance !== null && <p className="text-xs text-ink/60">{d.rainChance}% chance of rain</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export default function TripMap({ lat, lon, name }) {
  const ref = useRef(null);

  useEffect(() => {
    const map = L.map(ref.current).setView([lat, lon], 11);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "© OpenStreetMap contributors",
    }).addTo(map);
    L.circleMarker([lat, lon], { radius: 9, color: "#12263a", weight: 3, fillColor: "#f2b134", fillOpacity: 1 })
      .addTo(map)
      .bindPopup(name);
    return () => map.remove();
  }, [lat, lon, name]);

  return <div ref={ref} role="region" aria-label={`Map of ${name}`} className="h-72 w-full overflow-hidden rounded-2xl" />;
}

import { useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix default marker icons in Vite
delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

// Automatically move the map when the selected destination changes
function MapUpdater({ latitude, longitude }) {
  const map = useMap();

  useEffect(() => {
    map.setView([latitude, longitude], 12);
  }, [latitude, longitude, map]);

  return null;
}

export default function DestinationMap({
  name,
  country,
  latitude,
  longitude,
  destinations = [],
}) {
  return (
    <div className="mt-6 overflow-hidden rounded-2xl border shadow-lg">
      <h2 className="bg-white px-4 py-3 text-lg font-bold">
        Explore {name}, {country} on Map 📍
      </h2>

      <MapContainer
        center={[latitude, longitude]}
        zoom={12}
        scrollWheelZoom={false}
        style={{ height: "400px", width: "100%" }}
      >
        <MapUpdater latitude={latitude} longitude={longitude} />

        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {destinations.map((d) => (
          <Marker
            key={d.id}
            position={[d.latitude, d.longitude]}
          >
            <Popup>
              <strong>{d.name}</strong>
              <br />
              {d.country}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
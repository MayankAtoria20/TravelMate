export default function Footer() {
  return (
    <footer className="bg-ink py-6 text-center text-sm text-white/70">
      © {new Date().getFullYear()} TravelMate. Itineraries are AI suggestions, so check opening hours before you go.
    </footer>
  );
}

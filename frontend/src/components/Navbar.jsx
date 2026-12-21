import { useState } from "react";
import { NavLink, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const links = [
  { to: "/explore", label: "Explore" },
  { to: "/plan", label: "Plan a trip" },
  { to: "/my-trips", label: "My trips" },
  { to: "/dashboard", label: "Dashboard" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();

  const linkClass = ({ isActive }) =>
    `relative rounded-lg px-4 py-2 text-sm font-semibold transition-all duration-200
    ${
      isActive
        ? "bg-white/10 text-sun"
        : "text-white/80 hover:bg-white/10 hover:text-sun"
    }`;

  const items = (
    <>
      {links.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          className={linkClass}
          onClick={() => setOpen(false)}
        >
          {link.label}
        </NavLink>
      ))}

      {user ? (
        <>
          <span className="px-3 py-2 text-sm text-white/70">
            Hi, {user.name?.trim().split(/\s+/)[0] || "Traveler"}
          </span>

          <button
            onClick={() => {
              setOpen(false);
              logout();
            }}
            className="rounded-lg border border-white/20 px-4 py-2 text-sm font-semibold text-white transition-all duration-200 hover:border-sun hover:bg-sun hover:text-ink"
          >
            Log out
          </button>
        </>
      ) : (
        <>
          <NavLink
            to="/login"
            className={linkClass}
            onClick={() => setOpen(false)}
          >
            Log in
          </NavLink>

          <NavLink
            to="/register"
            onClick={() => setOpen(false)}
            className="rounded-lg bg-sun px-5 py-2 text-sm font-bold text-ink transition-all duration-200 hover:bg-orange-400 hover:shadow-lg"
          >
            Sign up
          </NavLink>
        </>
      )}
    </>
  );

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-ink shadow-lg">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">

        {/* Logo */}
        <Link
          to="/"
          onClick={() => setOpen(false)}
          className="font-display text-2xl font-extrabold tracking-tight text-white"
        >
          Travel<span className="text-sun">Mate</span>
          <span className="ml-1 text-sun">.</span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-2 md:flex">
          {items}
        </div>

        {/* Mobile Menu Button */}
        <button
          className="rounded-lg border border-white/20 px-3 py-2 text-sm font-semibold text-white transition hover:border-sun hover:text-sun md:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? "Close ✕" : "☰ Menu"}
        </button>
      </nav>

      {/* Mobile Navigation */}
      {open && (
        <div className="flex flex-col gap-2 border-t border-white/10 bg-ink px-5 py-4 md:hidden">
          {items}
        </div>
      )}
    </header>
  );
}

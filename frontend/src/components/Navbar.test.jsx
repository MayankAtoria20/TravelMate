import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import Navbar from "./Navbar.jsx";

const auth = vi.hoisted(() => ({ current: { user: null, logout: () => {} } }));
vi.mock("../context/AuthContext.jsx", () => ({ useAuth: () => auth.current }));

const setup = () => render(<MemoryRouter><Navbar /></MemoryRouter>);

test("shows the main navigation links", () => {
  auth.current = { user: null, logout: () => {} };
  setup();
  for (const name of ["Explore", "Plan a trip", "My trips", "Dashboard"]) {
    expect(screen.getByRole("link", { name })).toBeInTheDocument();
  }
});

test("logged-out visitors see Log in and Sign up", () => {
  auth.current = { user: null, logout: () => {} };
  setup();
  expect(screen.getByRole("link", { name: "Log in" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Sign up" })).toBeInTheDocument();
});

test("logged-in users see their first name and a Log out button", () => {
  auth.current = { user: { name: "Asha Rao" }, logout: () => {} };
  setup();
  expect(screen.getByText("Hi, Asha")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Log out" })).toBeInTheDocument();
  expect(screen.queryByRole("link", { name: "Log in" })).not.toBeInTheDocument();
});

test("the mobile menu button toggles the extra link list", async () => {
  auth.current = { user: null, logout: () => {} };
  setup();
  const button = screen.getByRole("button", { name: /toggle menu/i });
  expect(button).toHaveAttribute("aria-expanded", "false");
  await userEvent.click(button);
  expect(button).toHaveAttribute("aria-expanded", "true");
  expect(screen.getAllByRole("link", { name: "Explore" })).toHaveLength(2);
});

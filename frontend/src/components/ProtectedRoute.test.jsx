import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute.jsx";

const auth = vi.hoisted(() => ({ current: { user: null, loading: false } }));
vi.mock("../context/AuthContext.jsx", () => ({ useAuth: () => auth.current }));

const setup = () =>
  render(
    <MemoryRouter initialEntries={["/my-trips"]}>
      <Routes>
        <Route path="/login" element={<p>Login page</p>} />
        <Route path="/my-trips" element={<ProtectedRoute><p>Secret trips</p></ProtectedRoute>} />
      </Routes>
    </MemoryRouter>
  );

test("sends logged-out visitors to the login page", () => {
  auth.current = { user: null, loading: false };
  setup();
  expect(screen.getByText("Login page")).toBeInTheDocument();
  expect(screen.queryByText("Secret trips")).not.toBeInTheDocument();
});

test("shows the page to logged-in users", () => {
  auth.current = { user: { name: "Asha" }, loading: false };
  setup();
  expect(screen.getByText("Secret trips")).toBeInTheDocument();
});

test("waits while the session is being restored", () => {
  auth.current = { user: null, loading: true };
  setup();
  expect(screen.getByText("Loading…")).toBeInTheDocument();
  expect(screen.queryByText("Login page")).not.toBeInTheDocument();
});

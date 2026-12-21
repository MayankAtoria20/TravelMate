import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import Explore from "./Explore.jsx";

vi.mock("../services/api.js", () => ({
  getDestinations: () =>
    Promise.resolve([
      { id: 1, name: "Kyoto", country: "Japan", tag: "Culture", from: "#000", to: "#fff", blurb: "Temples" },
      { id: 2, name: "Lisbon", country: "Portugal", tag: "City", from: "#000", to: "#fff", blurb: "Trams" },
    ]),
}));

const setup = () => render(<MemoryRouter><Explore /></MemoryRouter>);

test("lists destinations from the API", async () => {
  setup();
  expect(await screen.findByText("Kyoto")).toBeInTheDocument();
  expect(screen.getByText("Lisbon")).toBeInTheDocument();
});

test("search narrows the list and shows an empty message when nothing matches", async () => {
  setup();
  await screen.findByText("Kyoto");
  await userEvent.type(screen.getByLabelText(/search destinations/i), "lis");
  expect(screen.queryByText("Kyoto")).not.toBeInTheDocument();
  expect(screen.getByText("Lisbon")).toBeInTheDocument();
  await userEvent.type(screen.getByLabelText(/search destinations/i), "zzz");
  expect(screen.getByText(/no destinations match/i)).toBeInTheDocument();
});

test("category buttons filter by tag", async () => {
  setup();
  await screen.findByText("Kyoto");
  await userEvent.click(screen.getByRole("button", { name: "City" }));
  expect(screen.queryByText("Kyoto")).not.toBeInTheDocument();
  expect(screen.getByText("Lisbon")).toBeInTheDocument();
});

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ReleaseCalendar, type CalEvent } from "@/components/ReleaseCalendar";

const event: CalEvent = {
  id: "release-1",
  title: "A Real Release",
  date: "2026-11-27",
  image: null,
  meta: "Netflix India · Movie · Telugu",
  tags: ["Movie"],
  label: "Netflix India · Reported date",
  tone: "accent",
  link: "https://example.com/source",
  linkLabel: "Source: Filmfare",
  sourceName: "Filmfare",
  evidence: "Netflix starts streaming A Real Release on 27 November.",
  ratings: {
    imdbId: "tt1234567",
    imdb: 8.1,
    imdbVotes: 1250,
    metacritic: null,
    tomatometer: 91,
    popcornmeter: 88,
  },
};

describe("release calendar details", () => {
  it("shows the title, ratings, publisher evidence and source link", async () => {
    render(
      <ReleaseCalendar
        events={[event]}
        view="day"
        date={new Date("2026-11-27T12:00:00Z")}
        onChange={() => undefined}
      />,
    );

    fireEvent.click(screen.getAllByText("A Real Release")[0]);
    expect(await screen.findByRole("heading", { name: "A Real Release" })).toBeInTheDocument();
    expect(screen.getByText(/Netflix starts streaming A Real Release/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Source: Filmfare/ })).toHaveAttribute(
      "href",
      event.link,
    );
    expect(screen.getByRole("link", { name: /IMDb\s*8\.1/ })).toBeInTheDocument();
    expect(screen.getByTitle(/Tomatometer/)).toHaveTextContent("91%");
    expect(screen.getByTitle(/Popcornmeter/)).toHaveTextContent("88%");
    expect(screen.queryByText(/TMDB matched|TMDB match pending/)).not.toBeInTheDocument();
  });
});

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FilmRatings } from "@/components/FilmRatings";

describe("FilmRatings", () => {
  it("shows IMDb (linked, new tab) and Metacritic scores", () => {
    render(
      <FilmRatings
        ratings={{ imdbId: "tt31378509", imdb: 8.4, imdbVotes: 120553, metacritic: 90 }}
      />,
    );
    const imdb = screen.getByRole("link", { name: /IMDb\s*8\.4/ });
    expect(imdb).toHaveAttribute("href", "https://www.imdb.com/title/tt31378509/");
    expect(imdb).toHaveAttribute("target", "_blank");
    expect(screen.getByText("90")).toBeInTheDocument();
  });

  it("renders nothing without scores", () => {
    const { container } = render(
      <FilmRatings ratings={{ imdbId: "tt1", imdb: null, imdbVotes: null, metacritic: null }} />,
    );
    expect(container).toBeEmptyDOMElement();
    expect(render(<FilmRatings ratings={undefined} />).container).toBeEmptyDOMElement();
  });
});

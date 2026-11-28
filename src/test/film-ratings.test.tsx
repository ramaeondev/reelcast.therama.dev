import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FilmRatings } from "@/components/FilmRatings";

describe("FilmRatings", () => {
  it("shows IMDb (linked, new tab), Metacritic and both Rotten Tomatoes meters", () => {
    render(
      <FilmRatings
        ratings={{
          imdbId: "tt31378509",
          imdb: 8.4,
          imdbVotes: 120553,
          metacritic: 90,
          tomatometer: 93,
          popcornmeter: 41,
        }}
      />,
    );
    const imdb = screen.getByRole("link", { name: /IMDb\s*8\.4/ });
    expect(imdb).toHaveAttribute("href", "https://www.imdb.com/title/tt31378509/");
    expect(imdb).toHaveAttribute("target", "_blank");
    expect(screen.getByTitle(/Metacritic Metascore: 90/)).toHaveTextContent("MC 90");
    expect(screen.getByTitle(/Tomatometer \(critics\): 93% — Fresh/)).toHaveTextContent("93%");
    expect(screen.getByTitle(/Popcornmeter \(audience\): 41%/)).toHaveTextContent("41%");
  });

  it("renders nothing without scores", () => {
    const { container } = render(
      <FilmRatings
        ratings={{
          imdbId: "tt1",
          imdb: null,
          imdbVotes: null,
          metacritic: null,
          tomatometer: null,
        }}
      />,
    );
    expect(container).toBeEmptyDOMElement();
    expect(render(<FilmRatings ratings={undefined} />).container).toBeEmptyDOMElement();
  });
});

import { useCallback, useEffect, useState } from "react";
import BookGrid from "../components/BookGrid";
import SearchBar from "../components/SearchBar";

const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(/\/$/, "");

export default function HomePage() {
  const [genres, setGenres] = useState([]);
  const [genreId, setGenreId] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("title");

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API_URL}/genres`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Unable to load genres");
        return response.json();
      })
      .then((payload) => setGenres(Array.isArray(payload) ? payload : payload.data || []))
      .catch((error) => {
        if (error.name !== "AbortError") setGenres([]);
      });
    return () => controller.abort();
  }, []);

  const handleSearch = useCallback((value) => setSearch(value.trim()), []);

  return (
    <main>
      <header className="catalog-header">
        <div>
          <p className="eyebrow">Library catalog</p>
          <h1>Find your next great read</h1>
        </div>
      </header>

      <section className="catalog-controls" aria-label="Catalog filters">
        <SearchBar onSearch={handleSearch} />
        <label>
          <span>Genre</span>
          <select value={genreId} onChange={(event) => setGenreId(event.target.value)}>
            <option value="">All genres</option>
            {genres.map((genre) => (
              <option key={genre.id} value={genre.id}>{genre.name}</option>
            ))}
          </select>
        </label>
        <label>
          <span>Sort by</span>
          <select value={sort} onChange={(event) => setSort(event.target.value)}>
            <option value="title">Title</option>
            <option value="author">Author</option>
          </select>
        </label>
      </section>

      <BookGrid genreId={genreId} search={search} sort={sort} />
    </main>
  );
}

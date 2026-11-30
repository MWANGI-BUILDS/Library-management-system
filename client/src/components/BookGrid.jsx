import { useEffect, useState } from "react";
import BookCard from "./BookCard";

const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(/\/$/, "");

export default function BookGrid({ genreId, search, sort = "title" }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function fetchBooks() {
      setLoading(true);
      setError("");

      const params = new URLSearchParams({ limit: "100" });
      if (genreId) params.set("genreId", String(genreId));
      if (search) params.set("search", search);

      try {
        const response = await fetch(`${API_URL}/books?${params}`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`Unable to load books (${response.status})`);
        const payload = await response.json();
        setBooks(Array.isArray(payload) ? payload : payload.data || []);
      } catch (fetchError) {
        if (fetchError.name !== "AbortError") {
          setError(fetchError.message || "Unable to load books.");
          setBooks([]);
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    fetchBooks();
    return () => controller.abort();
  }, [genreId, search]);

  if (loading) {
    return (
      <div className="book-grid" aria-live="polite" aria-busy="true">
        {Array.from({ length: 8 }, (_, index) => (
          <div className="book-card skeleton" key={index}>
            <div className="skeleton-cover" />
            <div className="skeleton-line" />
            <div className="skeleton-line short" />
          </div>
        ))}
      </div>
    );
  }

  if (error) return <p className="state-message error" role="alert">{error}</p>;
  if (books.length === 0) return <p className="state-message">No books match your search.</p>;

  const sortedBooks = [...books].sort((a, b) => {
    const field = sort === "author" ? "author" : "title";
    return String(a[field] || "").localeCompare(String(b[field] || ""));
  });

  return (
    <div className="book-grid">
      {sortedBooks.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  );
}

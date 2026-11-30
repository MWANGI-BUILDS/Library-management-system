import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useReadingList } from "../context/ReadingListContext";

const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(/\/$/, "");

export default function BookDetail() {
  const { id } = useParams();
  const { books, addBook, removeBook } = useReadingList();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function fetchBook() {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(`${API_URL}/books/${id}`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("This book could not be found.");
        setBook(await response.json());
      } catch (fetchError) {
        if (fetchError.name !== "AbortError") {
          setError(fetchError.message || "Unable to load book details.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    fetchBook();
    return () => controller.abort();
  }, [id]);

  if (loading) return <main><p className="state-message">Loading book details...</p></main>;
  if (error) return (
    <main>
      <p className="state-message error" role="alert">{error}</p>
      <Link className="back-link" to="/">Back to catalog</Link>
    </main>
  );

  const isSaved = books.some((savedBook) => savedBook.id === book.id);

  return (
    <main className="detail-page">
      <Link className="back-link" to="/">&#8592; Back to catalog</Link>
      <article className="book-detail">
        <div className="detail-cover" aria-hidden="true">
          {book.coverImage ? <img src={book.coverImage} alt="" /> : <span>{book.title}</span>}
        </div>
        <div className="detail-content">
          <p className="eyebrow">{book.genre?.name}</p>
          <h1>{book.title}</h1>
          <p className="detail-author">by {book.author}</p>
          <p className="detail-description">{book.description}</p>
          <button
            className="primary-button detail-save-button"
            type="button"
            aria-pressed={isSaved}
            onClick={() => isSaved ? removeBook(book.id) : addBook(book)}
          >
            {isSaved ? "Remove from reading list" : "Add to reading list"}
          </button>
          <dl className="book-facts">
            {book.publishedYear && <div><dt>Published</dt><dd>{book.publishedYear}</dd></div>}
            {book.isbn && <div><dt>ISBN</dt><dd>{book.isbn}</dd></div>}
            {book.availableCopies !== undefined && (
              <div>
                <dt>Availability</dt>
                <dd>{book.availableCopies} of {book.totalCopies} copies available</dd>
              </div>
            )}
          </dl>
        </div>
      </article>
    </main>
  );
}

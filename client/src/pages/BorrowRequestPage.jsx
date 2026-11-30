import { useState } from "react";
import { Link } from "react-router-dom";
import { useReadingList } from "../context/ReadingListContext";
import { API_URL, AUTH_TOKEN_KEY, responseError } from "../utils/api";

export default function BorrowRequestPage() {
  const { books, clearList } = useReadingList();
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const response = await fetch(`${API_URL}/borrow-requests`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem(AUTH_TOKEN_KEY)}`,
        },
        body: JSON.stringify({ bookIds: books.map((book) => book.id) }),
      });
      if (!response.ok) throw new Error(await responseError(response, "Unable to submit your borrow request."));
      clearList();
      setSubmitted(true);
    } catch (submitError) {
      setError(submitError.message || "Unable to submit your borrow request.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return <main><p className="state-message success">Your borrow request was submitted.</p><Link className="back-link" to="/">Return to catalog</Link></main>;
  }
  if (books.length === 0) {
    return <main><p className="state-message">Your reading list is empty. <Link to="/">Browse the catalog</Link>.</p></main>;
  }

  return (
    <main className="form-page">
      <section className="form-panel">
        <p className="eyebrow">Borrowing</p>
        <h1>Request these books</h1>
        <ul className="borrow-summary">
          {books.map((book) => <li key={book.id}>{book.title} <span>by {book.author}</span></li>)}
        </ul>
        <form onSubmit={submit}>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="primary-button" type="submit" disabled={submitting}>
            {submitting ? "Submitting..." : "Submit borrow request"}
          </button>
        </form>
      </section>
    </main>
  );
}

import { Link } from "react-router-dom";
import { useReadingList } from "../context/ReadingListContext";

export default function BookCard({ book }) {
  const { books, addBook, removeBook } = useReadingList();
  const isSaved = books.some((savedBook) => savedBook.id === book.id);

  return (
    <article className="book-card">
      <Link className="book-card-link" to={`/books/${book.id}`}>
        <div className="book-cover" aria-hidden="true">
          {book.coverImage ? (
            <img src={book.coverImage} alt="" />
          ) : (
            <span>{book.title}</span>
          )}
        </div>
        <div className="book-card-content">
          <p className="book-genre">{book.genre?.name}</p>
          <h2>{book.title}</h2>
          <p className="book-author">by {book.author}</p>
          {book.availableCopies !== undefined && (
            <p className={book.availableCopies > 0 ? "available" : "unavailable"}>
              {book.availableCopies > 0
                ? `${book.availableCopies} available`
                : "Currently unavailable"}
            </p>
          )}
        </div>
      </Link>
      <button
        className="save-book-button"
        type="button"
        aria-pressed={isSaved}
        onClick={() => isSaved ? removeBook(book.id) : addBook(book)}
      >
        {isSaved ? "Remove from list" : "Add to reading list"}
      </button>
    </article>
  );
}

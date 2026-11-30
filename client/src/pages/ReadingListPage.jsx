import { Link } from "react-router-dom";
import { useReadingList } from "../context/ReadingListContext";

export default function ReadingListPage() {
  const { books, removeBook, clearList } = useReadingList();

  return (
    <main className="reading-list-page">
      <header className="page-heading">
        <p className="eyebrow">Your saved books</p>
        <h1>Reading list</h1>
      </header>
      {books.length === 0 ? (
        <p className="state-message">Your reading list is empty. <Link to="/">Explore the catalog</Link>.</p>
      ) : (
        <>
          <div className="reading-list-items">
            {books.map((book) => (
              <article className="reading-list-item" key={book.id}>
                <Link to={`/books/${book.id}`}><strong>{book.title}</strong><span>by {book.author}</span></Link>
                <button className="text-button" type="button" onClick={() => removeBook(book.id)}>Remove</button>
              </article>
            ))}
          </div>
          <div className="reading-list-actions">
            <button className="text-button" type="button" onClick={clearList}>Clear list</button>
            <Link className="primary-button button-link" to="/borrow">Request to borrow</Link>
          </div>
        </>
      )}
    </main>
  );
}

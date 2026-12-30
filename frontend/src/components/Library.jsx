import { useEffect, useState } from "react";
import { createBook, deleteBook, getBooks, updateBook } from "../api/books.js";
import Bookcase from "./Bookcase.jsx";
import BookDetails from "./BookDetails.jsx";
import BookForm from "./BookForm.jsx";
import StatusFilter from "./StatusFilter.jsx";

function Library({ user, onLogout }) {
  const [books, setBooks] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [selectedId, setSelectedId] = useState(null);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    async function loadBooks() {
      try {
        setBooks(await getBooks());
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadBooks();
  }, []);

  async function handleAdd(book) {
    const newBook = await createBook(book);
    setBooks((current) => [newBook, ...current]);
    setSelectedId(newBook._id);
    setAdding(false);
  }

  async function handleUpdate(id, changes) {
    const updated = await updateBook(id, changes);
    setBooks((current) =>
      current.map((book) => (book._id === id ? updated : book))
    );
  }

  async function handleDelete(id) {
    await deleteBook(id);
    setBooks((current) => current.filter((book) => book._id !== id));
    setSelectedId(null);
  }

  async function handleLogout() {
    try {
      await onLogout();
    } catch (err) {
      setError(err.message);
    }
  }

  function handleSelect(id) {
    setSelectedId(id);
    setAdding(false);
  }

  const selectedBook = books.find(
    (book) =>
      book._id === selectedId && (filter === "all" || book.status === filter)
  );

  return (
    <main>
      <header>
        <h1>Book Tracker</h1>
        <div className="actions">
          <span>{user.name}</span>
          <button type="button" onClick={handleLogout}>
            Log out
          </button>
          <button
            type="button"
            className="primary"
            onClick={() => setAdding(true)}
          >
            Add a book
          </button>
        </div>
      </header>
      <StatusFilter books={books} selected={filter} onSelect={setFilter} />
      {error && <p role="alert">{error}</p>}
      {loading && <p>Loading books...</p>}
      <Bookcase
        books={books}
        filter={filter}
        selectedId={adding ? null : selectedId}
        onSelect={handleSelect}
      />
      {adding && (
        <BookForm onSubmit={handleAdd} onCancel={() => setAdding(false)} />
      )}
      {!adding && selectedBook && (
        <BookDetails
          key={selectedBook._id}
          book={selectedBook}
          onUpdate={handleUpdate}
          onDelete={handleDelete}
        />
      )}
      {!adding && !selectedBook && !loading && !error && (
        <p>Pick a book from the shelf, or add a new one.</p>
      )}
    </main>
  );
}

export default Library;
import { useEffect, useState } from "react";
import { createBook, deleteBook, getBooks, updateBook } from "./api/books.js";
import BookForm from "./components/BookForm.jsx";
import BookItem from "./components/BookItem.jsx";
import StatusFilter from "./components/StatusFilter.jsx";

function App() {
  const [books, setBooks] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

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
  }

  const visibleBooks =
    filter === "all" ? books : books.filter((book) => book.status === filter);

  return (
    <main>
      <h1>Book Tracker</h1>
      <BookForm onSubmit={handleAdd} />
      <StatusFilter books={books} selected={filter} onSelect={setFilter} />
      {error && <p role="alert">{error}</p>}
      {loading && <p>Loading books...</p>}
      {!loading && !error && visibleBooks.length === 0 && (
        <p>No books here yet.</p>
      )}
      <ul>
        {visibleBooks.map((book) => (
          <BookItem
            key={book._id}
            book={book}
            onUpdate={handleUpdate}
            onDelete={handleDelete}
          />
        ))}
      </ul>
    </main>
  );
}

export default App;
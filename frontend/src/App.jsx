import { useEffect, useState } from "react";
import { createBook, deleteBook, getBooks, updateBook } from "./api/books.js";
import BookForm from "./components/BookForm.jsx";
import BookItem from "./components/BookItem.jsx";

function App() {
  const [books, setBooks] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadBooks() {
      try {
        setBooks(await getBooks());
      } catch (err) {
        setError(err.message);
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

  return (
    <main>
      <h1>Book Tracker</h1>
      <BookForm onSubmit={handleAdd} />
      {error && <p role="alert">{error}</p>}
      <ul>
        {books.map((book) => (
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
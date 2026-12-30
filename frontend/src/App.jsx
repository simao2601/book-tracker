import { useEffect, useState } from "react";
import { createBook, getBooks } from "./api/books.js";
import BookForm from "./components/BookForm.jsx";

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

  return (
    <main>
      <h1>Book Tracker</h1>
      <BookForm onAdd={handleAdd} />
      {error && <p role="alert">{error}</p>}
      <ul>
        {books.map((book) => (
          <li key={book._id}>
            {book.title} by {book.author} ({book.status})
          </li>
        ))}
      </ul>
    </main>
  );
}

export default App;
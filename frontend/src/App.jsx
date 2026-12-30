import { useEffect, useState } from "react";

function App() {
  const [books, setBooks] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadBooks() {
      try {
        const response = await fetch("/api/books");
        if (!response.ok) {
          throw new Error("Could not load books");
        }
        setBooks(await response.json());
      } catch (err) {
        setError(err.message);
      }
    }
    loadBooks();
  }, []);

  return (
    <main>
      <h1>Book Tracker</h1>
      {error && <p>{error}</p>}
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
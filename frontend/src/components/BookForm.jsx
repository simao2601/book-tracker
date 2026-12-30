import { useState } from "react";
import { STATUS_LABELS } from "../constants.js";

const emptyForm = { title: "", author: "", status: "to-read", notes: "" };

function BookForm({ book, onSubmit, onCancel }) {
  const [form, setForm] = useState(
    book
      ? {
          title: book.title,
          author: book.author,
          status: book.status,
          notes: book.notes,
        }
      : emptyForm
  );
  const [error, setError] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;
    setForm({ ...form, [name]: value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!form.title.trim() || !form.author.trim()) {
      setError("Title and author are required");
      return;
    }
    try {
      await onSubmit(form);
      setError("");
      if (!book) {
        setForm(emptyForm);
      }
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>{book ? "Edit book" : "Add a book"}</h2>
      <label>
        Title
        <input name="title" value={form.title} onChange={handleChange} />
      </label>
      <label>
        Author
        <input name="author" value={form.author} onChange={handleChange} />
      </label>
      <label>
        Status
        <select name="status" value={form.status} onChange={handleChange}>
          {Object.entries(STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label>
        Notes
        <textarea name="notes" value={form.notes} onChange={handleChange} />
      </label>
      {error && <p role="alert">{error}</p>}
      <div className="actions">
        <button type="submit" className="primary">
          {book ? "Save" : "Add book"}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export default BookForm;
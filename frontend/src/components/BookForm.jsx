import { useState } from "react";

const emptyForm = { title: "", author: "", status: "to-read", notes: "" };

function BookForm({ onAdd }) {
  const [form, setForm] = useState(emptyForm);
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
      await onAdd(form);
      setForm(emptyForm);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>Add a book</h2>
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
          <option value="to-read">To read</option>
          <option value="reading">Reading</option>
          <option value="read">Read</option>
        </select>
      </label>
      <label>
        Notes
        <textarea name="notes" value={form.notes} onChange={handleChange} />
      </label>
      {error && <p role="alert">{error}</p>}
      <button type="submit">Add book</button>
    </form>
  );
}

export default BookForm;
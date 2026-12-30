async function request(url, options) {
  const response = await fetch(url, options);
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.message ?? "Something went wrong");
  }
  return data;
}

export function getBooks() {
  return request("/api/books");
}

export function createBook(book) {
  return request("/api/books", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(book),
  });
}

export function updateBook(id, changes) {
  return request(`/api/books/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(changes),
  });
}

export function deleteBook(id) {
  return request(`/api/books/${id}`, { method: "DELETE" });
}
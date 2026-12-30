import { request } from "./request.js";

export function getBooks() {
  return request("/api/books");
}

export function createBook(book) {
  return request("/api/books", { method: "POST", body: book });
}

export function updateBook(id, changes) {
  return request(`/api/books/${id}`, { method: "PATCH", body: changes });
}

export function deleteBook(id) {
  return request(`/api/books/${id}`, { method: "DELETE" });
}
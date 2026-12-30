import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import mongoose from "mongoose";
import app from "../app.js";
import Book from "../models/Book.js";
import User from "../models/User.js";

const TEST_DB = "mongodb://127.0.0.1:27017/book-tracker-test";
let server;
let baseUrl;

before(async () => {
  process.env.JWT_SECRET = "test-secret";
  await mongoose.connect(TEST_DB, { serverSelectionTimeoutMS: 5000 });
  await User.init();
  await User.deleteMany({});
  await Book.deleteMany({});
  await new Promise((resolve) => {
    server = app.listen(0, resolve);
  });
  baseUrl = `http://localhost:${server.address().port}`;
});

after(async () => {
  server?.close();
  await mongoose.disconnect();
});

function send(method, path, { body, cookie } = {}) {
  const headers = {};
  if (body) headers["Content-Type"] = "application/json";
  if (cookie) headers.Cookie = cookie;
  return fetch(baseUrl + path, {
    method,
    headers,
    body: body && JSON.stringify(body),
  });
}

function register(name, password = "bookcase123") {
  const body = { name, email: `${name}@example.com`, password };
  return send("POST", "/api/auth/register", { body });
}

function getCookie(response) {
  return response.headers.getSetCookie()[0].split(";")[0];
}

test("books are only available after login", async () => {
  const response = await send("GET", "/api/books");
  assert.equal(response.status, 401);
});

test("sign up creates an account without returning the password", async () => {
  const response = await register("ana");
  const user = await response.json();
  assert.equal(response.status, 201);
  assert.deepEqual(Object.keys(user).sort(), ["email", "id", "name"]);
});

test("sign up rejects short passwords and repeated emails", async () => {
  await register("rui");
  assert.equal((await register("eva", "short")).status, 400);
  assert.equal((await register("rui")).status, 409);
});

test("login rejects a wrong password", async () => {
  await register("joana");
  const body = { email: "joana@example.com", password: "wrong-password" };
  const response = await send("POST", "/api/auth/login", { body });
  assert.equal(response.status, 401);
});

test("user can create, filter, edit and delete a book", async () => {
  const cookie = getCookie(await register("tiago"));
  const body = { title: "Dune", author: "Frank Herbert", status: "reading" };

  const created = await send("POST", "/api/books", { body, cookie });
  assert.equal(created.status, 201);
  const path = `/api/books/${(await created.json())._id}`;

  const updated = await send("PATCH", path, { body: { status: "read" }, cookie });
  assert.equal((await updated.json()).status, "read");

  const read = await send("GET", "/api/books?status=read", { cookie });
  assert.equal((await read.json()).length, 1);
  const reading = await send("GET", "/api/books?status=reading", { cookie });
  assert.equal((await reading.json()).length, 0);

  assert.equal((await send("DELETE", path, { cookie })).status, 200);
  assert.equal((await send("GET", path, { cookie })).status, 404);
});

test("a book needs a title", async () => {
  const cookie = getCookie(await register("marta"));
  const body = { author: "Frank Herbert" };
  const response = await send("POST", "/api/books", { body, cookie });
  assert.equal(response.status, 400);
});

test("users cannot see or change books that belong to others", async () => {
  const owner = getCookie(await register("pedro"));
  const other = getCookie(await register("sara"));
  const body = { title: "Dracula", author: "Bram Stoker" };
  const created = await send("POST", "/api/books", { body, cookie: owner });
  const path = `/api/books/${(await created.json())._id}`;

  const list = await send("GET", "/api/books", { cookie: other });
  assert.deepEqual(await list.json(), []);
  const change = { body: { title: "Mine now" }, cookie: other };
  assert.equal((await send("PATCH", path, change)).status, 404);
  assert.equal((await send("DELETE", path, { cookie: other })).status, 404);
  assert.equal((await send("GET", path, { cookie: owner })).status, 200);
});
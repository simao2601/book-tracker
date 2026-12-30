import assert from "node:assert/strict";
import { test } from "node:test";
import { getSpineStyle } from "../src/utils/spines.js";

test("the same title always gets the same spine", () => {
  assert.deepEqual(getSpineStyle("Dune"), getSpineStyle("Dune"));
});

test("long titles get a wider spine and smaller text", () => {
  const short = getSpineStyle("Dune");
  const long = getSpineStyle("The Metamorphosis");
  assert.ok(long.width > short.width);
  assert.ok(long.fontSize < short.fontSize);
});

test("every spine fits on the shelf", () => {
  for (const title of ["1984", "Emma", "The Hobbit", "Frankenstein"]) {
    assert.ok(getSpineStyle(title).height <= 300);
  }
});
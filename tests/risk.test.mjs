import assert from "node:assert/strict";
import { test } from "node:test";
import { max, ruleLevel } from "../scripts/risk.mjs";

const file = (path, lines = 1, status = "M") => ({ path, lines, status });

test("copy change is low", () => assert.equal(ruleLevel([file("index.html", 3)]), "low"));
test("pipeline change is high", () => assert.equal(ruleLevel([file(".github/workflows/ci.yml")]), "high"));
test("dependency change is medium", () => assert.equal(ruleLevel([file("package.json")]), "medium"));
test("large change is medium", () => assert.equal(ruleLevel([file("index.html", 401)]), "medium"));
test("deleting a test is medium", () => assert.equal(ruleLevel([file("tests/a.mjs", 5, "D")]), "medium"));
test("a model cannot lower the level", () => assert.equal(max("high", "low"), "high"));

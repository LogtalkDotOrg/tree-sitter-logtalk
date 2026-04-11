const assert = require("node:assert/strict");
const path = require("node:path");

const binding = require(path.join(__dirname, "..", ".."));

assert.ok(binding, "Package entry point should load");
assert.ok(binding.language, "Node binding should export a language handle");
assert.ok(Array.isArray(binding.nodeTypeInfo), "Node binding should export node type metadata");
assert.ok(binding.nodeTypeInfo.length > 0, "Node binding should provide at least one node type");
assert.ok(
  binding.nodeTypeInfo.some((nodeType) => nodeType.type === "source_file"),
  "Node binding should expose the source_file node type",
);

console.log("Node binding smoke test passed");
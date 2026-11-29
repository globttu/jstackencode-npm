const test = require("node:test");
const assert = require("node:assert/strict");
const {
  createCipher,
  setDefaultKey,
  getDefaultKey,
  reloadDefaultTable
} = require("./index");

test("encrypt and decrypt round-trip", () => {
  const cipher = createCipher();
  const input = "Hello This is a test message!";
  assert.equal(cipher.decrypt(cipher.encrypt(input)), input);
});

test("same key produces same mapping", () => {
  const a = createCipher("SameKey123");
  const b = createCipher("SameKey123");
  assert.deepEqual(a.getMapping(), b.getMapping());
});

test("different keys produce different mappings", () => {
  const a = createCipher("FirstKey123");
  const b = createCipher("SecondKey123");
  assert.notDeepEqual(a.getMapping(), b.getMapping());
});

test("setDefaultKey reloads table for subsequently created ciphers", () => {
  const oldKey = getDefaultKey();
  const before = createCipher().getMapping();

  setDefaultKey("ReloadKey9");
  const after = createCipher().getMapping();

  assert.equal(getDefaultKey(), "ReloadKey9");
  assert.notDeepEqual(after, before);

  setDefaultKey(oldKey);
});

test("reloadDefaultTable returns a mapping table", () => {
  const table = reloadDefaultTable("ReloadTest8");
  assert.equal(Object.keys(table).length, 53);
});

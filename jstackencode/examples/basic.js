const {
  setDefaultKey,
  createCipher
} = require("jstackcode");

// Change the package-wide default key.
// The default mapping table is regenerated immediately.
setDefaultKey("MyKey2026");

const cipher = createCipher();

const original = "Hello World!";
const encrypted = cipher.encrypt(original);
const decrypted = cipher.decrypt(encrypted);

console.log({ original, encrypted, decrypted });

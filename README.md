This is the source code, do not expect major updates.

I have no plans to do major updates, as this library does not do anything which involves external shell or other commands, it just changes text input into it.

# JStackCode

A small Node.js package for reversible text substitution.

## Install locally

Extract the package, then run this from your project:

```bash
npm install ./JStackCode
```

## Use the default key

```js
const { createCipher } = require("jstackcode");

const cipher = createCipher();
const encrypted = cipher.encrypt("Hello World!");
const decrypted = cipher.decrypt(encrypted);
```

## Change the package default key and rebuild its table

Call `setDefaultKey(key)`. This replaces the module's default key and immediately reloads the default substitution table. Any cipher created after that call uses the new default.

```js
const {
  setDefaultKey,
  getDefaultKey,
  createCipher
} = require("jstackcode");

setDefaultKey("NewKey1234");

console.log(getDefaultKey()); // NewKey1234

const cipher = createCipher(); // uses the new default key/table
```

You can also set the key for one cipher without changing the package default:

```js
const cipher = createCipher({ encryptionKey: "OneOffKey123" });
// Or: createCipher("OneOffKey123")
```

A cipher instance keeps the table it was created with. Changing the package default does not alter already-created cipher instances. Create a new cipher after calling `setDefaultKey()` to use the reloaded table.

## API

- `createCipher(options?)` - creates an encrypt/decrypt instance.
- `setDefaultKey(key)` - changes the module default and reloads its table.
- `getDefaultKey()` - returns the current module default.
- `reloadDefaultTable(key?)` - explicitly rebuilds and returns a copy of the default table.
- `cipher.encrypt(text)` - encrypts text.
- `cipher.decrypt(text)` - decrypts text.
- `cipher.getMapping()` - returns a copy of the cipher's mapping.
- `cipher.getEncryptionKey()` - returns the key used by that cipher.

## Note

This is a custom substitution scheme, not modern cryptographic encryption. Do not use it to protect passwords, financial information, or other sensitive data.

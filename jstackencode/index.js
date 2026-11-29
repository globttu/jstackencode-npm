const DEFAULT_KEY = "7K3m9Q2xLp";

const keys = [
  "Z", "z", "Y", "y", "X", "x", "W", "w", "V", "v", "U", "u",
  "T", "t", "S", "s", "R", "r", "Q", "q", "P", "p", "O", "o",
  "N", "n", "M", "m", "L", "l", "K", "k", "J", "j", "I", "i",
  "H", "h", "G", "g", "F", "f", "E", "e", "D", "d", "C", "c",
  "B", "b", "A", "a", " "
];

const DEFAULT_MAPPING = {
  "Z":"545jy#_","z":"545jy_","Y":"623hf#_","y":"623hf_",
  "X":"678jj#_","x":"678jj_","W":"961kh#_","w":"962kh_",
  "V":"909ty#_","v":"909ty_","U":"659jy#_","u":"659jy_",
  "T":"641hl#_","t":"314hl_","S":"745jy#_","s":"735jy_",
  "R":"388jy#_","r":"383jy_","Q":"305jm#_","q":"906jm_",
  "P":"781hk#_","p":"741hk_","O":"567hw#_","o":"567hw_",
  "N":"389jy#_","n":"389jy_","M":"301ha#_","m":"301ha_",
  "L":"593ja#_","l":"593ja_","K":"313hx#_","k":"313hx_",
  "J":"433hg#_","j":"433hg_","I":"046hm#_","i":"046hm_",
  "H":"934ja#_","h":"734ja_","G":"459kj#_","g":"459kj_",
  "F":"904hm#_","f":"702hm_","E":"073jc#_","e":"073jc_",
  "D":"735kl#_","d":"429kl_","C":"313hl#_","c":"813hl_",
  "B":"897jh#_","b":"927jh_","A":"735dw#_","a":"732dw_",
  " ":"121ab_"
};

let currentDefaultKey = DEFAULT_KEY;
let defaultTable = null;

function replacechartext(text, find, replace) {
  if (find === "") return String(text);
  return String(text).split(String(find)).join(String(replace));
}

function re_order_keys(mapping) {
  return Object.fromEntries(
    Object.entries(mapping).sort(([a], [b]) => {
      const lowerCompare = a.toLowerCase().localeCompare(b.toLowerCase());
      return lowerCompare || a.localeCompare(b);
    })
  );
}

function get_valuesforencryptorkey(key, mapping = DEFAULT_MAPPING) {
  key = String(key);
  if (key.length === 0) {
    throw new TypeError("The encryption key cannot be empty.");
  }

  const result = {};
  let currentKey = 0;

  keys.forEach((character) => {
    const keyCode = key.codePointAt(currentKey);
    let keyPosition = keys.indexOf(character);

    keyPosition = (keyPosition + keyCode) % keys.length;
    if (keyPosition < 0) keyPosition += keys.length;

    const newCharacter = keys[keyPosition];
    result[character] = String(mapping[newCharacter]);

    currentKey += 1;
    if (currentKey >= key.length) currentKey = 0;
  });

  return result;
}

function forcecorrectconflicts(mapping, encryptionKey) {
  const result = {};
  const usedValues = new Set();
  const usedNumbers = new Set();
  const keySeed = Array.from(String(encryptionKey)).reduce(
    (total, character) => (total * 31 + character.codePointAt(0)) >>> 0,
    7
  );

  function seededNumber(character, attempt) {
    let value = (keySeed + character.codePointAt(0) * 7919 + attempt * 104729) >>> 0;
    value = (value % 59049) + 1;
    return String(value).padStart(5, "0");
  }

  function seededLetters(character, attempt) {
    let value = (keySeed + character.codePointAt(0) * 3571 + attempt * 7919) >>> 0;
    const first = String.fromCharCode(97 + (value % 26));
    value = Math.floor(value / 26);
    const second = String.fromCharCode(97 + (value % 26));
    return first + second;
  }

  for (const character of Object.keys(mapping)) {
    const isCapital = character !== " " && character === character.toUpperCase();
    const suffix = isCapital ? "#_" : "_";
    const pattern = isCapital ? /^[1-9][0-9]{4}[a-z]{2}#_$/ : /^[1-9][0-9]{4}[a-z]{2}_$/;
    let candidate = String(mapping[character]);
    let attempt = 0;

    const valid = pattern.test(candidate);
    const numericPart = valid ? candidate.slice(0, 5) : "";
    if (!valid || usedValues.has(candidate) || usedNumbers.has(numericPart)) {
      do {
        candidate = seededNumber(character, attempt) + seededLetters(character, attempt) + suffix;
        attempt += 1;
        if (attempt > 1000) {
          throw new Error(`Unable to generate a unique mapping for character ${JSON.stringify(character)}.`);
        }
      } while (usedValues.has(candidate) || usedNumbers.has(candidate.slice(0, 5)));
    }

    result[character] = candidate;
    usedValues.add(candidate);
    usedNumbers.add(candidate.slice(0, 5));
  }

  return result;
}

function reloadDefaultTable(key = currentDefaultKey) {
  if (typeof key !== "string" || key.length === 0) {
    throw new TypeError("The default encryption key must be a non-empty string.");
  }

  currentDefaultKey = key;
  const shiftedTable = get_valuesforencryptorkey(currentDefaultKey, DEFAULT_MAPPING);
  defaultTable = forcecorrectconflicts(shiftedTable, currentDefaultKey);
  return { ...defaultTable };
}

function setDefaultKey(key) {
  reloadDefaultTable(key);
  return currentDefaultKey;
}

function getDefaultKey() {
  return currentDefaultKey;
}

function createCipher(options = {}) {
  const encryptionKey =
    typeof options === "string"
      ? options
      : (options.encryptionKey ?? options.defaultKey ?? currentDefaultKey);

  if (typeof encryptionKey !== "string" || encryptionKey.length === 0) {
    throw new TypeError("encryptionKey must be a non-empty string.");
  }

  // A cipher owns its own table. Changing the module default later does not
  // silently change an already-created cipher instance.
  const encryptionMapping =
    encryptionKey === currentDefaultKey && defaultTable
      ? { ...defaultTable }
      : forcecorrectconflicts(
          get_valuesforencryptorkey(encryptionKey, DEFAULT_MAPPING),
          encryptionKey
        );

  const reverseMapping = Object.entries(encryptionMapping)
    .map(([character, encoded]) => [encoded, character])
    .sort(([a], [b]) => b.length - a.length);

  function encrypt(text) {
    return Array.from(String(text), character =>
      Object.prototype.hasOwnProperty.call(encryptionMapping, character)
        ? encryptionMapping[character]
        : character
    ).join("");
  }

  function decrypt(text) {
    let input = String(text);
    let output = "";

    while (input.length > 0) {
      const match = reverseMapping.find(([encoded]) => input.startsWith(encoded));
      if (match) {
        output += match[1];
        input = input.slice(match[0].length);
      } else {
        output += input[0];
        input = input.slice(1);
      }
    }

    return output;
  }

  return {
    encrypt,
    decrypt,
    getMapping: () => ({ ...encryptionMapping }),
    getEncryptionKey: () => encryptionKey
  };
}

// Initialize the default table once when the module is loaded.
reloadDefaultTable(DEFAULT_KEY);

module.exports = {
  createCipher,
  setDefaultKey,
  getDefaultKey,
  reloadDefaultTable,
  get_valuesforencryptorkey,
  forcecorrectconflicts,
  replacechartext,
  re_order_keys,
  DEFAULT_MAPPING,
  keys
};

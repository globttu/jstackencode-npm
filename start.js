const { createCipher, setDefaultKey } = require("jstackencode");

setDefaultKey("dli73a92f6");

const cipher = createCipher();

const encrypted = cipher.encrypt("Hello World!", "Encode134");
console.log(encrypted,cipher.decrypt(encrypted, "Encode134"));
console.log(cipher.decrypt(`
53348tg#_46803ul_43187fl_43187fl_07895gh_31833xy_54035ym#_07895gh_31652hd_43187fl_38884le_!`, "Encode134"));
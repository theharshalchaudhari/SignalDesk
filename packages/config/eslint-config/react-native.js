const base = require("./base");

module.exports = [
  ...base,
  {
    files: ["**/*.{js,jsx,ts,tsx}"],
    rules: {
      "no-console": ["warn", { allow: ["warn", "error"] }]
    }
  }
];
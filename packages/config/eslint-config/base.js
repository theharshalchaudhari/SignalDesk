const prettier = require("eslint-config-prettier");

module.exports = [
  {
    ignores: [
      "node_modules/**",
      "dist/**",
      "build/**",
      ".expo/**",
      ".next/**",
      "coverage/**"
    ]
  },
  prettier
];
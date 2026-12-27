
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const ROOT = path.resolve(__dirname, "../..");

const IGNORED_DIRECTORIES = new Set([
  ".git",
  ".next",
  ".expo",
  ".turbo",
  ".vercel",
  ".cache",
  ".parcel-cache",
  ".output",
  ".nuxt",
  ".svelte-kit",
  "node_modules",
  "dist",
  "build",
  "coverage",
  "out",
  "vendor",
  ".pnpm-store",
  "__generated__",
  "__snapshots__",
  "Pods"
]);

const GRAMMARS = {
  ".js": "javascript",
  ".jsx": "javascript",
  ".mjs": "javascript",
  ".cjs": "javascript",
  ".ts": "typescript",
  ".mts": "typescript",
  ".cts": "typescript",
  ".tsx": "tsx",
  ".py": "python",
  ".pyw": "python",
  ".go": "go",
  ".rs": "rust",
  ".java": "java",
  ".c": "c",
  ".h": "c",
  ".cc": "cpp",
  ".cpp": "cpp",
  ".cxx": "cpp",
  ".hpp": "cpp",
  ".hh": "cpp",
  ".hxx": "cpp",
  ".cs": "c_sharp",
  ".css": "css",
  ".html": "html",
  ".htm": "html",
  ".vue": "vue",
  ".php": "php",
  ".rb": "ruby",
  ".sh": "bash",
  ".bash": "bash",
  ".zsh": "bash",
  ".yaml": "yaml",
  ".yml": "yaml",
  ".toml": "toml",
  ".kt": "kotlin",
  ".kts": "kotlin",
  ".swift": "swift",
  ".scala": "scala",
  ".lua": "lua",
  ".dart": "dart",
  ".ex": "elixir",
  ".exs": "elixir",
  ".elm": "elm",
  ".res": "rescript",
  ".sol": "solidity",
  ".ml": "ocaml",
  ".mli": "ocaml",
  ".ql": "ql"
};

const PRESERVED_DIRECTIVES = [
  /\/\/\s*go:(?:build|embed|generate|linkname|noescape|nosplit|wasmimport|wasmexport)\b/i,
  /\/\/\s*\+build\b/i,
  /\/\/\/\s*<reference\b/i,
  /@ts-(?:ignore|expect-error|nocheck|check)\b/i,
  /eslint-(?:disable|enable|env|global|noinline-config)\b/i,
  /prettier-ignore\b/i,
  /istanbul\s+ignore\b/i,
  /c8\s+ignore\b/i,
  /#__PURE__/i,
  /@__PURE__/i,
  /webpack(?:ChunkName|Mode|Prefetch|Preload|FetchPriority)\b/i,
  /@vite-ignore\b/i,
  /@vite-env-only\b/i,
  /sourceMappingURL=/i,
  /@jsx(?:ImportSource|Runtime)?\b/i,
  /@flow\b/i
];

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const stats = {
  scanned: 0,
  changed: 0,
  commentsRemoved: 0,
  preservedDirectives: 0,
  unchanged: 0,
  skippedSyntaxErrors: 0,
  skippedUnsupported: 0,
  skippedLarge: 0,
  failed: 0
};

const languageCache = new Map();
const parserCache = new Map();
const unavailableGrammars = new Set();

function findWasmDirectory() {
  const grammarFile = "tree-sitter-javascript.wasm";

  try {
    const resolved = require.resolve(
      `tree-sitter-wasms/out/${grammarFile}`,
      { paths: [ROOT] }
    );

    return path.dirname(resolved);
  } catch {}

  const packageCandidates = [
    path.join(ROOT, "node_modules", "tree-sitter-wasms"),
    path.join(
      ROOT,
      "node_modules",
      ".pnpm",
      "tree-sitter-wasms@0.1.13",
      "node_modules",
      "tree-sitter-wasms"
    )
  ];

  const pnpmDirectory = path.join(ROOT, "node_modules", ".pnpm");

  if (fs.existsSync(pnpmDirectory)) {
    for (const entry of fs.readdirSync(pnpmDirectory)) {
      if (entry.startsWith("tree-sitter-wasms@")) {
        packageCandidates.push(
          path.join(
            pnpmDirectory,
            entry,
            "node_modules",
            "tree-sitter-wasms"
          )
        );
      }
    }
  }

  for (const candidate of packageCandidates) {
    const outputDirectory = path.join(candidate, "out");
    const candidateGrammar = path.join(outputDirectory, grammarFile);

    if (fs.existsSync(candidateGrammar)) {
      return outputDirectory;
    }
  }

  throw new Error(
    "Cannot locate tree-sitter-wasms/out/tree-sitter-javascript.wasm. Install tree-sitter-wasms in the workspace root."
  );
}

function preserveDirective(commentText) {
  return PRESERVED_DIRECTIVES.some((pattern) =>
    pattern.test(commentText)
  );
}

function collectComments(rootNode) {
  const comments = [];
  const stack = [rootNode];

  while (stack.length > 0) {
    const node = stack.pop();

    const type = `${node.type} ${node.grammarType}`.toLowerCase();

    if (type.includes("comment")) {
      comments.push({
        start: node.startIndex,
        end: node.endIndex,
        text: node.text
      });

      continue;
    }

    const children = node.children;

    for (let index = children.length - 1; index >= 0; index--) {
      stack.push(children[index]);
    }
  }

  comments.sort((a, b) => a.start - b.start);

  return comments;
}

function createReplacement(commentBuffer) {
  const lineBreaks = [];

  for (let index = 0; index < commentBuffer.length; index++) {
    const byte = commentBuffer[index];

    if (byte === 13) {
      lineBreaks.push(13);

      if (commentBuffer[index + 1] === 10) {
        lineBreaks.push(10);
        index++;
      }
    } else if (byte === 10) {
      lineBreaks.push(10);
    }
  }

  return lineBreaks.length > 0
    ? Buffer.from(lineBreaks)
    : Buffer.from(" ");
}

function removeCommentRanges(sourceBuffer, comments) {
  const chunks = [];
  let cursor = 0;
  let removed = 0;
  let preserved = 0;

  for (const comment of comments) {
    if (
      !Number.isInteger(comment.start) ||
      !Number.isInteger(comment.end) ||
      comment.start < cursor ||
      comment.end > sourceBuffer.length ||
      comment.start >= comment.end
    ) {
      throw new Error("Invalid Tree-sitter comment range");
    }

    if (preserveDirective(comment.text)) {
      preserved++;
      continue;
    }

    chunks.push(sourceBuffer.subarray(cursor, comment.start));

    const commentBuffer = sourceBuffer.subarray(
      comment.start,
      comment.end
    );

    chunks.push(createReplacement(commentBuffer));

    cursor = comment.end;
    removed++;
  }

  chunks.push(sourceBuffer.subarray(cursor));

  return {
    output: Buffer.concat(chunks),
    removed,
    preserved
  };
}

function atomicWrite(filePath, content, originalMode) {
  const directory = path.dirname(filePath);

  const temporaryPath = path.join(
    directory,
    `.${path.basename(filePath)}.${process.pid}.${crypto.randomBytes(6).toString("hex")}.tmp`
  );

  let descriptor;

  try {
    descriptor = fs.openSync(temporaryPath, "wx", originalMode);

    fs.writeFileSync(descriptor, content);
    fs.fsyncSync(descriptor);
    fs.closeSync(descriptor);
    descriptor = undefined;

    fs.chmodSync(temporaryPath, originalMode);
    fs.renameSync(temporaryPath, filePath);

    try {
      const directoryDescriptor = fs.openSync(directory, "r");
      fs.fsyncSync(directoryDescriptor);
      fs.closeSync(directoryDescriptor);
    } catch {}
  } catch (error) {
    if (descriptor !== undefined) {
      try {
        fs.closeSync(descriptor);
      } catch {}
    }

    try {
      fs.unlinkSync(temporaryPath);
    } catch {}

    throw error;
  }
}

async function loadGrammar(Parser, wasmDirectory, grammarName) {
  if (languageCache.has(grammarName)) {
    return languageCache.get(grammarName);
  }

  if (unavailableGrammars.has(grammarName)) {
    return null;
  }

  const wasmPath = path.join(
    wasmDirectory,
    `tree-sitter-${grammarName}.wasm`
  );

  if (!fs.existsSync(wasmPath)) {
    unavailableGrammars.add(grammarName);
    console.warn(`[SKIP] Missing grammar: ${grammarName}`);
    return null;
  }

  try {
    const language = await Parser.Language.load(wasmPath);
    const parser = new Parser();

    parser.setLanguage(language);

    languageCache.set(grammarName, {
      language,
      parser
    });

    return languageCache.get(grammarName);
  } catch (error) {
    unavailableGrammars.add(grammarName);

    console.warn(
      `[SKIP] Cannot load ${grammarName}: ${error.message}`
    );

    return null;
  }
}

function getGrammar(filePath) {
  return GRAMMARS[path.extname(filePath).toLowerCase()] || null;
}

function collectFiles(directory, files = []) {
  let entries;

  try {
    entries = fs.readdirSync(directory, {
      withFileTypes: true
    });
  } catch (error) {
    console.warn(`[SKIP] Cannot read directory: ${directory}`);
    return files;
  }

  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);

    if (entry.isSymbolicLink()) {
      continue;
    }

    if (entry.isDirectory()) {
      if (IGNORED_DIRECTORIES.has(entry.name)) {
        continue;
      }

      collectFiles(fullPath, files);
      continue;
    }

    if (!entry.isFile()) {
      continue;
    }

    if (!getGrammar(fullPath)) {
      continue;
    }

    files.push(fullPath);
  }

  return files;
}

async function processFile(filePath, Parser, wasmDirectory) {
  stats.scanned++;

  const grammarName = getGrammar(filePath);

  if (!grammarName) {
    stats.skippedUnsupported++;
    return;
  }

  let fileStat;

  try {
    fileStat = fs.statSync(filePath);
  } catch (error) {
    stats.failed++;
    console.error(`[ERROR] ${filePath}: ${error.message}`);
    return;
  }

  if (fileStat.size > MAX_FILE_SIZE) {
    stats.skippedLarge++;
    console.warn(`[SKIP] File exceeds 10 MB: ${filePath}`);
    return;
  }

  let sourceBuffer;

  try {
    sourceBuffer = fs.readFileSync(filePath);
  } catch (error) {
    stats.failed++;
    console.error(`[ERROR] ${filePath}: ${error.message}`);
    return;
  }

  if (sourceBuffer.includes(0)) {
    stats.skippedUnsupported++;
    return;
  }

  const source = sourceBuffer.toString("utf8");

  if (source.includes("\uFFFD")) {
    stats.skippedUnsupported++;
    console.warn(`[SKIP] Invalid UTF-8 content: ${filePath}`);
    return;
  }

  const grammar = await loadGrammar(
    Parser,
    wasmDirectory,
    grammarName
  );

  if (!grammar) {
    stats.skippedUnsupported++;
    return;
  }

  const parser = grammar.parser;
  let originalTree;

  try {
    originalTree = parser.parse(source);

    if (!originalTree || originalTree.rootNode.hasError) {
      stats.skippedSyntaxErrors++;
      console.warn(`[SKIP] Existing syntax errors: ${filePath}`);
      return;
    }

    const comments = collectComments(originalTree.rootNode);

    if (comments.length === 0) {
      stats.unchanged++;
      return;
    }

    const result = removeCommentRanges(sourceBuffer, comments);

    if (result.removed === 0) {
      stats.unchanged++;
      stats.preservedDirectives += result.preserved;
      return;
    }

    originalTree.delete();
    originalTree = null;

    const output = result.output.toString("utf8");
    const validationTree = parser.parse(output);

    const isValid =
      validationTree &&
      !validationTree.rootNode.hasError;

    if (validationTree) {
      validationTree.delete();
    }

    if (!isValid) {
      stats.skippedSyntaxErrors++;
      console.warn(`[SKIP] Validation failed: ${filePath}`);
      return;
    }

    if (result.output.equals(sourceBuffer)) {
      stats.unchanged++;
      return;
    }

    atomicWrite(
      filePath,
      result.output,
      fileStat.mode & 0o7777
    );

    stats.changed++;
    stats.commentsRemoved += result.removed;
    stats.preservedDirectives += result.preserved;

    console.log(
      `[UPDATED] ${path.relative(ROOT, filePath)} | removed: ${result.removed} | preserved: ${result.preserved}`
    );
  } catch (error) {
    stats.failed++;
    console.error(
      `[ERROR] ${path.relative(ROOT, filePath)}: ${error.message}`
    );
  } finally {
    if (originalTree) {
      originalTree.delete();
    }
  }
}

async function main() {
  console.log("");
  console.log("==============================================");
  console.log("          UNIVERSAL COMMENT REMOVER");
  console.log("==============================================");
  console.log("");
  console.log(`Project root: ${ROOT}`);
  console.log("Parser: Tree-sitter WASM");
  console.log("Validation: Enabled");
  console.log("Atomic writes: Enabled");
  console.log("Generated directories: Excluded");
  console.log("Compiler directives: Preserved");
  console.log("");

  const wasmDirectory = findWasmDirectory();
  const Parser = require("web-tree-sitter");

  await Parser.init();

  const files = collectFiles(ROOT);

  console.log(`Supported files found: ${files.length}`);
  console.log("");

  for (const filePath of files) {
    await processFile(filePath, Parser, wasmDirectory);
  }

  for (const entry of parserCache.values()) {
    entry.delete();
  }

  for (const entry of languageCache.values()) {
    entry.parser.delete();
  }

  console.log("");
  console.log("==============================================");
  console.log("                  SUMMARY");
  console.log("==============================================");
  console.log(`Files scanned:          ${stats.scanned}`);
  console.log(`Files updated:          ${stats.changed}`);
  console.log(`Comments removed:       ${stats.commentsRemoved}`);
  console.log(`Directives preserved:   ${stats.preservedDirectives}`);
  console.log(`Unchanged files:        ${stats.unchanged}`);
  console.log(`Syntax validation skips:${stats.skippedSyntaxErrors}`);
  console.log(`Unsupported skips:      ${stats.skippedUnsupported}`);
  console.log(`Large file skips:       ${stats.skippedLarge}`);
  console.log(`Failed files:           ${stats.failed}`);
  console.log("==============================================");
  console.log("");

  if (stats.failed > 0) {
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error("");
  console.error(`[FATAL] ${error.stack || error.message}`);
  process.exitCode = 1;
});

import { readFileSync } from 'node:fs';
import { extname } from 'node:path';

const guide = 'docs/Engineering Guide/Documentation';
const usage =
  'Usage: node check-plain-english.mjs [--principles path] [--terminology path] [--summary] [--] <markdown...>';
const baseConfig = new URL('./plain-english.json', import.meta.url);
const projectConfig = `${guide}/plain-english.json`;
const sentences = new Intl.Segmenter('en', { granularity: 'sentence' });
const words = new Intl.Segmenter('en', { granularity: 'word' });

function readOptions(args) {
  const options = {
    principles: `${guide}/01 Principles.md`,
    terminology: `${guide}/07 Terminology.md`,
  };
  let summary = false;
  const files = [];
  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (arg === '--') {
      files.push(...args.slice(index + 1));
      break;
    }
    if (arg === '--summary') {
      summary = true;
      continue;
    }
    const key = arg.slice(2);
    if (
      arg.startsWith('--') &&
      Object.hasOwn(options, key) &&
      args[index + 1] &&
      !args[index + 1].startsWith('--')
    ) {
      options[key] = args[++index];
    } else if (arg.startsWith('-')) {
      throw new Error(`Invalid option: ${arg}`);
    } else {
      files.push(arg);
    }
  }
  if (!files.length || files.some((file) => extname(file).toLowerCase() !== '.md')) {
    throw new Error('Provide at least one Markdown file.');
  }
  return { ...options, summary, files: [...new Set(files)] };
}

function cells(line) {
  return line
    .trim()
    .replace(/^\||\|$/g, '')
    .split(/(?<!\\)\|/)
    .map((cell) => cell.trim());
}

function object(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function nonempty(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function readRules(rules, label) {
  if (!Array.isArray(rules)) throw new Error(`${label} must contain a rules array.`);
  for (const rule of rules) {
    if (
      !object(rule) ||
      ![rule.id, rule.category, rule.suggest].every(nonempty) ||
      !Array.isArray(rule.phrases) ||
      !rule.phrases.length ||
      !rule.phrases.every(nonempty) ||
      !['warn', 'info'].includes(rule.severity)
    )
      throw new Error(`Invalid rule in ${label}.`);
  }
  return rules;
}

function readProjectConfig() {
  let text;
  try {
    text = readFileSync(projectConfig, 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') return { add: [], disable: [] };
    throw error;
  }
  const override = JSON.parse(text);
  if (!object(override)) throw new Error('Invalid project Plain English config.');
  const { add = [], disable = [] } = override;
  if (!Array.isArray(disable) || !disable.every(nonempty)) {
    throw new Error('Project Plain English config disable must be an array of rule ids.');
  }
  return { add: readRules(add, projectConfig), disable };
}

function loadConfig() {
  const base = JSON.parse(readFileSync(baseConfig, 'utf8'));
  const keys = ['sentenceWords', 'emDashes', 'semicolons'];
  if (
    !object(base) ||
    base.version !== 1 ||
    !object(base.thresholds) ||
    !keys.every((key) => Number.isSafeInteger(base.thresholds[key]) && base.thresholds[key] > 0)
  )
    throw new Error('Invalid harness Plain English config or thresholds.');
  const { add, disable } = readProjectConfig();
  const enabled = readRules(base.rules, baseConfig.pathname).filter(
    ({ id }) => !disable.includes(id)
  );
  const rules = [...enabled, ...add];
  const ids = new Set(['sentence-length', 'em-dash', 'semicolon']);
  for (const rule of rules) {
    if (ids.has(rule.id)) throw new Error(`Duplicate Plain English rule id: ${rule.id}`);
    ids.add(rule.id);
  }
  return {
    thresholds: base.thresholds,
    disabled: new Set(disable),
    rules: rules.map((rule) => ({
      ...rule,
      patterns: rule.phrases.map((phrase) => phrasePattern(phrase.trim())),
    })),
  };
}

function readTerms(registry) {
  const terms = [];
  let approvedColumn = -1;
  for (const line of registry.split(/\r?\n/)) {
    if (!line.includes('|')) {
      approvedColumn = -1;
      continue;
    }
    const row = cells(line);
    if (row[0] === 'Term') {
      approvedColumn = row.indexOf('Approved form');
    } else if (approvedColumn > 0 && row[approvedColumn] && !/^:?-+:?$/.test(row[0])) {
      terms.push(row[0], row[approvedColumn].replace(/\s+\(.*\)$/, ''));
    }
  }
  return [...new Set(terms.map((term) => term.replaceAll('`', '').trim()).filter(Boolean))];
}

function phrasePattern(phrase) {
  const source = phrase
    .split(/\s+/)
    .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('\\s+');
  return new RegExp(`(?<![\\p{L}\\p{N}])${source}(?![\\p{L}\\p{N}])`, 'giu');
}

function stripInlineCode(line) {
  return line.replace(/(`+)(.*?)\1(?!`)/g, ' ');
}

function inlineProse(line) {
  return stripInlineCode(line)
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/!?\[([^\]]*)\]\[[^\]]*\]/g, '$1')
    .replace(/<https?:\/\/[^>]+>|https?:\/\/[^\s<>]+/g, ' ')
    .replace(/<\/?[a-z][^>]*>/gi, ' ')
    .replace(/\*\*|__|~~/g, '')
    .trim();
}

function firstContentLine(lines) {
  if (lines[0]?.trim() !== '---') return 0;
  return lines.findIndex((line, index) => index > 0 && /^(?:---|\.\.\.)\s*$/.test(line)) + 1;
}

function unquote(line) {
  return line.replace(/^(?: {0,3}> ?)+/, '');
}

function startsTable(line, nextLine) {
  return (
    line.includes('|') &&
    nextLine.includes('|') &&
    cells(nextLine).every((cell) => /^:?-+:?$/.test(cell))
  );
}

function closesFence(opening, marker) {
  if (!marker) return false;
  const [, delimiter, tail] = marker;
  return delimiter[0] === opening[0] && delimiter.length >= opening.length && !tail.trim();
}

function stripComments(line, open) {
  if (open) {
    const end = line.indexOf('-->');
    if (end < 0) return { text: '', open: true };
    line = line.slice(end + 3);
  }
  open = false;
  const text = stripInlineCode(line).replace(/<!--[\s\S]*?(?:-->|$)/g, (comment) => {
    open = !comment.endsWith('-->');
    return ' ';
  });
  return { text, open };
}

function isBlockSeparator(line) {
  return !line.trim() || /^\s*(?:[-*_]\s*){3,}$/.test(line) || /^\s*\[[^\]]+\]:\s/.test(line);
}

function* proseBlocks(markdown) {
  const lines = markdown.replace(/^\uFEFF/, '').split(/\r?\n/);
  const indentation = /^(?: {4}|\t)/;
  const headingMarker = /^ {0,3}#{1,6}\s+/;
  let block = [];
  let fence;
  let inComment = false;
  let inTable = false;
  let indentedCode = false;

  for (let index = firstContentLine(lines); index < lines.length; index += 1) {
    const unquoted = unquote(lines[index]);
    let line = unquoted.replace(/^ {0,3}(?:[-+*]|\d+[.)])\s+/, '');
    const newItem = unquoted !== line;
    const marker = !inComment && line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
    if (fence) {
      if (closesFence(fence, marker)) fence = undefined;
      continue;
    }
    if (marker) fence = marker[1];
    else if (inComment || !indentation.test(line)) {
      ({ text: line, open: inComment } = stripComments(line, inComment));
    }

    inTable = startsTable(line, unquote(lines[index + 1] ?? '')) || (inTable && line.includes('|'));
    indentedCode = indentation.test(line) && !!line.trim() && (indentedCode || !block.length);
    const heading = headingMarker.test(line);
    const skip = marker || inTable || indentedCode || isBlockSeparator(line);
    if ((skip || newItem || heading) && block.length) {
      yield block;
      block = [];
    }
    if (skip) continue;
    const text = inlineProse(line.replace(headingMarker, ''));
    if (!text) continue;
    const entry = { text, line: index + 1 };
    if (heading) yield [entry];
    else block.push(entry);
  }
  if (block.length) yield block;
}

function* proseSentences(markdown) {
  for (const block of proseBlocks(markdown)) {
    const starts = [];
    let offset = 0;
    for (const entry of block) {
      starts.push(offset);
      offset += entry.text.length + 1;
    }
    const paragraph = block.map((entry) => entry.text).join(' ');
    const quotes = matchRanges(
      paragraph,
      /"[^"]*"|“[^”]*”|(?<![\p{L}\p{N}])'(?:[^']|(?<=[\p{L}\p{N}])'(?=[\p{L}\p{N}]))*'(?![\p{L}\p{N}])|‘(?:[^’]|(?<=[\p{L}\p{N}])’(?=[\p{L}\p{N}]))*’/gu
    );
    for (const { segment, index } of sentences.segment(paragraph)) {
      const firstText = index + segment.length - segment.trimStart().length;
      const { line } = block[starts.findLastIndex((start) => start <= firstText)];
      const quoted = quotes
        .filter(([start, end]) => start < index + segment.length && end > index)
        .map(([start, end]) => [start - index, end - index]);
      yield { text: segment, line, quoted };
    }
  }
}

function matchRanges(text, pattern) {
  return [...text.matchAll(pattern)].map(({ index, 0: match }) => [index, index + match.length]);
}

function includedIn(match, ranges) {
  const [start, end] = match;
  return ranges.some(([from, to]) => from <= start && to >= end);
}

function* sentenceWarnings({ text, quoted }, { rules, thresholds, allowed, disabled }) {
  const excluded = [...quoted, ...allowed.flatMap((pattern) => matchRanges(text, pattern))];
  for (const { id, severity, phrases, patterns, suggest } of rules) {
    for (const [index, pattern] of patterns.entries()) {
      for (const match of matchRanges(text, pattern)) {
        if (!includedIn(match, excluded)) {
          yield { id, severity, message: `Review "${phrases[index]}". Suggestion: ${suggest}.` };
        }
      }
    }
  }

  const count = [...words.segment(text)].filter((word) => word.isWordLike).length;
  if (!disabled.has('sentence-length') && count > thresholds.sentenceWords)
    yield { id: 'sentence-length', severity: 'warn', message: `Sentence has ${count} words.` };
  if (!disabled.has('em-dash') && text.split('—').length - 1 >= thresholds.emDashes)
    yield {
      id: 'em-dash',
      severity: 'warn',
      message: `Sentence uses at least ${thresholds.emDashes} em dashes.`,
    };
  if (!disabled.has('semicolon') && text.split(';').length - 1 >= thresholds.semicolons)
    yield { id: 'semicolon', severity: 'warn', message: 'Sentence uses a semicolon chain.' };
}

function* fileWarnings(file, config) {
  for (const sentence of proseSentences(readFileSync(file, 'utf8'))) {
    for (const hit of sentenceWarnings(sentence, config))
      yield { ...hit, file, line: sentence.line };
  }
}

function printSummary(hits) {
  for (const [key, title] of [
    ['id', 'Hits by rule'],
    ['file', 'Hits by file'],
  ]) {
    const counts = new Map();
    for (const hit of hits) counts.set(hit[key], (counts.get(hit[key]) ?? 0) + 1);
    console.log(`${title}:`);
    for (const [label, count] of [...counts].sort(
      ([a, x], [b, y]) => y - x || a.localeCompare(b)
    )) {
      console.log(`${count} ${label}`);
    }
  }
}

function loadInputs(options) {
  const principles = readFileSync(options.principles, 'utf8');
  if (!/^## Plain English[ \t]*\r?$/m.test(principles)) {
    throw new Error(`Missing Plain English section in ${options.principles}.`);
  }
  const allowed = readTerms(readFileSync(options.terminology, 'utf8')).map(phrasePattern);
  const config = { ...loadConfig(), allowed };
  return options.files.flatMap((file) => [...fileWarnings(file, config)]);
}

function run(args) {
  if (args.length === 1 && args[0] === '--help') {
    console.log(usage);
    return;
  }
  let options;
  try {
    options = readOptions(args);
  } catch (error) {
    console.error(`${error.message}\n${usage}`);
    process.exitCode = 1;
    return;
  }

  let hits;
  try {
    hits = loadInputs(options);
  } catch (error) {
    console.warn(`Plain English lint warning: ${error.message}`);
    return;
  }
  if (options.summary) {
    printSummary(hits);
    return;
  }
  for (const { file, line, severity, id, message } of hits) {
    const level = severity === 'warn' ? 'warning' : 'info';
    console.log(`${file}:${line}: ${level} [${id}] ${message}`);
  }
}

run(process.argv.slice(2));

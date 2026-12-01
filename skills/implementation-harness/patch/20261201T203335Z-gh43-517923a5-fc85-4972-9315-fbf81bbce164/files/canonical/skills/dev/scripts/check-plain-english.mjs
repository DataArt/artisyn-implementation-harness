import { readFileSync } from 'node:fs';
import { extname } from 'node:path';

const guide = 'docs/Engineering Guide/Documentation';
const usage =
  'Usage: node check-plain-english.mjs [--principles path] [--terminology path] [--] <markdown...>';
const sentences = new Intl.Segmenter('en', { granularity: 'sentence' });
const words = new Intl.Segmenter('en', { granularity: 'word' });

function readOptions(args) {
  const options = {
    principles: `${guide}/01 Principles.md`,
    terminology: `${guide}/07 Terminology.md`,
  };
  const files = [];
  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (arg === '--') {
      files.push(...args.slice(index + 1));
      break;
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
  return { ...options, files: [...new Set(files)] };
}

function cells(line) {
  return line
    .trim()
    .replace(/^\||\|$/g, '')
    .split(/(?<!\\)\|/)
    .map((cell) => cell.trim());
}

function readRules(principles) {
  const plainEnglish = principles.split(/^## Plain English\s*$/m)[1]?.split(/^## /m)[0];
  const patterns = plainEnglish?.split(/^### Rewrite patterns\s*$/m)[1]?.split(/^### /m)[0];
  const phrases = (patterns ?? '')
    .split(/\r?\n/)
    .filter((line) => line.trim().startsWith('|'))
    .flatMap((line) => [...cells(line)[0].matchAll(/`([^`]+)`/g)].map((match) => match[1]));
  if (!phrases.length)
    throw new Error('The Plain English rewrite patterns table has no lint phrases.');
  return [...new Set(phrases)];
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

function withoutInlineSyntax(line) {
  return line
    .replace(/(`+)(.*?)\1(?!`)/g, ' ')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/!?\[([^\]]*)\]\[[^\]]*\]/g, '$1')
    .replace(/<https?:\/\/[^>]+>|https?:\/\/[^\s<>]+/g, ' ')
    .replace(/<\/?[a-z][^>]*>/gi, ' ')
    .replace(/\*\*|__|~~/g, '')
    .trim();
}

function unquote(line) {
  return line.replace(/^(?: {0,3}> ?)+/, '');
}

function* proseBlocks(markdown) {
  const lines = markdown.replace(/^\uFEFF/, '').split(/\r?\n/);
  let start = 0;
  if (lines[0]?.trim() === '---') {
    const end = lines.findIndex((line, index) => index > 0 && /^(?:---|\.\.\.)\s*$/.test(line));
    if (end > 0) start = end + 1;
  }
  let block = [];
  let fence;
  let inTable = false;
  let indentedCode = false;
  let inComment = false;
  for (let index = start; index < lines.length; index += 1) {
    const unquoted = unquote(lines[index]);
    let line = unquoted.replace(/^ {0,3}(?:[-+*]|\d+[.)])\s+/, '');
    const newItem = unquoted !== line;
    const marker = !inComment && line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
    if (fence) {
      if (
        marker &&
        marker[1][0] === fence[0] &&
        marker[1].length >= fence.length &&
        !marker[2].trim()
      )
        fence = undefined;
      continue;
    }
    if (marker) fence = marker[1];

    if (!marker && (inComment || !/^(?: {4}|\t)/.test(line))) {
      if (inComment) {
        const end = line.indexOf('-->');
        line = end < 0 ? '' : line.slice(end + 3);
        inComment = end < 0;
      }
      line = line.replace(/(`+)(.*?)\1(?!`)/g, ' ').replace(/<!--[\s\S]*?(?:-->|$)/g, (comment) => {
        inComment = !comment.endsWith('-->');
        return ' ';
      });
    }
    const row = line.includes('|');
    const next = unquote(lines[index + 1] ?? '');
    const tableStart =
      row && next.includes('|') && cells(next).every((cell) => /^:?-+:?$/.test(cell));
    inTable = tableStart || (inTable && row);
    const indented = /^(?: {4}|\t)/.test(line) && !!line.trim();
    indentedCode = indented && (indentedCode || !block.length);
    const heading = /^ {0,3}#{1,6}\s/.test(line);
    const skip =
      marker ||
      inTable ||
      indentedCode ||
      !line.trim() ||
      /^\s*(?:[-*_]\s*){3,}$/.test(line) ||
      /^\s*\[[^\]]+\]:\s/.test(line);
    if ((skip || newItem || heading) && block.length) {
      yield block;
      block = [];
    }
    if (skip) continue;
    const text = withoutInlineSyntax(line.replace(/^ {0,3}#{1,6}\s+/, ''));
    if (!text) continue;
    const entry = { text, line: index + 1 };
    if (heading) yield [entry];
    else block.push(entry);
  }
  if (block.length) yield block;
}

function checkFile(markdown, phrases, allowed) {
  const findings = [];
  for (const block of proseBlocks(markdown)) {
    const starts = [];
    let offset = 0;
    for (const entry of block) {
      starts.push(offset);
      offset += entry.text.length + 1;
    }
    for (const { segment, index } of sentences.segment(
      block.map((entry) => entry.text).join(' ')
    )) {
      const firstText = index + segment.length - segment.trimStart().length;
      const line = block[starts.findLastIndex((start) => start <= firstText)].line;
      const say = (rule, message) => findings.push({ line, rule, message });
      const ranges = allowed.flatMap((pattern) =>
        [...segment.matchAll(pattern)].map((match) => [match.index, match.index + match[0].length])
      );
      for (const { phrase, pattern } of phrases) {
        if (
          [...segment.matchAll(pattern)].some(
            (match) =>
              !ranges.some(
                ([from, to]) => from <= match.index && to >= match.index + match[0].length
              )
          )
        )
          say('phrase', `Review "${phrase}".`);
      }
      const count = [...words.segment(segment)].filter((word) => word.isWordLike).length;
      if (count > 25) say('sentence-length', `Sentence has ${count} words.`);
      if (segment.indexOf('—') !== segment.lastIndexOf('—'))
        say('em-dash', 'Sentence uses more than one em dash.');
      if (segment.indexOf(';') !== segment.lastIndexOf(';'))
        say('semicolon', 'Sentence uses a semicolon chain.');
    }
  }
  return findings;
}

function run(args) {
  if (args.length === 1 && args[0] === '--help') {
    console.log(usage);
    return;
  }
  const options = readOptions(args);
  const phrases = readRules(readFileSync(options.principles, 'utf8')).map((phrase) => ({
    phrase,
    pattern: phrasePattern(phrase),
  }));
  const allowed = readTerms(readFileSync(options.terminology, 'utf8')).map(phrasePattern);
  for (const file of options.files) {
    for (const { line, rule, message } of checkFile(readFileSync(file, 'utf8'), phrases, allowed)) {
      console.log(`${file}:${line}: warning [${rule}] ${message}`);
    }
  }
}

try {
  run(process.argv.slice(2));
} catch (error) {
  console.error(`${error.message}\n${usage}`);
  process.exitCode = 1;
}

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
    for (const { segment, index } of sentences.segment(paragraph)) {
      const firstText = index + segment.length - segment.trimStart().length;
      const { line } = block[starts.findLastIndex((start) => start <= firstText)];
      yield { text: segment, line };
    }
  }
}

function allowedRanges(text, patterns) {
  return patterns.flatMap((pattern) =>
    [...text.matchAll(pattern)].map((match) => [match.index, match.index + match[0].length])
  );
}

function hasUnapprovedMatch(text, pattern, ranges) {
  for (const match of text.matchAll(pattern)) {
    const end = match.index + match[0].length;
    if (!ranges.some(([from, to]) => from <= match.index && to >= end)) return true;
  }
  return false;
}

function* sentenceWarnings(text, phrases, allowed) {
  const ranges = allowedRanges(text, allowed);
  for (const { phrase, pattern } of phrases) {
    if (hasUnapprovedMatch(text, pattern, ranges)) yield ['phrase', `Review "${phrase}".`];
  }

  const count = [...words.segment(text)].filter((word) => word.isWordLike).length;
  if (count > 25) yield ['sentence-length', `Sentence has ${count} words.`];
  if (text.indexOf('—') !== text.lastIndexOf('—'))
    yield ['em-dash', 'Sentence uses more than one em dash.'];
  if (text.indexOf(';') !== text.lastIndexOf(';'))
    yield ['semicolon', 'Sentence uses a semicolon chain.'];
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
    for (const { text, line } of proseSentences(readFileSync(file, 'utf8'))) {
      for (const [rule, message] of sentenceWarnings(text, phrases, allowed)) {
        console.log(`${file}:${line}: warning [${rule}] ${message}`);
      }
    }
  }
}

try {
  run(process.argv.slice(2));
} catch (error) {
  console.error(`${error.message}\n${usage}`);
  process.exitCode = 1;
}

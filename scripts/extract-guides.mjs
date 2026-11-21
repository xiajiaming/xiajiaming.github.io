#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

function decodeHtml(str) {
  return str
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function getAttr(tagAttrs, name) {
  const re = new RegExp(`\\b${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, 'i');
  const m = tagAttrs.match(re);
  return m ? (m[2] ?? m[3] ?? '').trim() : '';
}

export function extractGuidesFromHtml(html) {
  const guides = [];
  const sectionRegex = /<section\b([^>]*\bdata-section\s*=\s*["']([^"']+)["'][^>]*)>([\s\S]*?)<\/section>/gi;

  let secMatch;
  while ((secMatch = sectionRegex.exec(html)) !== null) {
    const category = secMatch[2].trim();
    const sectionBody = secMatch[3];
    const cardRegex = /<a\b([^>]*\bclass\s*=\s*["'][^"']*\bcard\b[^"']*["'][^>]*)>([\s\S]*?)<\/a>/gi;

    let cardMatch;
    while ((cardMatch = cardRegex.exec(sectionBody)) !== null) {
      const attrs = cardMatch[1];
      const inner = cardMatch[2];
      const href = getAttr(attrs, 'href');
      if (!href) continue;

      const slugMatch = href.match(/\/([^/]+)\.html$/i);
      const slug = slugMatch ? slugMatch[1] : href.replace(/^\.\//, '').replace(/\.html$/i, '');

      const keywords = getAttr(attrs, 'data-keywords');
      const typeMatch = inner.match(/<p\b[^>]*\bclass\s*=\s*["'][^"']*\bcard-type\b[^"']*["'][^>]*>([\s\S]*?)<\/p>/i);
      const titleMatch = inner.match(/<h3\b[^>]*>([\s\S]*?)<\/h3>/i);
      const descMatch = inner.match(/<p\b[^>]*\bclass\s*=\s*["'][^"']*\bdesc\b[^"']*["'][^>]*>([\s\S]*?)<\/p>/i);
      const prereqMatch = inner.match(/<p\b[^>]*\bclass\s*=\s*["'][^"']*\bprereq\b[^"']*["'][^>]*>([\s\S]*?)<\/p>/i);
      const timeMatch = inner.match(/<time\b[^>]*\bdatetime\s*=\s*["']([^"']+)["'][^>]*>/i);

      const title = titleMatch ? decodeHtml(titleMatch[1]) : '';
      if (!title) continue;

      const prereqRaw = prereqMatch ? decodeHtml(prereqMatch[1]) : '';
      const prereq = prereqRaw.replace(/^开始前[：:]\s*/, '');

      guides.push({
        slug,
        category,
        type: typeMatch ? decodeHtml(typeMatch[1]) : '',
        title,
        description: descMatch ? decodeHtml(descMatch[1]) : '',
        prereq,
        keywords,
        path: href,
        updatedAt: timeMatch ? timeMatch[1].trim() : null,
      });
    }
  }

  return guides;
}

function isMainModule() {
  if (!process.argv[1]) return false;
  return path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
}

if (isMainModule()) {
  const inputPath = process.argv[2] || 'index.html';
  const outputPath = process.argv[3] || 'guides-index.json';
  const html = fs.readFileSync(inputPath, 'utf8');
  const guides = extractGuidesFromHtml(html);

  if (guides.length === 0) {
    console.error(`No guides found in ${inputPath}`);
    process.exit(1);
  }

  const output = {
    generatedAt: new Date().toISOString(),
    count: guides.length,
    guides,
  };
  fs.writeFileSync(outputPath, `${JSON.stringify(output, null, 2)}\n`, 'utf8');
  console.log(`Extracted ${guides.length} guides -> ${outputPath}`);
}

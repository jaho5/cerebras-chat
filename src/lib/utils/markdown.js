/**
 * Markdown Utility Module
 * Uses remark/rehype pipeline with GFM and math support
 */

import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import remarkRehype from 'remark-rehype';
import rehypeRaw from 'rehype-raw';
import rehypeKatex from 'rehype-katex';
import rehypeStringify from 'rehype-stringify';
import 'katex/dist/katex.min.css';

/**
 * Create unified processor for markdown → HTML with GFM and math
 */
const processor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkMath)
  .use(remarkRehype, { allowDangerousHtml: true })
  .use(rehypeRaw)
  .use(rehypeKatex)
  .use(rehypeStringify);

/**
 * Preprocesses content to convert LaTeX bracket/parenthesis notation to dollar notation
 * Converts \(...\) → $...$ and \[...\] → $$...$$
 * @param {string} content - Raw content with potential LaTeX notation
 * @returns {string} Content with normalized dollar notation
 */
function normalizeLatexDelimiters(content) {
  // Convert \( ... \) to $ ... $
  // In replacement: $$ = one literal $, $1 = capture group
  content = content.replace(/\\\((.+?)\\\)/g, '$$$1$$');

  // Convert \[ ... \] to $$ ... $$
  // In replacement: $$$$ = two literal $, $1 = capture group
  content = content.replace(/\\\[(.+?)\\\]/gs, '$$$$$1$$$$');

  return content;
}

/**
 * Renders markdown content with LaTeX math support
 * Supports: $...$ (inline), $$...$$ (block)
 * Also converts \(...\) and \[...\] to dollar notation automatically
 * @param {string} content - Markdown content with optional LaTeX
 * @returns {string} HTML string
 */
export async function renderMarkdown(content) {
  try {
    // Normalize LaTeX delimiters before processing
    const normalizedContent = normalizeLatexDelimiters(content);
    const result = await processor.process(normalizedContent);
    return String(result);
  } catch (e) {
    console.error('[Markdown] Render error:', e);
    return `<p>${content}</p>`;
  }
}

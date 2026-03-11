import { readFileSync, writeFileSync } from 'fs';
import { parseHtmlBookmarks, htmlToBookmarkHub } from './html-parser.js';
import { bookmarkHubToHtml, bookmarkHubToHtmlRoot } from './json-to-html.js';
import { BookmarkHubRoot, HtmlBookmarkRoot } from './types.js';

export * from './types.js';
export { parseHtmlBookmarks, htmlToBookmarkHub } from './html-parser.js';
export { bookmarkHubToHtml, bookmarkHubToHtmlRoot } from './json-to-html.js';

/**
 * 将 HTML 书签文件转换为 BookmarkHub JSON
 */
export function convertHtmlFileToJson(htmlFilePath: string, outputPath?: string): BookmarkHubRoot {
  const htmlContent = readFileSync(htmlFilePath, 'utf-8');
  const htmlRoot = parseHtmlBookmarks(htmlContent);
  const bookmarkHub = htmlToBookmarkHub(htmlRoot);

  if (outputPath) {
    writeFileSync(outputPath, JSON.stringify(bookmarkHub, null, 2), 'utf-8');
  }

  return bookmarkHub;
}

/**
 * 将 BookmarkHub JSON 文件转换为 HTML 书签
 */
export function convertJsonFileToHtml(jsonFilePath: string, outputPath?: string): string {
  const jsonContent = readFileSync(jsonFilePath, 'utf-8');
  const bookmarkHub: BookmarkHubRoot = JSON.parse(jsonContent);
  const html = bookmarkHubToHtml(bookmarkHub);

  if (outputPath) {
    writeFileSync(outputPath, html, 'utf-8');
  }

  return html;
}

/**
 * 将 BookmarkHub JSON 对象转换为 HTML 书签
 */
export function convertJsonToHtml(bookmarkHub: BookmarkHubRoot, outputPath?: string): string {
  const html = bookmarkHubToHtml(bookmarkHub);

  if (outputPath) {
    writeFileSync(outputPath, html, 'utf-8');
  }

  return html;
}

/**
 * 将 HTML 内容转换为 BookmarkHub JSON 对象
 */
export function convertHtmlToJson(htmlContent: string, outputPath?: string): BookmarkHubRoot {
  const htmlRoot = parseHtmlBookmarks(htmlContent);
  const bookmarkHub = htmlToBookmarkHub(htmlRoot);

  if (outputPath) {
    writeFileSync(outputPath, JSON.stringify(bookmarkHub, null, 2), 'utf-8');
  }

  return bookmarkHub;
}

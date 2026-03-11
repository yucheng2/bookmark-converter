#!/usr/bin/env node

import { readFileSync, writeFileSync } from 'fs';
import { resolve } from 'path';
import { parseHtmlBookmarks, htmlToBookmarkHub } from './html-parser.js';
import { bookmarkHubToHtml } from './json-to-html.js';

function showHelp(): void {
  console.log(`
书签格式转换器 - Bookmark Converter

用法:
  npx bookmark-converter <command> [options]

命令:
  html2json <input> [output]  将 HTML 书签文件转换为 BookmarkHub JSON
  json2html <input> [output]  将 BookmarkHub JSON 文件转换为 HTML 书签

选项:
  -h, --help                  显示帮助信息
  -v, --version               显示版本号

示例:
  npx bookmark-converter html2json bookmarks.html output.json
  npx bookmark-converter json2html bookmarks.json output.html
`);
}

function showVersion(): void {
  console.log('bookmark-converter v1.0.0');
}

function convertHtmlToJson(inputPath: string, outputPath?: string): void {
  try {
    const htmlContent = readFileSync(resolve(inputPath), 'utf-8');
    const htmlRoot = parseHtmlBookmarks(htmlContent);
    const bookmarkHub = htmlToBookmarkHub(htmlRoot);
    const jsonOutput = JSON.stringify(bookmarkHub, null, 2);

    if (outputPath) {
      writeFileSync(resolve(outputPath), jsonOutput, 'utf-8');
      console.log(`✅ 转换成功！已保存到: ${outputPath}`);
    } else {
      console.log(jsonOutput);
    }
  } catch (error) {
    console.error('❌ 转换失败:', error instanceof Error ? error.message : error);
    process.exit(1);
  }
}

function convertJsonToHtml(inputPath: string, outputPath?: string): void {
  try {
    const jsonContent = readFileSync(resolve(inputPath), 'utf-8');
    const bookmarkHub = JSON.parse(jsonContent);
    const htmlOutput = bookmarkHubToHtml(bookmarkHub);

    if (outputPath) {
      writeFileSync(resolve(outputPath), htmlOutput, 'utf-8');
      console.log(`✅ 转换成功！已保存到: ${outputPath}`);
    } else {
      console.log(htmlOutput);
    }
  } catch (error) {
    console.error('❌ 转换失败:', error instanceof Error ? error.message : error);
    process.exit(1);
  }
}

function main(): void {
  const args = process.argv.slice(2);

  if (args.length === 0 || args.includes('-h') || args.includes('--help')) {
    showHelp();
    return;
  }

  if (args.includes('-v') || args.includes('--version')) {
    showVersion();
    return;
  }

  const command = args[0];
  const inputPath = args[1];
  const outputPath = args[2];

  if (!inputPath) {
    console.error('❌ 错误: 请提供输入文件路径');
    showHelp();
    process.exit(1);
  }

  switch (command) {
    case 'html2json':
      convertHtmlToJson(inputPath, outputPath);
      break;
    case 'json2html':
      convertJsonToHtml(inputPath, outputPath);
      break;
    default:
      console.error(`❌ 错误: 未知命令 "${command}"`);
      showHelp();
      process.exit(1);
  }
}

main();

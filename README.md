# Bookmark Converter

书签格式转换器 - 专为 Safari 与 BookmarkHub 扩展服务

## 关于 BookmarkHub

[BookmarkHub](https://github.com/dudor/BookmarkHub/) 是一个浏览器插件，可以在不同浏览器之间同步书签。它使用 GitHub 的 Gist 记录来存储浏览器书签，安全可靠。

> ⚠️ 注意：BookmarkHub 不支持 Safari 浏览器，因为 Safari 不开放书签相关接口。

## 功能

- 📖 **HTML → JSON**: 将 Safari 导出的 HTML 书签文件转换为 BookmarkHub JSON 格式
- 🔄 **JSON → HTML**: 将 BookmarkHub JSON 格式转换回标准 HTML 书签格式
- 🌳 **保持层级**: 完整保留书签的文件夹层级结构

## 安装

```bash
npm install
npm run build
```

## 使用方法

### 命令行工具

```bash
# HTML 转 JSON
npx bookmark-converter html2json bookmarks.html output.json

# JSON 转 HTML
npx bookmark-converter json2html bookmarks.json output.html
```

### Safari 与 BookmarkHub 同步流程

#### 从 Safari 导出到 BookmarkHub

1. **在 Safari 中导出书签**：
   - 打开 Safari → 文件 → 导出书签...
   - 保存为 HTML 文件（如 `safari-bookmarks.html`）

2. **转换为 BookmarkHub JSON 格式**：
   ```bash
   npx bookmark-converter html2json safari-bookmarks.html bookmarkhub.json
   ```

3. **上传到 GitHub Gist**：
   - 登录 GitHub，打开你的 Gist
   - 编辑 Gist，将生成的 `bookmarkhub.json` 内容复制粘贴进去并保存

#### 从 BookmarkHub 导入到 Safari

1. **从 GitHub Gist 下载 JSON**：
   - 登录 GitHub，打开你的 Gist
   - 复制 Gist 中的 JSON 内容到本地文件（如 `bookmarkhub.json`）

2. **转换为 Safari 支持的 HTML 格式**：
   ```bash
   npx bookmark-converter json2html bookmarkhub.json safari-bookmarks.html
   ```

3. **在 Safari 中导入书签**：
   - 打开 Safari → 文件 → 导入自 → 书签 HTML 文件...
   - 选择生成的 `safari-bookmarks.html` 文件

### 编程接口

```typescript
import {
  convertHtmlFileToJson,
  convertJsonFileToHtml,
  convertHtmlToJson,
  convertJsonToHtml
} from 'bookmark-converter';

// 文件转换
const bookmarkHub = convertHtmlFileToJson('bookmarks.html', 'output.json');
const html = convertJsonFileToHtml('bookmarks.json', 'output.html');

// 内容转换
import { readFileSync } from 'fs';

const htmlContent = readFileSync('bookmarks.html', 'utf-8');
const jsonResult = convertHtmlToJson(htmlContent);

const jsonContent = JSON.parse(readFileSync('bookmarks.json', 'utf-8'));
const htmlResult = convertJsonToHtml(jsonContent);
```

## 数据格式

### HTML 书签格式 (Netscape Bookmark Format)

```html
<!DOCTYPE NETSCAPE-Bookmark-file-1>
<HTML>
<META HTTP-EQUIV="Content-Type" CONTENT="text/html; charset=UTF-8">
<TITLE>Bookmarks</TITLE>
<H1>Bookmarks</H1>
<DL><p>
  <DT><H3>文件夹名称</H3>
  <DL><p>
    <DT><A HREF="https://example.com">链接标题</A>
  </DL><p>
</DL><p>
</HTML>
```

### BookmarkHub JSON 格式

```json
{
  "browser": "Mozilla/5.0 ...",
  "version": "0.0.4",
  "createDate": 1773213124839,
  "bookmarks": [
    {
      "title": "MenuFolder",
      "children": [
        {
          "title": "文件夹名称",
          "children": [
            {
              "title": "链接标题",
              "url": "https://example.com"
            }
          ]
        }
      ]
    }
  ]
}
```

## 项目结构

```
bookmark-converter/
├── src/
│   ├── types.ts          # 类型定义
│   ├── html-parser.ts    # HTML 解析器
│   ├── json-to-html.ts   # JSON 转 HTML
│   ├── index.ts          # 主入口
│   └── cli.ts            # 命令行工具
├── dist/                 # 编译输出
├── package.json
├── tsconfig.json
└── README.md
```

## 许可证

MIT

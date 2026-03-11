import { BookmarkHubItem, BookmarkHubRoot, HtmlBookmarkItem, HtmlBookmarkRoot } from './types.js';

/**
 * 将 BookmarkHub JSON 转换为 HTML 书签格式
 */
export function bookmarkHubToHtml(bookmarkHub: BookmarkHubRoot): string {
  const timestamp = Math.floor(Date.now() / 1000);

  function generateBookmarkHtml(item: BookmarkHubItem, indent: string): string {
    const nextIndent = indent + '\t';

    // 如果是文件夹（有 children）
    if (item.children && item.children.length > 0) {
      let html = `${indent}<DT><H3 ADD_DATE="${timestamp}" LAST_MODIFIED="${timestamp}">${escapeHtml(item.title)}</H3>\n`;
      html += `${indent}<DL><p>\n`;

      for (const child of item.children) {
        html += generateBookmarkHtml(child, nextIndent);
      }

      html += `${indent}</DL><p>\n`;
      return html;
    }

    // 如果是链接
    if (item.url) {
      return `${indent}<DT><A HREF="${escapeHtml(item.url)}" ADD_DATE="${timestamp}">${escapeHtml(item.title)}</A>\n`;
    }

    // 空文件夹或特殊情况
    return `${indent}<DT><H3 ADD_DATE="${timestamp}" LAST_MODIFIED="${timestamp}">${escapeHtml(item.title)}</H3>\n`;
  }

  // 收集所有书签项
  let allBookmarks: HtmlBookmarkItem[] = [];

  for (const rootItem of bookmarkHub.bookmarks) {
    if (rootItem.children) {
      for (const child of rootItem.children) {
        allBookmarks.push(convertToHtmlBookmarkItem(child));
      }
    }
  }

  // 生成 HTML 内容
  let html = `<!DOCTYPE NETSCAPE-Bookmark-file-1>
<HTML>
<META HTTP-EQUIV="Content-Type" CONTENT="text/html; charset=UTF-8">
<TITLE>Bookmarks</TITLE>
<H1>Bookmarks</H1>
<DL><p>
`;

  for (const item of allBookmarks) {
    html += generateBookmarkHtml(item, '\t');
  }

  html += `</DL><p>
</HTML>`;

  return html;
}

/**
 * 将 BookmarkHubItem 转换为 HtmlBookmarkItem
 */
function convertToHtmlBookmarkItem(item: BookmarkHubItem): HtmlBookmarkItem {
  const result: HtmlBookmarkItem = {
    title: item.title
  };

  if (item.url) {
    result.url = item.url;
  }

  if (item.children && item.children.length > 0) {
    result.children = item.children.map(convertToHtmlBookmarkItem);
  }

  return result;
}

/**
 * 将 BookmarkHubRoot 转换为 HtmlBookmarkRoot
 */
export function bookmarkHubToHtmlRoot(bookmarkHub: BookmarkHubRoot): HtmlBookmarkRoot {
  const root: HtmlBookmarkRoot = {
    title: '书签',
    children: []
  };

  for (const bookmark of bookmarkHub.bookmarks) {
    if (bookmark.children) {
      for (const child of bookmark.children) {
        root.children.push(convertToHtmlBookmarkItem(child));
      }
    }
  }

  return root;
}

/**
 * 转义 HTML 特殊字符
 */
function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };

  return text.replace(/[&<>"']/g, (m) => map[m]);
}

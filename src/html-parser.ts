import { HtmlBookmarkItem, HtmlBookmarkRoot, BookmarkHubItem, BookmarkHubRoot } from './types.js';

/**
 * 解析 HTML 书签文件内容
 */
export function parseHtmlBookmarks(htmlContent: string): HtmlBookmarkRoot {
  const root: HtmlBookmarkRoot = {
    title: '书签',
    children: []
  };

  // 查找主标题
  const h1Match = htmlContent.match(/<H1>([^<]*)<\/H1>/i);
  if (h1Match) {
    root.title = h1Match[1].trim();
  }

  // 找到第一个 <DL> 标签的位置
  const firstDLMatch = htmlContent.match(/<DL>\s*<p>/i);
  if (!firstDLMatch) {
    // 尝试没有 <p> 的情况
    const simpleDL = htmlContent.indexOf('<DL>');
    if (simpleDL !== -1) {
      const items = parseDLContent(htmlContent, simpleDL + 4);
      root.children = items;
    }
    return root;
  }

  const startIndex = htmlContent.indexOf(firstDLMatch[0]) + firstDLMatch[0].length;
  const items = parseDLContent(htmlContent, startIndex);
  root.children = items;

  return root;
}

/**
 * 解析 DL 内容，返回书签项列表
 */
function parseDLContent(content: string, startIndex: number): HtmlBookmarkItem[] {
  const items: HtmlBookmarkItem[] = [];
  let i = startIndex;

  while (i < content.length) {
    // 查找下一个 DT 标签
    const dtIndex = content.indexOf('<DT>', i);
    if (dtIndex === -1) break;

    // 检查是否在当前的 DL 范围内
    const nextDLClose = content.indexOf('</DL>', i);
    if (nextDLClose !== -1 && dtIndex > nextDLClose) {
      break;
    }

    // Safari 导出格式: <DT><H3>标题</H3> 后面直接跟 <DL>
    // 或者 <DT><A HREF="...">标题</A>
    const afterDT = dtIndex + 4;

    // 检查是否是文件夹 (H3) - Safari 格式: <DT><H3>标题</H3>\n<DL>
    const h3Match = content.substring(afterDT).match(/^\s*<H3([^>]*)>([\s\S]*?)<\/H3>/i);
    if (h3Match) {
      const folderTitle = h3Match[2].trim();
      const h3End = afterDT + h3Match[0].length;
      const folder: HtmlBookmarkItem = {
        title: folderTitle,
        children: []
      };

      // 查找紧随其后的 DL 标签（可能有换行和空格）
      const afterH3 = content.substring(h3End);
      const dlMatch = afterH3.match(/^\s*<DL>\s*<p>/i);

      if (dlMatch) {
        const dlStart = h3End + dlMatch.index! + dlMatch[0].length;

        // 找到这个 DL 的结束位置
        const dlEnd = findDLEnd(content, h3End + dlMatch.index!);
        if (dlEnd !== -1) {
          folder.children = parseDLContent(content, dlStart);
          i = dlEnd + 6; // 跳过 </DL><p> 或 </DL>
        } else {
          i = h3End;
        }
      } else {
        i = h3End;
      }

      items.push(folder);
      continue;
    }

    // 检查是否是链接 (A) - 格式: <DT><A HREF="...">标题</A>
    const aMatch = content.substring(afterDT).match(/^\s*<A\s+([^>]*)>([\s\S]*?)<\/A>/i);
    if (aMatch) {
      const attrs = parseAttributes(aMatch[1]);
      const title = aMatch[2].trim();
      const aEnd = afterDT + aMatch[0].length;

      const bookmark: HtmlBookmarkItem = {
        title,
        url: attrs.HREF || ''
      };

      if (attrs.ADD_DATE) bookmark.addDate = attrs.ADD_DATE;
      if (attrs.LAST_MODIFIED) bookmark.lastModified = attrs.LAST_MODIFIED;
      if (attrs.ICON) bookmark.icon = attrs.ICON;

      items.push(bookmark);
      i = aEnd;
      continue;
    }

    // 无法识别的格式，跳过
    i = afterDT;
  }

  return items;
}

/**
 * 找到 DL 标签的结束位置（处理嵌套）
 */
function findDLEnd(content: string, startIndex: number): number {
  const dlOpen = content.indexOf('<DL>', startIndex);
  if (dlOpen === -1) return -1;

  let depth = 1;
  let i = dlOpen + 4;

  while (i < content.length && depth > 0) {
    const openDL = content.indexOf('<DL>', i);
    const closeDL = content.indexOf('</DL>', i);

    if (closeDL === -1) return -1;

    if (openDL !== -1 && openDL < closeDL) {
      depth++;
      i = openDL + 4;
    } else {
      depth--;
      if (depth === 0) {
        return closeDL;
      }
      i = closeDL + 6;
    }
  }

  return -1;
}

/**
 * 解析 HTML 属性
 */
function parseAttributes(attrString: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  // 匹配 HREF="..." 或 HREF='...' 格式的属性
  const regex = /(\w+)=["']([^"']*)["']/g;
  let match;

  while ((match = regex.exec(attrString)) !== null) {
    attrs[match[1].toUpperCase()] = match[2];
  }

  return attrs;
}

/**
 * 将 HTML 书签转换为 BookmarkHub JSON 格式
 */
export function htmlToBookmarkHub(
  htmlRoot: HtmlBookmarkRoot,
  browser: string = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'
): BookmarkHubRoot {
  function convertItem(item: HtmlBookmarkItem): BookmarkHubItem {
    const result: BookmarkHubItem = {
      title: item.title
    };

    if (item.url) {
      result.url = item.url;
    }

    if (item.children && item.children.length > 0) {
      result.children = item.children.map(convertItem);
    }

    return result;
  }

  return {
    browser,
    version: '0.0.4',
    createDate: Date.now(),
    bookmarks: [
      {
        title: 'MenuFolder',
        children: htmlRoot.children.map(convertItem)
      }
    ]
  };
}

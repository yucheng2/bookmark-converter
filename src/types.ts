// BookmarkHub JSON 类型定义

export interface BookmarkHubItem {
  title: string;
  url?: string;
  children?: BookmarkHubItem[];
}

export interface BookmarkHubRoot {
  browser: string;
  version: string;
  createDate: number;
  bookmarks: BookmarkHubItem[];
}

// HTML 书签类型定义

export interface HtmlBookmarkItem {
  title: string;
  url?: string;
  children?: HtmlBookmarkItem[];
  addDate?: string;
  lastModified?: string;
  icon?: string;
}

export interface HtmlBookmarkRoot {
  title: string;
  children: HtmlBookmarkItem[];
}

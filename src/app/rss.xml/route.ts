import { Feed } from "feed";
import { getAllPosts } from "@/lib/content";

const SITE_URL = "https://yfanspace.com";

export async function GET() {
  const feed = new Feed({
    title: "yfanspace — 博客",
    description: "叶以翔的个人博客，分享全栈开发、游戏开发与图形学的思考和实践。",
    id: SITE_URL,
    link: SITE_URL,
    language: "zh-CN",
    copyright: `© ${new Date().getFullYear()} 叶以翔. All rights reserved.`,
    feedLinks: {
      rss2: `${SITE_URL}/rss.xml`,
    },
    author: {
      name: "叶以翔",
      link: SITE_URL,
    },
  });

  for (const post of getAllPosts()) {
    feed.addItem({
      title: post.title,
      id: `${SITE_URL}${post.permalink}`,
      link: `${SITE_URL}${post.permalink}`,
      description: post.description ?? "",
      date: new Date(post.date),
    });
  }

  return new Response(feed.rss2(), {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
    },
  });
}

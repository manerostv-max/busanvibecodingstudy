import { desc, eq } from "drizzle-orm";
import { getChatGPTUser } from "@/app/chatgpt-auth";
import { normalizeFontSize, normalizeImageUrl, normalizeLink, sanitizeRichContent } from "@/app/content-utils";
import { getDb } from "@/db";
import { posts } from "@/db/schema";

function routeError(error: unknown) {
  const message = error instanceof Error ? error.message : "Unexpected error";
  if (message.includes("no such table") || message.includes("posts")) {
    return "게시판 데이터베이스가 아직 준비되지 않았습니다. 잠시 후 다시 시도해 주세요.";
  }
  return message;
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const noticeOnly = url.searchParams.get("notice") === "1";
    const requestedLimit = Number(url.searchParams.get("limit") ?? "30");
    const limit = Number.isFinite(requestedLimit)
      ? Math.min(Math.max(Math.floor(requestedLimit), 1), 100)
      : 30;
    const db = getDb();
    const rows = noticeOnly
      ? await db.select().from(posts).where(eq(posts.isNotice, 1)).orderBy(desc(posts.createdAt), desc(posts.id)).limit(limit)
      : await db.select().from(posts).orderBy(desc(posts.createdAt), desc(posts.id)).limit(limit);

    return Response.json({ posts: rows });
  } catch (error) {
    return Response.json({ error: routeError(error), posts: [] }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as {
      title?: string;
      content?: string;
      author?: string;
      category?: string;
      isNotice?: boolean;
      contentFormat?: string;
      fontSize?: number;
      imageUrl?: string;
      linkUrl?: string;
      linkText?: string;
    };
    const title = payload.title?.trim() ?? "";
    const contentFormat = payload.contentFormat === "html" ? "html" : "plain";
    const rawContent = payload.content?.trim() ?? "";
    const content = contentFormat === "html" ? sanitizeRichContent(rawContent) : rawContent;
    const category = payload.category?.trim() || "자유글";
    const linkUrl = normalizeLink(payload.linkUrl);
    const rawLink = payload.linkUrl?.trim() ?? "";
    const user = await getChatGPTUser();

    if (!title) return Response.json({ error: "제목을 입력해 주세요." }, { status: 400 });
    if (!content) return Response.json({ error: "내용을 입력해 주세요." }, { status: 400 });
    if (title.length > 100) return Response.json({ error: "제목은 100자 이내로 입력해 주세요." }, { status: 400 });
    if (content.length > 5000) return Response.json({ error: "내용은 5,000자 이내로 입력해 주세요." }, { status: 400 });
    if (rawLink && !linkUrl) return Response.json({ error: "http:// 또는 https://로 시작하는 링크를 입력해 주세요." }, { status: 400 });

    const author = (user?.displayName || payload.author?.trim() || "익명").slice(0, 40);
    const isNotice = user && payload.isNotice ? 1 : 0;
    const imageUrl = normalizeImageUrl(payload.imageUrl);
    const db = getDb();
    const [post] = await db.insert(posts).values({ title, content, contentFormat, fontSize: normalizeFontSize(payload.fontSize), imageUrl: imageUrl || null, linkUrl: linkUrl || null, linkText: linkUrl ? (payload.linkText?.trim() || linkUrl).slice(0, 120) : null, author, category, isNotice }).returning();

    return Response.json({ post }, { status: 201 });
  } catch (error) {
    return Response.json({ error: routeError(error) }, { status: 500 });
  }
}

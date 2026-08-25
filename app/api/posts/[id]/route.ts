import { eq } from "drizzle-orm";
import { getChatGPTUser } from "@/app/chatgpt-auth";
import { normalizeFontSize, normalizeImageUrl, normalizeLink, sanitizeRichContent } from "@/app/content-utils";
import { getDb } from "@/db";
import { posts } from "@/db/schema";

type PostPayload = {
  title?: string;
  content?: string;
  category?: string;
  isNotice?: boolean;
  contentFormat?: string;
  fontSize?: number;
  imageUrl?: string;
  linkUrl?: string;
  linkText?: string;
};

function getId(value: string) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function cleanPost(payload: PostPayload) {
  const title = payload.title?.trim() ?? "";
  const contentFormat = payload.contentFormat === "html" ? "html" : "plain";
  const rawContent = payload.content?.trim() ?? "";
  const content = contentFormat === "html" ? sanitizeRichContent(rawContent) : rawContent;
  const category = payload.category?.trim() || "자유글";

  if (!title) return { error: "제목을 입력해 주세요." } as const;
  if (!content) return { error: "내용을 입력해 주세요." } as const;
  if (title.length > 100) return { error: "제목은 100자 이내로 입력해 주세요." } as const;
  if (content.length > 5000) return { error: "내용은 5,000자 이내로 입력해 주세요." } as const;

  const post: { title: string; content: string; category: string; isNotice: number; contentFormat?: string; fontSize?: number; imageUrl?: string | null; linkUrl?: string | null; linkText?: string | null } = { title, content, category, isNotice: payload.isNotice ? 1 : 0 };
  if (payload.contentFormat !== undefined) {
    post.contentFormat = contentFormat;
    post.fontSize = normalizeFontSize(payload.fontSize);
  }
  if (payload.imageUrl !== undefined) post.imageUrl = normalizeImageUrl(payload.imageUrl) || null;
  if (payload.linkUrl !== undefined) {
    const linkUrl = normalizeLink(payload.linkUrl);
    if (payload.linkUrl.trim() && !linkUrl) return { error: "http:// 또는 https://로 시작하는 링크를 입력해 주세요." } as const;
    post.linkUrl = linkUrl || null;
    post.linkText = linkUrl ? (payload.linkText?.trim() || linkUrl).slice(0, 120) : null;
  }
  return { post } as const;
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getChatGPTUser();
  if (!user) return Response.json({ error: "관리자 로그인이 필요합니다." }, { status: 401 });

  const id = getId((await context.params).id);
  if (!id) return Response.json({ error: "잘못된 게시글입니다." }, { status: 400 });

  try {
    const result = cleanPost((await request.json()) as PostPayload);
    if ("error" in result) return Response.json(result, { status: 400 });

    const db = getDb();
    const [post] = await db.update(posts).set({ ...result.post, updatedAt: new Date().toISOString() }).where(eq(posts.id, id)).returning();
    if (!post) return Response.json({ error: "게시글을 찾을 수 없습니다." }, { status: 404 });
    return Response.json({ post });
  } catch (error) {
    const message = error instanceof Error ? error.message : "게시글을 수정하지 못했습니다.";
    return Response.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getChatGPTUser();
  if (!user) return Response.json({ error: "관리자 로그인이 필요합니다." }, { status: 401 });

  const id = getId((await context.params).id);
  if (!id) return Response.json({ error: "잘못된 게시글입니다." }, { status: 400 });

  try {
    const db = getDb();
    await db.delete(posts).where(eq(posts.id, id));
    return Response.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "게시글을 삭제하지 못했습니다.";
    return Response.json({ error: message }, { status: 500 });
  }
}

import { eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { posts } from "@/db/schema";

export async function POST(_request: Request, context: { params: Promise<{ id: string }> }) {
  const id = Number((await context.params).id);
  if (!Number.isInteger(id) || id < 1) return Response.json({ error: "잘못된 게시글입니다." }, { status: 400 });

  try {
    const db = getDb();
    const [post] = await db.update(posts).set({ views: sql`${posts.views} + 1` }).where(eq(posts.id, id)).returning({ views: posts.views });
    if (!post) return Response.json({ error: "게시글을 찾을 수 없습니다." }, { status: 404 });
    return Response.json({ views: post.views });
  } catch (error) {
    const message = error instanceof Error ? error.message : "조회수를 저장하지 못했습니다.";
    return Response.json({ error: message }, { status: 500 });
  }
}

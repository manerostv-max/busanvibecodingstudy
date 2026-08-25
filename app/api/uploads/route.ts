import { env } from "cloudflare:workers";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) return Response.json({ error: "사진 파일을 선택해 주세요." }, { status: 400 });
    if (!file.type.startsWith("image/")) return Response.json({ error: "이미지 파일만 첨부할 수 있습니다." }, { status: 400 });
    if (file.size > MAX_IMAGE_SIZE) return Response.json({ error: "사진은 5MB 이하로 첨부해 주세요." }, { status: 400 });

    const extension = file.type.split("/")[1]?.replace(/[^a-z0-9]/gi, "") || "jpg";
    const key = `board/${crypto.randomUUID()}.${extension}`;
    await env.BUCKET.put(key, file.stream(), {
      httpMetadata: {
        contentType: file.type,
        cacheControl: "public, max-age=31536000, immutable",
      },
    });

    return Response.json({ url: `/api/uploads?key=${encodeURIComponent(key)}` }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "사진을 업로드하지 못했습니다.";
    return Response.json({ error: message }, { status: 500 });
  }
}

export async function GET(request: Request) {
  const key = new URL(request.url).searchParams.get("key");
  if (!key || !key.startsWith("board/")) return Response.json({ error: "잘못된 이미지 주소입니다." }, { status: 400 });

  const object = await env.BUCKET.get(key);
  if (!object) return new Response("Image not found", { status: 404 });

  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set("etag", object.httpEtag);
  headers.set("cache-control", "public, max-age=31536000, immutable");
  return new Response(object.body, { headers });
}

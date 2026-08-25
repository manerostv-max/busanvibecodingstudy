import { eq } from "drizzle-orm";
import { getChatGPTUser } from "@/app/chatgpt-auth";
import { getDb } from "@/db";
import { schedules } from "@/db/schema";

type SchedulePayload = {
  date?: string;
  day?: string;
  time?: string;
  title?: string;
  place?: string;
  detail?: string;
  tone?: string;
  sortOrder?: number;
};

function getId(value: string) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function cleanSchedule(payload: SchedulePayload) {
  const schedule = {
    date: payload.date?.trim() ?? "",
    day: payload.day?.trim() ?? "",
    time: payload.time?.trim() ?? "",
    title: payload.title?.trim() ?? "",
    place: payload.place?.trim() ?? "",
    detail: payload.detail?.trim() ?? "",
    tone: payload.tone === "mint" ? "mint" : "blue",
    sortOrder: Number.isFinite(Number(payload.sortOrder)) ? Math.max(0, Math.floor(Number(payload.sortOrder))) : 0,
  };

  if (!schedule.date || !schedule.day || !schedule.time || !schedule.title || !schedule.place) {
    return { error: "날짜, 요일, 시간, 제목, 장소를 모두 입력해 주세요." } as const;
  }
  if (schedule.title.length > 100) return { error: "일정 제목은 100자 이내로 입력해 주세요." } as const;
  if (schedule.detail.length > 300) return { error: "일정 설명은 300자 이내로 입력해 주세요." } as const;

  return { schedule } as const;
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getChatGPTUser();
  if (!user) return Response.json({ error: "관리자 로그인이 필요합니다." }, { status: 401 });

  const id = getId((await context.params).id);
  if (!id) return Response.json({ error: "잘못된 일정입니다." }, { status: 400 });

  try {
    const result = cleanSchedule((await request.json()) as SchedulePayload);
    if ("error" in result) return Response.json(result, { status: 400 });

    const db = getDb();
    const [schedule] = await db.update(schedules).set({ ...result.schedule, updatedAt: new Date().toISOString() }).where(eq(schedules.id, id)).returning();
    if (!schedule) return Response.json({ error: "일정을 찾을 수 없습니다." }, { status: 404 });
    return Response.json({ schedule });
  } catch (error) {
    const message = error instanceof Error ? error.message : "일정을 수정하지 못했습니다.";
    return Response.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getChatGPTUser();
  if (!user) return Response.json({ error: "관리자 로그인이 필요합니다." }, { status: 401 });

  const id = getId((await context.params).id);
  if (!id) return Response.json({ error: "잘못된 일정입니다." }, { status: 400 });

  try {
    const db = getDb();
    await db.delete(schedules).where(eq(schedules.id, id));
    return Response.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "일정을 삭제하지 못했습니다.";
    return Response.json({ error: message }, { status: 500 });
  }
}

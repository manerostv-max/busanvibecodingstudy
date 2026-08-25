"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

type Post = {
  id: number;
  title: string;
  content: string;
  author: string;
  category: string;
  isNotice: number;
  views: number;
  likes: number;
  createdAt: string;
};

type Schedule = {
  id: number;
  date: string;
  day: string;
  time: string;
  title: string;
  place: string;
  detail: string;
  tone: "blue" | "mint";
  sortOrder: number;
};

type ScheduleForm = {
  date: string;
  day: string;
  time: string;
  title: string;
  place: string;
  detail: string;
  tone: "blue" | "mint";
  sortOrder: string;
};

const EMPTY_SCHEDULE_FORM: ScheduleForm = {
  date: "",
  day: "",
  time: "",
  title: "",
  place: "",
  detail: "",
  tone: "blue",
  sortOrder: "0",
};

export default function AdminDashboard({ displayName, email }: { displayName: string; email: string }) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [postForm, setPostForm] = useState({ title: "", content: "", category: "공지사항", isNotice: true });
  const [scheduleForm, setScheduleForm] = useState<ScheduleForm>(EMPTY_SCHEDULE_FORM);
  const [editingPostId, setEditingPostId] = useState<number | null>(null);
  const [editingScheduleId, setEditingScheduleId] = useState<number | null>(null);
  const [status, setStatus] = useState("");
  const [scheduleStatus, setScheduleStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [scheduleLoading, setScheduleLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const loadPosts = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/posts?limit=100", { cache: "no-store" });
      const payload = await response.json();
      setPosts(payload.posts ?? []);
      if (!response.ok) setStatus(payload.error ?? "게시글을 불러오지 못했습니다.");
    } catch {
      setStatus("게시글을 불러오지 못했습니다.");
    } finally {
      setLoading(false);
    }
  };

  const loadSchedules = async () => {
    setScheduleLoading(true);
    try {
      const response = await fetch("/api/schedules", { cache: "no-store" });
      const payload = await response.json();
      setSchedules(payload.schedules ?? []);
      if (!response.ok) setScheduleStatus(payload.error ?? "일정을 불러오지 못했습니다.");
    } catch {
      setScheduleStatus("일정을 불러오지 못했습니다.");
    } finally {
      setScheduleLoading(false);
    }
  };

  useEffect(() => {
    void loadPosts();
    void loadSchedules();
  }, []);

  const submitPost = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus("");
    const endpoint = editingPostId ? `/api/posts/${editingPostId}` : "/api/posts";
    const response = await fetch(endpoint, {
      method: editingPostId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(postForm),
    });
    const payload = await response.json();
    if (!response.ok) {
      setStatus(payload.error ?? "게시글을 저장하지 못했습니다.");
      return;
    }
    setPostForm({ title: "", content: "", category: "공지사항", isNotice: true });
    setEditingPostId(null);
    setStatus(editingPostId ? "게시글을 수정했습니다." : "게시글을 등록했습니다.");
    await loadPosts();
  };

  const submitSchedule = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setScheduleStatus("");
    const endpoint = editingScheduleId ? `/api/schedules/${editingScheduleId}` : "/api/schedules";
    const response = await fetch(endpoint, {
      method: editingScheduleId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...scheduleForm, sortOrder: Number(scheduleForm.sortOrder) || 0 }),
    });
    const payload = await response.json();
    if (!response.ok) {
      setScheduleStatus(payload.error ?? "일정을 저장하지 못했습니다.");
      return;
    }
    setScheduleForm({ ...EMPTY_SCHEDULE_FORM });
    setEditingScheduleId(null);
    setScheduleStatus(editingScheduleId ? "일정을 수정했습니다." : "일정을 등록했습니다.");
    await loadSchedules();
  };

  const editPost = (post: Post) => {
    setEditingPostId(post.id);
    setPostForm({ title: post.title, content: post.content, category: post.category, isNotice: Boolean(post.isNotice) });
    document.getElementById("post-editor")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const editSchedule = (schedule: Schedule) => {
    setEditingScheduleId(schedule.id);
    setScheduleForm({ date: schedule.date, day: schedule.day, time: schedule.time, title: schedule.title, place: schedule.place, detail: schedule.detail, tone: schedule.tone === "mint" ? "mint" : "blue", sortOrder: String(schedule.sortOrder ?? 0) });
    document.getElementById("schedule-editor")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const deletePost = async (id: number) => {
    if (!window.confirm("이 게시글을 삭제할까요?")) return;
    const response = await fetch(`/api/posts/${id}`, { method: "DELETE" });
    if (response.ok) {
      setPosts((current) => current.filter((post) => post.id !== id));
      if (editingPostId === id) {
        setEditingPostId(null);
        setPostForm({ title: "", content: "", category: "공지사항", isNotice: true });
      }
      setStatus("게시글을 삭제했습니다.");
    } else {
      const payload = await response.json();
      setStatus(payload.error ?? "삭제하지 못했습니다.");
    }
  };

  const deleteSchedule = async (id: number) => {
    if (!window.confirm("이 일정을 삭제할까요?")) return;
    const response = await fetch(`/api/schedules/${id}`, { method: "DELETE" });
    if (response.ok) {
      setSchedules((current) => current.filter((schedule) => schedule.id !== id));
      if (editingScheduleId === id) {
        setEditingScheduleId(null);
        setScheduleForm({ ...EMPTY_SCHEDULE_FORM });
      }
      setScheduleStatus("일정을 삭제했습니다.");
    } else {
      const payload = await response.json();
      setScheduleStatus(payload.error ?? "삭제하지 못했습니다.");
    }
  };

  const cancelPostEdit = () => {
    setEditingPostId(null);
    setPostForm({ title: "", content: "", category: "공지사항", isNotice: true });
    setStatus("");
  };

  const cancelScheduleEdit = () => {
    setEditingScheduleId(null);
    setScheduleForm({ ...EMPTY_SCHEDULE_FORM });
    setScheduleStatus("");
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const noticeCount = useMemo(() => posts.filter((post) => post.isNotice).length, [posts]);
  const totalViews = useMemo(() => posts.reduce((sum, post) => sum + (post.views ?? 0), 0), [posts]);
  const totalLikes = useMemo(() => posts.reduce((sum, post) => sum + (post.likes ?? 0), 0), [posts]);
  const sidebarItems = [
    { href: "#overview", icon: "⌂", label: "대시보드", meta: "요약" },
    { href: "#schedule-manager", icon: "◷", label: "일정 관리", meta: `${schedules.length}` },
    { href: "#post-manager", icon: "▤", label: "게시글 관리", meta: `${posts.length}` },
    { href: "/board", icon: "↗", label: "게시판 보기", meta: "공개" },
  ];

  return (
    <main className="dashboard-shell">
      <button className={`dashboard-scrim ${sidebarOpen ? "is-visible" : ""}`} type="button" onClick={() => setSidebarOpen(false)} aria-label="메뉴 닫기" />
      <aside className={`dashboard-sidebar ${sidebarOpen ? "is-open" : ""}`}>
        <a className="dashboard-brand brand" href="/" aria-label="부산바이브코딩스터디 홈"><span className="brand-mark">V</span><span><strong>부산바이브코딩스터디</strong><small>ADMIN CONTROL</small></span></a>
        <div className="sidebar-label">관리 메뉴</div>
        <nav className="sidebar-nav" aria-label="관리자 메뉴">
          {sidebarItems.map((item) => <a className={item.href === "#overview" ? "active" : ""} href={item.href} key={item.href} onClick={() => setSidebarOpen(false)}><span className="sidebar-nav-icon">{item.icon}</span><span>{item.label}</span><small>{item.meta}</small></a>)}
        </nav>
        <div className="sidebar-help"><span>✦</span><strong>오늘도 차근차근</strong><p>공지와 일정을 업데이트하면 홈페이지에 바로 표시됩니다.</p></div>
        <a className="sidebar-home-link" href="/"><span>←</span> 홈페이지로 돌아가기</a>
      </aside>

      <div className="dashboard-main">
        <header className="dashboard-header">
          <div className="dashboard-header-left"><button className="dashboard-menu-button" type="button" onClick={() => setSidebarOpen(true)} aria-label="관리자 메뉴 열기">☰</button><div className="dashboard-breadcrumb">관리자 <span>/</span> <strong>운영 대시보드</strong></div></div>
          <div className="dashboard-user"><span>{displayName}</span><small>{email}</small><a href="/">사이트 보기 ↗</a></div>
        </header>

        <div className="dashboard-content" id="overview">
          <div className="dashboard-title"><div><div className="section-kicker">CONTROL ROOM <span>—</span> 운영 현황</div><h1>모임 소식을<br /><span>관리해 보세요.</span></h1><p className="dashboard-intro">일정, 공지사항, 게시글을 이곳에서 관리하면<br className="dashboard-desktop-break" /> 홈페이지에 실시간으로 반영됩니다.</p></div><div className="dashboard-title-actions"><a className="dashboard-outline-link" href="/board">게시판 보기 ↗</a><a className="dashboard-action-link" href="#schedule-editor">+ 일정 추가</a></div></div>

          <section className="stats-grid dashboard-stats" aria-label="운영 통계"><article><span>등록 게시글</span><strong>{posts.length}</strong><small>커뮤니티에 쌓인 이야기</small></article><article><span>공지사항</span><strong>{noticeCount}</strong><small>메인에 표시되는 소식</small></article><article><span>누적 조회수</span><strong>{totalViews}</strong><small>게시글 전체 조회수</small></article><article><span>좋아요</span><strong>{totalLikes}</strong><small>회원들이 남긴 반응</small></article></section>

          <section className="dashboard-block" id="schedule-manager">
            <div className="dashboard-section-heading"><div><div className="card-eyebrow">MEETUP SCHEDULE</div><h2>모임 일정 관리</h2><p>등록한 일정은 홈페이지의 ‘다음 만남’ 영역에 바로 표시됩니다.</p></div><span className="section-count">{schedules.length}개 일정</span></div>
            <div className="dashboard-grid schedule-dashboard-grid">
              <form className="admin-write-card schedule-form-card" id="schedule-editor" onSubmit={submitSchedule}><div className="panel-heading"><div><div className="card-eyebrow">{editingScheduleId ? "EDIT SCHEDULE" : "ADD SCHEDULE"}</div><h2>{editingScheduleId ? "일정 수정" : "새 일정 등록"}</h2></div>{editingScheduleId && <button className="text-button" type="button" onClick={cancelScheduleEdit}>새 일정</button>}</div><div className="dashboard-form-grid"><label>표시 날짜<input value={scheduleForm.date} onChange={(event) => setScheduleForm({ ...scheduleForm, date: event.target.value })} placeholder="예: 08.30" maxLength={20} required /></label><label>요일<input value={scheduleForm.day} onChange={(event) => setScheduleForm({ ...scheduleForm, day: event.target.value })} placeholder="예: 일" maxLength={5} required /></label><label>시간<input value={scheduleForm.time} onChange={(event) => setScheduleForm({ ...scheduleForm, time: event.target.value })} placeholder="예: 13:00–17:00" maxLength={40} required /></label><label>표시 순서<input type="number" min="0" value={scheduleForm.sortOrder} onChange={(event) => setScheduleForm({ ...scheduleForm, sortOrder: event.target.value })} /></label></div><label>일정 제목<input value={scheduleForm.title} onChange={(event) => setScheduleForm({ ...scheduleForm, title: event.target.value })} placeholder="예: 개인 프로젝트 함께하기" maxLength={100} required /></label><label>장소<input value={scheduleForm.place} onChange={(event) => setScheduleForm({ ...scheduleForm, place: event.target.value })} placeholder="예: 헤베스라운지 · 부산진구" maxLength={160} required /></label><label>간단한 설명<textarea value={scheduleForm.detail} onChange={(event) => setScheduleForm({ ...scheduleForm, detail: event.target.value })} placeholder="홈페이지 일정 카드에 표시할 설명" maxLength={300} /></label><label>카드 색상<select value={scheduleForm.tone} onChange={(event) => setScheduleForm({ ...scheduleForm, tone: event.target.value === "mint" ? "mint" : "blue" })}><option value="blue">블루</option><option value="mint">민트</option></select></label><button className="dashboard-button primary" type="submit">{editingScheduleId ? "일정 수정하기" : "일정 등록하기"} <span>↗</span></button>{scheduleStatus && <p className="form-status" role="status">{scheduleStatus}</p>}</form>
              <section className="manage-posts-card schedule-manager-card"><div className="list-heading"><div><div className="card-eyebrow">PUBLISHED SCHEDULES</div><h2>등록된 일정</h2></div><span>홈페이지 연동</span></div>{scheduleLoading ? <div className="board-empty">일정을 불러오는 중이에요.</div> : schedules.length === 0 ? <div className="board-empty">등록된 일정이 없습니다.<br />왼쪽에서 첫 일정을 등록해 주세요.</div> : <div className="schedule-admin-list">{schedules.map((schedule) => <article className={`schedule-admin-item ${schedule.tone}`} key={schedule.id}><div className="schedule-admin-date"><strong>{schedule.date}</strong><span>{schedule.day}</span></div><div className="schedule-admin-copy"><div><span className="schedule-tone">{schedule.tone === "mint" ? "MINT" : "BLUE"}</span><span className="schedule-admin-time">{schedule.time}</span></div><h3>{schedule.title}</h3><p>{schedule.place}</p><small>{schedule.detail}</small></div><div className="manage-actions"><button className="manage-edit-button" type="button" onClick={() => editSchedule(schedule)}>수정</button><button className="manage-delete-button" type="button" onClick={() => void deleteSchedule(schedule.id)}>삭제</button></div></article>)}</div>}</section>
            </div>
          </section>

          <section className="dashboard-block" id="post-manager">
            <div className="dashboard-section-heading"><div><div className="card-eyebrow">COMMUNITY CONTENT</div><h2>게시글·공지사항 관리</h2><p>공지로 표시할 글은 메인 화면에 자동으로 노출됩니다.</p></div><button className="dashboard-action-link" type="button" onClick={() => { setPostForm({ title: "", content: "", category: "공지사항", isNotice: true }); setEditingPostId(null); document.getElementById("post-editor")?.scrollIntoView({ behavior: "smooth", block: "start" }); }}>+ 공지사항 추가</button></div>
            <div className="dashboard-grid post-dashboard-grid">
              <form className="admin-write-card" id="post-editor" onSubmit={submitPost}><div className="panel-heading"><div><div className="card-eyebrow">{editingPostId ? "EDIT POST" : "PUBLISH POST"}</div><h2>{editingPostId ? "게시글 수정" : "새 게시글 등록"}</h2></div>{editingPostId && <button className="text-button" type="button" onClick={cancelPostEdit}>새 글</button>}</div><label>제목<input value={postForm.title} onChange={(event) => setPostForm({ ...postForm, title: event.target.value })} placeholder="예: 8월 모임 안내" maxLength={100} required /></label><label>분류<select value={postForm.category} onChange={(event) => setPostForm({ ...postForm, category: event.target.value })}><option>공지사항</option><option>모임 후기</option><option>자유글</option></select></label><label>내용<textarea value={postForm.content} onChange={(event) => setPostForm({ ...postForm, content: event.target.value })} placeholder="게시글 내용을 입력해 주세요" maxLength={5000} required /></label><label className="check-row"><input type="checkbox" checked={postForm.isNotice} onChange={(event) => setPostForm({ ...postForm, isNotice: event.target.checked })} /><span>메인 화면에 공지로 표시</span></label><button className="dashboard-button primary" type="submit">{editingPostId ? "게시글 수정하기" : "게시글 등록하기"} <span>↗</span></button>{status && <p className="form-status" role="status">{status}</p>}</form>
              <section className="manage-posts-card"><div className="list-heading"><div><div className="card-eyebrow">MANAGE POSTS</div><h2>전체 게시글</h2></div><a href="/board">게시판 보기 ↗</a></div>{loading ? <div className="board-empty">게시글을 불러오는 중이에요.</div> : posts.length === 0 ? <div className="board-empty">등록된 게시글이 없습니다.</div> : <div className="manage-list">{posts.map((post) => <article className="manage-item" key={post.id}><div className="manage-item-main"><div className="manage-meta"><span className={post.isNotice ? "notice-badge" : "post-category"}>{post.isNotice ? "공지" : post.category}</span><time>{formatDate(post.createdAt)}</time></div><strong>{post.title}</strong><p>{post.content}</p><div className="manage-stats"><span>조회 {post.views ?? 0}</span><span>♥ {post.likes ?? 0}</span><span>작성자 · {post.author}</span></div></div><div className="manage-actions"><button className="manage-edit-button" type="button" onClick={() => editPost(post)}>수정</button><button className="manage-delete-button" type="button" onClick={() => void deletePost(post.id)}>삭제</button></div></article>)}</div>}</section>
            </div>
          </section>
        </div>
        <button className="dashboard-back-top" type="button" onClick={scrollToTop} aria-label="대시보드 맨 위로 이동"><span>⌂</span> 홈</button>
      </div>
    </main>
  );
}

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value.slice(0, 10);
  return new Intl.DateTimeFormat("ko-KR", { year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}

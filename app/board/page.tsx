"use client";

import { FormEvent, useEffect, useState } from "react";

type Post = {
  id: number;
  title: string;
  content: string;
  contentFormat: "plain" | "html";
  fontSize: number;
  imageUrl?: string | null;
  linkUrl?: string | null;
  linkText?: string | null;
  author: string;
  category: string;
  isNotice: number;
  views: number;
  likes: number;
  createdAt: string;
};

export default function BoardPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [openPost, setOpenPost] = useState<number | null>(null);
  const [viewedPosts, setViewedPosts] = useState<Set<number>>(new Set());
  const [likedPosts, setLikedPosts] = useState<Set<number>>(new Set());
  const [showWriteForm, setShowWriteForm] = useState(false);
  const [form, setForm] = useState({ title: "", author: "", content: "" });
  const [editorMode, setEditorMode] = useState<"plain" | "html">("plain");
  const [fontSize, setFontSize] = useState("19");
  const [attachment, setAttachment] = useState<File | null>(null);
  const [linkForm, setLinkForm] = useState({ text: "", url: "" });
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);

  const loadPosts = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/posts?limit=50", { cache: "no-store" });
      const payload = await response.json();
      setPosts(payload.posts ?? []);
      if (!response.ok) setStatus(payload.error ?? "게시글을 불러오지 못했습니다.");
    } catch {
      setStatus("게시글을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void loadPosts(); }, []);

  const togglePost = (id: number) => {
    const willOpen = openPost !== id;
    setOpenPost(willOpen ? id : null);
    if (!willOpen || viewedPosts.has(id)) return;

    setViewedPosts((current) => new Set(current).add(id));
    fetch(`/api/posts/${id}/view`, { method: "POST" })
      .then((response) => (response.ok ? response.json() : null))
      .then((payload: { views?: number } | null) => {
        if (typeof payload?.views !== "number") return;
        setPosts((current) => current.map((post) => post.id === id ? { ...post, views: payload.views! } : post));
      })
      .catch(() => undefined);
  };

  const likePost = async (id: number) => {
    if (likedPosts.has(id)) return;

    setLikedPosts((current) => new Set(current).add(id));
    setPosts((current) => current.map((post) => post.id === id ? { ...post, likes: (post.likes ?? 0) + 1 } : post));

    try {
      const response = await fetch(`/api/posts/${id}/like`, { method: "POST" });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "좋아요를 저장하지 못했습니다.");
      if (typeof payload.likes === "number") {
        setPosts((current) => current.map((post) => post.id === id ? { ...post, likes: payload.likes } : post));
      }
    } catch {
      setLikedPosts((current) => {
        const next = new Set(current);
        next.delete(id);
        return next;
      });
      setPosts((current) => current.map((post) => post.id === id ? { ...post, likes: Math.max(0, (post.likes ?? 1) - 1) } : post));
      setStatus("좋아요를 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.");
    }
  };

  const submitPost = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus("");
    let imageUrl = "";

    if (attachment) {
      setUploading(true);
      try {
        const uploadData = new FormData();
        uploadData.append("file", attachment);
        const uploadResponse = await fetch("/api/uploads", { method: "POST", body: uploadData });
        const uploadPayload = await uploadResponse.json();
        if (!uploadResponse.ok) {
          setStatus(uploadPayload.error ?? "사진을 업로드하지 못했습니다.");
          return;
        }
        imageUrl = uploadPayload.url ?? "";
      } catch {
        setStatus("사진을 업로드하지 못했습니다. 잠시 후 다시 시도해 주세요.");
        return;
      } finally {
        setUploading(false);
      }
    }

    try {
      const response = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          category: "자유글",
          contentFormat: editorMode,
          fontSize: Number(fontSize),
          imageUrl,
          linkUrl: linkForm.url,
          linkText: linkForm.text,
        }),
      });
      const payload = await response.json();
      if (!response.ok) {
        setStatus(payload.error ?? "글을 등록하지 못했습니다.");
        return;
      }
    } catch {
      setStatus("글을 등록하지 못했습니다. 잠시 후 다시 시도해 주세요.");
      return;
    }

    setForm({ title: "", author: "", content: "" });
    setEditorMode("plain");
    setFontSize("19");
    setAttachment(null);
    setLinkForm({ text: "", url: "" });
    setShowWriteForm(false);
    setStatus("글이 등록되었습니다.");
    await loadPosts();
  };

  return (
    <main className="subpage-shell">
      <header className="subpage-header">
        <a className="brand" href="/" aria-label="부산바이브코딩스터디 홈"><span className="brand-mark">V</span><span><strong>부산바이브코딩스터디</strong><small>STUDY CLUB</small></span></a>
        <nav className="subpage-nav"><a href="/">홈으로</a><a className="active" href="/board">게시판</a><a href="/admin">관리자</a></nav>
      </header>

      <section className="subpage-hero">
        <div className="section-kicker">COMMUNITY BOARD <span>—</span> 함께 이야기해요</div>
        <h1>궁금한 것부터<br /><span>편하게 남겨주세요.</span></h1>
        <p>모임에 대한 질문, 만들고 있는 프로젝트, 함께 나누고 싶은 이야기를 자유롭게 남겨주세요.</p>
      </section>

      <section className="board-layout">
        <div className="post-list-card board-wide-card">
          <div className="list-heading"><div><div className="card-eyebrow">LATEST POSTS</div><h2>최근 게시글</h2></div><span>{posts.length}개의 글</span></div>
          {loading ? <div className="board-empty">게시글을 불러오는 중이에요.</div> : posts.length === 0 ? <div className="board-empty">아직 글이 없어요. 첫 번째 이야기를 남겨보세요.</div> : <div className="post-list">{posts.map((post) => <article className={`post-item ${post.isNotice ? "is-notice" : ""}`} id={`post-${post.id}`} key={post.id}><button className="post-title-row" type="button" onClick={() => togglePost(post.id)}><span className={post.isNotice ? "notice-badge" : "post-category"}>{post.isNotice ? "공지" : post.category}</span><strong>{post.title}</strong><time>{formatDate(post.createdAt)}</time><span className="post-metrics"><span>조회 {post.views ?? 0}</span><span>♥ {post.likes ?? 0}</span></span><span className="post-chevron">{openPost === post.id ? "−" : "+"}</span></button>{openPost === post.id && <div className="post-detail"><div className={`post-body ${post.contentFormat === "html" ? "post-html-body" : ""}`} style={{ fontSize: `${post.fontSize ?? 19}px` }}>{post.contentFormat === "html" ? <div dangerouslySetInnerHTML={{ __html: post.content }} /> : post.content}</div>{post.imageUrl && <img className="post-attached-image" src={post.imageUrl} alt={`${post.title} 첨부 이미지`} />}{post.linkUrl && <a className="post-attached-link" href={post.linkUrl} target="_blank" rel="noreferrer">{post.linkText || post.linkUrl} <span>↗</span></a>}<div className="post-detail-footer"><span>작성자 · {post.author}</span><button className={`like-button ${likedPosts.has(post.id) ? "is-liked" : ""}`} type="button" onClick={() => void likePost(post.id)} disabled={likedPosts.has(post.id)} aria-label={`${post.title} 좋아요 누르기`}>{likedPosts.has(post.id) ? "♥ 좋아요 완료" : "♡ 좋아요"} <b>{post.likes ?? 0}</b></button></div></div>}</article>)}</div>}
        </div>

        <div className="board-write-toggle-wrap">
          <button className="board-write-toggle" type="button" onClick={() => setShowWriteForm((current) => !current)}>{showWriteForm ? "글쓰기 닫기" : "글쓰기"} <span>{showWriteForm ? "−" : "＋"}</span></button>
        </div>

        {showWriteForm && <form className="write-card board-write-card" onSubmit={submitPost}>
          <div className="card-eyebrow">WRITE A POST</div>
          <h2>새 글 쓰기</h2>
          <label>제목<input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="제목을 입력해 주세요" maxLength={100} required /></label>
          <label>닉네임<input value={form.author} onChange={(event) => setForm({ ...form, author: event.target.value })} placeholder="닉네임 또는 이름" maxLength={40} /></label>
          <div className="post-editor-options">
            <div className="editor-mode-toggle" aria-label="작성 방식 선택">
              <button className={editorMode === "plain" ? "active" : ""} type="button" onClick={() => setEditorMode("plain")}>일반 글</button>
              <button className={editorMode === "html" ? "active" : ""} type="button" onClick={() => setEditorMode("html")}>HTML 작성</button>
            </div>
            <label className="font-size-control">글자 크기
              <select value={fontSize} onChange={(event) => setFontSize(event.target.value)}>
                <option value="16">작게 (16px)</option>
                <option value="19">기본 (19px)</option>
                <option value="22">크게 (22px)</option>
                <option value="26">더 크게 (26px)</option>
                <option value="30">아주 크게 (30px)</option>
              </select>
            </label>
          </div>
          {editorMode === "html" && <p className="editor-help">HTML 작성 모드에서는 p, strong, a, ul 같은 기본 태그를 사용할 수 있어요. 안전하지 않은 태그는 자동으로 정리됩니다.</p>}
          <label>내용<textarea value={form.content} onChange={(event) => setForm({ ...form, content: event.target.value })} placeholder={editorMode === "html" ? "예: <p>함께 나누고 싶은 이야기</p>" : "함께 나누고 싶은 이야기를 적어 주세요"} maxLength={5000} required /></label>
          <div className="editor-tools">
            <label className="attachment-control">사진 첨부
              <input type="file" accept="image/*" onChange={(event) => setAttachment(event.target.files?.[0] ?? null)} />
            </label>
            {attachment && <span className="attachment-name">{attachment.name}<button type="button" onClick={() => setAttachment(null)} aria-label="첨부 사진 삭제">×</button></span>}
          </div>
          <div className="link-editor">
            <label>링크 이름<input value={linkForm.text} onChange={(event) => setLinkForm({ ...linkForm, text: event.target.value })} placeholder="예: 당근 모임 바로가기" maxLength={120} /></label>
            <label>링크 주소<input value={linkForm.url} onChange={(event) => setLinkForm({ ...linkForm, url: event.target.value })} placeholder="https://..." maxLength={500} /></label>
          </div>
          <button className="dashboard-button primary" type="submit" disabled={uploading}>{uploading ? "사진 올리는 중..." : "글 등록하기"} <span>↗</span></button>
          {status && <p className="form-status" role="status">{status}</p>}
        </form>}
      </section>
    </main>
  );
}

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value.slice(0, 10);
  return new Intl.DateTimeFormat("ko-KR", { year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}

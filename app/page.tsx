"use client";

import { useEffect, useState } from "react";

type ScheduleItem = {
  id?: number;
  date: string;
  day: string;
  time: string;
  title: string;
  place: string;
  detail: string;
  tone: "blue" | "mint";
};

type Notice = {
  id: number;
  title: string;
  content: string;
  author: string;
  createdAt: string;
  isNotice: number;
};

const DAANGN_GROUP_URL = "https://www.daangn.com/kr/group/960612/";

const fallbackSchedules: ScheduleItem[] = [
  {
    date: "08.30",
    day: "일",
    time: "13:00–17:00",
    title: "개인 프로젝트 함께하기",
    place: "헤베스라운지 · 부산진구",
    detail: "각자 만들고 싶은 것을 소개하고, 함께 작업하는 오후 모임",
    tone: "blue",
  },
  {
    date: "다음 일정",
    day: "예정",
    time: "공지 예정",
    title: "바이브코딩 이야기 모임",
    place: "부산 지역 스터디 공간",
    detail: "아이디어와 인사이트를 나누며 다음 프로젝트를 찾아보는 시간",
    tone: "mint",
  },
];

const photos = [
  {
    src: "/images/meeting-hero.png",
    alt: "애니메이션 스타일로 표현한 코딩 스터디 모임",
    label: "함께 모여 작업하는 시간",
  },
  {
    src: "/images/meeting-cafe.png",
    alt: "애니메이션 스타일로 표현한 카페 코딩 모임",
    label: "각자의 화면, 하나의 분위기",
  },
  {
    src: "/images/meeting-laptop.png",
    alt: "애니메이션 스타일로 표현한 노트북 중심의 모임",
    label: "작은 아이디어에서 시작해요",
  },
  {
    src: "/images/daangn-group.png",
    alt: "당근에 소개된 부산 바이브코딩 스터디 클럽 모임 화면",
    label: "당근 모임에서 만나요",
  },
];

const projects = [
  {
    number: "01",
    title: "웹사이트와 앱 만들기",
    text: "머릿속에 있던 아이디어를 AI와 함께 실제 화면으로 만들어봅니다.",
    icon: "↗",
  },
  {
    number: "02",
    title: "업무 자동화 실험",
    text: "반복되는 일을 줄이고, 나에게 필요한 도구를 직접 만들어봅니다.",
    icon: "⌁",
  },
  {
    number: "03",
    title: "AI 활용 프로젝트",
    text: "코딩뿐 아니라 글쓰기, 콘텐츠, 아이디어 정리까지 함께 시도합니다.",
    icon: "✦",
  },
];

export default function Home() {
  const [selectedPhoto, setSelectedPhoto] = useState<number | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [schedules, setSchedules] = useState<ScheduleItem[]>(fallbackSchedules);

  useEffect(() => {
    if (selectedPhoto === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedPhoto(null);
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedPhoto]);

  useEffect(() => {
    let cancelled = false;

    fetch("/api/posts?notice=1&limit=3", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : { posts: [] }))
      .then((payload: { posts?: Notice[] }) => {
        if (!cancelled) setNotices(payload.posts ?? []);
      })
      .catch(() => {
        if (!cancelled) setNotices([]);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    fetch("/api/schedules", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((payload: { schedules?: ScheduleItem[] } | null) => {
        if (!cancelled && payload?.schedules) {
          setSchedules(payload.schedules.map((item) => ({ ...item, tone: item.tone === "mint" ? "mint" : "blue" })));
        }
      })
      .catch(() => {
        // Keep the initial schedule cards visible if the database is temporarily unavailable.
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <main className="site-shell">
      <header className="site-header">
        <a className="brand" href="#top" aria-label="부산바이브코딩스터디 홈">
          <span className="brand-mark">V</span>
          <span>
            <strong>부산바이브코딩스터디</strong>
            <small>STUDY CLUB</small>
          </span>
        </a>

        <nav className="desktop-nav" aria-label="주요 메뉴">
          <a href="#about">모임 소개</a>
          <a href="#schedule">모임 일정</a>
          <a href="#projects">프로젝트</a>
          <a href="#stories">모임 후기</a>
          <a href="/board">게시판</a>
        </nav>

        <button className="header-cta" type="button" onClick={() => scrollTo("join")}>
          참여 방법 <span aria-hidden="true">↗</span>
        </button>
        <button className="mobile-menu-button" type="button" onClick={() => setMobileNavOpen((current) => !current)} aria-expanded={mobileNavOpen} aria-controls="mobile-site-nav" aria-label={mobileNavOpen ? "메뉴 닫기" : "메뉴 열기"}>{mobileNavOpen ? "×" : "☰"}</button>
        {mobileNavOpen && <nav className="mobile-nav-panel" id="mobile-site-nav" aria-label="모바일 주요 메뉴"><a href="#about" onClick={() => setMobileNavOpen(false)}>모임 소개 <span>→</span></a><a href="#schedule" onClick={() => setMobileNavOpen(false)}>모임 일정 <span>→</span></a><a href="#projects" onClick={() => setMobileNavOpen(false)}>프로젝트 <span>→</span></a><a href="#stories" onClick={() => setMobileNavOpen(false)}>모임 후기 <span>→</span></a><a href="#join" onClick={() => setMobileNavOpen(false)}>참여 방법 <span>→</span></a><a href="/board" onClick={() => setMobileNavOpen(false)}>게시판 <span>↗</span></a></nav>}
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <div className="eyebrow"><span /> BUSAN · VIBE CODING STUDY</div>
          <h1>
            만들고 싶은 걸,
            <br />
            <em>함께 시작해요.</em>
          </h1>
          <p className="hero-lead">
            코딩을 잘 몰라도 괜찮아요.<br />
            부산에서 초보자와 개발자가 함께 배우고 만드는 스터디입니다.
          </p>
          <div className="hero-actions">
            <button className="button button-primary" type="button" onClick={() => scrollTo("about")}>
              모임 알아보기 <span aria-hidden="true">↓</span>
            </button>
            <button className="button button-quiet" type="button" onClick={() => scrollTo("join")}>
              처음 오셨나요? <span aria-hidden="true">→</span>
            </button>
          </div>
          <div className="hero-note">
            <span className="avatar-stack" aria-hidden="true"><i>●</i><i>●</i><i>●</i></span>
            <span>초보자부터 개발자까지<br /><b>편하게 시작하는 부산 모임</b></span>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-orb orb-one" />
          <div className="hero-orb orb-two" />
          <div className="hero-image-wrap">
            <img src={photos[0].src} alt={photos[0].alt} />
            <div className="image-caption">
              <span>RECENT MEETUP</span>
              <strong>각자의 화면, 함께하는 시간</strong>
            </div>
          </div>
          <div className="floating-sticker sticker-top"><b>AI</b><span>아이디어를<br />현실로</span></div>
          <div className="floating-sticker sticker-bottom"><span className="spark">✦</span><span>매주 조금씩<br />같이 만들어가요</span></div>
        </div>
      </section>

      <section className="signal-row" aria-label="모임 특징">
        <div><span className="signal-number">01</span><span><b>초보 환영</b><small>처음이어도 괜찮아요</small></span></div>
        <div><span className="signal-number">02</span><span><b>강의가 아닌 스터디</b><small>각자 작업하고 함께 해결해요</small></span></div>
        <div><span className="signal-number">03</span><span><b>부산에서 만나요</b><small>편한 분위기의 오프라인 모임</small></span></div>
      </section>

      <section className="notice-section" aria-labelledby="notice-title">
        <div className="notice-inner">
          <div className="notice-heading">
            <div className="section-kicker">NOTICE <span>—</span> 모임 공지</div>
            <h2 id="notice-title">새로운 소식을<br /><span>확인해 주세요.</span></h2>
            <a className="notice-link" href="/board">게시판 전체 보기 <span>↗</span></a>
          </div>
          <div className="notice-list">
            {notices.length > 0 ? notices.map((notice) => (
              <a className="notice-item" href={`/board#post-${notice.id}`} key={notice.id}>
                <span className="notice-badge">공지</span>
                <span className="notice-item-copy"><strong>{notice.title}</strong><small>{notice.content}</small></span>
                <time dateTime={notice.createdAt}>{formatDate(notice.createdAt)}</time>
                <span className="notice-arrow" aria-hidden="true">→</span>
              </a>
            )) : <div className="notice-empty">관리자 대시보드에서 새로운 공지사항을 등록하면 이곳에 표시됩니다.</div>}
          </div>
        </div>
      </section>

      <section className="section about-section" id="about">
        <div className="section-kicker">WHY WE MEET <span>—</span> 우리가 모이는 이유</div>
        <div className="about-grid">
          <div>
            <h2 className="about-title">
              <span className="about-title-line">혼자라서 미뤄졌던</span>
              <span className="about-title-line accent">작은 시작을 함께.</span>
            </h2>
          </div>
          <div className="about-body">
            <p className="lead-copy">
              <span>부산바이브코딩스터디는 정해진 수업을 듣는 곳이 아니에요.</span>
              <span>각자 만들고 싶은 것을 가지고 와서, 막히는 부분은 같이 이야기하며 한 걸음씩 나아가는 모임입니다.</span>
            </p>
            <p className="about-description">
              <span>AI를 활용해 웹사이트나 앱을 만들어도 좋고, 업무 자동화를 고민해도 좋아요.</span>
              <span>잘하는 사람만 모이는 자리가 아니라 서로의 아이디어를 듣고, 새로운 시작을 응원하는 자리예요.</span>
            </p>
            <button className="text-link" type="button" onClick={() => scrollTo("join")}>처음 참여하는 방법 <span>↗</span></button>
          </div>
        </div>

        <div className="principle-grid">
          <article><span className="principle-icon">◌</span><h3>부담 없이</h3><p>노트북을 가져와도, 가볍게 이야기만 나눠도 괜찮아요.</p></article>
          <article><span className="principle-icon">⌁</span><h3>각자의 속도로</h3><p>프로젝트 종류와 경험보다, 해보고 싶은 마음을 중요하게 생각해요.</p></article>
          <article><span className="principle-icon">✦</span><h3>함께 해결하기</h3><p>혼자 오래 고민하지 않도록 서로의 경험과 아이디어를 나눠요.</p></article>
        </div>
      </section>

      <section className="schedule-section" id="schedule">
        <div className="section section-inner">
          <div className="section-heading-row">
            <div><div className="section-kicker light">NEXT MEETUPS <span>—</span> 함께 만나는 일정</div><h2>다음 만남을<br /><span>기대해 주세요.</span></h2></div>
            <p>새로운 일정이 정해지면 이곳에<br className="desktop-only" /> 가장 먼저 업데이트할게요.</p>
          </div>
          <div className="schedule-list">
            {schedules.length > 0 ? schedules.map((item) => (
              <article className={`schedule-card ${item.tone}`} key={`${item.date}-${item.title}`}>
                <div className="schedule-date"><strong>{item.date}</strong><span>{item.day}</span></div>
                <div className="schedule-info"><span>{item.time}</span><h3>{item.title}</h3><p>{item.place}</p><small>{item.detail}</small></div>
                <button className="round-arrow" type="button" onClick={() => scrollTo("join")} aria-label={`${item.title} 참여 방법 보기`}>↗</button>
              </article>
            )) : <div className="schedule-empty">새로운 모임 일정이 아직 등록되지 않았습니다.<br />관리자 페이지에서 일정을 등록해 주세요.</div>}
          </div>
          <div className="schedule-foot"><span>새로운 모임을 준비하고 있어요</span><button type="button" onClick={() => scrollTo("join")}>참여 소식 받기 <span>→</span></button></div>
        </div>
      </section>

      <section className="section projects-section" id="projects">
        <div className="section-heading-row dark-heading"><div><div className="section-kicker">WHAT WE MAKE <span>—</span> 우리가 해보는 것</div><h2>정답보다<br /><span>시작을 믿어요.</span></h2></div><p>코딩, 디자인, 자동화, 콘텐츠.<br />만들고 싶은 것이면 무엇이든 좋아요.</p></div>
        <div className="project-list">
          {projects.map((project) => <article className="project-card" key={project.number}><div className="project-top"><span>{project.number}</span><b>{project.icon}</b></div><h3>{project.title}</h3><p>{project.text}</p><span className="card-line" /></article>)}
        </div>
      </section>

      <section className="section stories-section" id="stories">
        <div className="section-heading-row"><div><div className="section-kicker">FROM OUR TABLE <span>—</span> 모임의 순간</div><h2>화면 너머의<br /><span>사람을 만나요.</span></h2></div><p>각자의 작업을 존중하면서도<br />필요할 때는 서로의 아이디어를 나눠요.</p></div>
        <div className="photo-grid">
          {photos.map((photo, index) => <button className={`photo-card photo-${index + 1}`} type="button" key={photo.src} onClick={() => setSelectedPhoto(index)}><img src={photo.src} alt={photo.alt} /><span>{photo.label}</span><i aria-hidden="true">↗</i></button>)}
        </div>
      </section>

      <section className="join-section" id="join">
        <div className="join-pattern" aria-hidden="true" />
        <div className="section join-inner"><div className="section-kicker light">COME JOIN US <span>—</span> 함께하고 싶다면</div><h2>이번에는<br /><em>같이 시작해요.</em></h2><p>처음 오셔도 괜찮아요.<br />궁금한 마음만 가지고 편하게 들러주세요.</p><a className="button button-white" href={DAANGN_GROUP_URL} target="_blank" rel="noreferrer">당근 모임으로 참여하기 <span>↗</span></a></div>
      </section>

      <footer className="site-footer"><div className="brand footer-brand"><span className="brand-mark">V</span><span><strong>부산바이브코딩스터디</strong><small>STUDY CLUB</small></span></div><p>각자 만들고 싶은 것을, 함께 시작하는 부산의 스터디</p><span className="footer-copy">© 2026 BUSAN VIBE CODING STUDY</span></footer>

      {selectedPhoto !== null && <div className="photo-modal" role="dialog" aria-modal="true" aria-label="모임 사진 크게 보기" onClick={() => setSelectedPhoto(null)}><div className="modal-content" onClick={(event) => event.stopPropagation()}><button className="modal-close" type="button" onClick={() => setSelectedPhoto(null)} aria-label="사진 닫기">×</button><img src={photos[selectedPhoto].src} alt={photos[selectedPhoto].alt} /><p>{photos[selectedPhoto].label}</p></div></div>}
    </main>
  );
}

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value.slice(0, 10);
  return new Intl.DateTimeFormat("ko-KR", { month: "2-digit", day: "2-digit" }).format(date);
}

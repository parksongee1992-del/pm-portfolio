// 화면을 그리는 코드입니다. 내용은 content.js에서 바꾸세요.
{
  const C = CONTENT;
  const $ = (s) => document.querySelector(s);
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const list = (items, fn) => items.map(fn).join("");
  const when = (items, html) => (items.length ? html() : "");
  const main = $("main");
  const still = matchMedia("(prefers-reduced-motion: reduce)");

  // ---------- 그래픽: 가는 선이 겹쳐 만드는 비단 결 ----------
  function silk(canvas, seed, time = 0) {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const d = Math.min(devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d)) {
      canvas.width = Math.round(w * d);
      canvas.height = Math.round(h * d);
    }
    const g = canvas.getContext("2d");
    g.setTransform(d, 0, 0, d, 0, 0);
    g.clearRect(0, 0, w, h);
    const lines = 110, step = Math.max(8, w / 70);
    for (let i = 0; i < lines; i++) {
      const k = i / (lines - 1);
      const light = Math.sin(k * Math.PI) ** 2 * 0.42 + (k > 0.96 ? 0.3 : 0.03);
      const color = g.createLinearGradient(0, 0, w, 0);
      color.addColorStop(0, `rgba(215,216,220,${light * 0.25})`);
      color.addColorStop(0.3 + 0.12 * Math.sin(seed), `rgba(215,216,220,${light * 0.55})`);
      color.addColorStop(0.78, `rgba(255,255,255,${light})`);
      color.addColorStop(1, `rgba(215,216,220,${light * 0.2})`);
      g.strokeStyle = color;
      g.lineWidth = 1;
      g.beginPath();
      for (let x = -step; x <= w + step; x += step) {
        const u = x / w;
        const fold = Math.sin(u * 3.4 + seed * 1.7 + time + k * 1.5);
        const twist = Math.cos(u * 2.3 - seed + time * 0.6);
        const y = h * (0.56 + 0.2 * fold + (k - 0.5) * 0.85 * twist);
        x < 0 ? g.moveTo(x, y) : g.lineTo(x, y);
      }
      g.stroke();
    }
  }

  let frame = 0;
  let sizes = null;
  function paint() {
    cancelAnimationFrame(frame);
    sizes?.disconnect();
    sizes = new ResizeObserver((es) => es.forEach((e) => silk(e.target, +e.target.dataset.seed)));
    document.querySelectorAll("canvas[data-seed]").forEach((c) => sizes.observe(c));
    const hero = $(".hero canvas");
    if (!hero || still.matches) return;
    let last = 0;
    const tick = (t) => {
      frame = requestAnimationFrame(tick);
      if (t - last < 33 || scrollY > hero.clientHeight) return;
      last = t;
      silk(hero, +hero.dataset.seed, t / 9000);
    };
    frame = requestAnimationFrame(tick);
  }

  // ---------- 조각 ----------
  // 썸네일: 왼쪽 로고와 오른쪽 장면. 장면 속 글자와 수치는 예시입니다.
  const pic = (src, cls) => `<div class="${cls}"><img src="${esc(src)}" alt=""></div>`;
  const scenes = {
    laptop: ([a]) => pic(a, "win"),
    phones: ([a, b]) => pic(a, "ph a") + pic(b, "ph b"),
    pair: ([a, b]) => pic(a, "win") + pic(b, "ph c"),
    app: () => `<div class="ph ui"><div class="tile"><small>이번 달 사용</small><b>13GB</b><i></i></div><div class="tile ink"><small>알닷, 지금</small><b>청구서가<br>도착했어요</b></div><div class="twin"><div class="tile"><small>쿠폰</small><b>4</b></div><div class="tile"><small>통화</small><b>무제한</b></div></div></div>`,
    coupon: () => `<div class="tick back"></div><div class="tick"><div><small>이번 달 쿠폰</small><b>1만 원</b></div><span></span></div>`,
    board: () => `<div class="kan">${list([["기획", 3, 0], ["디자인", 2, 1], ["개발", 2, 0]], ([t, n, on]) => `<div><small>${t}</small>${list([...Array(n).keys()], (i) => `<p${i === on && t === "디자인" ? ' class="on"' : ""}><i></i><i></i></p>`)}</div>`)}</div>`,
    ax: () => `<div class="time"><small>테스트 케이스 1건</small><s>1시간</s><b>10분</b><i></i><i></i></div>`,
  };
  const art = (p) => `<div class="art s-${esc(p.thumb.scene)}" style="background:${esc(p.thumb.color)}" aria-hidden="true">
    ${p.logos.length ? `<div class="logos">${list(p.logos, (l) => `<img src="${esc(l)}" alt=""${l.endsWith(".png") ? ' class="app"' : ""}>`)}</div>` : `<div class="logos word">${esc(p.category)}</div>`}
    <div class="scene">${scenes[p.thumb.scene](p.thumb.images)}</div></div>`;
  const work = (p) => `<a class="card work" href="#project-${esc(p.slug)}">${art(p)}
    <div class="text"><small>${esc(p.company)}</small><h4>${esc(p.title)}</h4><p>${esc(p.summary)}</p>
    <div class="meta"><small>${esc(p.category)}</small><small>${esc(p.date)}</small></div></div></a>`;
  const out = (l) => (l ? `<a class="more" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>` : "");
  const pills = (title, items) => when(items, () => `<h4 class="sub">${title}</h4><ul class="pills">${list(items, (s) => `<li>${esc(s)}</li>`)}</ul>`);

  // ---------- 화면 ----------
  const home = () => `
    <section class="hero" id="home"><canvas data-seed="0.4" aria-hidden="true"></canvas><div>
      <img class="photo" src="${esc(C.photo)}" alt="${esc(C.koreanName)}">
      <h1>${esc(C.name)}</h1><p class="role">${esc(C.role)}</p><p class="tag">${esc(C.tagline)}</p>
    </div></section>

    <div class="wrap band"><div class="card intro"><h3>${esc(C.intro.title)}</h3><p>${esc(C.intro.body)}</p></div></div>

    <section class="ax band" id="ax"><div class="wrap">
      <p class="axname">AX</p>
      <div class="two axtop"><div><h2>${esc(C.ax.title)}</h2><p>${esc(C.ax.body)}</p><a class="btn" href="#project-${esc(C.ax.link)}">자세히 보기</a></div>
        <div class="race"><small>${esc(C.ax.compare.label)}</small>${list([C.ax.compare.before, C.ax.compare.after], ([t, n, l]) => `<div><span>${esc(t)}</span><b>${esc(l)}</b><i style="width:${(n / C.ax.compare.before[1]) * 100}%"></i></div>`)}</div></div>
      <ul class="axs">${list(C.ax.items, (i) => `<li><h3>${esc(i.title)}</h3><b>${esc(i.number)}</b><small>${esc(i.label)}</small><p>${esc(i.body)}</p>${i.link ? `<a class="more" href="#project-${esc(i.link)}">자세히 보기</a>` : ""}</li>`)}</ul>
    </div></section>

    <section class="wrap band" id="profile"><h2>Profile</h2>
      <h3>Career</h3><p class="lead">${esc(C.careerIntro)}</p>
      <div class="two">${list(C.career, (c) => `<article class="card job"><h4>${esc(c.company)}</h4><small>${esc(c.role)}<br>${esc(c.period)}</small><p>${esc(c.body)}</p></article>`)}</div>
      ${when(C.education, () => `<div class="block"><h3>Education</h3>${list(C.education, (e) => `<p>${esc(e.title)}<br><small>${esc(e.note)}</small></p>`)}</div>`)}
      <div class="block"><h3>Skills</h3><p class="lead">${esc(C.skillsIntro)}</p>
        <h4 class="sub">Hard skills</h4><div class="card skill">${list(C.hardSkills, (s) => `<div><h4>${esc(s.title)}</h4><p>${esc(s.body)}</p></div>`)}</div>
        ${pills("Soft skills", C.softSkills)}${pills("Tools", C.tools)}
      </div>
    </section>

    <section class="wrap band" id="project" style="padding-top:0"><div class="head"><h2>Project</h2><a class="more" href="#all">전체보기</a></div>
      <p class="lead">${esc(C.projectsIntro)}</p><div class="two">${list(C.projects.filter((p) => p.featured), work)}</div></section>

    <section class="wrap band" id="about" style="padding-top:0"><h2>About</h2>
      <h3>Strong point</h3><p class="lead">${esc(C.strengthsIntro)}</p><div class="two">${list(C.strengths, (s) => `<article class="card"><h4>${esc(s.title)}</h4><p style="margin-top:8px">${esc(s.body)}</p></article>`)}</div>
      ${when(C.testimonials, () => `<div class="block"><h3>Testimonial</h3><div class="quotes" tabindex="0" role="region" aria-label="추천사">${list(C.testimonials, (t) => `<figure class="card"><blockquote>${esc(t.quote)}</blockquote><figcaption><b>${esc(t.name)}</b><br><small>${esc(t.from)}</small></figcaption></figure>`)}</div></div>`)}
    </section>

    <section class="contact band" id="contact"><div class="wrap two">
      <div><h2 style="margin-bottom:20px">Contact</h2><p>${esc(C.contactIntro)}</p><div class="links">${list(C.links, out)}</div></div>
      ${C.email ? `<form id="mail"><p class="mail">${esc(C.email)}</p><button class="btn" id="copy" type="button">이메일 주소 복사</button>
        <label for="from">이름<input id="from" autocomplete="name" required></label>
        <label for="message">메시지<textarea id="message" required></textarea></label>
        <button class="btn" type="submit">메일 앱에서 보내기</button><small id="note" role="status"></small></form>`
      : ""}
    </div></section>`;

  let filter = "";
  const all = () => {
    const kinds = [...new Set(C.projects.map((p) => p.category))];
    return `<div class="page"><h1>전체보기</h1><p>모든 프로젝트를 모았습니다</p></div>
      <section class="wrap band" style="padding-top:48px"><div class="filters">
      ${list(["", ...kinds], (k) => `<button class="filter" type="button" data-kind="${esc(k)}" aria-pressed="${k === filter}">${esc(k || "All")}</button>`)}</div>
      <div class="two">${list(C.projects.filter((p) => !filter || p.category === filter), work)}</div></section>`;
  };

  const points = (items) => `<ul class="card points n${items.length}">${list(items, ([t, b]) => `<li><h4>${esc(t)}</h4><p>${esc(b)}</p></li>`)}</ul>`;
  const compare = (items) => `<ul class="card cmp">${list(items, ([t, a, b]) => `<li><h4>${esc(t)}</h4><span><small>개편 전</small><br>${esc(a)}</span><b>${esc(b)}</b></li>`)}</ul>`;
  const shots = (items) => `<div class="shots">${list(items, ([src, t, b]) => `<figure><div><img src="${esc(src)}" alt="${esc(t)} 화면"></div><figcaption><h4>${esc(t)}</h4><small>${esc(b)}</small></figcaption></figure>`)}</div>`;
  const bars = ({ title, items }) => {
    const max = Math.max(...items.map((i) => i[1]));
    return `<div class="card"><small>${esc(title)}</small><ul class="bars">${list(items, ([t, n, l]) => `<li${t === "개편 전" ? ' class="base"' : ""}><span>${esc(t)}</span><div><i style="--r:${n / max}"></i><b>${esc(l)}</b></div></li>`)}</ul></div>`;
  };
  const step = (s) => `<section><p class="tag">${esc(s.tag)}</p><h2>${esc(s.title)}</h2>${s.body ? `<p class="say">${esc(s.body)}</p>` : ""}
    ${s.compare ? compare(s.compare) : ""}${s.shots ? shots(s.shots) : ""}${s.bars ? bars(s.bars) : ""}${s.points ? points(s.points) : ""}</section>`;

  const detail = (p) => `<div class="page"><a class="more" href="#all">← 프로젝트 전체보기</a><small>${esc(p.company)}, ${esc(p.category)}</small><h1>${esc(p.fullTitle)}</h1><p>${esc(p.overview)}</p>
      <ul class="metrics">${list(p.metrics, ([n, l]) => `<li><b>${esc(n)}</b><small>${esc(l)}</small></li>`)}</ul></div>
    <article class="wrap band detail" style="padding-top:48px">
    ${when(p.screens, () => `<div class="screens n${p.screens.length}">${list(p.screens, (s) => `<img src="${esc(s)}" alt="${esc(p.title)} 화면">`)}</div>`)}
    <dl class="facts">${list(p.facts, ([t, b]) => `<div><dt>${esc(t)}</dt><dd>${esc(b)}</dd></div>`)}</dl>
    <div class="links">${out(p.link)}${out(p.link2)}</div>
    ${list(p.story, step)}
    ${p.learned ? `<div class="learned"><small>배운 점</small><p>${esc(p.learned)}</p></div>` : ""}
    <small class="note">${p.source.map(esc).join("<br>")}</small>
    <p class="back"><a class="more" href="#all">프로젝트 전체보기</a></p></article>`;

  // ---------- 주소에 맞는 화면 보여주기 ----------
  const seen = new IntersectionObserver((es) => { $(".float").hidden = es.at(-1).isIntersecting; });
  let view = null;
  function route() {
    const hash = location.hash.slice(1);
    const project = C.projects.find((p) => hash === `project-${p.slug}`);
    const next = project ? hash : hash === "all" ? "all" : "home";
    const fresh = next !== view;
    if (fresh) {
      view = next;
      main.innerHTML = project ? detail(project) : next === "all" ? all() : home();
      document.title = project ? `${project.title} | ${C.koreanName}` : `${C.koreanName} 포트폴리오 | 서비스 기획 PM`;
      scrollTo({ top: 0, behavior: "instant" });
      paint();
      seen.disconnect();
      $(".float").hidden = next !== "home";
      if (next === "home") seen.observe($("#contact"));
    }
    if (next === "home" && hash) document.getElementById(hash)?.scrollIntoView({ behavior: fresh ? "instant" : "auto" });
    // 홈 안의 섹션 주소(#ax 등)로 이동하면 Home 대신 그 메뉴를 현재 위치로 표시합니다.
    const links = [...document.querySelectorAll("nav a")];
    const current = next === "home" && links.some((a) => a.hash === `#${hash}`) ? hash : next;
    links.forEach((a) => {
      if (a.hash === `#${current}`) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    toggle(false);
  }
  function toggle(open) {
    $("nav").classList.toggle("open", open);
    $("#menu").setAttribute("aria-expanded", open);
    $("#menu").textContent = open ? "닫기" : "메뉴";
  }

  $(".logo").textContent = C.name;
  $("#copyright").textContent = `© ${new Date().getFullYear()} ${C.name}`;
  $("#menu").addEventListener("click", () => toggle(!$("nav").classList.contains("open")));
  $("nav").addEventListener("click", (e) => e.target.closest("a") && toggle(false));
  main.addEventListener("click", async (e) => {
    const kind = e.target.closest("[data-kind]");
    if (kind) {
      filter = kind.dataset.kind;
      main.innerHTML = all();
      paint();
      [...document.querySelectorAll("[data-kind]")].find((b) => b.dataset.kind === filter)?.focus();
    }
    if (e.target.id === "copy") {
      try { await navigator.clipboard.writeText(C.email); e.target.textContent = "복사했습니다"; }
      catch { e.target.textContent = "주소를 길게 눌러 복사해주세요"; }
    }
  });
  main.addEventListener("submit", (e) => {
    e.preventDefault();
    location.href = `mailto:${C.email}?subject=${encodeURIComponent(`[포트폴리오] ${$("#from").value}님의 메시지`)}&body=${encodeURIComponent($("#message").value)}`;
    $("#note").textContent = "메일 창이 열리지 않으면 이메일 주소를 복사해 보내주세요.";
  });
  history.scrollRestoration = "manual";
  addEventListener("hashchange", route);
  route();

  // 글꼴이 늦게 적용되면 높이가 달라지므로, 메뉴 주소로 바로 들어온 경우 위치를 다시 맞춥니다.
  let touched = false;
  for (const t of ["wheel", "touchstart", "keydown", "pointerdown"]) addEventListener(t, () => { touched = true; }, { once: true, passive: true });
  const settle = () => {
    const target = view === "home" && location.hash.length > 1 && document.getElementById(location.hash.slice(1));
    if (target && !touched) target.scrollIntoView({ behavior: "instant" });
  };
  document.fonts.ready.then(settle);
  addEventListener("load", settle);
}

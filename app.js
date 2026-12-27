/* =========================================================
   ReplyLab (리플라이랩) — app.js
   브랜드명·연락처·접수 웹훅은 아래 설정만 바꾸면 됩니다.
   ========================================================= */

/* ── 1. 설정 ───────────────────────────────────────────── */

/* Google Apps Script 웹앱(/exec) URL을 붙이면 신청서가 구글 시트로 자동 전송됩니다.
   비워 두면(기본값) 요약 카드 + 원클릭 복사 + mailto 메일 앱 열기로 동작합니다. */
const SHEET_WEBHOOK_URL = "";

/* 임시 브랜드명 — 한 줄만 바꾸면 사이트 전체(로고·푸터·메일 제목)에 반영됩니다. */
const BRAND = {
  name: "ReplyLab",
  nameKo: "리플라이랩",
  email: "seednovel86@gmail.com",
};

/* 데모 시뮬레이터 응답까지 걸리는 시간 (3초 이내) */
const SIM_REPLY_DELAY = 1800;

/* ── 2. 유틸 ───────────────────────────────────────────── */
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (err) {
    /* 아래 fallback 시도 */
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-9999px";
    ta.style.left = "-9999px";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    ta.setSelectionRange(0, ta.value.length);
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch (err) {
    return false;
  }
}

function flashButtonLabel(btn, tempLabel, ok) {
  if (!btn) return;
  if (!btn.dataset.origLabel) {
    const span = btn.querySelector("span:not(.sr-only)");
    btn.dataset.origLabel = span ? span.textContent : btn.textContent.trim();
  }
  const span = btn.querySelector("span:not(.sr-only)");
  const target = span || btn;
  target.textContent = tempLabel;
  if (ok) btn.classList.add("is-copied");
  clearTimeout(btn._labelTimer);
  btn._labelTimer = setTimeout(() => {
    target.textContent = btn.dataset.origLabel;
    btn.classList.remove("is-copied");
  }, 2200);
}

/* ── 3. 브랜드 변수 적용 ───────────────────────────────── */
function applyBrand() {
  document.querySelectorAll("[data-brand]").forEach((el) => {
    el.textContent = BRAND.name;
  });
  document.querySelectorAll("[data-brand-ko]").forEach((el) => {
    el.textContent = BRAND.nameKo;
  });
  document.querySelectorAll("[data-email-text]").forEach((el) => {
    el.textContent = BRAND.email;
  });
  document.querySelectorAll("[data-email-link]").forEach((el) => {
    el.setAttribute("href", `mailto:${BRAND.email}`);
  });
  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });
  const copyEmailBtn = document.getElementById("copyEmailBtn");
  if (copyEmailBtn) copyEmailBtn.dataset.copy = BRAND.email;
}

/* ── 4. 헤더 · 모바일 메뉴 ─────────────────────────────── */
function initHeader() {
  const header = document.getElementById("siteHeader");
  const menuToggle = document.getElementById("menuToggle");
  const mobileMenu = document.getElementById("mobileMenu");
  if (!header) return;

  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (menuToggle && mobileMenu) {
    const setMenu = (open) => {
      menuToggle.setAttribute("aria-expanded", String(open));
      menuToggle.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
      mobileMenu.hidden = !open;
    };

    menuToggle.addEventListener("click", () => setMenu(mobileMenu.hidden));

    mobileMenu.addEventListener("click", (e) => {
      if (e.target.closest("a")) setMenu(false);
    });

    document.addEventListener("click", (e) => {
      if (mobileMenu.hidden) return;
      if (!e.target.closest("#siteHeader")) setMenu(false);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !mobileMenu.hidden) {
        setMenu(false);
        menuToggle.focus();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 960 && !mobileMenu.hidden) setMenu(false);
    });
  }

  /* 현재 보고 있는 섹션 표시 (데스크톱 메뉴) */
  const navLinks = Array.from(document.querySelectorAll(".desktop-nav a[data-nav]"));
  if ("IntersectionObserver" in window && navLinks.length) {
    const sections = navLinks
      .map((a) => document.querySelector(a.getAttribute("href")))
      .filter(Boolean);
    const navIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          navLinks.forEach((a) => {
            if (a.getAttribute("href") === id) a.setAttribute("aria-current", "true");
            else a.removeAttribute("aria-current");
          });
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );
    sections.forEach((s) => navIO.observe(s));
  }
}

/* ── 5. 스크롤 등장 애니메이션 ─────────────────────────── */
function initReveal() {
  const els = Array.from(document.querySelectorAll(".reveal"));
  if (!els.length) return;

  if (!("IntersectionObserver" in window) || prefersReducedMotion) {
    els.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -5% 0px" }
  );
  els.forEach((el) => io.observe(el));
}

/* ── 6. 인스타 DM 시뮬레이터 ───────────────────────────── */
const SIM_ICON = {
  chat:
    '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-12.1 7.4L4 20l1.2-4.5A8.4 8.4 0 1 1 21 11.5Z"/></svg>',
  sparkle:
    '<svg viewBox="0 0 24 24" width="11" height="11" fill="currentColor" aria-hidden="true"><path d="M12 3l1.9 5.3L19.2 10l-5.3 1.8L12 17l-1.9-5.2L4.8 10l5.3-1.7L12 3Z"/></svg>',
  link:
    '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l2.1-2.1a4.5 4.5 0 0 0-6.4-6.4L11 6.5"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-2.1 2.1a4.5 4.5 0 0 0 6.4 6.4l1.1-1.1"/></svg>',
  sheet:
    '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 10h18M3 15h18M9 4v16"/></svg>',
  shirt:
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.5 4 4 6.5 5.6 10 8 8.8V20h8V8.8l2.4 1.2L20 6.5 15.5 4a3.5 3.5 0 0 1-7 0Z"/></svg>',
  check:
    '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
};

const SIM_SCENARIOS = {
  size: {
    label: "사이즈 문의",
    user: "이 재킷 M 사이즈 총장이 몇 cm예요? 168cm 62kg인데 뭐가 맞을까요?",
    reply:
      "안녕하세요! 문의하신 ‘오버핏 트렌치 재킷’ M 사이즈는 총장 71cm · 어깨 52cm · 가슴 60cm예요. 168cm / 62kg 고객님께는 M 사이즈가 여유 있게 잘 맞습니다. 아래 사이즈표를 참고해 주세요.",
    card: `
      <div class="dm-card">
        <div class="dm-card-head"><span>사이즈표 · 오버핏 트렌치 재킷</span><span class="dm-tag">상품 DB 조회</span></div>
        <div class="dm-card-body">
          <table class="size-table">
            <thead><tr><th scope="col">부위</th><th scope="col">M</th><th scope="col">L</th></tr></thead>
            <tbody>
              <tr><td>총장</td><td>71cm</td><td>73cm</td></tr>
              <tr><td>어깨</td><td>52cm</td><td>54cm</td></tr>
              <tr><td>가슴</td><td>60cm</td><td>63cm</td></tr>
            </tbody>
          </table>
          <p class="dm-recommend">${SIM_ICON.check}<span>168cm · 62kg 추천: <strong>M</strong> (여유 핏)</span></p>
        </div>
      </div>`,
  },

  price: {
    label: "가격/링크",
    user: "이거 가격 얼마예요? 지금 살 수 있는 링크도 주세요.",
    reply:
      "문의하신 ‘오버핏 트렌치 재킷’ 정가는 89,000원이고, 지금 확인된 최저가는 74,900원이에요. 최저가 상품 링크 카드를 함께 보내드릴게요.",
    card: `
      <div class="dm-card">
        <div class="dm-card-head"><span>최저가 검색 결과</span><span class="dm-tag">데모</span></div>
        <div class="dm-card-body">
          <div class="price-row-main">
            <span class="dm-thumb" aria-hidden="true">${SIM_ICON.shirt}</span>
            <div>
              <p class="dm-product">오버핏 트렌치 재킷 · 베이지</p>
              <p class="dm-price"><strong>74,900원</strong><s>89,000원</s></p>
            </div>
          </div>
          <ul class="price-compare">
            <li><span>자사몰</span><span>89,000원</span></li>
            <li class="is-best"><span>스토어 A <em>최저가</em></span><span>74,900원</span></li>
            <li><span>스토어 B</span><span>79,000원</span></li>
          </ul>
          <p class="dm-link">${SIM_ICON.link}<span>상품 링크 카드 발송됨 · demo.link/trench-beige</span></p>
        </div>
      </div>`,
  },

  exchange: {
    label: "교환·반품",
    user: "어제 받은 재킷이 커서 M으로 교환하고 싶어요.",
    reply:
      "교환 접수 도와드릴게요. 수령 후 7일 이내이고 태그가 그대로면 교환 가능합니다. 주문번호와 원하시는 사이즈(M)를 남겨 주시면 교환 접수 폼을 보내드릴게요.",
    card: `
      <div class="dm-card">
        <div class="dm-card-head"><span>교환 · 반품 안내</span><span class="dm-tag">데모</span></div>
        <div class="dm-card-body">
          <ol class="mini-steps">
            <li><b>1</b><span>주문번호 확인</span></li>
            <li><b>2</b><span>사유 · 원하는 사이즈 선택</span></li>
            <li><b>3</b><span>수거지 주소 입력 → 접수 완료</span></li>
          </ol>
          <p class="dm-note">수령 후 7일 이내 · 태그 · 포장 유지 시 교환 가능</p>
        </div>
      </div>`,
  },

  payment: {
    label: "입금 확인",
    user: "방금 74,900원 입금했는데 확인되나요?",
    reply:
      "네, 입금 확인됐어요! 주문번호 ORD-20261227-0042 · 입금 금액 74,900원이 정확히 일치합니다. 오늘 16:00 이전 출고 예정이고, 송장번호는 출고 후 DM으로 안내드릴게요.",
    card: `
      <div class="dm-card">
        <div class="dm-card-head"><span>주문 자동 접수 완료</span><span class="dm-tag dm-tag-ok">입금 확인</span></div>
        <div class="dm-card-body">
          <dl class="receipt-list">
            <div><dt>주문번호</dt><dd>ORD-20261227-0042</dd></div>
            <div><dt>입금 금액</dt><dd>74,900원 · 일치</dd></div>
            <div><dt>출고 예정</dt><dd>오늘 16:00 이전</dd></div>
          </dl>
          <p class="dm-sheet-note">${SIM_ICON.sheet}<span>구글 시트 ‘주문내역’에 자동 기록됨</span></p>
        </div>
      </div>`,
  },
};

function initSimulator() {
  const simChat = document.getElementById("simChat");
  const simQuick = document.getElementById("simQuick");
  const simCard = document.getElementById("simCard");
  const simReset = document.getElementById("simReset");
  const simButtons = simQuick ? Array.from(simQuick.querySelectorAll("[data-scenario]")) : [];
  if (!simChat || !simQuick) return;

  let simBusy = false;
  let timers = [];

  const scrollSim = () => {
    simChat.scrollTo({ top: simChat.scrollHeight, behavior: prefersReducedMotion ? "auto" : "smooth" });
  };

  const setBusy = (busy) => {
    simBusy = busy;
    simButtons.forEach((b) => {
      b.disabled = busy;
    });
  };

  const addDayChip = () => {
    const el = document.createElement("div");
    el.className = "sim-day";
    el.textContent = "오늘";
    simChat.appendChild(el);
  };

  const appendUserMessage = (text) => {
    const row = document.createElement("div");
    row.className = "msg user";
    const bubble = document.createElement("div");
    bubble.className = "bubble";
    bubble.textContent = text;
    row.appendChild(bubble);
    simChat.appendChild(row);
    scrollSim();
  };

  const appendBotMessage = ({ text, card, meta }) => {
    const row = document.createElement("div");
    row.className = "msg bot" + (card ? " msg-with-card" : "");

    const avatar = document.createElement("span");
    avatar.className = "msg-avatar";
    avatar.setAttribute("aria-hidden", "true");
    avatar.innerHTML = SIM_ICON.chat;

    const body = document.createElement("div");
    body.className = "msg-body";

    if (meta) {
      const metaEl = document.createElement("span");
      metaEl.className = "msg-meta";
      metaEl.innerHTML = `${SIM_ICON.sparkle}<span>${meta}</span>`;
      body.appendChild(metaEl);
    }

    const bubble = document.createElement("div");
    bubble.className = "bubble";
    bubble.textContent = text;
    body.appendChild(bubble);

    if (card) {
      const holder = document.createElement("div");
      holder.innerHTML = card.trim();
      if (holder.firstElementChild) body.appendChild(holder.firstElementChild);
    }

    row.append(avatar, body);
    simChat.appendChild(row);
    scrollSim();
  };

  const appendTyping = () => {
    const row = document.createElement("div");
    row.className = "msg bot";
    row.dataset.typing = "true";
    row.innerHTML = `<span class="msg-avatar" aria-hidden="true">${SIM_ICON.chat}</span><div class="bubble typing" role="status" aria-label="자동응답 작성 중"><i></i><i></i><i></i></div>`;
    simChat.appendChild(row);
    scrollSim();
    return row;
  };

  const runScenario = (key) => {
    if (simBusy) return;
    const sc = SIM_SCENARIOS[key];
    if (!sc) return;

    setBusy(true);
    appendUserMessage(sc.user);

    timers.push(
      setTimeout(() => {
        const typingRow = appendTyping();
        timers.push(
          setTimeout(() => {
            typingRow.remove();
            appendBotMessage({
              text: sc.reply,
              card: sc.card,
              meta: `자동응답 · ${(SIM_REPLY_DELAY / 1000).toFixed(1)}초`,
            });
            setBusy(false);
          }, SIM_REPLY_DELAY - 400)
        );
      }, 400)
    );
  };

  const initSim = () => {
    timers.forEach(clearTimeout);
    timers = [];
    simChat.innerHTML = "";
    addDayChip();
    appendBotMessage({
      text: "안녕하세요! ReplyLab 자동응답 데모입니다. 고객이 자주 묻는 질문을 아래 버튼에서 골라 보시면 실제 응답 흐름을 그대로 확인하실 수 있어요.",
    });
    scrollSim();
    setBusy(false);
  };

  simButtons.forEach((btn) => {
    btn.addEventListener("click", () => runScenario(btn.dataset.scenario));
  });

  if (simReset) simReset.addEventListener("click", initSim);

  /* 히어로의 ‘작동 예시 보기’ → 시뮬레이터 강조 + 첫 질문으로 포커스 */
  const heroDemoBtn = document.getElementById("heroDemoBtn");
  if (heroDemoBtn && simCard) {
    heroDemoBtn.addEventListener("click", () => {
      simCard.classList.remove("is-pulsing");
      void simCard.offsetWidth;
      simCard.classList.add("is-pulsing");
      setTimeout(() => simCard.classList.remove("is-pulsing"), 1500);
      if (simButtons[0]) setTimeout(() => simButtons[0].focus({ preventScroll: true }), 500);
    });
  }

  initSim();
}

/* ── 7. FAQ 아코디언 ───────────────────────────────────── */
function initFaq() {
  const buttons = Array.from(document.querySelectorAll(".faq-q"));
  if (!buttons.length) return;

  const closeItem = (btn) => {
    const item = btn.closest(".faq-item");
    const panel = document.getElementById(btn.getAttribute("aria-controls"));
    item.classList.remove("is-open");
    btn.setAttribute("aria-expanded", "false");
    if (panel) {
      panel.inert = true;
      panel.setAttribute("aria-hidden", "true");
    }
  };

  const openItem = (btn) => {
    const item = btn.closest(".faq-item");
    const panel = document.getElementById(btn.getAttribute("aria-controls"));
    item.classList.add("is-open");
    btn.setAttribute("aria-expanded", "true");
    if (panel) {
      panel.inert = false;
      panel.removeAttribute("aria-hidden");
    }
  };

  buttons.forEach((btn) => {
    const panel = document.getElementById(btn.getAttribute("aria-controls"));
    if (panel) {
      panel.inert = true;
      panel.setAttribute("aria-hidden", "true");
    }
    btn.addEventListener("click", () => {
      const isOpen = btn.getAttribute("aria-expanded") === "true";
      buttons.forEach((other) => {
        if (other !== btn && other.getAttribute("aria-expanded") === "true") closeItem(other);
      });
      if (isOpen) closeItem(btn);
      else openItem(btn);
    });
  });
}

/* ── 8. 요금제 CTA → 폼 플랜 자동 선택 ─────────────────── */
function initPlanCta() {
  const planSelect = document.getElementById("plan");
  if (!planSelect) return;

  document.querySelectorAll("[data-plan-cta]").forEach((link) => {
    link.addEventListener("click", () => {
      planSelect.value = link.dataset.planCta;
      const field = planSelect.closest(".field");
      if (!field) return;
      field.classList.remove("is-flash");
      void field.offsetWidth;
      field.classList.add("is-flash");
      setTimeout(() => field.classList.remove("is-flash"), 1800);
    });
  });
}

/* ── 9. 문의 폼 · 요약 카드 · 모달 ─────────────────────── */
function initLeadForm() {
  const form = document.getElementById("leadForm");
  if (!form) return;

  const summaryModal = document.getElementById("summaryModal");
  const modalDialog = summaryModal ? summaryModal.querySelector(".modal-dialog") : null;
  const modalTitle = document.getElementById("modalTitle");
  const modalDesc = document.getElementById("modalDesc");
  const modalIcon = document.getElementById("modalIcon");
  const modalStatus = document.getElementById("modalStatus");
  const modalMailBtn = document.getElementById("modalMailBtn");
  const modalMailLabel = document.getElementById("modalMailLabel");
  const summaryList = document.getElementById("summaryList");
  const copySummaryBtn = document.getElementById("copySummaryBtn");

  const inlineReceipt = document.getElementById("inlineReceipt");
  const inlineReceiptDesc = document.getElementById("inlineReceiptDesc");
  const inlineSummaryList = document.getElementById("inlineSummaryList");
  const inlineMailBtn = document.getElementById("inlineMailBtn");
  const inlineCopyBtn = document.getElementById("inlineCopyBtn");
  const inlineStatus = document.getElementById("inlineStatus");
  const inlineEditBtn = document.getElementById("inlineEditBtn");

  const submitBtn = document.getElementById("submitBtn");
  const submitLabel = submitBtn ? submitBtn.querySelector(".submit-label") : null;

  const checkboxes = Array.from(form.querySelectorAll('input[name="channels"]'));
  const channelsError = document.getElementById("channels-error");

  let lastSummary = null;
  let lastFocusedEl = null;

  const FIELD_CONFIG = [
    {
      id: "company",
      errorId: "company-error",
      validate: (v) => (v.trim() ? "" : "회사·브랜드명을 입력해 주세요."),
    },
    {
      id: "contactInfo",
      errorId: "contactInfo-error",
      validate: (v) => {
        const t = v.trim();
        if (!t) return "이메일 또는 연락처를 입력해 주세요.";
        const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(t);
        const digits = (t.match(/\d/g) || []).length;
        const isPhone = /^[0-9+\-\s()]{8,20}$/.test(t) && digits >= 8;
        return isEmail || isPhone
          ? ""
          : "이메일(name@brand.com) 또는 연락처 형식으로 입력해 주세요.";
      },
    },
    {
      id: "industry",
      errorId: "industry-error",
      validate: (v) => (v ? "" : "업종을 선택해 주세요."),
    },
    {
      id: "volume",
      errorId: "volume-error",
      validate: (v) => (v ? "" : "월 평균 문의 건수를 선택해 주세요."),
    },
  ];

  const showFieldError = (fieldEl, errorEl, message) => {
    if (!errorEl) return;
    if (message) {
      errorEl.textContent = message;
      errorEl.hidden = false;
      fieldEl.setAttribute("aria-invalid", "true");
    } else {
      errorEl.textContent = "";
      errorEl.hidden = true;
      fieldEl.removeAttribute("aria-invalid");
    }
  };

  const showChannelsError = (message) => {
    if (!channelsError) return;
    if (message) {
      channelsError.textContent = message;
      channelsError.hidden = false;
    } else {
      channelsError.textContent = "";
      channelsError.hidden = true;
    }
  };

  const validateForm = () => {
    let firstInvalid = null;

    FIELD_CONFIG.forEach((cfg) => {
      const el = document.getElementById(cfg.id);
      if (!el) return;
      const msg = cfg.validate(el.value);
      showFieldError(el, document.getElementById(cfg.errorId), msg);
      if (msg && !firstInvalid) firstInvalid = el;
    });

    const checked = checkboxes.filter((c) => c.checked);
    if (!checked.length) {
      showChannelsError("희망 채널을 하나 이상 선택해 주세요.");
      if (!firstInvalid) firstInvalid = checkboxes[0] || null;
    } else {
      showChannelsError("");
    }

    if (firstInvalid) {
      firstInvalid.scrollIntoView({ block: "center", behavior: prefersReducedMotion ? "auto" : "smooth" });
      setTimeout(() => firstInvalid.focus({ preventScroll: true }), prefersReducedMotion ? 0 : 250);
      return false;
    }
    return true;
  };

  const handleFieldChange = (e) => {
    const t = e.target;
    if (!t) return;
    if (t.name === "channels") {
      if (checkboxes.some((c) => c.checked)) showChannelsError("");
      return;
    }
    const cfg = FIELD_CONFIG.find((c) => c.id === t.id);
    if (cfg) {
      const msg = cfg.validate(t.value);
      if (!msg) showFieldError(t, document.getElementById(cfg.errorId), "");
    }
  };

  form.addEventListener("input", handleFieldChange);
  form.addEventListener("change", handleFieldChange);

  const formatDateTime = (d) =>
    d.toLocaleString("ko-KR", {
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });

  const buildPayload = () => {
    const fd = new FormData(form);
    return {
      company: String(fd.get("company") || "").trim(),
      contact: String(fd.get("contactInfo") || "").trim(),
      industry: String(fd.get("industry") || ""),
      channels: fd.getAll("channels").map(String),
      volume: String(fd.get("volume") || ""),
      plan: String(fd.get("plan") || ""),
      message: String(fd.get("message") || "").trim(),
      submittedAt: new Date().toISOString(),
      source: window.location.href,
      form: "replylab-b2b",
    };
  };

  const buildSummaryRows = (payload) => [
    ["회사·브랜드명", payload.company],
    ["담당자 연락처", payload.contact],
    ["업종", payload.industry],
    ["희망 채널", payload.channels.join(", ")],
    ["월 평균 문의 건수", payload.volume],
    ["관심 플랜", payload.plan || "미정"],
    ["궁금한 점", payload.message || "—"],
    ["작성 일시", formatDateTime(new Date(payload.submittedAt))],
  ];

  const buildSummaryText = (rows) =>
    [
      `[${BRAND.name} 무료 자동화 진단 신청]`,
      ...rows.map(([label, value]) => `· ${label}: ${value}`),
      "",
      "※ 이 내용은 ReplyLab 웹사이트의 무료 진단 신청서에서 정리되었습니다.",
    ].join("\n");

  const buildMailto = (payload, text) =>
    `mailto:${BRAND.email}?subject=${encodeURIComponent(
      `[${BRAND.name}] 무료 자동화 진단 신청 — ${payload.company}`
    )}&body=${encodeURIComponent(text)}`;

  const renderSummaryList = (container, rows) => {
    if (!container) return;
    container.innerHTML = "";
    rows.forEach(([label, value]) => {
      const row = document.createElement("div");
      const dt = document.createElement("dt");
      dt.textContent = label;
      const dd = document.createElement("dd");
      dd.textContent = value;
      row.append(dt, dd);
      container.appendChild(row);
    });
  };

  const STATE_COPY = {
    unset: {
      title: "신청서가 정리됐어요",
      desc: `아직 자동 접수 서버가 연결되지 않아, 아래 내용을 복사해 보내거나 메일 앱으로 전송해 주세요. <strong>${BRAND.email}</strong> 으로 전송되면 접수가 완료됩니다.`,
      inlineDesc: `아래 내용을 복사하거나 ‘메일 앱으로 보내기’로 보내 주세요. ${BRAND.email} 로 전송되면 접수가 완료됩니다.`,
      iconClass: "",
      mailLabel: "메일 앱으로 보내기",
    },
    sent: {
      title: "신청서가 전송됐어요",
      desc: "신청서가 접수 창구로 전송됐습니다. 영업일 기준 1일 이내에 답장드립니다. 메일로 사본을 한 번 더 보내 두시면 더 확실해요.",
      inlineDesc: "신청서가 전송됐어요. 영업일 기준 1일 이내에 답장드립니다.",
      iconClass: "is-ok",
      mailLabel: "메일로 사본 보내기",
    },
    failed: {
      title: "신청서가 정리됐어요",
      desc: "자동 접수 전송에 실패했어요. 아래 내용을 복사하거나 메일 앱으로 보내 주시면 확실하게 접수됩니다.",
      inlineDesc: "자동 접수 전송에 실패했어요. 아래 내용을 복사하거나 메일 앱으로 보내 주세요.",
      iconClass: "is-warn",
      mailLabel: "메일 앱으로 보내기",
    },
  };

  const setSubmitting = (busy) => {
    if (!submitBtn) return;
    submitBtn.disabled = busy;
    submitBtn.classList.toggle("is-loading", busy);
    if (submitLabel) submitLabel.textContent = busy ? "신청서 정리 중…" : "무료 진단 · 견적 신청서 제출";
  };

  const openModal = () => {
    if (!summaryModal) return;
    lastFocusedEl = document.activeElement;
    summaryModal.hidden = false;
    document.body.classList.add("modal-open");
    if (modalStatus) {
      modalStatus.textContent = "";
      modalStatus.classList.remove("is-error");
    }
    if (modalDialog) modalDialog.focus({ preventScroll: true });
  };

  const closeModal = () => {
    if (!summaryModal || summaryModal.hidden) return;
    summaryModal.hidden = true;
    document.body.classList.remove("modal-open");
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus({ preventScroll: true });
    }
  };

  const applySummaryToDom = (summary) => {
    const copy = STATE_COPY[summary.state] || STATE_COPY.unset;

    if (modalTitle) modalTitle.textContent = copy.title;
    if (modalDesc) modalDesc.innerHTML = copy.desc;
    if (modalIcon) modalIcon.className = `modal-icon ${copy.iconClass}`.trim();
    if (modalMailBtn) modalMailBtn.setAttribute("href", summary.mailto);
    if (modalMailLabel) modalMailLabel.textContent = copy.mailLabel;
    renderSummaryList(summaryList, summary.rows);

    if (inlineReceiptDesc) inlineReceiptDesc.textContent = copy.inlineDesc;
    if (inlineMailBtn) inlineMailBtn.setAttribute("href", summary.mailto);
    renderSummaryList(inlineSummaryList, summary.rows);

    if (modalStatus) {
      modalStatus.textContent = "";
      modalStatus.classList.remove("is-error");
    }
    if (inlineStatus) {
      inlineStatus.textContent = "";
      inlineStatus.classList.remove("is-error");
    }
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const payload = buildPayload();
    const rows = buildSummaryRows(payload);
    const text = buildSummaryText(rows);
    const mailto = buildMailto(payload, text);

    setSubmitting(true);
    let state = "unset";

    if (SHEET_WEBHOOK_URL) {
      try {
        await fetch(SHEET_WEBHOOK_URL, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify(payload),
        });
        state = "sent";
      } catch (err) {
        console.warn("[ReplyLab] 신청서 웹훅 전송 실패:", err);
        state = "failed";
      }
    }

    setSubmitting(false);

    lastSummary = { payload, rows, text, mailto, state };
    applySummaryToDom(lastSummary);

    if (inlineReceipt) inlineReceipt.hidden = false;
    openModal();
  });

  /* 모달 닫기 (배경 · X · 닫기 버튼 · ESC) */
  if (summaryModal) {
    summaryModal.addEventListener("click", (e) => {
      if (e.target.closest("[data-modal-close]")) closeModal();
    });

    document.addEventListener("keydown", (e) => {
      if (summaryModal.hidden) return;
      if (e.key === "Escape") {
        e.preventDefault();
        closeModal();
        return;
      }
      if (e.key === "Tab" && modalDialog) {
        const focusables = Array.from(
          modalDialog.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
        ).filter((el) => el.offsetParent !== null);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first || document.activeElement === modalDialog) {
            e.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* 복사 버튼 */
  const handleCopySummary = async (btn, statusEl) => {
    if (!lastSummary) return;
    const ok = await copyText(lastSummary.text);
    if (ok) {
      flashButtonLabel(btn, "복사됨 ✓", true);
      if (statusEl) {
        statusEl.classList.remove("is-error");
        statusEl.textContent = "신청서 내용이 클립보드에 복사됐어요.";
      }
    } else if (statusEl) {
      statusEl.classList.add("is-error");
      statusEl.textContent = "복사가 차단됐어요. 내용을 길게 눌러 직접 복사해 주세요.";
    }
  };

  if (copySummaryBtn) copySummaryBtn.addEventListener("click", () => handleCopySummary(copySummaryBtn, modalStatus));
  if (inlineCopyBtn) inlineCopyBtn.addEventListener("click", () => handleCopySummary(inlineCopyBtn, inlineStatus));

  /* 인라인 요약 → 내용 수정하기 */
  if (inlineEditBtn) {
    inlineEditBtn.addEventListener("click", () => {
      if (inlineReceipt) inlineReceipt.hidden = true;
      form.scrollIntoView({ block: "start", behavior: prefersReducedMotion ? "auto" : "smooth" });
      const company = document.getElementById("company");
      if (company) setTimeout(() => company.focus({ preventScroll: true }), prefersReducedMotion ? 0 : 350);
    });
  }

  /* 이메일 주소 복사 버튼 */
  const copyEmailBtn = document.getElementById("copyEmailBtn");
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", async () => {
      const ok = await copyText(copyEmailBtn.dataset.copy || BRAND.email);
      flashButtonLabel(copyEmailBtn, ok ? "복사됨 ✓" : "복사 실패", ok);
    });
  }
}

/* ── 10. 부트 ──────────────────────────────────────────── */
document.addEventListener("DOMContentLoaded", () => {
  applyBrand();
  initHeader();
  initReveal();
  initSimulator();
  initFaq();
  initPlanCta();
  initLeadForm();
});

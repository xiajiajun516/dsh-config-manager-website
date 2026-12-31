/**
 * Client-side progressive enhancement for the homepage (ADR-014).
 * Pure vanilla TypeScript: hero export-policy chips, 4-stage slider,
 * capability list, proof counters, copy buttons, and FAQ accordion.
 */

interface StageEntry {
  clause: string;
  note: string;
  name: string;
  facts: Array<[string, string]>;
}

const EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';

function copyText(text: string): Promise<void> {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text);
  }
  return new Promise((resolve, reject) => {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    document.body.appendChild(ta);
    ta.select();
    try {
      if (document.execCommand('copy')) resolve();
      else reject(new Error('copy failed'));
    } catch (err) {
      reject(err);
    }
    document.body.removeChild(ta);
  });
}

export function initHomeInteractions(): void {
  if (!document.body.classList.contains('home')) return;

  const isZh = document.documentElement.lang.toLowerCase().startsWith('zh');
  const reducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* --- 1. Hero export-policy chips --- */
  const chips = { secrets: false, encrypt: false, schedule: false };
  const segOff = document.querySelector<HTMLButtonElement>('.seg-btn[data-encrypt="off"]');
  const segOn = document.querySelector<HTMLButtonElement>('.seg-btn[data-encrypt="on"]');
  const policyEl = document.querySelector<HTMLElement>('[data-policy-text]');

  const setChipValue = (name: string, text: string) => {
    const el = document.querySelector<HTMLElement>(`[data-chip-value="${name}"]`);
    if (!el || el.textContent === text) return;
    el.textContent = text;
    if (!reducedMotion && el.animate) {
      el.animate(
        [
          { transform: 'translateY(5px) scale(0.94)', opacity: 0.3 },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 320, easing: EASE }
      );
    }
  };

  const renderChips = () => {
    document.querySelectorAll<HTMLButtonElement>('[data-switch]').forEach((btn) => {
      const key = btn.dataset.switch as 'secrets' | 'schedule' | undefined;
      if (key) btn.setAttribute('aria-checked', String(chips[key]));
    });
    if (segOff) {
      segOff.disabled = chips.secrets;
      segOff.classList.toggle('is-on', !chips.encrypt);
      segOff.setAttribute('aria-pressed', String(!chips.encrypt));
    }
    if (segOn) {
      segOn.classList.toggle('is-on', chips.encrypt);
      segOn.setAttribute('aria-pressed', String(chips.encrypt));
    }

    setChipValue('secrets', chips.secrets ? (isZh ? '开' : 'On') : isZh ? '关' : 'Off');
    setChipValue(
      'encrypt',
      chips.secrets
        ? isZh
          ? '自动 · AES-256-GCM'
          : 'Auto · AES-256-GCM'
        : chips.encrypt
          ? 'AES-256-GCM'
          : isZh
            ? '明文'
            : 'Plain'
    );
    setChipValue(
      'schedule',
      chips.schedule ? (isZh ? '每 24 小时' : 'Every 24h') : isZh ? '关' : 'Off'
    );

    const tail = chips.schedule
      ? isZh
        ? ' 定时备份每 24 小时一次，恒不含密钥。'
        : ' Scheduled backups run every 24 hours without secrets.'
      : '';
    let base: string;
    if (chips.secrets) {
      base = isZh
        ? '将导出密钥，加密已自动切到 scrypt + AES-256-GCM。'
        : 'Secrets will be exported with scrypt + AES-256-GCM; the password stays in memory.';
    } else if (chips.encrypt) {
      base = isZh
        ? '备份将以 scrypt + AES-256-GCM 加密，密码只在内存中。'
        : 'Backups are encrypted with scrypt + AES-256-GCM; the password stays in memory.';
    } else {
      base = isZh
        ? '密钥默认不出门；打开「导出密钥」时，加密自动开启。'
        : 'Secrets stay home. Turn on export and encryption switches to scrypt + AES-256-GCM.';
    }
    const nextText = base + tail;
    if (policyEl && policyEl.textContent !== nextText) {
      policyEl.textContent = nextText;
      if (!reducedMotion && policyEl.animate) {
        policyEl.animate(
          [
            { opacity: 0, transform: 'translateY(6px)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 320, easing: EASE }
        );
      }
    }
  };

  document.querySelectorAll<HTMLButtonElement>('[data-switch]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.switch as 'secrets' | 'schedule' | undefined;
      if (!key) return;
      chips[key] = !chips[key];
      if (key === 'secrets' && chips.secrets) chips.encrypt = true;
      renderChips();
    });
  });

  segOff?.addEventListener('click', () => {
    if (segOff.disabled) return;
    chips.encrypt = false;
    renderChips();
  });

  segOn?.addEventListener('click', () => {
    chips.encrypt = true;
    renderChips();
  });

  renderChips();

  /* --- 2. How it works: 4-stage slider --- */
  let stages: StageEntry[] = [];
  const dataEl = document.getElementById('how-data');
  if (dataEl?.textContent) {
    try {
      stages = JSON.parse(dataEl.textContent) as StageEntry[];
    } catch {
      /* ignore malformed stage JSON */
    }
  }
  const stageRange = document.getElementById('how-range') as HTMLInputElement | null;
  const rail = document.querySelector<HTMLElement>('.perform-rail');
  let currentStage = 0;

  const applyStage = (idx: number, animate: boolean) => {
    if (!stageRange || stages.length === 0) return;
    const clamped = Math.max(0, Math.min(stages.length - 1, idx));
    const changed = clamped !== currentStage;
    currentStage = clamped;
    stageRange.value = String(clamped);
    rail?.style.setProperty('--p', String(clamped / Math.max(1, stages.length - 1)));

    const d = stages[clamped];
    if (d) {
      const clause = document.getElementById('how-title');
      if (clause) {
        const lines = d.clause.split('\n');
        clause.replaceChildren();
        lines.forEach((line, i) => {
          if (i > 0) clause.appendChild(document.createElement('br'));
          clause.appendChild(document.createTextNode(line));
        });
      }
      const note = document.getElementById('how-note');
      if (note) note.textContent = d.note;
      const factsEl = document.getElementById('how-facts');
      if (factsEl) {
        factsEl.replaceChildren(
          ...d.facts.map(([k, v]) => {
            const wrap = document.createElement('div');
            wrap.className = 'fact';
            const dt = document.createElement('dt');
            dt.textContent = k;
            const dd = document.createElement('dd');
            dd.textContent = v;
            wrap.append(dt, dd);
            return wrap;
          })
        );
      }
      if (animate && changed && !reducedMotion) {
        if (clause?.animate) {
          clause.animate(
            [
              { opacity: 0, transform: 'translateY(16px)' },
              { opacity: 1, transform: 'none' },
            ],
            { duration: 460, easing: EASE }
          );
        }
        if (note?.animate) {
          note.animate(
            [
              { opacity: 0, transform: 'translateY(10px)' },
              { opacity: 1, transform: 'none' },
            ],
            { duration: 460, delay: 50, easing: EASE, fill: 'backwards' }
          );
        }
      }
    }

    document.querySelectorAll<HTMLElement>('#how-frags .frag').forEach((f, k) => {
      const on = k === clamped;
      f.classList.toggle('is-on', on);
      if (on) f.removeAttribute('aria-hidden');
      else f.setAttribute('aria-hidden', 'true');
    });
    document.querySelectorAll<HTMLButtonElement>('.rail-name').forEach((b, k) => {
      const on = k === clamped;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', String(on));
    });
  };

  if (stageRange) {
    stageRange.addEventListener('input', () => applyStage(Number(stageRange.value), true));
    document.querySelectorAll<HTMLButtonElement>('.rail-name').forEach((b) => {
      b.addEventListener('click', () => applyStage(Number(b.dataset.stage ?? '0'), true));
    });
    applyStage(0, false);
  }

  /* --- 3. Capability list: hover / click / keyboard --- */
  const cmdRows = Array.from(document.querySelectorAll<HTMLElement>('#cmd-rows .cmd-row'));
  const cmdBtns = cmdRows
    .map((r) => r.querySelector<HTMLButtonElement>('.cmd-row-btn'))
    .filter((b): b is HTMLButtonElement => b !== null);
  const selectRow = (row: HTMLElement) => {
    cmdRows.forEach((r) => {
      const on = r === row;
      r.classList.toggle('is-on', on);
      r.querySelector('.cmd-row-btn')?.setAttribute('aria-expanded', String(on));
    });
  };
  cmdRows.forEach((r, i) => {
    const btn = r.querySelector<HTMLButtonElement>('.cmd-row-btn');
    r.addEventListener('mouseenter', () => selectRow(r));
    if (!btn) return;
    btn.addEventListener('click', () => selectRow(r));
    btn.addEventListener('focus', () => selectRow(r));
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const delta = e.key === 'ArrowDown' ? 1 : -1;
        const next = cmdBtns[(i + delta + cmdBtns.length) % cmdBtns.length];
        next?.focus();
      }
    });
  });

  /* --- 4. FAQ accordion (single open) --- */
  const faqItems = Array.from(document.querySelectorAll<HTMLElement>('.faq-v-item'));
  faqItems.forEach((item) => {
    const btn = item.querySelector<HTMLButtonElement>('.faq-v-q');
    const panel = item.querySelector<HTMLElement>('.faq-v-a');
    if (!btn || !panel) return;
    btn.addEventListener('click', () => {
      const wasOpen = item.classList.contains('is-open');
      faqItems.forEach((it) => {
        if (it === item) return;
        it.classList.remove('is-open');
        it.querySelector('.faq-v-q')?.setAttribute('aria-expanded', 'false');
        it.querySelector('.faq-v-a')?.setAttribute('aria-hidden', 'true');
      });
      item.classList.toggle('is-open', !wasOpen);
      btn.setAttribute('aria-expanded', String(!wasOpen));
      panel.setAttribute('aria-hidden', String(wasOpen));
    });
  });

  /* --- 5. Proof counters count up once on reveal --- */
  const counts = Array.from(document.querySelectorAll<HTMLElement>('[data-count]'));
  if (counts.length > 0 && !reducedMotion && 'IntersectionObserver' in window) {
    let started = false;
    const runCounts = () => {
      if (started) return;
      started = true;
      counts.forEach((el, idx) => {
        const target = Number(el.dataset.count) || 0;
        let start: number | null = null;
        const step = (ts: number) => {
          if (start === null) start = ts;
          const p = Math.min(1, (ts - start) / 900);
          el.textContent = String(Math.round(target * (1 - Math.pow(1 - p, 3))));
          if (p < 1) requestAnimationFrame(step);
          else el.textContent = String(target);
        };
        setTimeout(() => requestAnimationFrame(step), 50 * (idx % 6));
      });
    };
    const board = document.querySelector<HTMLElement>('.tile-board');
    if (board) {
      const bio = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            runCounts();
            bio.disconnect();
          }
        },
        { threshold: 0.2 }
      );
      bio.observe(board);
    }
  }

  /* --- 6. Command/install tab switchers (Hero quick-install + CLI explorer) --- */
  document.querySelectorAll<HTMLElement>('[data-switcher]').forEach((root) => {
    const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
    const cmdEl = root.querySelector<HTMLElement>('[data-switcher-cmd]');
    const noteEl = root.querySelector<HTMLElement>('[data-switcher-note]');
    const copyBtn = root.querySelector<HTMLButtonElement>('[data-switcher-copy]');

    const activate = (tab: HTMLButtonElement) => {
      tabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-on', active);
        t.setAttribute('aria-selected', String(active));
      });
      const cmd = tab.dataset.tabCmd ?? '';
      const note = tab.dataset.tabNote ?? '';
      if (cmdEl) cmdEl.textContent = cmd;
      if (noteEl) noteEl.textContent = note;
      if (copyBtn) {
        copyBtn.dataset.copy = cmd;
        copyBtn.classList.remove('is-copied');
      }
    };

    tabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => activate(tab));
      tab.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          const delta = e.key === 'ArrowRight' ? 1 : -1;
          const next = tabs[(idx + delta + tabs.length) % tabs.length];
          if (next) {
            activate(next);
            next.focus();
          }
        }
      });
    });
  });

  /* --- 7. Copy command buttons with toast feedback --- */
  const toastEl = document.getElementById('toast');
  let toastTimer: number | undefined;
  const showToast = (msg: string) => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    requestAnimationFrame(() => toastEl.classList.add('is-show'));
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove('is-show');
      window.setTimeout(() => {
        toastEl.hidden = true;
      }, 260);
    }, 1800);
  };

  document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const text = btn.dataset.copy ?? '';
      copyText(text)
        .then(() => {
          btn.classList.add('is-copied');
          showToast(isZh ? '已复制到剪贴板' : 'Copied to clipboard');
          window.setTimeout(() => btn.classList.remove('is-copied'), 1800);
        })
        .catch(() => {
          showToast(
            isZh ? '复制失败，请手动选择命令' : 'Copy failed — select the command manually'
          );
        });
    });
  });
}

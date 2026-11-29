// history-data.mjs から history/ 以下の静的ページを生成する
// 使い方: node tools/build-history.mjs
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { EVENTS } from "./history-data.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "history");
const THIS_YEAR = 2026;

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const COLORS = ["var(--c1)", "var(--c2)", "var(--c3)", "var(--c4)", "var(--c5)"];
const SKIES = {
  default: ["#9FDBFF", "#E2F5FF", "#9BE08A"],
  founding: ["#FFD6A8", "#FFF1D6", "#8FD7A0"],
  republic: ["#CDB8FF", "#F0E9FF", "#A6E3B8"],
  geese: ["#2F3470", "#6F6CB0", "#5E7F52"],
  hannibal: ["#BFE6FF", "#F4FBFF", "#FFFFFF"],
  spartacus: ["#FFB8A0", "#FFE4D2", "#D9B98C"],
  caesar: ["#9FDBFF", "#E2F5FF", "#7FCBE8"],
  pompeii: ["#FF9F8A", "#FFD9C4", "#B9A68E"],
  colosseum: ["#FFE08A", "#FFF6D2", "#E8C89A"],
  fall: ["#FFB59E", "#FFE0C2", "#B7C69A"],
};

function yearText(ev) {
  const y = ev.year < 0 ? `紀元前${-ev.year}年` : `${ev.year}年`;
  return y + (ev.approx ? "ごろ" : "");
}
function agoText(ev) {
  const ago = THIS_YEAR - ev.year - (ev.year < 0 ? 1 : 0);
  return `いまから約${Math.round(ago / 10) * 10}年前`;
}
function era(ev) {
  if (ev.year < -509) return "王さまの時代（王政）";
  if (ev.year < -27) return "みんなでリーダーをえらぶ時代（共和政）";
  return "皇帝の時代（帝政）";
}
const popTitle = (s) => [...s].map((ch) => `<span>${esc(ch)}</span>`).join("");

function head(title, desc) {
  return `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=M+PLUS+Rounded+1c:wght@500;700;800&display=swap">
<link rel="stylesheet" href="style.css">
</head>
<body>
<div class="wrap">
`;
}
const foot = `  <footer>出来事の年や数字には、いくつかの説があるものもあります。伝説のお話には「伝説」マークをつけています。</footer>
</div>
</body>
</html>
`;

function eventPage(ev, i) {
  const prev = EVENTS[i - 1], next = EVENTS[i + 1];
  const sky = SKIES[ev.id] || SKIES.default;
  const cc = (k) => COLORS[(i + k) % COLORS.length];
  const scene = ev.scene.map(([e, x, y, s, r], k) =>
    `<span class="it" style="left:${x}%;top:${y}%;font-size:${s}em;--r:${r}deg;--d:${(k * 0.4).toFixed(1)}s">${e}</span>`).join("");
  const steps = ev.steps.map((s, k) => `
      <li><span class="no" style="--cc:${cc(k)}" aria-hidden="true">${s.e}</span><div><h3>${esc(s.h)}</h3><p>${esc(s.t)}</p></div></li>`).join("");
  const wow = ev.wow.map((w) => `<li>${esc(w)}</li>`).join("");
  const words = ev.words.length ? `
  <section class="card">
    <h2><span class="em" aria-hidden="true">📖</span>ことばメモ</h2>
    <dl class="words">${ev.words.map(([w, t]) => `<dt>${esc(w)}</dt><dd>${esc(t)}</dd>`).join("")}</dl>
  </section>` : "";
  const opts = ev.quiz.c.map((c, k) => `<button type="button" id="opt-${k}" data-ok="${k === ev.quiz.a ? 1 : 0}">${esc(c)}</button>`).join("");
  const pager = `
  <nav class="pager">
    ${prev ? `<a class="prev" href="${prev.id}.html"><span class="lbl">← ひとつ前</span><span class="t">${esc(prev.title)}</span></a>` : ""}
    ${next ? `<a class="next" href="${next.id}.html"><span class="lbl">つぎの出来事 →</span><span class="t">${esc(next.title)}</span></a>` : `<a class="next" href="index.html"><span class="lbl">さいごまで読んだね！</span><span class="t">年表にもどる</span></a>`}
  </nav>`;

  return head(`${ev.title}｜よくわかる ローマのれきし`, ev.catch) + `  <nav class="topnav"><a href="index.html">← 年表にもどる</a><a href="../">クイズであそぶ</a></nav>

  <header class="mast">
    <span class="yearchip">${esc(yearText(ev))}（${esc(agoText(ev))}）</span>
    ${ev.legend ? `<span class="legend">伝説のお話</span>` : ""}
    <h1>${esc(ev.title)}</h1>
  </header>

  <div class="scene" role="img" aria-label="${esc(ev.title)}のイラスト" style="--sky1:${sky[0]};--sky2:${sky[1]};--ground:${sky[2]}">${scene}</div>

  <p class="catch">${esc(ev.catch)}</p>

  <section class="card">
    <h2><span class="em" aria-hidden="true">📚</span>どんなことがあったの？</h2>
    <ol class="steps">${steps}
    </ol>
  </section>

  <section class="card">
    <h2><span class="em" aria-hidden="true">💡</span>へぇ〜！ポイント</h2>
    <ul class="wow">${wow}</ul>
  </section>

  <section class="card">
    <h2><span class="em" aria-hidden="true">🔗</span>いまにつながる</h2>
    <p class="today">${esc(ev.today)}</p>
  </section>
${words}
  <section class="card quiz">
    <h2><span class="em" aria-hidden="true">❓</span>ミニクイズ</h2>
    <p class="q">${esc(ev.quiz.q)}</p>
    <div class="opts">${opts}</div>
    <p class="ans" id="ans" hidden></p>
  </section>
${pager}
  <script>
    (function () {
      var btns = document.querySelectorAll(".quiz button");
      var ans = document.getElementById("ans");
      var exp = ${JSON.stringify(ev.quiz.x)};
      btns.forEach(function (b) {
        b.addEventListener("click", function () {
          var ok = b.dataset.ok === "1";
          btns.forEach(function (x) { x.disabled = true; if (x.dataset.ok === "1") x.classList.add("correct"); });
          if (!ok) b.classList.add("wrong");
          ans.className = "ans " + (ok ? "ok" : "ng");
          ans.textContent = (ok ? "せいかい！ " : "ざんねん！ ") + exp;
          ans.hidden = false;
        });
      });
    })();
  </script>
` + foot;
}

function indexPage() {
  let lastEra = "";
  const items = EVENTS.map((ev, i) => {
    const e = era(ev);
    const eraHead = e !== lastEra ? `\n    <li class="era-row"><p class="era">${esc(e)}</p></li>` : "";
    lastEra = e;
    return `${eraHead}
    <li><a class="ev" href="${ev.id}.html"><span class="icon" style="--cc:${COLORS[i % COLORS.length]}" aria-hidden="true">${ev.icon}</span><span class="body"><span class="yr">${esc(yearText(ev))}${ev.legend ? "（伝説）" : ""}</span><span class="ttl">${esc(ev.title)}</span><span class="ct">${esc(ev.catch)}</span></span></a></li>`;
  }).join("");
  return head("よくわかる ローマのれきし", "古代ローマの有名な出来事を、小学生にもわかるように絵とやさしい言葉で解説します。") + `  <nav class="topnav"><a href="../">← クイズ一覧へ</a></nav>

  <header class="mast">
    <span class="pre">よくわかる</span>
    <h1 class="pop" aria-label="ローマのれきし">${popTitle("ローマのれきし")}</h1>
    <p class="sub">2000年以上前のイタリアで、どんなことがあったのかな？<br>気になる出来事をえらんでね。</p>
  </header>

  <ol class="timeline">${items}
  </ol>
` + foot;
}

mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, "index.html"), indexPage());
EVENTS.forEach((ev, i) => writeFileSync(join(OUT, `${ev.id}.html`), eventPage(ev, i)));
console.log(`built ${EVENTS.length + 1} pages into history/`);

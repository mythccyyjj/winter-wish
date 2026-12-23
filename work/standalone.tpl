<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
  <meta name="theme-color" content="#030915">
  <title>圣诞星愿 · 承序员阿杰</title>
  <style>
    :root { color-scheme:dark; background:#030915; }
    * { box-sizing:border-box; }
    body { margin:0; font-family:system-ui,"PingFang SC","Microsoft YaHei",sans-serif; }
    html,body,#winter-wish { width:100%; height:100%; overflow:hidden; overscroll-behavior:none; }
    #winter-wish {
      --edge:clamp(12px,2.4vmin,34px);
      --base:calc(env(safe-area-inset-bottom,0px) + var(--edge));
      position:relative; isolation:isolate; background:#030915;
      user-select:none; -webkit-user-select:none; -webkit-tap-highlight-color:transparent;
    }
    .sky { position:absolute; inset:0; touch-action:none; cursor:grab; }
    .sky.turning { cursor:grabbing; }
    canvas { display:block; width:100%; height:100%; }
    .hint {
      position:absolute; inset:auto 0 var(--base); display:flex; align-items:center;
      justify-content:center; gap:15px; height:44px; margin:0; pointer-events:none;
      font-size:12px; font-weight:400; letter-spacing:.16em; line-height:1;
      color:#fff2da; text-shadow:0 1px 5px #020717,0 0 11px #020717;
      opacity:0; transition:opacity .45s;
    }
    .hint svg { width:10px; height:14px; fill:#ffda96; }
    .awake:not(.touched) .hint { animation:welcome 3.6s both; }
    @keyframes welcome { 0%,100% { opacity:0 } 16%,74% { opacity:.8 } }
    .controls {
      position:absolute; bottom:var(--base); right:calc(env(safe-area-inset-right,0px) + var(--edge));
      display:flex; gap:2px; align-items:center; pointer-events:none;
      transition:opacity .22s ease-out;
    }
    button {
      display:grid; place-items:center; width:44px; height:44px; padding:0;
      border:none; border-radius:50%; color:#eee6d7; background:transparent;
      cursor:pointer; pointer-events:auto; touch-action:manipulation;
      transition:color .2s,background-color .2s;
    }
    button[hidden],button .on,button[aria-pressed="true"] .off { display:none; }
    button[aria-pressed="true"] .on { display:inline; }
    button svg {
      display:block; width:21px; height:21px; stroke:currentColor; stroke-width:1.5;
      stroke-linecap:round; stroke-linejoin:round; fill:none;
      filter:drop-shadow(0 1px 3px #000e);
    }
    [data-deer] svg { width:25px; height:25px; stroke-width:1.55; }
    [data-sound][aria-pressed="true"] { color:#ffd48b; }
    button:focus-visible { outline:1px solid #ffdeab; outline-offset:-2px; }
    button:active,button:focus-visible { color:#ffdf9e; background:#f9cd811c; }
    .still .controls { opacity:.53; transition:opacity 1.15s ease; }
    @media (hover:hover) and (pointer:fine) {
      .still .controls { opacity:.18; }
      .still .controls:hover { opacity:1; transition-duration:.2s; }
      button:hover { color:#ffdf9e; background:#f9cd811c; }
    }
    .still .controls:has(:focus-visible) { opacity:1; transition-duration:.2s; }
    @media (max-width:760px), (orientation:portrait) {
      #winter-wish { --edge:9px; }
      .controls { left:calc(env(safe-area-inset-left,0px) + var(--edge)); gap:0; }
      [data-sound] { margin-left:auto; }
    }
    @media (max-width:530px) {
      .controls { top:calc(env(safe-area-inset-top,0px) + var(--edge)); align-items:flex-end; }
      [data-full] { position:absolute; top:0; right:0; }
      .hint { gap:8px; font-size:11px; letter-spacing:.08em; }
    }
    @media (max-width:360px) {
      #winter-wish { --edge:4px; }
      .hint { gap:5px; font-size:11px; letter-spacing:0; }
    }
    @media (prefers-reduced-motion:reduce) {
      .awake:not(.touched) .hint { animation:none; opacity:0; }
      .still .controls { opacity:.85; }
    }
    /*GATE*/
  </style>
</head>
<body>
  <main id="winter-wish">
    <!--ENTRY-->
    <div class="sky" hidden>
      <canvas role="img" aria-label="金色星光环绕的粒子圣诞树。轻触许愿，拖动旋转。"></canvas>
    </div>
    <p class="hint" aria-hidden="true">轻触许愿<svg viewBox="0 0 10 14"><path d="M5 0Q5.6 6.4 10 7Q5.6 7.6 5 14Q4.4 7.6 0 7Q4.4 6.4 5 0Z"/></svg>拖动旋转</p>
    <div class="controls" role="group" aria-label="星夜互动">
      <button type="button" data-edit title="修改 Logo" aria-label="修改 Logo" aria-keyshortcuts="E"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 5.5 4 4M5 15 16 4a2.83 2.83 0 0 1 4 4L9 19l-5 1 1-5ZM12 20h8"/></svg></button>
      <button type="button" data-cast aria-label="许愿" title="许愿" aria-keyshortcuts="Space Enter">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M20.8 11.2C19.8 14.7 15.1 18.6 12 21C8.7 18.4 2 13.3 2 8.5A5.3 5.3 0 0 1 12 6.1Q13 4.5 14.6 4"/>
          <path d="M19 1.7Q19.2 5.3 22.6 5.7Q19.2 6.1 19 9.7Q18.8 6.1 15.4 5.7Q18.8 5.3 19 1.7Z" fill="currentColor" stroke="none"/>
        </svg>
      </button>
      <button type="button" data-deer aria-label="重播雪橇" title="重播雪橇">
        <svg viewBox="0 0 28 28" aria-hidden="true">
          <path d="M12.4 15C11.8 10.2 4 12.7 5.2 2M5.9 7.9Q2.7 7.2 1.9 4.6M8.9 10.8Q10.4 8.9 9.7 5.6M15.6 15C16.2 10.2 24 12.7 22.8 2M22.1 7.9Q25.3 7.2 26.1 4.6M19.1 10.8Q17.6 8.9 18.3 5.6"/>
          <path d="M10 17Q7.7 14.4 4.1 15Q5.4 19 9.6 19.1M18 17Q20.3 14.4 23.9 15Q22.6 19 18.4 19.1"/>
          <path d="M9.8 18.6C9.8 13.7 18.2 13.7 18.2 18.6L16.7 23.6C16 26 12 26 11.3 23.6Z"/>
          <path d="M13.35 23.1H14.65"/>
        </svg>
      </button>
      <button type="button" data-sound aria-pressed="false" aria-label="开启音乐" title="开启音乐" aria-keyshortcuts="M">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path class="off" d="M3 3L21 21M9.5 5.1L20 3V14M8 11V17.6M14.2 16.8C13.7 19.3 17.8 19.7 19.4 17.7"/>
          <path class="on" d="M8 17.6V5.4L20 3V15.4M8 8.7L20 6.3"/>
          <ellipse cx="5.2" cy="18" rx="2.85" ry="2.35" transform="rotate(-18 5.2 18)"/>
          <ellipse class="on" cx="17.2" cy="15.8" rx="2.85" ry="2.35" transform="rotate(-18 17.2 15.8)"/>
        </svg>
      </button>
      <button type="button" data-run aria-pressed="false" aria-label="暂停动画" title="暂停动画" aria-keyshortcuts="P">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path class="off" d="M8 5V19M16 5V19" stroke-width="2.2"/>
          <path class="on" d="M7 4L20 12L7 20Z"/>
        </svg>
      </button>
      <button type="button" data-full aria-pressed="false" aria-label="进入全屏" title="进入全屏" aria-keyshortcuts="F">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path class="off" d="M9 4H4V9M15 4H20V9M4 15V20H9M20 15V20H15"/>
          <path class="on" d="M4 9H9V4M20 9H15V4M9 20V15H4M15 20V15H20"/>
        </svg>
      </button>
    </div>
  </main>
  <!--BUNDLE-->
</body>
</html>

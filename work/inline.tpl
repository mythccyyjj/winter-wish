<div id="winter-wish">
  <style>
    #winter-wish .sky {width:100%;aspect-ratio:1.16;touch-action:pan-y;overflow:hidden;background:var(--background)}
    #winter-wish .sky canvas {display:block;width:100%;height:100%;cursor:grab}
    #winter-wish .turning canvas {cursor:grabbing}
    #winter-wish .viz-controls {justify-content:center;margin-top:8px}
    /*GATE*/
    #winter-wish .welcome{width:100%;aspect-ratio:1.16;min-height:450px;--moon:color-mix(in srgb,var(--yellow) 20%,#ffefd2);--frost:color-mix(in srgb,var(--background) 10%,#f2f6ff)}
    #winter-wish .welcome .invitation{--star:70px;--space:18px;--headline:39px;--breath:22px}
    @media(max-width:540px){#winter-wish .sky,#winter-wish .welcome{aspect-ratio:.8}#winter-wish .welcome .invitation{--star:60px;--headline:34px;--breath:18px}}
  </style>
  <!--ENTRY-->
  <div class="sky" hidden>
    <canvas role="img" aria-label="飘雪中旋转的粒子圣诞树，圣诞老人驾着麋鹿雪橇飞过，金色星尘落下化为行楷签名承序员阿杰。拖动旋转，轻触许愿。"></canvas>
  </div>
  <div class="viz-controls">
    <button type="button" class="btn" data-edit>修改 Logo</button>
    <button type="button" class="btn" data-deer>重播雪橇</button>
    <button type="button" class="btn" data-cast>许愿</button>
    <button type="button" class="btn" data-sound aria-pressed="false"><span>开启音乐</span></button>
    <button type="button" class="btn" data-run aria-pressed="false"><span>暂停动画</span></button>
  </div>
</div>
<!--BUNDLE-->

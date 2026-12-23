function createWinterMusic(ctx) {
  const duration = 24, rate = 32000, size = duration * rate;
  let song, active;

  // A small bank of struck and bowed timbres. Each partial rings independently.
  function timbre(key, seconds, attack, partials) {
    const data = new Float32Array(Math.ceil(rate * seconds));
    const base = 2 * Math.PI * 440 * 2 ** ((key - 69) / 12) / rate;
    for (const [ratio, level, decay] of partials) {
      const fade = Math.exp(-1 / (rate * decay)), a = 2 * Math.cos(base * ratio) * fade;
      let prev = -level * Math.sin(base * ratio) / fade, cur = 0;
      for (let i = 0; i < data.length; i++) {
        data[i] += cur;
        const next = cur * a - prev * fade * fade;
        prev = cur;
        cur = next;
      }
    }
    for (let i = 0; i < data.length; i++) {
      const x = Math.min(1, i / (rate * attack), (data.length - i) / (rate * .17));
      data[i] *= x * x * (3 - 2 * x);
    }
    return {data, key};
  }

  function compose() {
    const buffer = ctx.createBuffer(2, size, rate);
    const L = buffer.getChannelData(0), R = buffer.getChannelData(1);
    const bell = timbre(79, 2.9, .005, [
      [1, .87, .51], [1.002, .17, .37], [2.003, .28, .20], [3.006, .08, .08],
      [3.98, .08, .077], [5.39, .078, .033], [7.1, .035, .018]
    ]);
    const felt = timbre(65, 1.9, .009, [
      [1, 1, .32], [2.002, .34, .17], [3.007, .13, .132], [4.014, .065, .085]
    ]);
    const bass = timbre(38, 2.2, .032, [[1, 1, .53], [2, .44, .35], [3, .12, .21]]);
    const silk = timbre(64, 3.6, .42, [
      [.998, .48, 1.8], [1.002, .52, 1.7], [2.006, .19, 1.1], [2.997, .07, .88]
    ]);
    // Ring tails into the next downbeat, including at the wrap point.
    function play(voice, note, t, level, pan, length = 4) {
      const data = voice.data, step = 2 ** ((note - voice.key) / 12);
      const count = Math.min(Math.floor((data.length - 1) / step), Math.round(length * rate));
      const left = level * Math.sqrt(.5 - pan * .5), right = level * Math.sqrt(.5 + pan * .5);
      let k = Math.round(t * rate) % size;
      for (let j = 0; j < count; j++) {
        const pos = j * step, i = pos | 0;
        const val = (data[i] + (pos - i) * (data[i + 1] - data[i])) *
          Math.min(1, (count - j) / (rate * .34));
        L[k] += val * left;
        R[k] += val * right;
        if (++k === size) k = 0;
      }
    }

    // Six eighth notes per bar. Each row pairs a bass and voicing with a melody.
    const score = [
      [[38,57,62,66,69], [78, 0,76,74, 0, 0]],
      [[37,57,61,64,69], [69, 0,76,73, 0, 0]],
      [[35,54,59,62,69], [74, 0,78,81, 0,78]],
      [[33,54,57,61,64], [76, 0, 0,73, 0,69]],
      [[43,55,59,62,66], [71, 0,74,78,76,74]],
      [[42,57,62,66,69], [81, 0,78,76,74, 0]],
      [[40,55,59,62,67], [76, 0,79,83, 0, 0]],
      [[33,55,57,61,64], [81, 0,79,76, 0,69]],
      [[38,57,62,66,69], [78, 0,76,74, 0,81]],
      [[37,57,61,64,69], [76, 0,73,69, 0,73]],
      [[35,54,59,62,69], [74, 0,78,81, 0,86]],
      [[39,54,59,63,69], [83, 0,81,78,75, 0]],
      [[40,55,59,62,67], [79, 0,78,76, 0,74]],
      [[34,55,58,62,64], [76, 0,74,70, 0,67]],
      [[33,52,57,62,67], [69, 0,74,73, 0,76]],
      [[38,54,57,62,64], [74, 0, 0, 0, 0, 0]]
    ];
    score.forEach(([chord, melody], bar) => {
      const t = 1.5 * bar, swell = .92 + .12 * Math.sin(bar * .76 - 1);
      play(bass, chord[0], t, .27, 0, 1.78);
      for (let i = 1; i <= 3; i++) {
        play(silk, chord[i], t + .018 * i, .094 * swell, [-.6,.58,-.15][i-1],
          bar === 14 && i === 3 ? .85 : 1.93);
      }
      melody.forEach((key, beat) => {
        const at = t + beat * .25 + [0,.012,.004,.009,.017,.01][beat];
        if (key) {
          play(bell, key, at, [.29,.19,.208,.265,.205,.193][beat] * swell,
            .026 * (key - 76));
          if (beat % 3 === 0) play(felt, key - 12, at + .012, .086, .28);
        }
        const idx = (bar % 2 ? [1,3,4,2,3,4] : [1,2,3,4,3,2])[beat];
        if (beat !== 3 && (beat !== 5 || bar % 2)) {
          const key = chord[idx] - (bar === 14 && beat > 2 && idx === 3 ? 1 : 0);
          play(felt, key, at + .008, [.125,.118,.095,0,.109,.076][beat],
            [-.16,-.46,.37,-.35,.48][idx], 1.16);
        }
      });
      if (bar % 4 === 3) {
        const notes = [[81,85],[81,88],[83,90],[81,86]][bar >> 2];
        play(bell, notes[0], t + .77, .082, -.62);
        play(bell, notes[1], t + 1.02, .069, .68);
      }
    });

    // Short, damped four-line room. Prime the delay lines with the end of the song.
    const a = new Float32Array(1283), b = new Float32Array(1613);
    const c = new Float32Array(2011), d = new Float32Array(2333);
    let A = 0, B = 0, C = 0, D = 0;
    for (let i = -rate * 2; i < size; i++) {
      const j = i < 0 ? size + i : i, n = i + rate * 2;
      const x = n % a.length, y = n % b.length, z = n % c.length, w = n % d.length;
      A += .57 * (a[x] - A); B += .57 * (b[y] - B);
      C += .57 * (c[z] - C); D += .57 * (d[w] - D);
      a[x] = L[j] + .355 * (A + B + C + D);
      b[y] = R[j] + .355 * (A - B + C - D);
      c[z] = -L[j] + .355 * (A + B - C - D);
      d[w] = -R[j] + .355 * (A - B - C + D);
      if (i >= 0) {
        L[j] += .115 * (B - C);
        R[j] += .115 * (A - D);
      }
    }
    return buffer;
  }

  function stop() {
    if (!active) return;
    const {source, amp, time} = active, now = ctx.currentTime;
    active = null;
    amp.gain.cancelScheduledValues(now);
    amp.gain.setValueAtTime(Math.min(1, Math.max(0, (now - time) / .015)), now);
    amp.gain.linearRampToValueAtTime(0, now + .1);
    source.stop(now + .11);
  }
  function start(when = ctx.currentTime, loops = Infinity) {
    stop();
    if (!(loops > 0)) return;
    if (!song) song = compose();
    const source = ctx.createBufferSource(), amp = ctx.createGain();
    const time = Math.max(when, ctx.currentTime);
    source.buffer = song;
    source.loop = true;
    source.connect(amp);
    amp.connect(ctx.destination);
    source.onended = () => {
      source.disconnect();
      amp.disconnect();
      if (active && active.source === source) active = null;
    };
    active = {source, amp, time};
    if (Number.isFinite(loops)) {
      source.start(time, 0, duration * loops);
    } else {
      amp.gain.setValueAtTime(0, time);
      amp.gain.linearRampToValueAtTime(1, time + .015);
      source.start(time);
    }
  }
  return {start, stop};
}

import {
  bind,
  doorClosure,
  makeMusic,
  ink,
  paper,
  orange,
  panel,
  local,
  grid,
  box,
  path,
  text,
  clamp,
  tau
} from "./illustrations.js";

let sceneFiles = {};
const loadedScenes = new Map();
const pendingScenes = new Map();

export function configure(sceneMap) {
  sceneFiles = sceneMap || {};
}

function sceneFile(name) {
  return Object.prototype.hasOwnProperty.call(sceneFiles, name) ? sceneFiles[name] : "";
}

function getPreset(name) {
  const file = sceneFile(name);
  return file ? loadedScenes.get(file)?.P?.[name] : undefined;
}

function loadSceneFile(file) {
  if (!file) return Promise.resolve(null);
  if (loadedScenes.has(file)) return Promise.resolve(loadedScenes.get(file));
  if (!pendingScenes.has(file)) {
    const p = import("./scenes/" + file).then(
      (mod) => {
        loadedScenes.set(file, mod);
        pendingScenes.delete(file);
        return mod;
      },
      (err) => {
        pendingScenes.delete(file);
        throw err;
      }
    );
    pendingScenes.set(file, p);
  }
  return pendingScenes.get(file);
}

function depthDiagram(t, on) {
  grid();
  local(
    240,
    149,
    () => {
      for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) box(i * 54 - 26, j * 43 - 20, 52, 40, panel);
      for (let i = -1; i <= 1; i++) {
        const y = 54 * i;
        path([-92, y + 15, 0, y - 21, 92, y + 15], orange, 22);
      }
      if (!on)
        for (let i = -49; i <= 49; i++) {
          const x = i * 2,
            y = (i * 7 + Math.floor(22 * t)) % 12;
          for (let j = -1; j <= 1; j++) box(x, j * 54 + Math.abs(x) * 0.39 - 27 + y, 2, 14, panel);
        }
    },
    Math.cos(t * 1.257) * 0.32
  );
  text("깊이 비교 모식도", 240, 278, 18, paper);
}

let audio;
const audible = new Set(["duck", "occlusion", "voices", "confirm", "impact", "j-cut", "smash-cut"]);
async function soundtrack(name, on) {
  if (name === "j-cut" || name === "smash-cut") {
    const mod = await loadSceneFile(sceneFile(name) || "film.js");
    return mod.filmSound(audio, name, on);
  }
  let duck;
  if (name === "duck") {
    const mod = await loadSceneFile(sceneFile(name) || "motion.js");
    duck = mod.duckAmount;
  }
  const buffer = makeMusic(audio),
    data = buffer.getChannelData(0);
  let low = 0;
  for (let i = 0; i < data.length; i++) {
    const t = i / audio.sampleRate;
    const note = (start, freq, seconds = 0.29) => {
      const a = t - start;
      return a < 0 || a > seconds ? 0 : 0.21 * Math.sin(tau * freq * a) * Math.exp(-9 * a) * clamp(a * 200);
    };
    if (name === "occlusion") {
      const amount = on * doorClosure(t);
      const cutoff = 16000 * (550 / 16000) ** amount;
      low += (1 - Math.exp((-tau * cutoff) / audio.sampleRate)) * (data[i] - low);
      data[i] = low * 10 ** ((-9 * amount) / 20);
    } else if (name === "impact" || name === "confirm") {
      data[i] =
        name === "impact" ? note(2.24 + (on ? 0 : 4 / 9), 137) : on * (note(1.647, 733) + note(2.914, 733) + note(4.18, 733));
    } else {
      const chime = note(1.2, 880) + note(1.55, 1175) + note(2.26, 880) + note(2.61, 1175);
      if (name === "duck") data[i] = data[i] * 10 ** ((-8 * on * duck(t)) / 20) + chime * 0.55;
      else {
        const replace = on && t >= 1.2 && t < 3.2;
        data[i] =
          0.02 * Math.sin(t * 314) * Math.cos(t * 62) + 0.5 * note(t % 0.4, 100) + (replace ? chime : note(t % 0.25, 543) * 0.6);
      }
    }
  }
  return buffer;
}

const players = new Map();
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let globalPaused = reduced.matches;
let manualOverride = false;
const pauseListeners = new Set();
function notifyPause() {
  for (const fn of pauseListeners) fn(globalPaused);
}
export function isPaused() {
  return globalPaused;
}
export function setPaused(paused) {
  globalPaused = Boolean(paused);
  manualOverride = true;
  for (const player of players.values()) {
    player.running = !globalPaused;
    schedule(player);
  }
  notifyPause();
}
export function onPausedChange(fn) {
  pauseListeners.add(fn);
  return () => pauseListeners.delete(fn);
}
function schedule(player) {
  cancelAnimationFrame(player.frame);
  player.frame = 0;
  const active = player.visible && !document.hidden;
  if (active) player.draw();
  player.syncAudio(active && player.running);
  if (!active || !player.running) return;
  let prev = performance.now();
  function tick(now) {
    if (now - prev >= 1000 / 36) {
      player.time = (player.time + (now - prev) / 1000) % 5;
      prev = now;
      player.draw();
    }
    player.frame = requestAnimationFrame(tick);
  }
  player.frame = requestAnimationFrame(tick);
}
const observer = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    const p = players.get(entry.target);
    if (!p) continue;
    p.visible = entry.isIntersecting;
    schedule(p);
  }
});
document.addEventListener("visibilitychange", () => players.forEach(schedule));
reduced.addEventListener("change", () => {
  if (manualOverride) return;
  globalPaused = reduced.matches;
  players.forEach((p) => p.reset());
  notifyPause();
});

export function setTogglePressed(button, pressed) {
  if (!button) return;
  const value = String(Boolean(pressed));
  if (button.getAttribute("aria-pressed") !== value) {
    button.setAttribute("aria-pressed", value);
  }
}

function controls(root, player, audibleScene) {
  const bar = document.createElement("div");
  bar.className = "viz-controls";
  bar.innerHTML =
    '<button type="button" class="v-play"></button><input type="range" min="0" max="5000" step="10" aria-label="재생 위치"><output aria-live="off"></output><button type="button" class="v-replay" aria-label="처음부터 재생">↻</button><button type="button" class="v-key">핵심 장면</button>';
  root.append(bar);
  const play = bar.querySelector(".v-play"),
    slider = bar.querySelector("input"),
    out = bar.querySelector("output");
  play.onclick = () => {
    player.running = !player.running;
    schedule(player);
  };
  slider.oninput = () => {
    player.time = slider.valueAsNumber / 1000;
    player.running = false;
    schedule(player);
  };
  bar.querySelector(".v-key").onclick = () => {
    player.time = player.key;
    player.running = false;
    schedule(player);
  };
  bar.querySelector(".v-replay").onclick = () => {
    player.time = 0;
    player.running = true;
    schedule(player);
  };
  const buttons = [];
  const audioButtons = document.createElement("div");
  audioButtons.className = "v-audio";
  if (audibleScene) bar.append(audioButtons);
  if (audibleScene)
    for (let i = 0; i < 2; i++) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = (i ? "②" : "①") + " 듣기";
      setTogglePressed(button, false);
      button.onclick = () => {
        audio ??= new AudioContext();
        audio.resume();
        for (const other of players.values())
          if (other !== player && other.channel >= 0) {
            other.channel = -1;
            schedule(other);
          }
        player.channel = player.channel === i && player.running ? -1 : i;
        player.running = true;
        schedule(player);
      };
      buttons.push(button);
      audioButtons.append(button);
    }
  return () => {
    const icon = player.running ? "Ⅱ" : "▶";
    if (play.textContent !== icon) {
      play.textContent = icon;
      play.setAttribute("aria-label", player.running ? "일시정지" : "재생");
    }
    slider.value = player.time * 1000;
    const elapsed = player.time.toFixed(2) + " s";
    if (out.value !== elapsed) out.value = elapsed;
    buttons.forEach((b, i) => {
      setTogglePressed(b, player.channel === i && player.running);
    });
  };
}

export function mount(host, anim, options = {}) {
  const name = anim.preset;
  const depth = name === "zfight";
  const initial = depth ? [2.4, depthDiagram] : getPreset(name);
  let drawFn = initial ? initial[1] : null;
  const root = document.createElement("div");
  root.className = "viz";
  root.dataset.scene = name;
  const pair = document.createElement("div");
  pair.className = "viz-pair";
  root.append(pair);
  host.replaceChildren(root);
  const labels = name === "layout-shift" ? ["자리 미확보", "자리 확보"] : ["없을 때", "있을 때"];
  const panels = ["without", "with"].map((side, i) => {
    const pane = document.createElement("figure");
    pane.className = "pane";
    pane.innerHTML =
      '<div class="pane-head"><span>0' +
      (i + 1) +
      "　" +
      labels[i] +
      '</span><span class="pane-st"></span></div><canvas aria-hidden="true" width="480" height="300"></canvas><figcaption class="pane-cap"></figcaption>';
    const params = { ...anim.params, ...anim[side] };
    pane.querySelector("figcaption").textContent = params.caption;
    pair.append(pane);
    const ctx = pane.querySelector("canvas").getContext("2d");
    return { ctx, params, badge: pane.querySelector(".pane-st") };
  });
  let source,
    audioSeq = 0,
    loaded = false;
  const buffers = [];
  const player = {
    key: initial ? initial[0] : 0,
    channel: -1,
    visible: false,
    reset() {
      player.running = !globalPaused;
      player.time = globalPaused ? player.key : 0;
      schedule(player);
    },
    syncAudio(active) {
      const seq = ++audioSeq;
      if (source) {
        source.stop();
        source.disconnect();
        source = null;
      }
      const i = player.channel;
      if (i < 0 || !active) return;
      const start = (buffer) => {
        if (seq !== audioSeq || !players.has(root) || player.channel !== i || !player.visible || document.hidden || !player.running) return;
        source = audio.createBufferSource();
        source.buffer = buffer;
        source.loop = true;
        source.connect(audio.destination);
        source.start(0, player.time % 5);
      };
      if (buffers[i]) {
        start(buffers[i]);
      } else {
        soundtrack(name, i)
          .then((buffer) => {
            buffers[i] = buffer;
            start(buffer);
          })
          .catch((err) => console.error(err));
      }
    },
    draw() {
      if (depth && !loaded) {
        loaded = true;
        import("./viz3d.js")
          .then(({ P3 }) => {
            if (!players.has(root)) return;
            for (const panel of panels) panel.scene = P3[name](panel.params);
            if (player.visible) player.draw();
          })
          .catch((err) => console.warn("3D 대신 깊이 비교 모식도를 표시합니다.", err));
      } else if (!depth && !drawFn && !loaded) {
        const file = sceneFile(name);
        if (file) {
          loaded = true;
          loadSceneFile(file)
            .then((mod) => {
              if (!players.has(root)) return;
              const preset = mod?.P?.[name];
              if (!preset) return;
              [player.key, drawFn] = preset;
              if (globalPaused && !player.running && player.time === 0) player.time = player.key;
              if (player.visible) player.draw();
            })
            .catch((err) => {
              loaded = false;
              console.error(err);
            });
        }
      }
      const t = player.time;
      for (const [i, pane] of panels.entries()) {
        const { ctx, params, badge, scene } = pane;
        if (ctx.canvas.width === 480) {
          ctx.canvas.width = 960;
          ctx.canvas.height = 600;
          ctx.scale(2, 2);
        }
        bind(ctx);
        ctx.save();
        ctx.fillStyle = ink;
        ctx.fillRect(0, 0, 480, 300);
        const status = scene ? scene.draw(ctx, t) : drawFn ? drawFn(t, i, params) : undefined;
        ctx.restore();
        const label = !player.running ? "일시정지" : t < 0.36 ? "대기" : t > 4.78 ? "완료" : status || "재생 중";
        if (badge.textContent !== label) badge.textContent = label;
      }
      update();
    },
    destroy() {
      observer.unobserve(root);
      cancelAnimationFrame(player.frame);
      player.syncAudio(false);
      panels.forEach((p) => p.scene?.dispose());
      players.delete(root);
    }
  };
  const update = options.controls ? controls(root, player, audible.has(name)) : () => {};
  players.set(root, player);
  player.reset();
  observer.observe(root);
}
export function unmountAll(node) {
  for (const root of node.querySelectorAll(".viz")) players.get(root)?.destroy();
}

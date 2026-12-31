// 动态壁纸主题包：6 款 Canvas 动态壁纸主题，深浅双模式。
// 动画遵守宿主 motionEnabled；强度/速度/遮罩为每主题专属设置。

const SETTINGS_DEFAULTS = { intensity: 60, speed: 50, shade: 15 };
const validateSettings = (v) =>
  Number.isFinite(v.intensity) && v.intensity >= 0 && v.intensity <= 100 &&
  Number.isFinite(v.speed) && v.speed >= 0 && v.speed <= 100 &&
  Number.isFinite(v.shade) && v.shade >= 0 && v.shade <= 80;

// ---------- 各主题的绘制器 ----------
// draw(g, w, h, t, k, dark)：t 秒，k 强度 0..1
const painters = {
  aurora(g, w, h, t, k, dark) {
    const bands = dark
      ? [[52, 211, 153], [34, 211, 238], [167, 139, 250]]
      : [[16, 185, 129], [14, 165, 233], [139, 92, 246]];
    g.globalCompositeOperation = dark ? "lighter" : "source-over";
    bands.forEach((c, bi) => {
      for (let layer = 0; layer < 3; layer++) {
        g.beginPath();
        const baseY = h * (0.16 + bi * 0.13) + layer * 14;
        for (let x = 0; x <= w; x += 8) {
          const y = baseY
            + Math.sin(x / w * 4.2 + t * 0.35 + bi * 1.7) * h * 0.07
            + Math.sin(x / w * 9.5 - t * 0.22 + layer) * h * 0.03;
          x === 0 ? g.moveTo(x, y) : g.lineTo(x, y);
        }
        g.lineTo(w, 0); g.lineTo(0, 0); g.closePath();
        const grad = g.createLinearGradient(0, 0, 0, baseY + h * 0.25);
        grad.addColorStop(0, `rgba(${c},${(0.20 - layer * 0.05) * k})`);
        grad.addColorStop(1, `rgba(${c},0)`);
        g.fillStyle = grad;
        g.fill();
      }
    });
    g.globalCompositeOperation = "source-over";
  },

  starry(g, w, h, t, k, dark, state) {
    if (!state.stars) {
      state.stars = Array.from({ length: 170 }, () => ({
        x: Math.random(), y: Math.random() * 0.92,
        r: 0.5 + Math.random() * 1.6, p: Math.random() * Math.PI * 2,
        s: 0.4 + Math.random() * 1.4,
      }));
      state.meteor = null;
    }
    const col = dark ? "255,255,255" : "71,85,150";
    for (const s of state.stars) {
      const a = (0.25 + 0.75 * Math.abs(Math.sin(t * s.s + s.p))) * k;
      g.beginPath();
      g.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
      g.fillStyle = `rgba(${col},${a})`;
      g.fill();
    }
    if (!state.meteor && Math.random() < 0.004 * k + 0.001) {
      state.meteor = { x: 0.25 + Math.random() * 0.7, y: Math.random() * 0.3, born: t };
    }
    if (state.meteor) {
      const age = t - state.meteor.born;
      if (age > 0.9) state.meteor = null;
      else {
        const mx = (state.meteor.x - age * 0.35) * w;
        const my = (state.meteor.y + age * 0.28) * h;
        const grad = g.createLinearGradient(mx, my, mx + w * 0.14, my - h * 0.11);
        grad.addColorStop(0, `rgba(${col},${0.9 * k * (1 - age / 0.9)})`);
        grad.addColorStop(1, `rgba(${col},0)`);
        g.strokeStyle = grad; g.lineWidth = 2; g.lineCap = "round";
        g.beginPath(); g.moveTo(mx, my); g.lineTo(mx + w * 0.14, my - h * 0.11); g.stroke();
      }
    }
  },

  neon(g, w, h, t, k, dark) {
    const horizon = h * 0.68;
    // 辉光圆球
    const orbs = [
      [0.22, 0.30, 0.20, dark ? "236,72,153" : "219,39,119"],
      [0.78, 0.24, 0.24, dark ? "34,211,238" : "8,145,178"],
      [0.55, 0.44, 0.15, dark ? "167,139,250" : "124,58,237"],
    ];
    g.globalCompositeOperation = dark ? "lighter" : "source-over";
    for (const [ox, oy, orr, c] of orbs) {
      const x = (ox + Math.sin(t * 0.18 + ox * 9) * 0.02) * w;
      const y = (oy + Math.cos(t * 0.14 + oy * 7) * 0.03) * h;
      const r = orr * Math.max(w, h);
      const grad = g.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, `rgba(${c},${0.34 * k})`);
      grad.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = grad;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    g.globalCompositeOperation = "source-over";
    // 透视网格地面
    const line = dark ? "34,211,238" : "8,145,178";
    g.lineWidth = 1;
    for (let i = -14; i <= 14; i++) {
      g.strokeStyle = `rgba(${line},${0.20 * k})`;
      g.beginPath();
      g.moveTo(w / 2 + i * w * 0.045, horizon);
      g.lineTo(w / 2 + i * w * 0.22, h);
      g.stroke();
    }
    const rows = 9, phase = (t * 0.35) % 1;
    for (let i = 0; i < rows; i++) {
      const p = (i + phase) / rows;
      const y = horizon + Math.pow(p, 2.4) * (h - horizon);
      g.strokeStyle = `rgba(${line},${(0.05 + p * 0.3) * k})`;
      g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke();
    }
    g.strokeStyle = `rgba(${dark ? "236,72,153" : "219,39,119"},${0.55 * k})`;
    g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(0, horizon); g.lineTo(w, horizon); g.stroke();
  },

  waves(g, w, h, t, k, dark) {
    const layers = dark
      ? [[14, 116, 144], [8, 145, 178], [34, 211, 238], [103, 232, 249]]
      : [[2, 132, 199], [14, 165, 233], [56, 189, 248], [125, 211, 252]];
    layers.forEach((c, li) => {
      const baseY = h * (0.52 + li * 0.12);
      g.beginPath();
      for (let x = 0; x <= w; x += 6) {
        const y = baseY
          + Math.sin(x / w * 5 + t * (0.5 + li * 0.16) + li * 1.9) * h * 0.028
          + Math.sin(x / w * 11 - t * 0.7 + li) * h * 0.012;
        x === 0 ? g.moveTo(x, y) : g.lineTo(x, y);
      }
      g.lineTo(w, h); g.lineTo(0, h); g.closePath();
      g.fillStyle = `rgba(${c},${(0.16 + li * 0.09) * k})`;
      g.fill();
    });
  },

  sakura(g, w, h, t, k, dark, state) {
    if (!state.petals) {
      state.petals = Array.from({ length: 46 }, () => ({
        x: Math.random(), y: Math.random(),
        s: 5 + Math.random() * 9, vy: 0.018 + Math.random() * 0.03,
        sway: 0.6 + Math.random() * 1.6, p: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2, vr: (Math.random() - 0.5) * 1.6,
      }));
      state.last = t;
    }
    const dt = Math.min(0.05, Math.max(0, t - state.last));
    state.last = t;
    for (const p of state.petals) {
      p.y += p.vy * dt * 3;
      p.rot += p.vr * dt;
      if (p.y > 1.05) { p.y = -0.05; p.x = Math.random(); }
      const x = (p.x + Math.sin(t * p.sway + p.p) * 0.02) * w;
      const y = p.y * h;
      g.save();
      g.translate(x, y);
      g.rotate(p.rot);
      g.scale(1, 0.62 + Math.abs(Math.sin(t * 2 + p.p)) * 0.38);
      g.beginPath();
      g.moveTo(0, -p.s);
      g.bezierCurveTo(p.s * 0.9, -p.s * 0.4, p.s * 0.55, p.s * 0.8, 0, p.s);
      g.bezierCurveTo(-p.s * 0.55, p.s * 0.8, -p.s * 0.9, -p.s * 0.4, 0, -p.s);
      g.fillStyle = dark
        ? `rgba(249,168,212,${0.5 * k})`
        : `rgba(244,114,182,${0.42 * k})`;
      g.fill();
      g.restore();
    }
  },

  mesh(g, w, h, t, k, dark) {
    const blobs = dark
      ? [[0.18, 0.22, "99,102,241"], [0.82, 0.18, "236,72,153"], [0.70, 0.82, "34,211,238"], [0.22, 0.85, "52,211,153"]]
      : [[0.18, 0.22, "129,140,248"], [0.82, 0.18, "244,114,182"], [0.70, 0.82, "56,189,248"], [0.22, 0.85, "110,231,183"]];
    g.globalCompositeOperation = dark ? "lighter" : "source-over";
    blobs.forEach(([bx, by, c], i) => {
      const x = (bx + Math.sin(t * 0.12 + i * 1.8) * 0.07) * w;
      const y = (by + Math.cos(t * 0.10 + i * 2.4) * 0.07) * h;
      const r = Math.max(w, h) * 0.42;
      const grad = g.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, `rgba(${c},${(dark ? 0.30 : 0.36) * k})`);
      grad.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = grad;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    });
    g.globalCompositeOperation = "source-over";
  },
};

const THEMES = [
  {
    id: "aurora", title: "极光流光", painter: "aurora",
    description: "北极光在窗口顶部缓缓流动，青绿与紫交织。",
    light: { tokens: { shell: "#e6f4f1", main: "#f2faf8", text: "#14332e", secondary: "#4c6a64" }, accent: "#0d9488", background: { gradient: "linear-gradient(180deg,#d7f0e8,#eef7f4 55%,#e8f2fb)" } },
    dark: { tokens: { shell: "#0a1622", main: "#0f1f30", text: "#e6f4f1", secondary: "#9db8b2" }, accent: "#2dd4bf", background: { gradient: "linear-gradient(180deg,#071422,#0a1c2e 55%,#0d1a33)" } },
  },
  {
    id: "starry", title: "星空粒子", painter: "starry",
    description: "闪烁的星星与偶尔划过的流星，夜晚听歌专用。",
    light: { tokens: { shell: "#e8ecf7", main: "#f4f6fc", text: "#1e2440", secondary: "#5a6285" }, accent: "#6366f1", background: { gradient: "linear-gradient(180deg,#dbe2f5,#eef1fa 60%,#f6f0f7)" } },
    dark: { tokens: { shell: "#070b1c", main: "#0c1229", text: "#e8ecf7", secondary: "#a3abd0" }, accent: "#818cf8", background: { gradient: "linear-gradient(180deg,#05081a,#0a1030 60%,#140f33)" } },
  },
  {
    id: "neon", title: "霓虹夜城", painter: "neon",
    description: "赛博朋克霓虹辉光 + 透视网格地面，复古未来感。",
    light: { tokens: { shell: "#f3eafd", main: "#faf5ff", text: "#2b1547", secondary: "#6d5a8c" }, accent: "#db2777", background: { gradient: "linear-gradient(180deg,#f0e4fd,#fdeef7 60%,#e3f4fd)" } },
    dark: { tokens: { shell: "#0d0618", main: "#160b2a", text: "#f5eafd", secondary: "#b7a3d9" }, accent: "#ec4899", background: { gradient: "linear-gradient(180deg,#0a0416,#170a33 62%,#0a1230)" } },
  },
  {
    id: "waves", title: "海浪涟漪", painter: "waves",
    description: "四层海浪缓缓起伏，清爽治愈。",
    light: { tokens: { shell: "#e2f2fb", main: "#f0f8fd", text: "#0c3550", secondary: "#4a6f87" }, accent: "#0284c7", background: { gradient: "linear-gradient(180deg,#d6edfa,#eaf6fd 55%,#dff3f2)" } },
    dark: { tokens: { shell: "#061824", main: "#0a2436", text: "#e2f2fb", secondary: "#93b8cc" }, accent: "#38bdf8", background: { gradient: "linear-gradient(180deg,#04121e,#07273d 60%,#06303a)" } },
  },
  {
    id: "sakura", title: "樱花飘落", painter: "sakura",
    description: "粉色花瓣随风飘落，温柔氛围感。",
    light: { tokens: { shell: "#fdf0f4", main: "#fff7fa", text: "#47222f", secondary: "#8c5f6e" }, accent: "#ec4899", background: { gradient: "linear-gradient(180deg,#fde3ec,#fff3f7 60%,#fdf6ec)" } },
    dark: { tokens: { shell: "#1d0f18", main: "#2a1622", text: "#fdeef3", secondary: "#cda3b2" }, accent: "#f472b6", background: { gradient: "linear-gradient(180deg,#190b15,#2c1424 60%,#241019)" } },
  },
  {
    id: "mesh", title: "梦幻光晕", painter: "mesh",
    description: "四团彩色光晕缓慢漂移融合，柔和高级。",
    light: { tokens: { shell: "#eef0fe", main: "#f7f8ff", text: "#23264a", secondary: "#5f6390" }, accent: "#6366f1", background: { gradient: "linear-gradient(135deg,#e6e9fd,#fdeef6 55%,#e2f6f0)" } },
    dark: { tokens: { shell: "#0b0d24", main: "#12142f", text: "#eceffd", secondary: "#a6aad6" }, accent: "#818cf8", background: { gradient: "linear-gradient(135deg,#0a0c26,#1d0f33 55%,#07272e)" } },
  },
];

export function activate(ctx) {
  if (!ctx.theme?.register) {
    ctx.toast?.warning?.("当前 EchoMusic 版本不支持主题插件，请升级到 2.3.2-beta.7 以上");
    return;
  }
  const { defineComponent, defineAsyncComponent, h, ref, shallowRef, watch, nextTick, onBeforeUnmount } = ctx.vue;
  const Slider = defineAsyncComponent(ctx.ui.components.Slider);
  const Button = defineAsyncComponent(ctx.ui.components.Button);
  const Input = defineAsyncComponent(ctx.ui.components.Input);
  const Select = defineAsyncComponent(ctx.ui.components.Select);

  // 每主题专属设置组件（强度 / 速度 / 遮罩）
  const ThemeSettings = defineComponent({
    name: "WallpaperThemeSettings",
    setup() {
      const theme = ctx.theme.useTheme();
      const row = (label, key, min, max) =>
        h("div", { style: "display:grid;gap:6px" }, [
          h("div", { style: "display:flex;justify-content:space-between;font-size:13px" }, [
            h("span", label),
            h("span", { style: "opacity:.65" }, `${theme.settings.value[key]}`),
          ]),
          h(Slider, {
            modelValue: theme.settings.value[key], min, max, step: 1,
            "onUpdate:modelValue": (v) => theme.updateSettings({ [key]: Math.round(v) }),
          }),
        ]);
      return () =>
        h("div", { style: "padding:14px 0;display:grid;gap:14px" }, [
          row("动画强度", "intensity", 0, 100),
          row("动画速度", "speed", 0, 100),
          row("背景遮罩（压暗）", "shade", 0, 80),
        ]);
    },
  });

  // 背景装饰组件工厂
  const makeBackground = (painterName) =>
    defineComponent({
      name: `WallpaperBg-${painterName}`,
      setup() {
        const theme = ctx.theme.useTheme();
        const canvas = ref(null);
        const state = {};
        let raf = 0, ro = null, startAt = performance.now(), pausedTotal = 0, pausedAt = 0;

        const draw = () => {
          const el = canvas.value;
          if (!el) return;
          const rect = el.getBoundingClientRect();
          if (rect.width < 2 || rect.height < 2) return;
          const dpr = Math.min(1.5, window.devicePixelRatio || 1);
          const W = Math.round(rect.width * dpr), H = Math.round(rect.height * dpr);
          if (el.width !== W || el.height !== H) { el.width = W; el.height = H; }
          const g = el.getContext("2d");
          g.setTransform(dpr, 0, 0, dpr, 0, 0);
          g.clearRect(0, 0, rect.width, rect.height);
          const s = theme.settings.value;
          const speed = 0.15 + (s.speed / 100) * 1.7;
          const t = ((performance.now() - startAt - pausedTotal) / 1000) * speed;
          painters[painterName](g, rect.width, rect.height, t, s.intensity / 100, theme.isDark.value, state);
          if (s.shade > 0) {
            g.fillStyle = theme.isDark.value
              ? `rgba(0,0,0,${s.shade / 100})`
              : `rgba(255,255,255,${s.shade / 100})`;
            g.fillRect(0, 0, rect.width, rect.height);
          }
        };
        const loop = () => { draw(); raf = requestAnimationFrame(loop); };
        const start = () => { if (!raf) { if (pausedAt) { pausedTotal += performance.now() - pausedAt; pausedAt = 0; } loop(); } };
        const stop = () => { if (raf) { cancelAnimationFrame(raf); raf = 0; pausedAt = performance.now(); } };

        watch(theme.motionEnabled, (on) => (on ? start() : (stop(), draw())), { immediate: false });
        watch(() => [theme.settings.value.intensity, theme.settings.value.shade, theme.isDark.value],
          () => { if (!theme.motionEnabled.value) draw(); });

        // 挂载后启动（nextTick 等 canvas 就绪）
        const boot = () => {
          if (!canvas.value) { requestAnimationFrame(boot); return; }
          if (typeof ResizeObserver !== "undefined") {
            ro = new ResizeObserver(() => { if (!theme.motionEnabled.value) draw(); });
            ro.observe(canvas.value);
          }
          draw();
          if (theme.motionEnabled.value) start();
        };
        requestAnimationFrame(boot);
        onBeforeUnmount(() => { stop(); ro?.disconnect(); });

        return () =>
          h("div", { "aria-hidden": "true", style: { position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" } }, [
            h("canvas", { ref: canvas, style: { position: "absolute", inset: 0, width: "100%", height: "100%" } }),
          ]);
      },
    });

  for (const t of THEMES) {
    ctx.theme.register({
      id: t.id,
      title: t.title,
      type: "dynamic",
      defaultMode: "dark",
      description: t.description,
      variants: { light: t.light, dark: t.dark },
      settings: { defaults: { ...SETTINGS_DEFAULTS }, validate: validateSettings, component: ThemeSettings },
      decorations: { background: makeBackground(t.painter) },
    });
  }


  // ---------- 自定义壁纸主题（本地图片/视频或链接下载） ----------
  const isFileRef = (file) =>
    file === null ||
    (file && typeof file === "object" &&
      ((file.kind === "selected-file" && typeof file.fileId === "string" && !!file.fileId) ||
       (file.kind === "directory-file" && typeof file.directoryId === "string" && !!file.directoryId &&
        typeof file.relativePath === "string" && !!file.relativePath)));
  const MEDIA_EXTS = ["png", "jpg", "jpeg", "webp", "gif", "bmp", "mp4", "webm", "mov", "m4v"];
  const isVideoName = (name) => /\.(mp4|webm|mov|m4v)$/i.test(name || "");

  const CustomSettings = defineComponent({
    name: "CustomWallpaperSettings",
    setup() {
      const theme = ctx.theme.useTheme();
      const url = ref("");
      const busy = ref(false);
      const error = ref("");
      const progress = ref("");
      let alive = true;
      onBeforeUnmount(() => { alive = false; });

      const chooseLocal = async () => {
        error.value = "";
        try {
          const result = await ctx.fs.requestFiles({
            purpose: "作为自定义壁纸",
            persist: true,
            multiple: false,
            filters: [{ name: "图片/视频", extensions: MEDIA_EXTS }],
          });
          if (!result.ok) throw new Error(result.error.message);
          if (result.canceled || !alive) return;
          const file = result.files[0];
          const stat = await ctx.fs.stat(file);
          theme.updateSettings({ file, label: stat.name });
        } catch (e) { if (alive) error.value = e.message; }
      };

      const download = async () => {
        error.value = ""; progress.value = "";
        let stop = null;
        try {
          const source = new URL(url.value.trim());
          if (!["http:", "https:"].includes(source.protocol)) throw new Error("请输入 HTTP/HTTPS 直链");
          const label = decodeURIComponent(source.pathname.split("/").pop() || "wallpaper");
          const ext = (label.match(/\.([a-z0-9]+)$/i)?.[1] || "").toLowerCase();
          if (!MEDIA_EXTS.includes(ext)) throw new Error("链接需指向图片或视频文件（png/jpg/webp/gif/mp4/webm 等）");
          busy.value = true;
          const directory = await ctx.fs.getPrivateDirectory({ kind: "data" });
          const handle = await ctx.net.download({
            url: source.href,
            target: {
              directoryId: directory.id,
              relativePath: `wallpapers/${globalThis.crypto.randomUUID?.() ?? Date.now()}.${ext}`,
            },
            name: "自定义壁纸素材",
            conflict: "fail",
          });
          stop = handle.subscribe((v) => {
            if (!alive) return;
            if (v.totalBytes) progress.value = `下载中 ${Math.round((v.receivedBytes / v.totalBytes) * 100)}%`;
            else progress.value = `下载中 ${(v.receivedBytes / 1048576).toFixed(1)} MiB`;
          });
          const result = await handle.wait();
          if (!alive) return;
          theme.updateSettings({ file: result.file, label });
          url.value = "";
        } catch (e) { if (alive) error.value = e.message; }
        finally { stop?.(); if (alive) { busy.value = false; progress.value = ""; } }
      };

      return () => {
        const s = theme.settings.value;
        return h("div", { style: "padding:14px 0;display:grid;gap:14px" }, [
          h("p", { style: "margin:0;font-size:13px;opacity:.8" },
            s.label ? `当前壁纸：${s.label}` : "尚未选择壁纸。选择本地图片/视频，或粘贴直链下载。"),
          h("div", { style: "display:flex;gap:8px;flex-wrap:wrap" }, [
            h(Button, { onClick: chooseLocal }, () => "选择本地文件"),
            s.file
              ? h(Button, { onClick: () => theme.updateSettings({ file: null, label: "" }) }, () => "清除壁纸")
              : null,
          ]),
          h("div", { style: "display:flex;gap:8px" }, [
            h(Input, {
              modelValue: url.value, placeholder: "图片/视频直链 https://…",
              style: "flex:1", "onUpdate:modelValue": (v) => (url.value = v),
            }),
            h(Button, { disabled: busy.value || !url.value.trim(), onClick: download },
              () => (busy.value ? "下载中…" : "下载使用")),
          ]),
          progress.value ? h("p", { style: "margin:0;font-size:12px;opacity:.7" }, progress.value) : null,
          error.value ? h("p", { style: "margin:0;font-size:12px;color:#f87171" }, error.value) : null,
          h("div", { style: "display:grid;gap:6px" }, [
            h("span", { style: "font-size:13px" }, "填充方式"),
            h(Select, {
              modelValue: s.fit,
              options: [
                { label: "铺满裁剪（cover）", value: "cover" },
                { label: "完整显示（contain）", value: "contain" },
              ],
              "onUpdate:modelValue": (v) => theme.updateSettings({ fit: v }),
            }),
          ]),
          h("div", { style: "display:grid;gap:6px" }, [
            h("div", { style: "display:flex;justify-content:space-between;font-size:13px" }, [
              h("span", "背景遮罩（压暗）"),
              h("span", { style: "opacity:.65" }, `${s.shade}`),
            ]),
            h(Slider, {
              modelValue: s.shade, min: 0, max: 80, step: 1,
              "onUpdate:modelValue": (v) => theme.updateSettings({ shade: Math.round(v) }),
            }),
          ]),
        ]);
      };
    },
  });

  const CustomBackground = defineComponent({
    name: "CustomWallpaperBackground",
    setup() {
      const theme = ctx.theme.useTheme();
      const mediaUrl = shallowRef(null);
      const video = ref(null);
      let lease = null, revision = 0, alive = true;

      const clear = () => { lease?.release?.(); lease = null; mediaUrl.value = null; };
      const syncVideo = async () => {
        const el = video.value;
        if (!el) return;
        if (!theme.motionEnabled.value) { el.pause(); return; }
        el.muted = el.defaultMuted = true;
        try { await el.play(); if (!alive || !theme.motionEnabled.value) el.pause(); }
        catch (e) { if (e.name !== "AbortError") { /* 编码不支持时静默 */ } }
      };

      watch(
        () => JSON.stringify(theme.settings.value.file),
        async (key) => {
          const file = JSON.parse(key);
          const current = ++revision;
          clear();
          if (!file) return;
          try {
            const next = await ctx.fs.openMedia(file);
            if (!alive || current !== revision) { next.release(); return; }
            lease = next;
            mediaUrl.value = next.url;
            await nextTick();
            if (alive && current === revision) await syncVideo();
          } catch { /* 文件失效时保持渐变背景 */ }
        },
        { immediate: true },
      );
      watch(theme.motionEnabled, syncVideo);
      onBeforeUnmount(() => { alive = false; revision++; clear(); });

      const fill = { position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" };
      return () => {
        const s = theme.settings.value;
        const isVideo = isVideoName(s.label);
        return h("div", { "aria-hidden": "true", style: { ...fill, overflow: "hidden" } }, [
          mediaUrl.value
            ? isVideo
              ? h("video", {
                  ref: video, src: mediaUrl.value, muted: true, loop: true,
                  playsinline: true, preload: "auto", onLoadeddata: syncVideo,
                  style: { ...fill, objectFit: s.fit },
                })
              : h("img", { src: mediaUrl.value, alt: "", style: { ...fill, objectFit: s.fit } })
            : null,
          h("div", {
            style: {
              ...fill,
              background: theme.isDark.value ? "#000000" : "#ffffff",
              opacity: s.shade / 100,
            },
          }),
        ]);
      };
    },
  });

  ctx.theme.register({
    id: "custom",
    title: "自定义壁纸",
    type: "dynamic",
    defaultMode: "dark",
    description: "用自己的图片或视频做播放器壁纸，本地文件或直链下载。",
    variants: {
      light: { tokens: { shell: "#eef0f4", main: "#f7f8fa", text: "#1d2230", secondary: "#5b6376" }, accent: "#6366f1", background: { gradient: "linear-gradient(135deg,#e3e7f2,#f2e7f0)" } },
      dark: { tokens: { shell: "#10131c", main: "#171b28", text: "#eef0f6", secondary: "#a7aec2" }, accent: "#818cf8", background: { gradient: "linear-gradient(135deg,#0d1019,#1a1226)" } },
    },
    settings: {
      defaults: { file: null, label: "", fit: "cover", shade: 25 },
      validate: (v) =>
        isFileRef(v.file) && typeof v.label === "string" &&
        ["cover", "contain"].includes(v.fit) &&
        Number.isFinite(v.shade) && v.shade >= 0 && v.shade <= 80,
      component: CustomSettings,
    },
    decorations: { background: CustomBackground },
  });

  // 插件设置页：打开主题中心
  ctx.ui.settings.define({
    title: "动态壁纸主题包",
    component: defineComponent({
      name: "WallpaperThemesSettings",
      setup() {
        return () =>
          h("div", { style: "display:grid;gap:12px;padding:4px 0" }, [
            h("p", { style: "margin:0;font-size:13px;opacity:.75;line-height:1.6" },
              "已注册 7 款壁纸主题：极光流光、星空粒子、霓虹夜城、海浪涟漪、樱花飘落、梦幻光晕，以及可用自己图片/视频的自定义壁纸。在主题中心选择后，可在主题专属设置里调整动画强度、速度和背景遮罩。"),
            h("div", [
              h(Button, { onClick: () => ctx.theme.openThemes() }, () => "打开主题中心"),
            ]),
          ]);
      },
    }),
  });
}

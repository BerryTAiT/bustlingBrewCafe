(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // ../tmp/pf-build-phaser-shim-jT39LE/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-jT39LE/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/CafeScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var CafeAudio = class {
    ctx = null;
    masterGain = null;
    bgmGain = null;
    sfxGain = null;
    muted = false;
    bgmTimer = null;
    step = 0;
    unlocked = false;
    unlock() {
      if (this.unlocked && this.ctx) {
        if (this.ctx.state === "suspended") {
          this.ctx.resume().catch(() => {
          });
        }
        return;
      }
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : 0.7;
        this.masterGain.connect(this.ctx.destination);
        this.bgmGain = this.ctx.createGain();
        this.bgmGain.gain.value = 0.24;
        this.bgmGain.connect(this.masterGain);
        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = 0.65;
        this.sfxGain.connect(this.masterGain);
        this.unlocked = true;
        if (this.ctx.state === "suspended") {
          this.ctx.resume().catch(() => {
          });
        }
        this.startBgm();
      } catch {
      }
    }
    isMuted() {
      return this.muted;
    }
    toggleMute() {
      this.muted = !this.muted;
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.7, this.ctx.currentTime, 0.03);
      }
      return this.muted;
    }
    startBgm() {
      if (this.bgmTimer !== null) return;
      const chords = [
        [261.63, 329.63, 392, 493.88],
        // Cmaj7
        [220, 261.63, 329.63, 392],
        // Am7
        [293.66, 349.23, 440, 523.25],
        // Dm7
        [246.94, 293.66, 349.23, 392]
        // G7
      ];
      const bassNotes = [130.81, 110, 146.83, 98];
      const melody = [
        523.25,
        0,
        659.25,
        587.33,
        0,
        493.88,
        523.25,
        0,
        440,
        0,
        523.25,
        659.25,
        0,
        587.33,
        523.25,
        0,
        587.33,
        0,
        698.46,
        659.25,
        0,
        523.25,
        440,
        0,
        493.88,
        0,
        587.33,
        523.25,
        392,
        0,
        440,
        0
      ];
      this.bgmTimer = window.setInterval(() => {
        if (!this.ctx || !this.bgmGain || this.muted || this.ctx.state !== "running") return;
        const now = this.ctx.currentTime;
        const bar = Math.floor(this.step / 8) % 4;
        const beatInBar = this.step % 8;
        if (beatInBar === 0 || beatInBar === 3 || beatInBar === 6) {
          const chord = chords[bar];
          for (const freq of chord) {
            this.playTone(freq, "triangle", 0.28, 0.07, now, this.bgmGain);
          }
        }
        if (beatInBar === 0 || beatInBar === 4) {
          const b = beatInBar === 0 ? bassNotes[bar] : bassNotes[bar] * 1.5;
          this.playTone(b, "sine", 0.34, 0.16, now, this.bgmGain);
        }
        const melFreq = melody[this.step % melody.length];
        if (melFreq > 0) {
          this.playTone(melFreq, "sine", 0.18, 0.09, now, this.bgmGain);
        }
        if (beatInBar % 2 === 0) {
          this.playNoise(0.04, 4800, 0.03, now, this.bgmGain);
        }
        this.step = (this.step + 1) % 32;
      }, 275);
    }
    playTone(freq, type, duration, volume, startTime, dest, endFreq) {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, startTime);
      if (endFreq !== void 0) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startTime + duration);
      }
      gain.gain.setValueAtTime(1e-4, startTime);
      gain.gain.linearRampToValueAtTime(volume, startTime + 0.015);
      gain.gain.exponentialRampToValueAtTime(1e-4, startTime + duration);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.02);
    }
    playNoise(duration, filterFreq, volume, startTime, dest) {
      if (!this.ctx) return;
      const bufferSize = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(filterFreq, startTime);
      filter.Q.setValueAtTime(1.2, startTime);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(1e-3, startTime);
      gain.gain.linearRampToValueAtTime(volume, startTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(1e-4, startTime + duration);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(dest);
      noise.start(startTime);
      noise.stop(startTime + duration + 0.02);
    }
    playSteamPuff() {
      if (!this.ctx || !this.sfxGain || this.muted) return;
      const now = this.ctx.currentTime;
      this.playNoise(0.26, 2600, 0.22, now, this.sfxGain);
      this.playTone(420, "sine", 0.1, 0.08, now, this.sfxGain, 680);
    }
    playCupClink() {
      if (!this.ctx || !this.sfxGain || this.muted) return;
      const now = this.ctx.currentTime;
      this.playTone(1320, "sine", 0.12, 0.16, now, this.sfxGain);
      this.playTone(1980, "triangle", 0.1, 0.1, now + 0.03, this.sfxGain);
    }
    playCoinChime() {
      if (!this.ctx || !this.sfxGain || this.muted) return;
      const now = this.ctx.currentTime;
      this.playTone(880, "sine", 0.14, 0.22, now, this.sfxGain);
      this.playTone(1108.73, "sine", 0.16, 0.22, now + 0.07, this.sfxGain);
      this.playTone(1318.51, "triangle", 0.24, 0.18, now + 0.14, this.sfxGain);
    }
    playDoorBell(isVip = false) {
      if (!this.ctx || !this.sfxGain || this.muted) return;
      const now = this.ctx.currentTime;
      if (isVip) {
        this.playTone(659.25, "triangle", 0.16, 0.24, now, this.sfxGain);
        this.playTone(783.99, "triangle", 0.16, 0.24, now + 0.1, this.sfxGain);
        this.playTone(987.77, "triangle", 0.18, 0.24, now + 0.2, this.sfxGain);
        this.playTone(1318.51, "sine", 0.36, 0.26, now + 0.3, this.sfxGain);
      } else {
        this.playTone(1046.5, "sine", 0.22, 0.18, now, this.sfxGain);
        this.playTone(1567.98, "sine", 0.28, 0.14, now + 0.06, this.sfxGain);
      }
    }
    playPrepStart() {
      if (!this.ctx || !this.sfxGain || this.muted) return;
      const now = this.ctx.currentTime;
      this.playTone(340, "triangle", 0.08, 0.16, now, this.sfxGain, 480);
    }
    playOrderReady() {
      if (!this.ctx || !this.sfxGain || this.muted) return;
      const now = this.ctx.currentTime;
      this.playTone(784, "sine", 0.14, 0.2, now, this.sfxGain);
      this.playTone(1174.66, "sine", 0.22, 0.2, now + 0.08, this.sfxGain);
    }
    playLowPatience() {
      if (!this.ctx || !this.sfxGain || this.muted) return;
      const now = this.ctx.currentTime;
      this.playTone(520, "sine", 0.1, 0.12, now, this.sfxGain, 460);
      this.playTone(460, "sine", 0.1, 0.12, now + 0.12, this.sfxGain, 420);
    }
    playCustomerAngry() {
      if (!this.ctx || !this.sfxGain || this.muted) return;
      const now = this.ctx.currentTime;
      this.playTone(280, "sawtooth", 0.18, 0.12, now, this.sfxGain, 170);
      this.playTone(200, "sawtooth", 0.22, 0.12, now + 0.14, this.sfxGain, 130);
    }
    playUpgrade() {
      if (!this.ctx || !this.sfxGain || this.muted) return;
      const now = this.ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => {
        this.playTone(n, "triangle", 0.18, 0.22, now + i * 0.07, this.sfxGain);
      });
    }
    destroy() {
      if (this.bgmTimer !== null) {
        clearInterval(this.bgmTimer);
        this.bgmTimer = null;
      }
      if (this.ctx) {
        this.ctx.close().catch(() => {
        });
        this.ctx = null;
      }
    }
  };

  // src/types.ts
  var UPGRADE_DEFS = [
    {
      id: "prepSpeed",
      name: "Turbo Espresso & Oven",
      desc: "Preps coffee, iced drinks & food 20% faster per level.",
      maxLevel: 4,
      baseCost: 35,
      costStep: 30
    },
    {
      id: "seating",
      name: "Extra Seating",
      desc: "Adds a new dining table & chairs to serve more patrons.",
      maxLevel: 3,
      baseCost: 45,
      costStep: 40
    },
    {
      id: "waiterSpeed",
      name: "Speedy Shoes",
      desc: "Boosts waiter dash speed across the cafe floor.",
      maxLevel: 4,
      baseCost: 30,
      costStep: 25
    },
    {
      id: "tips",
      name: "Artisan Roast & Tips",
      desc: "Increases Coins & tips earned from every served order.",
      maxLevel: 4,
      baseCost: 40,
      costStep: 35
    }
  ];
  var MENU_ITEMS = {
    latte: {
      id: "latte",
      label: "Velvet Latte",
      shortLabel: "Latte",
      station: "espresso",
      basePrepTime: 2,
      basePrice: 12,
      textureKey: "item_latte"
    },
    iced_drink: {
      id: "iced_drink",
      label: "Iced Matcha",
      shortLabel: "Iced",
      station: "cold_drink",
      basePrepTime: 2.2,
      basePrice: 14,
      textureKey: "item_iced"
    },
    croissant: {
      id: "croissant",
      label: "Croissant",
      shortLabel: "Pastry",
      station: "food_oven",
      basePrepTime: 2.6,
      basePrice: 15,
      textureKey: "item_croissant"
    },
    sandwich: {
      id: "sandwich",
      label: "Cafe Sandwich",
      shortLabel: "Toastie",
      station: "food_prep",
      basePrepTime: 2.8,
      basePrice: 18,
      textureKey: "item_sandwich"
    }
  };
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    coins: 0,
    day: 1,
    goldenBadges: 0,
    totalServed: 0,
    upgrades: {
      prepSpeed: 0,
      seating: 0,
      waiterSpeed: 0,
      tips: 0
    }
  };

  // src/platform.ts
  var STORAGE_KEY = "bustling_brew_save_v1";
  var memoryFallback = /* @__PURE__ */ new Map();
  function readLocalFallback(key) {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) return JSON.parse(raw);
    } catch {
      const mem = memoryFallback.get(key);
      if (mem) return JSON.parse(mem);
    }
    return null;
  }
  function writeLocalFallback(key, value) {
    const serialized = JSON.stringify(value);
    try {
      window.localStorage.setItem(key, serialized);
    } catch {
      memoryFallback.set(key, serialized);
    }
  }
  function normalizeSave(raw) {
    if (!raw || typeof raw !== "object") {
      return {
        ...DEFAULT_SAVE,
        upgrades: { ...DEFAULT_SAVE.upgrades }
      };
    }
    const obj = raw;
    const u = obj.upgrades && typeof obj.upgrades === "object" ? obj.upgrades : {};
    const clampNum = (v, fallback, min = 0, max = 999999) => typeof v === "number" && Number.isFinite(v) ? Math.max(min, Math.min(max, Math.floor(v))) : fallback;
    return {
      schemaVersion: 1,
      coins: clampNum(obj.coins, DEFAULT_SAVE.coins),
      day: clampNum(obj.day, DEFAULT_SAVE.day, 1, 999),
      goldenBadges: clampNum(obj.goldenBadges, DEFAULT_SAVE.goldenBadges, 0, 999),
      totalServed: clampNum(obj.totalServed, DEFAULT_SAVE.totalServed),
      upgrades: {
        prepSpeed: clampNum(u.prepSpeed, 0, 0, 4),
        seating: clampNum(u.seating, 0, 0, 3),
        waiterSpeed: clampNum(u.waiterSpeed, 0, 0, 4),
        tips: clampNum(u.tips, 0, 0, 4)
      }
    };
  }
  async function loadSaveData() {
    const storage = window.pillowfort?.storage;
    if (storage) {
      try {
        const timeout = new Promise((resolve) => setTimeout(() => resolve(null), 600));
        const raw = await Promise.race([storage.get(STORAGE_KEY, null), timeout]);
        return normalizeSave(raw);
      } catch {
        return normalizeSave(null);
      }
    }
    return normalizeSave(readLocalFallback(STORAGE_KEY));
  }
  function persistSaveData(data) {
    const storage = window.pillowfort?.storage;
    if (storage) {
      storage.set(STORAGE_KEY, data).catch(() => {
      });
    } else {
      writeLocalFallback(STORAGE_KEY, data);
    }
  }
  function registerAutoSave(provider) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(() => ({ [STORAGE_KEY]: provider() }), { intervalMs: 1e4 });
    }
    const onUnload = () => writeLocalFallback(STORAGE_KEY, provider());
    window.addEventListener("beforeunload", onUnload);
    return () => window.removeEventListener("beforeunload", onUnload);
  }

  // src/ui.ts
  function getUpgradeCost(def, currentLevel) {
    return def.baseCost + currentLevel * def.costStep;
  }
  var CafeUI = class {
    hudBar = document.getElementById("hud-bar");
    hudBottom = document.getElementById("hud-bottom");
    hudDayText = document.getElementById("hud-day-text");
    hudDayFill = document.getElementById("hud-day-fill");
    hudCoins = document.getElementById("hud-coins");
    hudBadges = document.getElementById("hud-badges");
    hudLives = document.getElementById("hud-lives");
    btnShop = document.getElementById("btn-shop");
    btnMute = document.getElementById("btn-mute");
    muteLabel = document.getElementById("mute-label");
    traySlot0 = document.getElementById("tray-slot-0");
    traySlot1 = document.getElementById("tray-slot-1");
    btnClearTray = document.getElementById("btn-clear-tray");
    vipBanner = document.getElementById("vip-banner");
    controlsHint = document.getElementById("controls-hint");
    titleControlsChip = document.getElementById("title-controls-chip");
    titleOverlay = document.getElementById("title-overlay");
    btnPlay = document.getElementById("btn-play");
    shopOverlay = document.getElementById("shop-overlay");
    shopCoins = document.getElementById("shop-coins");
    shopGrid = document.getElementById("shop-grid");
    btnCloseShop = document.getElementById("btn-close-shop");
    summaryOverlay = document.getElementById("summary-overlay");
    summaryTitle = document.getElementById("summary-title");
    summarySub = document.getElementById("summary-sub");
    sumServed = document.getElementById("sum-served");
    sumCoins = document.getElementById("sum-coins");
    sumBadges = document.getElementById("sum-badges");
    btnSummaryShop = document.getElementById("btn-summary-shop");
    btnNextDay = document.getElementById("btn-next-day");
    callbacks;
    lastScreen = "";
    boundHandlers = [];
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.updatePointerCopy();
      const bind = (el, ev, fn) => {
        el.addEventListener(ev, fn);
        this.boundHandlers.push([el, ev, fn]);
      };
      bind(this.btnPlay, "click", () => this.callbacks.onStartPlay());
      bind(this.btnShop, "click", () => this.callbacks.onOpenShop());
      bind(this.btnCloseShop, "click", () => this.callbacks.onCloseShop());
      bind(this.btnClearTray, "click", () => this.callbacks.onClearTray());
      bind(this.btnSummaryShop, "click", () => this.callbacks.onOpenShop());
      bind(this.btnNextDay, "click", () => this.callbacks.onNextDay());
      bind(this.btnMute, "click", () => {
        const muted = this.callbacks.onToggleMute();
        this.muteLabel.textContent = muted ? "Muted" : "Sound";
      });
    }
    destroy() {
      for (const [el, ev, fn] of this.boundHandlers) {
        el.removeEventListener(ev, fn);
      }
      this.boundHandlers = [];
    }
    updatePointerCopy() {
      const isCoarse = window.matchMedia?.("(pointer: coarse)").matches;
      if (isCoarse) {
        this.titleControlsChip.textContent = "Tap stations to prep \u2022 Tap tables to serve";
        this.controlsHint.textContent = "Tap stations & tables to serve";
      } else {
        this.titleControlsChip.textContent = "Click stations & tables to serve \u2022 WASD + Space";
        this.controlsHint.textContent = "Click stations & tables \u2022 WASD + Space";
      }
    }
    sync(state, dayDuration, coinsEarnedToday) {
      const showHud = state.screen !== "title";
      this.hudBar.classList.toggle("visible", showHud);
      this.hudBottom.classList.toggle("visible", state.screen === "playing");
      this.titleOverlay.classList.toggle("visible", state.screen === "title");
      this.shopOverlay.classList.toggle("visible", state.screen === "shop");
      const showSummary = state.screen === "day_summary" || state.screen === "gameover";
      this.summaryOverlay.classList.toggle("visible", showSummary);
      this.hudDayText.textContent = `Day ${state.day}`;
      const pct = Math.max(0, Math.min(100, state.dayTimeLeft / Math.max(1, dayDuration) * 100));
      this.hudDayFill.style.width = `${pct.toFixed(1)}%`;
      this.hudCoins.textContent = `${state.coins}`;
      this.hudBadges.textContent = `${state.goldenBadges}`;
      this.hudLives.textContent = `${state.lives}`;
      this.shopCoins.textContent = `${state.coins}`;
      const slots = [this.traySlot0, this.traySlot1];
      slots.forEach((slot, idx) => {
        const item = state.tray[idx];
        if (item) {
          slot.textContent = MENU_ITEMS[item].shortLabel;
          slot.classList.add("filled");
        } else {
          slot.textContent = "\u2014";
          slot.classList.remove("filled");
        }
      });
      this.vipBanner.classList.toggle("visible", state.vipPresent && state.screen === "playing");
      const canAffordAny = UPGRADE_DEFS.some((def) => {
        const lvl = state.upgrades[def.id];
        return lvl < def.maxLevel && state.coins >= getUpgradeCost(def, lvl);
      });
      this.btnShop.classList.toggle("has-affordable", canAffordAny);
      if (state.screen === "shop") {
        this.renderShop(state);
      }
      if (showSummary && this.lastScreen !== state.screen) {
        if (state.screen === "gameover") {
          this.summaryTitle.textContent = "Rough Shift!";
          this.summarySub.textContent = "Too many patrons left unhappy, but you keep all your Coins & Upgrades.";
          this.btnNextDay.textContent = "Try Again";
        } else {
          this.summaryTitle.textContent = `Day ${state.day} Complete!`;
          this.summarySub.textContent = state.goldenBadges > 0 ? `Brilliant service! Your ${state.goldenBadges} Golden Badge${state.goldenBadges > 1 ? "s" : ""} boost daily traffic & tips.` : "Splendid service today! Invest your Coins in upgrades before tomorrow.";
          this.btnNextDay.textContent = `Start Day ${state.day + 1}`;
        }
        this.sumServed.textContent = `${state.servedToday}`;
        this.sumCoins.textContent = `+${coinsEarnedToday}`;
        this.sumBadges.textContent = `${state.goldenBadges}`;
      }
      this.lastScreen = state.screen;
    }
    renderShop(state) {
      this.shopGrid.innerHTML = "";
      for (const def of UPGRADE_DEFS) {
        const lvl = state.upgrades[def.id];
        const maxed = lvl >= def.maxLevel;
        const cost = getUpgradeCost(def, lvl);
        const canBuy = !maxed && state.coins >= cost;
        const card = document.createElement("div");
        card.className = "upgrade-item";
        const top = document.createElement("div");
        top.className = "upgrade-top";
        const info = document.createElement("div");
        const title = document.createElement("h3");
        title.className = "upgrade-name";
        title.textContent = def.name;
        const desc = document.createElement("p");
        desc.className = "upgrade-desc";
        desc.textContent = def.desc;
        const pips = document.createElement("div");
        pips.className = "level-pips";
        for (let i = 0; i < def.maxLevel; i++) {
          const pip = document.createElement("span");
          pip.className = i < lvl ? "pip filled" : "pip";
          pips.appendChild(pip);
        }
        info.appendChild(title);
        info.appendChild(desc);
        info.appendChild(pips);
        top.appendChild(info);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = maxed ? "buy-btn maxed" : "buy-btn";
        btn.disabled = !canBuy;
        btn.textContent = maxed ? "Max Level" : `Upgrade \u2022 ${cost} Coins`;
        btn.addEventListener("click", () => {
          if (this.callbacks.onBuyUpgrade(def.id)) {
            this.renderShop(state);
          }
        });
        card.appendChild(top);
        card.appendChild(btn);
        this.shopGrid.appendChild(card);
      }
    }
  };

  // src/vectors.ts
  var INK = "#4A2C1D";
  function makeCanvas(scene, key, w, h, draw) {
    if (scene.textures.exists(key)) return;
    const tex = scene.textures.createCanvas(key, w, h);
    if (!tex) return;
    const ctx = tex.getContext();
    ctx.clearRect(0, 0, w, h);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    draw(ctx, w, h);
    tex.refresh();
  }
  function roundRectPath(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }
  function drawTopDownPerson(ctx, w, h, opts) {
    const cx = w / 2;
    const cy = h / 2;
    ctx.fillStyle = "rgba(59, 35, 22, 0.22)";
    ctx.beginPath();
    ctx.ellipse(cx, cy + 10, 36, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    roundRectPath(ctx, cx - 34, cy - 16, 68, 36, 18);
    ctx.fillStyle = opts.shirt;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = INK;
    ctx.stroke();
    if (opts.hairStyle === "hat_chef") {
      ctx.fillStyle = "#D96B43";
      ctx.beginPath();
      ctx.moveTo(cx - 12, cy + 10);
      ctx.lineTo(cx + 12, cy + 10);
      ctx.lineTo(cx, cy + 23);
      ctx.closePath();
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
    }
    if (opts.apron) {
      roundRectPath(ctx, cx - 22, cy + 4, 44, 18, 8);
      ctx.fillStyle = opts.apron;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.strokeStyle = "#FFF7EB";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx - 20, cy + 8);
      ctx.lineTo(cx + 20, cy + 8);
      ctx.stroke();
    }
    ctx.fillStyle = opts.skin;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    if (opts.tray) {
      ctx.beginPath();
      ctx.arc(cx - 22, cy + 26, 8, 0, Math.PI * 2);
      ctx.arc(cx + 22, cy + 26, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      roundRectPath(ctx, cx - 30, cy + 22, 60, 26, 10);
      ctx.fillStyle = "#B87B4B";
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
      roundRectPath(ctx, cx - 24, cy + 26, 48, 18, 6);
      ctx.fillStyle = "#D49A6A";
      ctx.fill();
    } else if (opts.spoon) {
      ctx.beginPath();
      ctx.arc(cx + 24, cy + 16, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "#C98A4B";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(cx + 24, cy + 16);
      ctx.lineTo(cx + 38, cy + 32);
      ctx.stroke();
      ctx.fillStyle = "#E0A86B";
      ctx.beginPath();
      ctx.ellipse(cx + 41, cy + 35, 7, 5, 0.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(cx - 26, cy + 10, 7, 0, Math.PI * 2);
      ctx.arc(cx + 26, cy + 10, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(cx, cy - 2, 22, 0, Math.PI * 2);
    ctx.fillStyle = opts.skin;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(cx - 7, cy + 6, 2.8, 0, Math.PI * 2);
    ctx.arc(cx + 7, cy + 6, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(235, 118, 102, 0.45)";
    ctx.beginPath();
    ctx.arc(cx - 12, cy + 9, 3.5, 0, Math.PI * 2);
    ctx.arc(cx + 12, cy + 9, 3.5, 0, Math.PI * 2);
    ctx.fill();
    if (opts.monocle) {
      ctx.strokeStyle = "#F4B942";
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(cx + 8, cy + 6, 6.2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "rgba(180, 232, 255, 0.45)";
      ctx.fill();
    }
    if (opts.hairStyle === "hat_chef") {
      ctx.fillStyle = "#FFFDF9";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.5;
      const puffs = [
        [cx - 12, cy - 10, 13],
        [cx + 12, cy - 10, 13],
        [cx, cy - 16, 15],
        [cx - 8, cy - 2, 12],
        [cx + 8, cy - 2, 12]
      ];
      ctx.beginPath();
      ctx.arc(cx, cy - 8, 21, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      for (const [px, py, pr] of puffs) {
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(cx, cy - 8, 20, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#DFD5C8";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 10, cy - 16);
      ctx.lineTo(cx - 6, cy - 4);
      ctx.moveTo(cx + 10, cy - 16);
      ctx.lineTo(cx + 6, cy - 4);
      ctx.moveTo(cx, cy - 20);
      ctx.lineTo(cx, cy - 5);
      ctx.stroke();
    } else if (opts.hairStyle === "hat_vip") {
      ctx.fillStyle = "#52263A";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(cx, cy - 4, 27, 23, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx, cy - 5, 19, 16, 0, 0, Math.PI * 2);
      ctx.fillStyle = "#F4B942";
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx, cy - 6, 15, 12, 0, 0, Math.PI * 2);
      ctx.fillStyle = "#6B304A";
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FFF3CC";
      ctx.beginPath();
      ctx.arc(cx + 11, cy - 10, 3.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = opts.hair;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(cx, cy - 5, 22, Math.PI * 0.92, Math.PI * 2.08);
      ctx.quadraticCurveTo(cx, cy - 10, cx - 21, cy - 1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (opts.hairStyle === "bun") {
        ctx.beginPath();
        ctx.arc(cx, cy - 24, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = "#F4B942";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx, cy - 22, 6, 0, Math.PI);
        ctx.stroke();
      } else if (opts.hairStyle === "curly") {
        const curls = [
          [cx - 17, cy - 14],
          [cx - 8, cy - 22],
          [cx + 6, cy - 22],
          [cx + 17, cy - 14]
        ];
        for (const [qx, qy] of curls) {
          ctx.beginPath();
          ctx.arc(qx, qy, 8, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      } else if (opts.hairStyle === "bob") {
        ctx.beginPath();
        ctx.arc(cx - 18, cy + 1, 7, 0, Math.PI * 2);
        ctx.arc(cx + 18, cy + 1, 7, 0, Math.PI * 2);
        ctx.fill();
      } else if (opts.hairStyle === "parted") {
        ctx.strokeStyle = "rgba(255,255,255,0.28)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx - 5, cy - 12, 8, Math.PI * 1.1, Math.PI * 1.8);
        ctx.stroke();
      }
    }
  }
  function generateAllVectorTextures(scene) {
    makeCanvas(scene, "floor_wood", 256, 256, (ctx, w, h) => {
      ctx.fillStyle = "#E8C69B";
      ctx.fillRect(0, 0, w, h);
      const plankH = 32;
      const tones = ["#E6C194", "#EBCBA2", "#E2BA8B", "#E8C497"];
      for (let row = 0; row < h / plankH; row++) {
        const y = row * plankH;
        const offset = row % 2 * 128;
        for (let col = -1; col < 3; col++) {
          const x = col * 128 + offset;
          ctx.fillStyle = tones[(row + Math.abs(col)) % tones.length];
          ctx.fillRect(x, y, 128, plankH);
          ctx.strokeStyle = "rgba(140, 88, 58, 0.14)";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(x + 12, y + 10);
          ctx.lineTo(x + 112, y + 10);
          ctx.moveTo(x + 28, y + 22);
          ctx.lineTo(x + 98, y + 22);
          ctx.stroke();
          ctx.strokeStyle = "rgba(110, 68, 42, 0.22)";
          ctx.lineWidth = 2;
          ctx.strokeRect(x, y, 128, plankH);
        }
      }
    });
    makeCanvas(scene, "floor_kitchen", 256, 256, (ctx, w, h) => {
      const tile = 64;
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const even = (r + c) % 2 === 0;
          ctx.fillStyle = even ? "#F9EFE2" : "#E5CDB4";
          ctx.fillRect(c * tile, r * tile, tile, tile);
          ctx.strokeStyle = "rgba(130, 92, 64, 0.22)";
          ctx.lineWidth = 2;
          ctx.strokeRect(c * tile + 1, r * tile + 1, tile - 2, tile - 2);
        }
      }
    });
    makeCanvas(scene, "window_pane", 256, 64, (ctx, w, h) => {
      roundRectPath(ctx, 4, 8, w - 8, h - 16, 10);
      ctx.fillStyle = "#7C4B2F";
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = INK;
      ctx.stroke();
      roundRectPath(ctx, 14, 15, w - 28, h - 30, 5);
      ctx.fillStyle = "#B8E4F2";
      ctx.fill();
      ctx.save();
      roundRectPath(ctx, 14, 15, w - 28, h - 30, 5);
      ctx.clip();
      ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
      for (let x = 24; x < w; x += 68) {
        ctx.beginPath();
        ctx.moveTo(x, 12);
        ctx.lineTo(x + 18, 12);
        ctx.lineTo(x - 4, h - 12);
        ctx.lineTo(x - 22, h - 12);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      ctx.fillStyle = "#7C4B2F";
      ctx.fillRect(w / 2 - 4, 12, 8, h - 24);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      roundRectPath(ctx, 14, 15, w - 28, h - 30, 5);
      ctx.stroke();
    });
    makeCanvas(scene, "door_double", 256, 64, (ctx, w, h) => {
      roundRectPath(ctx, 8, 6, w - 16, h - 12, 8);
      ctx.fillStyle = "#6D3F26";
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = INK;
      ctx.stroke();
      for (const dx of [18, w / 2 + 4]) {
        roundRectPath(ctx, dx, 14, w / 2 - 22, h - 28, 4);
        ctx.fillStyle = "#C7ECF7";
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = INK;
        ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255,0.55)";
        ctx.fillRect(dx + 10, 18, 18, h - 36);
      }
      ctx.fillStyle = "#F4B942";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      roundRectPath(ctx, w / 2 - 14, h / 2 - 5, 8, 10, 3);
      ctx.fill();
      ctx.stroke();
      roundRectPath(ctx, w / 2 + 6, h / 2 - 5, 8, 10, 3);
      ctx.fill();
      ctx.stroke();
    });
    makeCanvas(scene, "welcome_mat", 128, 64, (ctx, w, h) => {
      roundRectPath(ctx, 8, 10, w - 16, h - 20, 10);
      ctx.fillStyle = "#C78A52";
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
      roundRectPath(ctx, 16, 17, w - 32, h - 34, 6);
      ctx.strokeStyle = "#7C4B2F";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = "#5C3621";
      ctx.font = 'bold 14px "Varela Round", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("WELCOME", w / 2, h / 2 + 1);
    });
    makeCanvas(scene, "menu_board", 256, 64, (ctx, w, h) => {
      roundRectPath(ctx, 6, 8, w - 12, h - 16, 10);
      ctx.fillStyle = "#8C583A";
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = INK;
      ctx.stroke();
      roundRectPath(ctx, 14, 14, w - 28, h - 28, 6);
      ctx.fillStyle = "#364A42";
      ctx.fill();
      ctx.fillStyle = "#FFF7EB";
      ctx.font = 'bold 16px "Varela Round", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("CAFE MENU  \u2022  \xA312 - \xA318", w / 2, h / 2 + 1);
    });
    makeCanvas(scene, "station_espresso", 128, 128, (ctx, w, h) => {
      roundRectPath(ctx, 14, 22, 100, 92, 16);
      ctx.fillStyle = "rgba(59, 35, 22, 0.2)";
      ctx.fill();
      roundRectPath(ctx, 14, 16, 100, 88, 16);
      ctx.fillStyle = "#D96B43";
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = INK;
      ctx.stroke();
      roundRectPath(ctx, 22, 22, 84, 34, 8);
      ctx.fillStyle = "#E6ECEF";
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = INK;
      ctx.stroke();
      for (const cx of [40, 64, 88]) {
        ctx.beginPath();
        ctx.arc(cx, 39, 9, 0, Math.PI * 2);
        ctx.fillStyle = "#FFFDF9";
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = INK;
        ctx.stroke();
      }
      roundRectPath(ctx, 24, 70, 80, 24, 6);
      ctx.fillStyle = "#9BA7AE";
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.stroke();
      for (const gx of [46, 82]) {
        ctx.beginPath();
        ctx.arc(gx, 74, 10, 0, Math.PI * 2);
        ctx.fillStyle = "#5D6970";
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(gx, 84);
        ctx.lineTo(gx, 100);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(64, 62, 7, 0, Math.PI * 2);
      ctx.fillStyle = "#FFF7EB";
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
    });
    makeCanvas(scene, "station_cold_drink", 128, 128, (ctx, w, h) => {
      roundRectPath(ctx, 14, 22, 100, 92, 16);
      ctx.fillStyle = "rgba(59, 35, 22, 0.2)";
      ctx.fill();
      roundRectPath(ctx, 14, 16, 100, 88, 16);
      ctx.fillStyle = "#7CC49E";
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(46, 58, 22, 0, Math.PI * 2);
      ctx.fillStyle = "#E6ECEF";
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(46, 58, 15, 0, Math.PI * 2);
      ctx.fillStyle = "#9FE0A8";
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(46, 58, 5, 0, Math.PI * 2);
      ctx.fillStyle = "#5C3621";
      ctx.fill();
      roundRectPath(ctx, 76, 26, 30, 32, 8);
      ctx.fillStyle = "#C7ECF7";
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(82, 32, 8, 8);
      ctx.fillRect(92, 40, 8, 8);
      ctx.fillRect(82, 44, 7, 7);
      const syrups = [
        [82, 78, "#F4B942"],
        [98, 78, "#E06C75"]
      ];
      for (const [sx, sy, col] of syrups) {
        ctx.beginPath();
        ctx.arc(sx, sy, 8, 0, Math.PI * 2);
        ctx.fillStyle = col;
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = INK;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(sx, sy, 3, 0, Math.PI * 2);
        ctx.fillStyle = "#FFFDF9";
        ctx.fill();
      }
    });
    makeCanvas(scene, "station_oven", 128, 128, (ctx, w, h) => {
      roundRectPath(ctx, 14, 22, 100, 92, 14);
      ctx.fillStyle = "rgba(59, 35, 22, 0.2)";
      ctx.fill();
      roundRectPath(ctx, 14, 16, 100, 88, 14);
      ctx.fillStyle = "#E5965E";
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = INK;
      ctx.stroke();
      roundRectPath(ctx, 24, 24, 80, 50, 8);
      ctx.fillStyle = "#5E6870";
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = INK;
      ctx.stroke();
      for (const [bx, by] of [
        [46, 49],
        [82, 49]
      ]) {
        ctx.beginPath();
        ctx.ellipse(bx, by, 13, 8, -0.3, 0, Math.PI * 2);
        ctx.fillStyle = "#F2B857";
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = INK;
        ctx.stroke();
      }
      for (const dx of [36, 64, 92]) {
        ctx.beginPath();
        ctx.arc(dx, 90, 6.5, 0, Math.PI * 2);
        ctx.fillStyle = "#FFF7EB";
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = INK;
        ctx.stroke();
      }
    });
    makeCanvas(scene, "station_food_prep", 128, 128, (ctx, w, h) => {
      roundRectPath(ctx, 14, 22, 100, 92, 14);
      ctx.fillStyle = "rgba(59, 35, 22, 0.2)";
      ctx.fill();
      roundRectPath(ctx, 14, 16, 100, 88, 14);
      ctx.fillStyle = "#D6A16B";
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = INK;
      ctx.stroke();
      roundRectPath(ctx, 24, 26, 56, 64, 8);
      ctx.fillStyle = "#EAC394";
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = INK;
      ctx.stroke();
      roundRectPath(ctx, 34, 42, 30, 28, 6);
      ctx.fillStyle = "#F6D79A";
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#6CB878";
      ctx.beginPath();
      ctx.arc(49, 56, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#DCE4E8";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(92, 26);
      ctx.lineTo(102, 26);
      ctx.lineTo(102, 66);
      ctx.lineTo(92, 62);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      roundRectPath(ctx, 93, 66, 8, 22, 3);
      ctx.fillStyle = "#5C3621";
      ctx.fill();
      ctx.stroke();
    });
    makeCanvas(scene, "prop_sink_utensils", 256, 128, (ctx, w, h) => {
      roundRectPath(ctx, 8, 16, 240, 96, 14);
      ctx.fillStyle = "#E5D5C3";
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = INK;
      ctx.stroke();
      roundRectPath(ctx, 22, 28, 92, 72, 10);
      ctx.fillStyle = "#C9D5DC";
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
      roundRectPath(ctx, 32, 38, 72, 52, 8);
      ctx.fillStyle = "#A7BAC5";
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(68, 64, 6, 0, Math.PI * 2);
      ctx.fillStyle = "#5D6970";
      ctx.fill();
      roundRectPath(ctx, 63, 22, 10, 26, 4);
      ctx.fillStyle = "#E6ECEF";
      ctx.fill();
      ctx.stroke();
      roundRectPath(ctx, 130, 28, 104, 72, 10);
      ctx.fillStyle = "#D49A6A";
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.fillStyle = "#E6ECEF";
      ctx.fillRect(144, 38, 8, 30);
      ctx.strokeRect(144, 38, 8, 30);
      ctx.fillStyle = "#5C3621";
      ctx.fillRect(145, 68, 6, 20);
      ctx.fillStyle = "#D96B43";
      roundRectPath(ctx, 168, 38, 16, 22, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#5C3621";
      ctx.fillRect(173, 60, 6, 28);
      ctx.strokeStyle = "#5D6970";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(202, 50, 7, 13, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(202, 50, 3, 13, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#5FA67E";
      ctx.fillRect(199, 63, 6, 24);
      ctx.beginPath();
      ctx.arc(222, 48, 7, 0, Math.PI * 2);
      ctx.fillStyle = "#C9D5DC";
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.fillStyle = "#5C3621";
      ctx.fillRect(219, 55, 6, 32);
    });
    makeCanvas(scene, "prop_cup_stack", 128, 128, (ctx) => {
      ctx.beginPath();
      ctx.arc(42, 46, 22, 0, Math.PI * 2);
      ctx.fillStyle = "#FFFDF9";
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(42, 46, 13, 0, Math.PI * 2);
      ctx.strokeStyle = "#D9C8B6";
      ctx.lineWidth = 2;
      ctx.stroke();
      for (const [cx, cy] of [
        [88, 42],
        [94, 74]
      ]) {
        ctx.beginPath();
        ctx.arc(cx, cy, 13, 0, Math.PI * 2);
        ctx.fillStyle = "#FFF7EB";
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = INK;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx, cy, 7, 0, Math.PI * 2);
        ctx.fillStyle = "#E8D8C6";
        ctx.fill();
      }
      for (const [gx, gy] of [
        [40, 88],
        [66, 94]
      ]) {
        ctx.beginPath();
        ctx.arc(gx, gy, 11, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(184, 228, 242, 0.85)";
        ctx.fill();
        ctx.lineWidth = 2.8;
        ctx.strokeStyle = INK;
        ctx.stroke();
      }
    });
    makeCanvas(scene, "prop_register", 128, 128, (ctx) => {
      roundRectPath(ctx, 18, 28, 58, 62, 10);
      ctx.fillStyle = "#5FA67E";
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
      roundRectPath(ctx, 26, 36, 42, 18, 4);
      ctx.fillStyle = "#2F3E37";
      ctx.fill();
      ctx.fillStyle = "#A8F0C6";
      ctx.fillRect(32, 42, 22, 6);
      ctx.fillStyle = "#FFF7EB";
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 3; c++) {
          ctx.fillRect(28 + c * 13, 62 + r * 11, 9, 7);
        }
      }
      ctx.beginPath();
      ctx.arc(98, 66, 17, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(205, 238, 248, 0.85)";
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.fillStyle = "#F4B942";
      ctx.beginPath();
      ctx.arc(94, 64, 5, 0, Math.PI * 2);
      ctx.arc(103, 68, 5, 0, Math.PI * 2);
      ctx.arc(98, 72, 5, 0, Math.PI * 2);
      ctx.fill();
    });
    makeCanvas(scene, "prop_pastry_case", 128, 128, (ctx) => {
      roundRectPath(ctx, 14, 22, 100, 84, 12);
      ctx.fillStyle = "#FFF7EB";
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.fillStyle = "#F2B857";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(42, 48, 14, 9, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#F7C9D4";
      ctx.beginPath();
      ctx.moveTo(76, 40);
      ctx.lineTo(98, 52);
      ctx.lineTo(74, 58);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#C98A4B";
      ctx.beginPath();
      ctx.arc(46, 80, 10, 0, Math.PI * 2);
      ctx.arc(82, 80, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      roundRectPath(ctx, 18, 26, 92, 76, 8);
      ctx.fillStyle = "rgba(195, 236, 248, 0.35)";
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.7)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(28, 34);
      ctx.lineTo(48, 34);
      ctx.moveTo(28, 44);
      ctx.lineTo(38, 44);
      ctx.stroke();
    });
    makeCanvas(scene, "station_bin", 64, 64, (ctx) => {
      ctx.beginPath();
      ctx.arc(32, 34, 22, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(59, 35, 22, 0.2)";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(32, 32, 20, 0, Math.PI * 2);
      ctx.fillStyle = "#738C82";
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(32, 32, 13, 0, Math.PI * 2);
      ctx.fillStyle = "#4B5E56";
      ctx.fill();
    });
    makeCanvas(scene, "table_round", 128, 128, (ctx) => {
      ctx.beginPath();
      ctx.arc(64, 70, 48, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(59, 35, 22, 0.22)";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(64, 62, 46, 0, Math.PI * 2);
      ctx.fillStyle = "#B87646";
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(64, 62, 37, 0, Math.PI * 2);
      ctx.fillStyle = "#C98957";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(64, 62, 12, 0, Math.PI * 2);
      ctx.fillStyle = "#FFF7EB";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#9C6239";
      ctx.stroke();
    });
    makeCanvas(scene, "chair_wood", 64, 64, (ctx) => {
      roundRectPath(ctx, 12, 16, 40, 38, 10);
      ctx.fillStyle = "rgba(59, 35, 22, 0.2)";
      ctx.fill();
      roundRectPath(ctx, 12, 12, 40, 36, 10);
      ctx.fillStyle = "#D96B43";
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
      roundRectPath(ctx, 10, 8, 44, 12, 6);
      ctx.fillStyle = "#8C583A";
      ctx.fill();
      ctx.stroke();
    });
    makeCanvas(scene, "stool_counter", 64, 64, (ctx) => {
      ctx.beginPath();
      ctx.arc(32, 35, 19, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(59, 35, 22, 0.2)";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(32, 32, 18, 0, Math.PI * 2);
      ctx.fillStyle = "#D96B43";
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(32, 32, 10, 0, Math.PI * 2);
      ctx.fillStyle = "#E5805B";
      ctx.fill();
    });
    makeCanvas(scene, "plant_potted", 128, 128, (ctx) => {
      ctx.beginPath();
      ctx.arc(64, 70, 36, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(59, 35, 22, 0.2)";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(64, 64, 28, 0, Math.PI * 2);
      ctx.fillStyle = "#D96B43";
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(64, 64, 20, 0, Math.PI * 2);
      ctx.fillStyle = "#6B4229";
      ctx.fill();
      const leaves = [0, 0.9, 1.8, 2.7, 3.6, 4.5, 5.4];
      for (let i = 0; i < leaves.length; i++) {
        const a = leaves[i];
        ctx.save();
        ctx.translate(64, 64);
        ctx.rotate(a);
        ctx.beginPath();
        ctx.ellipse(22, 0, 18, 10, 0, 0, Math.PI * 2);
        ctx.fillStyle = i % 2 === 0 ? "#5FA67E" : "#7BC298";
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = INK;
        ctx.stroke();
        ctx.restore();
      }
    });
    makeCanvas(scene, "item_latte", 64, 64, (ctx) => {
      ctx.beginPath();
      ctx.arc(32, 32, 24, 0, Math.PI * 2);
      ctx.fillStyle = "#FFFDF9";
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(52, 32, 6, -Math.PI / 2, Math.PI / 2);
      ctx.lineWidth = 4;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(32, 32, 17, 0, Math.PI * 2);
      ctx.fillStyle = "#FFF7EB";
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(32, 32, 13, 0, Math.PI * 2);
      ctx.fillStyle = "#A66A43";
      ctx.fill();
      ctx.fillStyle = "#FFF7EB";
      ctx.beginPath();
      ctx.moveTo(32, 39);
      ctx.bezierCurveTo(23, 33, 24, 24, 32, 29);
      ctx.bezierCurveTo(40, 24, 41, 33, 32, 39);
      ctx.fill();
    });
    makeCanvas(scene, "item_iced", 64, 64, (ctx) => {
      roundRectPath(ctx, 16, 14, 32, 40, 8);
      ctx.fillStyle = "#C7ECF7";
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = INK;
      ctx.stroke();
      roundRectPath(ctx, 19, 24, 26, 27, 5);
      ctx.fillStyle = "#7CC49E";
      ctx.fill();
      ctx.fillStyle = "#FFF7EB";
      ctx.fillRect(19, 20, 26, 7);
      ctx.fillStyle = "rgba(255,255,255,0.8)";
      ctx.fillRect(22, 29, 8, 8);
      ctx.fillRect(34, 35, 8, 8);
      ctx.strokeStyle = "#D96B43";
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(36, 26);
      ctx.lineTo(44, 6);
      ctx.stroke();
    });
    makeCanvas(scene, "item_croissant", 64, 64, (ctx) => {
      ctx.beginPath();
      ctx.arc(32, 32, 24, 0, Math.PI * 2);
      ctx.fillStyle = "#FFFDF9";
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.fillStyle = "#F2B857";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(32, 32, 18, 11, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "#B8762E";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(24, 26);
      ctx.quadraticCurveTo(26, 34, 22, 38);
      ctx.moveTo(32, 22);
      ctx.quadraticCurveTo(35, 32, 32, 41);
      ctx.moveTo(41, 24);
      ctx.quadraticCurveTo(43, 30, 40, 36);
      ctx.stroke();
    });
    makeCanvas(scene, "item_sandwich", 64, 64, (ctx) => {
      ctx.beginPath();
      ctx.arc(32, 32, 24, 0, Math.PI * 2);
      ctx.fillStyle = "#FFFDF9";
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(18, 44);
      ctx.lineTo(48, 44);
      ctx.lineTo(32, 16);
      ctx.closePath();
      ctx.fillStyle = "#F4D08B";
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.fillStyle = "#5FA67E";
      ctx.fillRect(21, 39, 24, 5);
      ctx.fillStyle = "#E05A5A";
      ctx.fillRect(25, 34, 16, 4);
      ctx.beginPath();
      ctx.arc(32, 24, 4, 0, Math.PI * 2);
      ctx.fillStyle = "#5FA67E";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.stroke();
    });
    makeCanvas(scene, "char_waiter", 128, 128, (ctx, w, h) => {
      drawTopDownPerson(ctx, w, h, {
        shirt: "#FFF7EB",
        skin: "#F5C9A6",
        hair: "#5A3522",
        hairStyle: "bun",
        apron: "#5FA67E",
        tray: true
      });
    });
    makeCanvas(scene, "char_chef", 128, 128, (ctx, w, h) => {
      drawTopDownPerson(ctx, w, h, {
        shirt: "#FFFDF9",
        skin: "#E8B58F",
        hair: "#4A2C1D",
        hairStyle: "hat_chef",
        spoon: true
      });
    });
    const patronPalettes = [
      { shirt: "#E8A848", skin: "#F5C9A6", hair: "#4B2E1E", hairStyle: "bob" },
      { shirt: "#4C7699", skin: "#C88E68", hair: "#2A1D17", hairStyle: "curly" },
      { shirt: "#D96B43", skin: "#F7D4B6", hair: "#B85C2A", hairStyle: "parted" },
      { shirt: "#7A68A6", skin: "#9E6B4B", hair: "#231915", hairStyle: "bun" },
      { shirt: "#5FA67E", skin: "#ECC09B", hair: "#D9A74A", hairStyle: "round" },
      { shirt: "#E07A8C", skin: "#D9A37C", hair: "#3D261C", hairStyle: "bob" }
    ];
    patronPalettes.forEach((p, idx) => {
      makeCanvas(scene, `char_patron_${idx}`, 128, 128, (ctx, w, h) => {
        drawTopDownPerson(ctx, w, h, p);
      });
    });
    makeCanvas(scene, "char_vip", 128, 128, (ctx, w, h) => {
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 46, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(244, 185, 66, 0.28)";
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#F4B942";
      ctx.stroke();
      drawTopDownPerson(ctx, w, h, {
        shirt: "#6B304A",
        skin: "#F2C4A0",
        hair: "#4A2C1D",
        hairStyle: "hat_vip",
        monocle: true
      });
    });
    makeCanvas(scene, "fx_sparkle", 64, 64, (ctx) => {
      ctx.fillStyle = "#FFD75E";
      ctx.strokeStyle = "#C98E1D";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(32, 6);
      ctx.quadraticCurveTo(34, 30, 58, 32);
      ctx.quadraticCurveTo(34, 34, 32, 58);
      ctx.quadraticCurveTo(30, 34, 6, 32);
      ctx.quadraticCurveTo(30, 30, 32, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
    makeCanvas(scene, "fx_steam", 64, 64, (ctx) => {
      ctx.fillStyle = "rgba(255, 250, 242, 0.85)";
      ctx.beginPath();
      ctx.arc(24, 36, 13, 0, Math.PI * 2);
      ctx.arc(38, 34, 14, 0, Math.PI * 2);
      ctx.arc(31, 24, 12, 0, Math.PI * 2);
      ctx.fill();
    });
    makeCanvas(scene, "fx_coin", 64, 64, (ctx) => {
      ctx.beginPath();
      ctx.arc(32, 32, 22, 0, Math.PI * 2);
      ctx.fillStyle = "#F4B942";
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(32, 32, 14, 0, Math.PI * 2);
      ctx.strokeStyle = "#FFF3CC";
      ctx.lineWidth = 2.5;
      ctx.stroke();
    });
    makeCanvas(scene, "fx_badge", 64, 64, (ctx) => {
      ctx.fillStyle = "#D96B43";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(20, 38);
      ctx.lineTo(14, 58);
      ctx.lineTo(26, 52);
      ctx.lineTo(32, 58);
      ctx.lineTo(32, 38);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(44, 38);
      ctx.lineTo(50, 58);
      ctx.lineTo(38, 52);
      ctx.lineTo(32, 58);
      ctx.lineTo(32, 38);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(32, 26, 18, 0, Math.PI * 2);
      ctx.fillStyle = "#F4B942";
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FFF7EB";
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const a1 = -Math.PI / 2 + i * Math.PI * 2 / 5;
        const a2 = a1 + Math.PI / 5;
        const r1 = 10;
        const r2 = 4.5;
        if (i === 0) ctx.moveTo(32 + Math.cos(a1) * r1, 26 + Math.sin(a1) * r1);
        else ctx.lineTo(32 + Math.cos(a1) * r1, 26 + Math.sin(a1) * r1);
        ctx.lineTo(32 + Math.cos(a2) * r2, 26 + Math.sin(a2) * r2);
      }
      ctx.closePath();
      ctx.fill();
    });
  }

  // src/scenes/CafeScene.ts
  var WORLD_W = 1040;
  var WORLD_H = 640;
  var DAY_DURATION = 75;
  var MAX_LIVES = 5;
  var MAX_TRAY = 2;
  var CafeScene = class extends import_phaser.default.Scene {
    audio;
    ui;
    save = {
      ...DEFAULT_SAVE,
      upgrades: { ...DEFAULT_SAVE.upgrades }
    };
    screen = "title";
    pausedBeforeShop = "playing";
    lives = MAX_LIVES;
    score = 0;
    servedToday = 0;
    coinsEarnedToday = 0;
    dayTimeLeft = DAY_DURATION;
    spawnTimer = 1.2;
    vipSpawnedToday = false;
    nextCustomerId = 1;
    // World actors
    player;
    playerSprite;
    traySprites = [];
    playerX = 520;
    playerY = 300;
    playerBob = 0;
    tray = [];
    chefSprite;
    chefBob = 0;
    ambientSteamTimer = 0;
    // Click-to-move / target interaction
    targetPos = null;
    pendingStation = null;
    pendingTable = null;
    tapRing;
    stations = [];
    tables = [];
    customers = [];
    // Input
    cursors;
    wasd;
    gamepadInteractLatch = false;
    unsubscribeAutoSave;
    resizeHandler;
    isPaused = false;
    constructor() {
      super({ key: "CafeScene" });
    }
    create() {
      this.screen = "title";
      this.isPaused = false;
      this.lives = MAX_LIVES;
      this.score = 0;
      this.servedToday = 0;
      this.coinsEarnedToday = 0;
      this.dayTimeLeft = DAY_DURATION;
      this.spawnTimer = 1.2;
      this.vipSpawnedToday = false;
      this.tray = [];
      this.traySprites = [];
      this.stations = [];
      this.tables = [];
      this.customers = [];
      this.targetPos = null;
      this.pendingStation = null;
      this.pendingTable = null;
      this.playerX = 385;
      this.playerY = 312;
      generateAllVectorTextures(this);
      this.audio = new CafeAudio();
      this.buildCafeRoom();
      this.buildStations();
      this.buildTables();
      this.buildCharacters();
      this.setupInput();
      this.setupUI();
      this.setupResponsiveCamera();
      this.exposeGameHandle();
      loadSaveData().then((loaded) => {
        this.save = loaded;
        this.syncTableUnlocks();
        this.ui.sync(this.getSnapshot(), DAY_DURATION, this.coinsEarnedToday);
      });
      this.unsubscribeAutoSave = registerAutoSave(() => this.save);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
        if (this.unsubscribeAutoSave) {
          this.unsubscribeAutoSave();
          this.unsubscribeAutoSave = void 0;
        }
        this.ui?.destroy();
        this.audio?.destroy();
      });
      this.ui.sync(this.getSnapshot(), DAY_DURATION, this.coinsEarnedToday);
    }
    buildCafeRoom() {
      this.add.rectangle(WORLD_W / 2, WORLD_H / 2, WORLD_W + 600, WORLD_H + 600, 4861470).setDepth(0);
      this.add.rectangle(WORLD_W / 2, WORLD_H / 2 + 8, 976, 568, 3087121, 0.45).setDepth(1);
      this.add.tileSprite(WORLD_W / 2, 412, 916, 336, "floor_wood").setDepth(2);
      this.add.tileSprite(WORLD_W / 2, 152, 916, 184, "floor_kitchen").setDepth(2);
      const wallGfx = this.add.graphics().setDepth(5);
      wallGfx.lineStyle(22, 6043169, 1);
      wallGfx.strokeRoundedRect(52, 52, WORLD_W - 104, WORLD_H - 104, 18);
      wallGfx.lineStyle(8, 15983048, 1);
      wallGfx.strokeRoundedRect(62, 62, WORLD_W - 124, WORLD_H - 124, 12);
      const backCounter = this.add.graphics().setDepth(6);
      backCounter.fillStyle(14270372, 1);
      backCounter.fillRoundedRect(82, 74, 876, 54, 10);
      backCounter.lineStyle(4, 4860957, 1);
      backCounter.strokeRoundedRect(82, 74, 876, 54, 10);
      this.add.image(520, 56, "menu_board").setScale(0.72).setDepth(12);
      this.add.image(215, 101, "prop_sink_utensils").setScale(0.62).setDepth(8);
      this.add.image(405, 101, "prop_cup_stack").setScale(0.52).setDepth(8);
      this.add.image(865, 101, "prop_cup_stack").setScale(0.52).setDepth(8);
      const counter = this.add.graphics().setDepth(9);
      counter.fillStyle(3875606, 0.22);
      counter.fillRoundedRect(92, 196, 856, 62, 14);
      counter.fillStyle(9197626, 1);
      counter.fillRoundedRect(90, 188, 856, 62, 14);
      counter.fillStyle(16774630, 1);
      counter.fillRoundedRect(96, 192, 844, 48, 10);
      counter.lineStyle(4, 4860957, 1);
      counter.strokeRoundedRect(90, 188, 856, 62, 14);
      this.add.image(485, 214, "prop_pastry_case").setScale(0.62).setDepth(12);
      this.add.image(585, 214, "prop_register").setScale(0.58).setDepth(12);
      this.add.image(475, 268, "stool_counter").setScale(0.58).setDepth(7);
      this.add.image(555, 268, "stool_counter").setScale(0.58).setDepth(7);
      this.add.image(250, 586, "window_pane").setScale(0.86).setDepth(12);
      this.add.image(790, 586, "window_pane").setScale(0.86).setDepth(12);
      this.add.image(520, 586, "door_double").setScale(0.76).setDepth(12);
      this.add.image(520, 548, "welcome_mat").setScale(0.78).setDepth(4);
      this.add.image(102, 540, "plant_potted").setScale(0.62).setDepth(11);
      this.add.image(938, 540, "plant_potted").setScale(0.62).setDepth(11);
      this.add.image(102, 286, "plant_potted").setScale(0.56).setDepth(11);
      this.add.text(132, 154, "KITCHEN", {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: "13px",
        color: "#8C6A50",
        fontStyle: "bold"
      }).setOrigin(0.5).setAlpha(0.7).setDepth(3);
      this.tapRing = this.add.circle(0, 0, 18, 16038210, 0).setStrokeStyle(3, 16038210, 0.9).setDepth(6).setVisible(false);
    }
    buildStations() {
      const configs = [
        {
          id: "espresso",
          kind: "espresso",
          itemId: "latte",
          x: 195,
          y: 214,
          interactX: 195,
          interactY: 274,
          texture: "station_espresso",
          scale: 0.68,
          label: "Latte"
        },
        {
          id: "cold_drink",
          kind: "cold_drink",
          itemId: "iced_drink",
          x: 345,
          y: 214,
          interactX: 345,
          interactY: 274,
          texture: "station_cold_drink",
          scale: 0.68,
          label: "Iced"
        },
        {
          id: "food_oven",
          kind: "food_oven",
          itemId: "croissant",
          x: 705,
          y: 214,
          interactX: 705,
          interactY: 274,
          texture: "station_oven",
          scale: 0.68,
          label: "Pastry"
        },
        {
          id: "food_prep",
          kind: "food_prep",
          itemId: "sandwich",
          x: 845,
          y: 214,
          interactX: 845,
          interactY: 274,
          texture: "station_food_prep",
          scale: 0.68,
          label: "Toastie"
        },
        {
          id: "bin",
          kind: "bin",
          x: 938,
          y: 276,
          interactX: 892,
          interactY: 288,
          texture: "station_bin",
          scale: 0.78,
          label: "Bin"
        }
      ];
      for (const cfg of configs) {
        const sprite = this.add.image(cfg.x, cfg.y, cfg.texture).setScale(cfg.scale).setDepth(13).setInteractive({ useHandCursor: true });
        const labelText = this.add.text(cfg.x, cfg.y + 42, cfg.label, {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: "13px",
          color: "#FFF7EB",
          backgroundColor: "#5C3621",
          padding: { x: 6, y: 2 }
        }).setOrigin(0.5).setDepth(18);
        const progressGfx = this.add.graphics().setDepth(22);
        const station = {
          id: cfg.id,
          kind: cfg.kind,
          itemId: cfg.itemId,
          x: cfg.x,
          y: cfg.y,
          interactX: cfg.interactX,
          interactY: cfg.interactY,
          sprite,
          labelText,
          progressGfx,
          state: "idle",
          prepTimer: 0,
          prepDuration: 2
        };
        sprite.on("pointerdown", (pointer) => {
          pointer.event?.stopPropagation?.();
          this.audio.unlock();
          if (this.screen !== "playing") return;
          this.commandWalkToStation(station);
        });
        this.stations.push(station);
      }
    }
    buildTables() {
      const positions = [
        { x: 220, y: 368 },
        // Table 0 (unlocked)
        { x: 520, y: 368 },
        // Table 1 (unlocked)
        { x: 820, y: 368 },
        // Table 2 (unlocked)
        { x: 220, y: 492 },
        // Table 3 (Seating Lv 1)
        { x: 820, y: 492 },
        // Table 4 (Seating Lv 2)
        { x: 675, y: 492 }
        // Table 5 (Seating Lv 3)
      ];
      positions.forEach((pos, idx) => {
        const container = this.add.container(pos.x, pos.y).setDepth(10);
        const leftChair = this.add.image(-54, 0, "chair_wood").setScale(0.72).setAngle(-90);
        const rightChair = this.add.image(54, 0, "chair_wood").setScale(0.72).setAngle(90);
        const tableSprite = this.add.image(0, 0, "table_round").setScale(0.76).setInteractive({ useHandCursor: true });
        container.add([leftChair, rightChair, tableSprite]);
        const table = {
          index: idx,
          x: pos.x,
          y: pos.y,
          interactX: pos.x + 56,
          interactY: pos.y - 26,
          unlocked: idx < 3,
          container,
          tableSprite,
          customer: null
        };
        tableSprite.on("pointerdown", (pointer) => {
          pointer.event?.stopPropagation?.();
          this.audio.unlock();
          if (this.screen !== "playing" || !table.unlocked) return;
          this.commandWalkToTable(table);
        });
        container.setVisible(table.unlocked);
        this.tables.push(table);
      });
    }
    syncTableUnlocks() {
      const unlockedCount = 3 + this.save.upgrades.seating;
      this.tables.forEach((t, idx) => {
        const shouldUnlock = idx < unlockedCount;
        if (shouldUnlock && !t.unlocked) {
          t.unlocked = true;
          t.container.setVisible(true);
          t.container.setScale(0.5);
          this.tweens.add({
            targets: t.container,
            scale: 1,
            duration: 320,
            ease: "Back.easeOut"
          });
        } else {
          t.unlocked = shouldUnlock;
          t.container.setVisible(shouldUnlock);
        }
      });
    }
    buildCharacters() {
      this.chefSprite = this.add.image(765, 162, "char_chef").setScale(0.64).setDepth(14);
      this.player = this.add.container(this.playerX, this.playerY).setDepth(20);
      this.playerSprite = this.add.image(0, 0, "char_waiter").setScale(0.64);
      this.player.add(this.playerSprite);
      for (let i = 0; i < MAX_TRAY; i++) {
        const icon = this.add.image(i === 0 ? -12 : 12, 22, "item_latte").setScale(0.42).setVisible(false);
        this.player.add(icon);
        this.traySprites.push(icon);
      }
    }
    setupInput() {
      if (this.input.keyboard) {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.wasd = {
          W: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W),
          A: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A),
          S: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S),
          D: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D),
          E: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.E),
          Q: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.Q),
          SPACE: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SPACE)
        };
        this.input.keyboard.on("keydown-ENTER", () => {
          if (this.screen === "title") this.startPlay();
        });
        this.input.keyboard.on("keydown-SPACE", () => {
          if (this.screen === "title") this.startPlay();
        });
      }
      this.input.on("pointerdown", (pointer, currentlyOver) => {
        this.audio.unlock();
        if (this.screen !== "playing") return;
        if (currentlyOver && currentlyOver.length > 0) return;
        const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        const clampedX = import_phaser.default.Math.Clamp(worldPt.x, 86, WORLD_W - 86);
        const clampedY = import_phaser.default.Math.Clamp(worldPt.y, 268, WORLD_H - 84);
        this.pendingStation = null;
        this.pendingTable = null;
        this.targetPos = { x: clampedX, y: clampedY };
        this.showTapRipple(clampedX, clampedY);
      });
    }
    setupUI() {
      this.ui = new CafeUI({
        onStartPlay: () => this.startPlay(),
        onOpenShop: () => this.openShop(),
        onCloseShop: () => this.closeShop(),
        onBuyUpgrade: (id) => this.buyUpgrade(id),
        onToggleMute: () => {
          this.audio.unlock();
          return this.audio.toggleMute();
        },
        onClearTray: () => {
          if (this.screen !== "playing") return;
          this.clearTray();
        },
        onNextDay: () => this.startNextDay()
      });
    }
    setupResponsiveCamera() {
      const updateCamera = () => {
        if (!this.cameras?.main) return;
        const w = this.scale.width;
        const h = this.scale.height;
        const hudTopPad = h < 450 ? 48 : 66;
        const hudBotPad = h < 450 ? 44 : 58;
        const availW = Math.max(200, w - 16);
        const availH = Math.max(200, h - hudTopPad - hudBotPad);
        const zoom = Math.min(availW / WORLD_W, availH / WORLD_H);
        this.cameras.main.setZoom(Math.max(0.35, zoom));
        const yOffset = (hudTopPad - hudBotPad) / (2 * Math.max(0.35, zoom));
        this.cameras.main.centerOn(WORLD_W / 2, WORLD_H / 2 - yOffset);
      };
      updateCamera();
      this.resizeHandler = updateCamera;
      this.scale.on("resize", updateCamera);
    }
    exposeGameHandle() {
      const self = this;
      window.game = {
        get state() {
          return self.getSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.stepSimulation(dt);
          }
        },
        pause() {
          self.isPaused = true;
        },
        resume() {
          self.isPaused = false;
        },
        startPlay() {
          self.startPlay();
        },
        openShop() {
          self.openShop();
        },
        closeShop() {
          self.closeShop();
        },
        buyUpgrade(id) {
          return self.buyUpgrade(id);
        },
        triggerVip() {
          self.spawnCustomer(true);
        }
      };
    }
    getSnapshot() {
      return {
        screen: this.screen,
        score: this.score,
        coins: this.save.coins,
        lives: this.lives,
        day: this.save.day,
        goldenBadges: this.save.goldenBadges,
        servedToday: this.servedToday,
        dayTimeLeft: Math.max(0, Math.round(this.dayTimeLeft * 10) / 10),
        tray: [...this.tray],
        upgrades: { ...this.save.upgrades },
        player: { x: Math.round(this.playerX), y: Math.round(this.playerY) },
        activeCustomers: this.customers.filter((c) => c.state !== "leaving").length,
        vipPresent: this.customers.some((c) => c.isVip && c.state !== "leaving")
      };
    }
    startPlay() {
      this.audio.unlock();
      if (this.screen === "title") {
        this.beginDayShift();
      }
    }
    beginDayShift() {
      this.clearActiveCustomersAndStations();
      this.screen = "playing";
      this.lives = MAX_LIVES;
      this.servedToday = 0;
      this.coinsEarnedToday = 0;
      this.dayTimeLeft = DAY_DURATION;
      this.spawnTimer = 0.8;
      this.vipSpawnedToday = false;
      this.tray = [];
      this.refreshTrayVisuals();
      this.syncTableUnlocks();
      this.audio.playDoorBell(false);
      this.ui.sync(this.getSnapshot(), DAY_DURATION, this.coinsEarnedToday);
    }
    startNextDay() {
      this.audio.unlock();
      if (this.screen === "day_summary") {
        this.save.day += 1;
        persistSaveData(this.save);
      }
      this.beginDayShift();
    }
    openShop() {
      this.audio.unlock();
      if (this.screen === "title" || this.screen === "shop") return;
      this.pausedBeforeShop = this.screen;
      this.screen = "shop";
      this.ui.sync(this.getSnapshot(), DAY_DURATION, this.coinsEarnedToday);
    }
    closeShop() {
      if (this.screen !== "shop") return;
      this.screen = this.pausedBeforeShop;
      this.ui.sync(this.getSnapshot(), DAY_DURATION, this.coinsEarnedToday);
    }
    buyUpgrade(id) {
      const def = UPGRADE_DEFS.find((d) => d.id === id);
      if (!def) return false;
      const lvl = this.save.upgrades[id];
      if (lvl >= def.maxLevel) return false;
      const cost = getUpgradeCost(def, lvl);
      if (this.save.coins < cost) return false;
      this.save.coins -= cost;
      this.save.upgrades[id] = lvl + 1;
      this.audio.playUpgrade();
      this.syncTableUnlocks();
      persistSaveData(this.save);
      this.ui.sync(this.getSnapshot(), DAY_DURATION, this.coinsEarnedToday);
      return true;
    }
    clearActiveCustomersAndStations() {
      for (const c of this.customers) {
        c.sprite.destroy();
        c.bubbleContainer.destroy();
      }
      this.customers = [];
      for (const t of this.tables) {
        t.customer = null;
        if (t.servedProp) {
          t.servedProp.destroy();
          t.servedProp = void 0;
        }
      }
      for (const s of this.stations) {
        s.state = "idle";
        s.prepTimer = 0;
        s.progressGfx.clear();
        if (s.readyIcon) {
          s.readyIcon.destroy();
          s.readyIcon = void 0;
        }
      }
    }
    commandWalkToStation(station) {
      this.pendingStation = station;
      this.pendingTable = null;
      this.targetPos = { x: station.interactX, y: station.interactY };
      this.showTapRipple(station.x, station.y);
    }
    commandWalkToTable(table) {
      this.pendingTable = table;
      this.pendingStation = null;
      this.targetPos = { x: table.interactX, y: table.interactY };
      this.showTapRipple(table.x, table.y);
    }
    showTapRipple(x, y) {
      this.tapRing.setPosition(x, y).setScale(0.4).setAlpha(0.95).setVisible(true);
      this.tweens.killTweensOf(this.tapRing);
      this.tweens.add({
        targets: this.tapRing,
        scale: 1.5,
        alpha: 0,
        duration: 320,
        ease: "Cubic.easeOut",
        onComplete: () => this.tapRing.setVisible(false)
      });
    }
    update(_time, delta) {
      if (this.isPaused) return;
      const dt = Math.min(0.05, delta / 1e3);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.ambientSteamTimer += dt;
      if (this.ambientSteamTimer >= 1.1) {
        this.ambientSteamTimer = 0;
        this.spawnSteamPuff(195, 194, 0.45);
      }
      const chefBusy = this.stations.some(
        (s) => (s.kind === "food_oven" || s.kind === "food_prep") && s.state === "prepping"
      );
      this.chefBob += dt * (chefBusy ? 11 : 3.2);
      this.chefSprite.setY(162 + Math.sin(this.chefBob) * (chefBusy ? 3.5 : 1.5));
      const chefSquash = Math.sin(this.chefBob * 2) * (chefBusy ? 0.04 : 0.015);
      this.chefSprite.setScale(0.64 * (1 + chefSquash), 0.64 * (1 - chefSquash));
      if (this.screen !== "playing") return;
      this.updatePlayer(dt);
      this.updateStations(dt);
      if (this.dayTimeLeft > 0) {
        this.dayTimeLeft = Math.max(0, this.dayTimeLeft - dt);
        this.spawnTimer -= dt;
        if (this.spawnTimer <= 0) {
          const shouldVip = !this.vipSpawnedToday && this.dayTimeLeft < DAY_DURATION * 0.65 && this.servedToday >= 2;
          if (this.spawnCustomer(shouldVip)) {
            if (shouldVip) this.vipSpawnedToday = true;
          }
          const trafficFactor = Math.max(0.48, 1 - this.save.goldenBadges * 0.08 - (this.save.day - 1) * 0.05);
          this.spawnTimer = import_phaser.default.Math.FloatBetween(3.2, 5.2) * trafficFactor;
        }
      }
      this.updateCustomers(dt);
      if (this.dayTimeLeft <= 0 && this.customers.length === 0) {
        this.screen = "day_summary";
        persistSaveData(this.save);
        this.audio.playUpgrade();
      }
      this.ui.sync(this.getSnapshot(), DAY_DURATION, this.coinsEarnedToday);
    }
    updatePlayer(dt) {
      const speed = 265 * (1 + this.save.upgrades.waiterSpeed * 0.18);
      let vx = 0;
      let vy = 0;
      if (this.cursors && this.wasd) {
        if (this.cursors.left.isDown || this.wasd.A.isDown) vx -= 1;
        if (this.cursors.right.isDown || this.wasd.D.isDown) vx += 1;
        if (this.cursors.up.isDown || this.wasd.W.isDown) vy -= 1;
        if (this.cursors.down.isDown || this.wasd.S.isDown) vy += 1;
        if (import_phaser.default.Input.Keyboard.JustDown(this.wasd.SPACE) || import_phaser.default.Input.Keyboard.JustDown(this.wasd.E)) {
          this.interactNearest();
        }
        if (import_phaser.default.Input.Keyboard.JustDown(this.wasd.Q)) {
          this.clearTray();
        }
      }
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads[0];
      if (pad) {
        const ax = pad.axes[0] ?? 0;
        const ay = pad.axes[1] ?? 0;
        if (Math.abs(ax) > 0.22) vx += ax;
        if (Math.abs(ay) > 0.22) vy += ay;
        const aPressed = Boolean(pad.buttons[0]?.pressed);
        if (aPressed && !this.gamepadInteractLatch) {
          this.interactNearest();
        }
        this.gamepadInteractLatch = aPressed;
      }
      let moved = false;
      if (Math.abs(vx) > 0.01 || Math.abs(vy) > 0.01) {
        this.targetPos = null;
        this.pendingStation = null;
        this.pendingTable = null;
        const len = Math.hypot(vx, vy);
        this.playerX += vx / len * speed * dt;
        this.playerY += vy / len * speed * dt;
        moved = true;
      } else if (this.targetPos) {
        const dx = this.targetPos.x - this.playerX;
        const dy = this.targetPos.y - this.playerY;
        const dist = Math.hypot(dx, dy);
        if (dist <= speed * dt + 4) {
          this.playerX = this.targetPos.x;
          this.playerY = this.targetPos.y;
          this.targetPos = null;
          this.onArriveAtPendingTarget();
        } else {
          this.playerX += dx / dist * speed * dt;
          this.playerY += dy / dist * speed * dt;
          moved = true;
        }
      }
      this.playerX = import_phaser.default.Math.Clamp(this.playerX, 86, WORLD_W - 86);
      this.playerY = import_phaser.default.Math.Clamp(this.playerY, 266, WORLD_H - 82);
      if (moved) {
        this.playerBob += dt * 15;
        const sq = Math.sin(this.playerBob) * 0.05;
        this.playerSprite.setScale(0.64 * (1 + sq), 0.64 * (1 - sq));
      } else {
        this.playerSprite.setScale(0.64, 0.64);
      }
      this.player.setPosition(this.playerX, this.playerY);
      if (this.pendingStation && !this.targetPos && this.pendingStation.state === "ready") {
        const dist = import_phaser.default.Math.Distance.Between(
          this.playerX,
          this.playerY,
          this.pendingStation.interactX,
          this.pendingStation.interactY
        );
        if (dist < 42) {
          this.interactWithStation(this.pendingStation);
          this.pendingStation = null;
        }
      }
      if (this.tray.length > 0) {
        for (const table of this.tables) {
          const cust = table.customer;
          if (!cust || cust.state !== "seated") continue;
          if (!this.tray.includes(cust.order)) continue;
          const dist = import_phaser.default.Math.Distance.Between(this.playerX, this.playerY, table.x, table.y);
          if (dist < 78) {
            this.serveCustomer(table, cust);
            break;
          }
        }
      }
    }
    onArriveAtPendingTarget() {
      if (this.pendingStation) {
        const st = this.pendingStation;
        if (st.state === "prepping") {
          return;
        }
        this.interactWithStation(st);
        if (st.state !== "prepping") {
          this.pendingStation = null;
        }
      } else if (this.pendingTable) {
        const tb = this.pendingTable;
        this.pendingTable = null;
        this.interactWithTable(tb);
      }
    }
    interactNearest() {
      let bestDist = 110;
      let bestStation = null;
      let bestTable = null;
      for (const s of this.stations) {
        const d = import_phaser.default.Math.Distance.Between(this.playerX, this.playerY, s.interactX, s.interactY);
        if (d < bestDist) {
          bestDist = d;
          bestStation = s;
          bestTable = null;
        }
      }
      for (const t of this.tables) {
        if (!t.unlocked || !t.customer || t.customer.state !== "seated") continue;
        const d = import_phaser.default.Math.Distance.Between(this.playerX, this.playerY, t.x, t.y);
        if (d < bestDist) {
          bestDist = d;
          bestTable = t;
          bestStation = null;
        }
      }
      if (bestStation) this.interactWithStation(bestStation);
      else if (bestTable) this.interactWithTable(bestTable);
    }
    interactWithStation(station) {
      if (station.kind === "bin") {
        this.clearTray();
        return;
      }
      if (!station.itemId) return;
      if (station.state === "idle") {
        const def = MENU_ITEMS[station.itemId];
        const speedMult = Math.max(0.32, 1 - this.save.upgrades.prepSpeed * 0.2);
        station.prepDuration = Math.max(0.55, def.basePrepTime * speedMult);
        station.prepTimer = 0;
        station.state = "prepping";
        this.audio.playPrepStart();
        this.spawnSteamPuff(station.x, station.y - 16, 0.7);
        this.tweens.add({
          targets: station.sprite,
          scaleX: station.sprite.scaleX * 1.1,
          scaleY: station.sprite.scaleY * 0.92,
          yoyo: true,
          duration: 120
        });
      } else if (station.state === "ready") {
        if (this.tray.length >= MAX_TRAY) {
          this.spawnFloatingText(this.playerX, this.playerY - 38, "Tray Full!", "#E05A5A");
          return;
        }
        this.tray.push(station.itemId);
        station.state = "idle";
        if (station.readyIcon) {
          station.readyIcon.destroy();
          station.readyIcon = void 0;
        }
        station.progressGfx.clear();
        this.refreshTrayVisuals();
        this.audio.playCupClink();
        this.ui.sync(this.getSnapshot(), DAY_DURATION, this.coinsEarnedToday);
      }
    }
    interactWithTable(table) {
      const cust = table.customer;
      if (!cust || cust.state !== "seated") return;
      if (this.tray.includes(cust.order)) {
        this.serveCustomer(table, cust);
      } else {
        const needed = MENU_ITEMS[cust.order].shortLabel;
        this.spawnFloatingText(table.x, table.y - 46, `Needs ${needed}!`, "#D96B43");
      }
    }
    serveCustomer(table, cust) {
      const idx = this.tray.indexOf(cust.order);
      if (idx === -1) return;
      this.tray.splice(idx, 1);
      this.refreshTrayVisuals();
      const itemDef = MENU_ITEMS[cust.order];
      const patienceRatio = import_phaser.default.Math.Clamp(cust.patience / cust.maxPatience, 0, 1);
      const tipUpgradeMult = 1 + this.save.upgrades.tips * 0.25 + this.save.goldenBadges * 0.1;
      const speedTip = Math.round(itemDef.basePrice * 0.5 * patienceRatio);
      let payout = Math.round((itemDef.basePrice + speedTip) * tipUpgradeMult);
      if (cust.isVip) {
        payout *= 3;
        this.save.goldenBadges += 1;
        this.audio.playUpgrade();
        this.spawnGoldenSparkles(table.x, table.y, 14);
        this.spawnFloatingText(table.x, table.y - 54, `+${payout} Coins \u2022 Golden Badge!`, "#D98E04");
        const badgePop = this.add.image(table.x, table.y - 26, "fx_badge").setScale(0.65).setDepth(32);
        this.tweens.add({
          targets: badgePop,
          y: table.y - 88,
          alpha: 0,
          scale: 1.05,
          duration: 1100,
          ease: "Cubic.easeOut",
          onComplete: () => badgePop.destroy()
        });
      } else {
        this.audio.playSteamPuff();
        this.audio.playCoinChime();
        this.spawnGoldenSparkles(table.x, table.y, 8);
        this.spawnFloatingText(table.x, table.y - 44, `+${payout} Coins`, "#3C8A5E");
      }
      this.spawnSteamPuff(table.x, table.y - 12, 0.9);
      this.save.coins += payout;
      this.save.totalServed += 1;
      this.score += payout;
      this.servedToday += 1;
      this.coinsEarnedToday += payout;
      persistSaveData(this.save);
      if (table.servedProp) table.servedProp.destroy();
      table.servedProp = this.add.image(table.x, table.y - 4, itemDef.textureKey).setScale(0.54).setDepth(14);
      cust.state = "eating";
      cust.eatTimer = 2.2;
      cust.bubbleContainer.setVisible(false);
      this.ui.sync(this.getSnapshot(), DAY_DURATION, this.coinsEarnedToday);
    }
    clearTray() {
      if (this.tray.length === 0) return;
      this.tray = [];
      this.refreshTrayVisuals();
      this.audio.playPrepStart();
      this.spawnFloatingText(this.playerX, this.playerY - 34, "Cleared", "#8C583A");
      this.ui.sync(this.getSnapshot(), DAY_DURATION, this.coinsEarnedToday);
    }
    refreshTrayVisuals() {
      for (let i = 0; i < MAX_TRAY; i++) {
        const item = this.tray[i];
        const sp = this.traySprites[i];
        if (item) {
          sp.setTexture(MENU_ITEMS[item].textureKey).setVisible(true);
        } else {
          sp.setVisible(false);
        }
      }
    }
    updateStations(dt) {
      for (const s of this.stations) {
        if (s.state !== "prepping" || !s.itemId) continue;
        s.prepTimer += dt;
        const ratio = import_phaser.default.Math.Clamp(s.prepTimer / s.prepDuration, 0, 1);
        s.progressGfx.clear();
        s.progressGfx.fillStyle(16775147, 0.96);
        s.progressGfx.fillCircle(s.x, s.y - 34, 16);
        s.progressGfx.lineStyle(3, 6043169, 1);
        s.progressGfx.strokeCircle(s.x, s.y - 34, 16);
        s.progressGfx.lineStyle(4, 6268542, 1);
        s.progressGfx.beginPath();
        s.progressGfx.arc(
          s.x,
          s.y - 34,
          11,
          -Math.PI / 2,
          -Math.PI / 2 + Math.PI * 2 * ratio,
          false
        );
        s.progressGfx.strokePath();
        if (ratio >= 1) {
          s.state = "ready";
          s.progressGfx.clear();
          const itemDef = MENU_ITEMS[s.itemId];
          s.readyIcon = this.add.image(s.x, s.y - 34, itemDef.textureKey).setScale(0.58).setDepth(23);
          this.tweens.add({
            targets: s.readyIcon,
            y: s.y - 40,
            yoyo: true,
            repeat: -1,
            duration: 460,
            ease: "Sine.easeInOut"
          });
          this.audio.playOrderReady();
          this.spawnSteamPuff(s.x, s.y - 26, 0.85);
        }
      }
    }
    spawnCustomer(isVip = false) {
      const freeTables = this.tables.filter((t) => t.unlocked && t.customer === null);
      if (freeTables.length === 0) return false;
      const table = import_phaser.default.Utils.Array.GetRandom(freeTables);
      const itemIds = ["latte", "iced_drink", "croissant", "sandwich"];
      const order = import_phaser.default.Utils.Array.GetRandom(itemIds);
      const textureKey = isVip ? "char_vip" : `char_patron_${import_phaser.default.Math.Between(0, 5)}`;
      const sprite = this.add.image(520, 560, textureKey).setScale(isVip ? 0.68 : 0.62).setDepth(15);
      const bubbleContainer = this.add.container(table.x - 54, table.y - 54).setDepth(25).setVisible(false);
      const bubbleBg = this.add.graphics();
      bubbleBg.fillStyle(isVip ? 16774092 : 16776697, 1);
      bubbleBg.lineStyle(3.5, isVip ? 13209117 : 6043169, 1);
      bubbleBg.fillRoundedRect(-28, -28, 56, 62, 14);
      bubbleBg.strokeRoundedRect(-28, -28, 56, 62, 14);
      const orderIcon = this.add.image(0, -6, MENU_ITEMS[order].textureKey).setScale(0.56);
      const patienceBarBg = this.add.graphics();
      patienceBarBg.fillStyle(14863282, 1);
      patienceBarBg.fillRoundedRect(-20, 20, 40, 8, 4);
      const patienceBarFill = this.add.graphics();
      bubbleContainer.add([bubbleBg, orderIcon, patienceBarBg, patienceBarFill]);
      if (isVip) {
        const vipTag = this.add.text(0, -34, "VIP", {
          fontFamily: '"Lilita One", sans-serif',
          fontSize: "12px",
          color: "#3B2316",
          backgroundColor: "#F4B942",
          padding: { x: 5, y: 1 }
        }).setOrigin(0.5);
        bubbleContainer.add(vipTag);
      }
      const maxPatience = isVip ? 20 : Math.max(22, 30 - (this.save.day - 1) * 1.2);
      const customer = {
        id: this.nextCustomerId++,
        isVip,
        tableIndex: table.index,
        order,
        state: "entering",
        x: 520,
        y: 560,
        patience: maxPatience,
        maxPatience,
        alertedLow: false,
        eatTimer: 0,
        sprite,
        bubbleContainer,
        patienceBarBg,
        patienceBarFill,
        bobPhase: 0
      };
      table.customer = customer;
      this.customers.push(customer);
      this.audio.playDoorBell(isVip);
      return true;
    }
    updateCustomers(dt) {
      const walkSpeed = 145;
      for (let i = this.customers.length - 1; i >= 0; i--) {
        const c = this.customers[i];
        const table = this.tables[c.tableIndex];
        const seatX = table.x - 54;
        const seatY = table.y;
        if (c.state === "entering") {
          const dx = seatX - c.x;
          const dy = seatY - c.y;
          const dist = Math.hypot(dx, dy);
          const baseScale = c.isVip ? 0.68 : 0.62;
          if (dist <= walkSpeed * dt + 3) {
            c.x = seatX;
            c.y = seatY;
            c.state = "seated";
            c.sprite.setScale(baseScale, baseScale);
            c.bubbleContainer.setVisible(true);
          } else {
            c.x += dx / dist * walkSpeed * dt;
            c.y += dy / dist * walkSpeed * dt;
            c.bobPhase += dt * 11;
            const sq = Math.sin(c.bobPhase) * 0.045;
            c.sprite.setScale(baseScale * (1 + sq), baseScale * (1 - sq));
          }
          c.sprite.setPosition(c.x, c.y);
        } else if (c.state === "seated") {
          c.patience -= dt;
          const ratio = import_phaser.default.Math.Clamp(c.patience / c.maxPatience, 0, 1);
          c.patienceBarFill.clear();
          const barCol = ratio > 0.5 ? 6268542 : ratio > 0.25 ? 16038210 : 14703194;
          c.patienceBarFill.fillStyle(barCol, 1);
          c.patienceBarFill.fillRoundedRect(-20, 20, Math.max(4, 40 * ratio), 8, 4);
          if (ratio < 0.25 && !c.alertedLow) {
            c.alertedLow = true;
            this.audio.playLowPatience();
          }
          if (ratio < 0.25) {
            c.bubbleContainer.setX(seatX + Math.sin(this.time.now * 0.03) * 2.5);
          } else {
            c.bubbleContainer.setX(seatX);
          }
          if (c.patience <= 0) {
            c.state = "leaving";
            c.bubbleContainer.setVisible(false);
            table.customer = null;
            this.lives = Math.max(0, this.lives - 1);
            this.audio.playCustomerAngry();
            this.spawnFloatingText(table.x, table.y - 42, c.isVip ? "VIP Left!" : "Too Slow!", "#E05A5A");
            if (this.lives <= 0) {
              this.screen = "gameover";
              persistSaveData(this.save);
            }
          }
        } else if (c.state === "eating") {
          c.eatTimer -= dt;
          if (c.eatTimer <= 0) {
            c.state = "leaving";
            table.customer = null;
            if (table.servedProp) {
              table.servedProp.destroy();
              table.servedProp = void 0;
            }
          }
        } else if (c.state === "leaving") {
          const exitX = 520;
          const exitY = 576;
          const dx = exitX - c.x;
          const dy = exitY - c.y;
          const dist = Math.hypot(dx, dy);
          if (dist <= walkSpeed * dt + 5) {
            c.sprite.destroy();
            c.bubbleContainer.destroy();
            this.customers.splice(i, 1);
          } else {
            c.x += dx / dist * walkSpeed * dt;
            c.y += dy / dist * walkSpeed * dt;
            c.bobPhase += dt * 11;
            const baseScale = c.isVip ? 0.68 : 0.62;
            const sq = Math.sin(c.bobPhase) * 0.045;
            c.sprite.setPosition(c.x, c.y);
            c.sprite.setScale(baseScale * (1 + sq), baseScale * (1 - sq));
          }
        }
      }
    }
    spawnGoldenSparkles(x, y, count) {
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + import_phaser.default.Math.FloatBetween(-0.25, 0.25);
        const dist = import_phaser.default.Math.Between(24, 58);
        const sp = this.add.image(x, y, "fx_sparkle").setScale(import_phaser.default.Math.FloatBetween(0.28, 0.5)).setDepth(30);
        this.tweens.add({
          targets: sp,
          x: x + Math.cos(angle) * dist,
          y: y + Math.sin(angle) * dist - 14,
          alpha: 0,
          scale: 0.1,
          angle: import_phaser.default.Math.Between(-90, 90),
          duration: import_phaser.default.Math.Between(420, 680),
          ease: "Cubic.easeOut",
          onComplete: () => sp.destroy()
        });
      }
    }
    spawnSteamPuff(x, y, scale = 0.6) {
      const puff = this.add.image(x, y, "fx_steam").setScale(scale * 0.5).setAlpha(0.75).setDepth(26);
      this.tweens.add({
        targets: puff,
        y: y - 34,
        x: x + import_phaser.default.Math.Between(-10, 10),
        scale: scale * 1.1,
        alpha: 0,
        duration: 720,
        ease: "Sine.easeOut",
        onComplete: () => puff.destroy()
      });
    }
    spawnFloatingText(x, y, msg, color) {
      const txt = this.add.text(x, y, msg, {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "19px",
        color,
        stroke: "#FFF7EB",
        strokeThickness: 5
      }).setOrigin(0.5).setDepth(35);
      this.tweens.add({
        targets: txt,
        y: y - 42,
        alpha: 0,
        duration: 950,
        ease: "Cubic.easeOut",
        onComplete: () => txt.destroy()
      });
    }
  };

  // src/main.ts
  function enableTileSpriteHardwareRepeat(game) {
    const nodes = game.renderer?.renderNodes;
    const submitter = nodes?.getNode?.("SubmitterTileSprite");
    const texturer = nodes?.getNode?.("TexturerTileSprite");
    if (!submitter || !texturer || texturer._hwRepeatPatched) return;
    texturer._hwRepeatPatched = true;
    const origRun = texturer.run;
    texturer.run = function(ctx, go, el) {
      origRun.call(this, ctx, go, el);
      const f = this.frame;
      const glTex = f?.source?.glTexture;
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser2.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser2.default.Textures.WrapMode.REPEAT && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
      submitter._renderOptions.wrapFrame = !hwRepeat;
      if (hwRepeat) {
        const q = this.uvMatrix.quad;
        q[1] = 1 - q[1];
        q[3] = 1 - q[3];
        q[5] = 1 - q[5];
        q[7] = 1 - q[7];
      }
    };
  }
  async function boot() {
    if (document.fonts?.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 400))
      ]);
    }
    const container = document.getElementById("game-container");
    const config = {
      type: import_phaser2.default.AUTO,
      parent: container || "game-container",
      backgroundColor: "#4A2E1E",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth || 1280,
        height: window.innerHeight || 720
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      callbacks: {
        postBoot: (game) => {
          enableTileSpriteHardwareRepeat(game);
          const canvas = game.canvas;
          if (canvas) {
            canvas.addEventListener("webglcontextlost", (e) => {
              e.preventDefault();
            });
          }
        }
      },
      scene: [CafeScene]
    };
    new import_phaser2.default.Game(config);
  }
  boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWpUMzlMRS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQ2FmZVNjZW5lLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvdHlwZXMudHMiLCAiLi4vc3JjL3BsYXRmb3JtLnRzIiwgIi4uL3NyYy91aS50cyIsICIuLi9zcmMvdmVjdG9ycy50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBDYWZlU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9DYWZlU2NlbmUnO1xuXG5mdW5jdGlvbiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZ2FtZTogUGhhc2VyLkdhbWUpOiB2b2lkIHtcbiAgY29uc3Qgbm9kZXMgPSAoZ2FtZS5yZW5kZXJlciBhcyB1bmtub3duIGFzIHsgcmVuZGVyTm9kZXM/OiB7IGdldE5vZGU/OiAoazogc3RyaW5nKSA9PiBhbnkgfSB9KVxuICAgID8ucmVuZGVyTm9kZXM7XG4gIGNvbnN0IHN1Ym1pdHRlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1N1Ym1pdHRlclRpbGVTcHJpdGUnKTtcbiAgY29uc3QgdGV4dHVyZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdUZXh0dXJlclRpbGVTcHJpdGUnKTtcbiAgaWYgKCFzdWJtaXR0ZXIgfHwgIXRleHR1cmVyIHx8IHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQpIHJldHVybjtcbiAgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCA9IHRydWU7XG4gIGNvbnN0IG9yaWdSdW4gPSB0ZXh0dXJlci5ydW47XG4gIHRleHR1cmVyLnJ1biA9IGZ1bmN0aW9uICh0aGlzOiBhbnksIGN0eDogYW55LCBnbzogYW55LCBlbDogYW55KSB7XG4gICAgb3JpZ1J1bi5jYWxsKHRoaXMsIGN0eCwgZ28sIGVsKTtcbiAgICBjb25zdCBmID0gdGhpcy5mcmFtZTtcbiAgICBjb25zdCBnbFRleCA9IGY/LnNvdXJjZT8uZ2xUZXh0dXJlO1xuICAgIGNvbnN0IGh3UmVwZWF0ID1cbiAgICAgICFnby5pc0Nyb3BwZWQgJiZcbiAgICAgIGdsVGV4Py53cmFwUyA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZ2xUZXg/LndyYXBUID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBmLnUwID09PSAwICYmXG4gICAgICBmLnYwID09PSAxICYmXG4gICAgICBmLnUxID09PSAxICYmXG4gICAgICBmLnYxID09PSAwO1xuICAgIHN1Ym1pdHRlci5fcmVuZGVyT3B0aW9ucy53cmFwRnJhbWUgPSAhaHdSZXBlYXQ7XG4gICAgaWYgKGh3UmVwZWF0KSB7XG4gICAgICBjb25zdCBxID0gdGhpcy51dk1hdHJpeC5xdWFkO1xuICAgICAgcVsxXSA9IDEgLSBxWzFdO1xuICAgICAgcVszXSA9IDEgLSBxWzNdO1xuICAgICAgcVs1XSA9IDEgLSBxWzVdO1xuICAgICAgcVs3XSA9IDEgLSBxWzddO1xuICAgIH1cbiAgfTtcbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBicmllZmx5IGZvciBvZmZsaW5lIE9GTCBmb250cyBzbyBDYW52YXMgdGV4dCB1c2VzIExpbGl0YSBPbmUgJiBWYXJlbGEgUm91bmRcbiAgaWYgKGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgIGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICBkb2N1bWVudC5mb250cy5yZWFkeSxcbiAgICAgIG5ldyBQcm9taXNlPHZvaWQ+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDQwMCkpLFxuICAgIF0pO1xuICB9XG5cbiAgY29uc3QgY29udGFpbmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWUtY29udGFpbmVyJyk7XG4gIGNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6IGNvbnRhaW5lciB8fCAnZ2FtZS1jb250YWluZXInLFxuICAgIGJhY2tncm91bmRDb2xvcjogJyM0QTJFMUUnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoIHx8IDEyODAsXG4gICAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCB8fCA3MjAsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIGNhbGxiYWNrczoge1xuICAgICAgcG9zdEJvb3Q6IChnYW1lKSA9PiB7XG4gICAgICAgIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lKTtcbiAgICAgICAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gICAgICAgIGlmIChjYW52YXMpIHtcbiAgICAgICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgfSxcbiAgICBzY2VuZTogW0NhZmVTY2VuZV0sXG4gIH07XG5cbiAgbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG59XG5cbmJvb3QoKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBDYWZlQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyBsb2FkU2F2ZURhdGEsIHBlcnNpc3RTYXZlRGF0YSwgcmVnaXN0ZXJBdXRvU2F2ZSB9IGZyb20gJy4uL3BsYXRmb3JtJztcbmltcG9ydCB7IENhZmVVSSwgZ2V0VXBncmFkZUNvc3QgfSBmcm9tICcuLi91aSc7XG5pbXBvcnQge1xuICBERUZBVUxUX1NBVkUsXG4gIEdhbWVTdGF0ZVNuYXBzaG90LFxuICBNRU5VX0lURU1TLFxuICBNZW51SXRlbUlkLFxuICBTYXZlRGF0YSxcbiAgU3RhdGlvbktpbmQsXG4gIFVQR1JBREVfREVGUyxcbiAgVXBncmFkZUlkLFxufSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyBnZW5lcmF0ZUFsbFZlY3RvclRleHR1cmVzIH0gZnJvbSAnLi4vdmVjdG9ycyc7XG5cbmludGVyZmFjZSBTdGF0aW9uRW50aXR5IHtcbiAgaWQ6IHN0cmluZztcbiAga2luZDogU3RhdGlvbktpbmQ7XG4gIGl0ZW1JZD86IE1lbnVJdGVtSWQ7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICBpbnRlcmFjdFg6IG51bWJlcjtcbiAgaW50ZXJhY3RZOiBudW1iZXI7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBsYWJlbFRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcm9ncmVzc0dmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICByZWFkeUljb24/OiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHN0YXRlOiAnaWRsZScgfCAncHJlcHBpbmcnIHwgJ3JlYWR5JztcbiAgcHJlcFRpbWVyOiBudW1iZXI7XG4gIHByZXBEdXJhdGlvbjogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgVGFibGVFbnRpdHkge1xuICBpbmRleDogbnVtYmVyO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgaW50ZXJhY3RYOiBudW1iZXI7XG4gIGludGVyYWN0WTogbnVtYmVyO1xuICB1bmxvY2tlZDogYm9vbGVhbjtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICB0YWJsZVNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBzZXJ2ZWRQcm9wPzogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBjdXN0b21lcjogQ3VzdG9tZXJFbnRpdHkgfCBudWxsO1xufVxuXG5pbnRlcmZhY2UgQ3VzdG9tZXJFbnRpdHkge1xuICBpZDogbnVtYmVyO1xuICBpc1ZpcDogYm9vbGVhbjtcbiAgdGFibGVJbmRleDogbnVtYmVyO1xuICBvcmRlcjogTWVudUl0ZW1JZDtcbiAgc3RhdGU6ICdlbnRlcmluZycgfCAnc2VhdGVkJyB8ICdlYXRpbmcnIHwgJ2xlYXZpbmcnO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcGF0aWVuY2U6IG51bWJlcjtcbiAgbWF4UGF0aWVuY2U6IG51bWJlcjtcbiAgYWxlcnRlZExvdzogYm9vbGVhbjtcbiAgZWF0VGltZXI6IG51bWJlcjtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGJ1YmJsZUNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcGF0aWVuY2VCYXJCZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwYXRpZW5jZUJhckZpbGw6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgYm9iUGhhc2U6IG51bWJlcjtcbn1cblxuY29uc3QgV09STERfVyA9IDEwNDA7XG5jb25zdCBXT1JMRF9IID0gNjQwO1xuY29uc3QgREFZX0RVUkFUSU9OID0gNzU7XG5jb25zdCBNQVhfTElWRVMgPSA1O1xuY29uc3QgTUFYX1RSQVkgPSAyO1xuXG5leHBvcnQgY2xhc3MgQ2FmZVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBhdWRpbyE6IENhZmVBdWRpbztcbiAgcHJpdmF0ZSB1aSE6IENhZmVVSTtcbiAgcHJpdmF0ZSBzYXZlOiBTYXZlRGF0YSA9IHtcbiAgICAuLi5ERUZBVUxUX1NBVkUsXG4gICAgdXBncmFkZXM6IHsgLi4uREVGQVVMVF9TQVZFLnVwZ3JhZGVzIH0sXG4gIH07XG5cbiAgcHJpdmF0ZSBzY3JlZW46IEdhbWVTdGF0ZVNuYXBzaG90WydzY3JlZW4nXSA9ICd0aXRsZSc7XG4gIHByaXZhdGUgcGF1c2VkQmVmb3JlU2hvcDogR2FtZVN0YXRlU25hcHNob3RbJ3NjcmVlbiddID0gJ3BsYXlpbmcnO1xuICBwcml2YXRlIGxpdmVzID0gTUFYX0xJVkVTO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBzZXJ2ZWRUb2RheSA9IDA7XG4gIHByaXZhdGUgY29pbnNFYXJuZWRUb2RheSA9IDA7XG4gIHByaXZhdGUgZGF5VGltZUxlZnQgPSBEQVlfRFVSQVRJT047XG4gIHByaXZhdGUgc3Bhd25UaW1lciA9IDEuMjtcbiAgcHJpdmF0ZSB2aXBTcGF3bmVkVG9kYXkgPSBmYWxzZTtcbiAgcHJpdmF0ZSBuZXh0Q3VzdG9tZXJJZCA9IDE7XG5cbiAgLy8gV29ybGQgYWN0b3JzXG4gIHByaXZhdGUgcGxheWVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBwbGF5ZXJTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgdHJheVNwcml0ZXM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG4gIHByaXZhdGUgcGxheWVyWCA9IDUyMDtcbiAgcHJpdmF0ZSBwbGF5ZXJZID0gMzAwO1xuICBwcml2YXRlIHBsYXllckJvYiA9IDA7XG4gIHByaXZhdGUgdHJheTogTWVudUl0ZW1JZFtdID0gW107XG5cbiAgcHJpdmF0ZSBjaGVmU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGNoZWZCb2IgPSAwO1xuICBwcml2YXRlIGFtYmllbnRTdGVhbVRpbWVyID0gMDtcblxuICAvLyBDbGljay10by1tb3ZlIC8gdGFyZ2V0IGludGVyYWN0aW9uXG4gIHByaXZhdGUgdGFyZ2V0UG9zOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0gfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBwZW5kaW5nU3RhdGlvbjogU3RhdGlvbkVudGl0eSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHBlbmRpbmdUYWJsZTogVGFibGVFbnRpdHkgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB0YXBSaW5nITogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcblxuICBwcml2YXRlIHN0YXRpb25zOiBTdGF0aW9uRW50aXR5W10gPSBbXTtcbiAgcHJpdmF0ZSB0YWJsZXM6IFRhYmxlRW50aXR5W10gPSBbXTtcbiAgcHJpdmF0ZSBjdXN0b21lcnM6IEN1c3RvbWVyRW50aXR5W10gPSBbXTtcblxuICAvLyBJbnB1dFxuICBwcml2YXRlIGN1cnNvcnMhOiBQaGFzZXIuVHlwZXMuSW5wdXQuS2V5Ym9hcmQuQ3Vyc29yS2V5cztcbiAgcHJpdmF0ZSB3YXNkITogUmVjb3JkPCdXJyB8ICdBJyB8ICdTJyB8ICdEJyB8ICdFJyB8ICdRJyB8ICdTUEFDRScsIFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk+O1xuICBwcml2YXRlIGdhbWVwYWRJbnRlcmFjdExhdGNoID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSB1bnN1YnNjcmliZUF1dG9TYXZlPzogKCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyPzogKCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBpc1BhdXNlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnQ2FmZVNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAndGl0bGUnO1xuICAgIHRoaXMuaXNQYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLmxpdmVzID0gTUFYX0xJVkVTO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuc2VydmVkVG9kYXkgPSAwO1xuICAgIHRoaXMuY29pbnNFYXJuZWRUb2RheSA9IDA7XG4gICAgdGhpcy5kYXlUaW1lTGVmdCA9IERBWV9EVVJBVElPTjtcbiAgICB0aGlzLnNwYXduVGltZXIgPSAxLjI7XG4gICAgdGhpcy52aXBTcGF3bmVkVG9kYXkgPSBmYWxzZTtcbiAgICB0aGlzLnRyYXkgPSBbXTtcbiAgICB0aGlzLnRyYXlTcHJpdGVzID0gW107XG4gICAgdGhpcy5zdGF0aW9ucyA9IFtdO1xuICAgIHRoaXMudGFibGVzID0gW107XG4gICAgdGhpcy5jdXN0b21lcnMgPSBbXTtcbiAgICB0aGlzLnRhcmdldFBvcyA9IG51bGw7XG4gICAgdGhpcy5wZW5kaW5nU3RhdGlvbiA9IG51bGw7XG4gICAgdGhpcy5wZW5kaW5nVGFibGUgPSBudWxsO1xuICAgIHRoaXMucGxheWVyWCA9IDM4NTtcbiAgICB0aGlzLnBsYXllclkgPSAzMTI7XG5cbiAgICBnZW5lcmF0ZUFsbFZlY3RvclRleHR1cmVzKHRoaXMpO1xuXG4gICAgdGhpcy5hdWRpbyA9IG5ldyBDYWZlQXVkaW8oKTtcbiAgICB0aGlzLmJ1aWxkQ2FmZVJvb20oKTtcbiAgICB0aGlzLmJ1aWxkU3RhdGlvbnMoKTtcbiAgICB0aGlzLmJ1aWxkVGFibGVzKCk7XG4gICAgdGhpcy5idWlsZENoYXJhY3RlcnMoKTtcbiAgICB0aGlzLnNldHVwSW5wdXQoKTtcbiAgICB0aGlzLnNldHVwVUkoKTtcbiAgICB0aGlzLnNldHVwUmVzcG9uc2l2ZUNhbWVyYSgpO1xuICAgIHRoaXMuZXhwb3NlR2FtZUhhbmRsZSgpO1xuXG4gICAgLy8gSHlkcmF0ZSBzYXZlZCBzdGF0ZSBhc3luY2hyb25vdXNseSB3aXRob3V0IGJsb2NraW5nIGZpcnN0IHBhaW50XG4gICAgbG9hZFNhdmVEYXRhKCkudGhlbigobG9hZGVkKSA9PiB7XG4gICAgICB0aGlzLnNhdmUgPSBsb2FkZWQ7XG4gICAgICB0aGlzLnN5bmNUYWJsZVVubG9ja3MoKTtcbiAgICAgIHRoaXMudWkuc3luYyh0aGlzLmdldFNuYXBzaG90KCksIERBWV9EVVJBVElPTiwgdGhpcy5jb2luc0Vhcm5lZFRvZGF5KTtcbiAgICB9KTtcblxuICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSA9IHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gdGhpcy5zYXZlKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgICAgdGhpcy5yZXNpemVIYW5kbGVyID0gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSkge1xuICAgICAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUoKTtcbiAgICAgICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlID0gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgdGhpcy51aT8uZGVzdHJveSgpO1xuICAgICAgdGhpcy5hdWRpbz8uZGVzdHJveSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy51aS5zeW5jKHRoaXMuZ2V0U25hcHNob3QoKSwgREFZX0RVUkFUSU9OLCB0aGlzLmNvaW5zRWFybmVkVG9kYXkpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZENhZmVSb29tKCk6IHZvaWQge1xuICAgIC8vIENvenkgb3V0ZXIgYmFja2Ryb3AgYXJvdW5kIGNhZmUgd2FsbHNcbiAgICB0aGlzLmFkZC5yZWN0YW5nbGUoV09STERfVyAvIDIsIFdPUkxEX0ggLyAyLCBXT1JMRF9XICsgNjAwLCBXT1JMRF9IICsgNjAwLCAweDRhMmUxZSkuc2V0RGVwdGgoMCk7XG5cbiAgICAvLyBPdXRlciB3YWxsIGRyb3Agc2hhZG93XG4gICAgdGhpcy5hZGQucmVjdGFuZ2xlKFdPUkxEX1cgLyAyLCBXT1JMRF9IIC8gMiArIDgsIDk3NiwgNTY4LCAweDJmMWIxMSwgMC40NSkuc2V0RGVwdGgoMSk7XG5cbiAgICAvLyBXYXJtIERpbmluZyBBcmVhIHdvb2QgZmxvb3JcbiAgICB0aGlzLmFkZFxuICAgICAgLnRpbGVTcHJpdGUoV09STERfVyAvIDIsIDQxMiwgOTE2LCAzMzYsICdmbG9vcl93b29kJylcbiAgICAgIC5zZXREZXB0aCgyKTtcblxuICAgIC8vIEtpdGNoZW4gY2hlY2tlcmJvYXJkIHRpbGUgZmxvb3JcbiAgICB0aGlzLmFkZFxuICAgICAgLnRpbGVTcHJpdGUoV09STERfVyAvIDIsIDE1MiwgOTE2LCAxODQsICdmbG9vcl9raXRjaGVuJylcbiAgICAgIC5zZXREZXB0aCgyKTtcblxuICAgIC8vIFdhbGxzIChjcmVhbSBsYXR0ZSBpbnRlcmlvciB0cmltICsgZGFyayBlc3ByZXNzbyB3b29kIG91dGVyIGZyYW1lKVxuICAgIGNvbnN0IHdhbGxHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDUpO1xuICAgIC8vIE91dGVyIGRhcmsgd29vZCB3YWxsIHNoZWxsXG4gICAgd2FsbEdmeC5saW5lU3R5bGUoMjIsIDB4NWMzNjIxLCAxKTtcbiAgICB3YWxsR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KDUyLCA1MiwgV09STERfVyAtIDEwNCwgV09STERfSCAtIDEwNCwgMTgpO1xuICAgIC8vIElubmVyIGNyZWFtIHdhbGwgbW9sZGluZ1xuICAgIHdhbGxHZngubGluZVN0eWxlKDgsIDB4ZjNlMWM4LCAxKTtcbiAgICB3YWxsR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KDYyLCA2MiwgV09STERfVyAtIDEyNCwgV09STERfSCAtIDEyNCwgMTIpO1xuXG4gICAgLy8gQmFjayBraXRjaGVuIGNvdW50ZXJ0b3AgYWxvbmcgdG9wIHdhbGxcbiAgICBjb25zdCBiYWNrQ291bnRlciA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNik7XG4gICAgYmFja0NvdW50ZXIuZmlsbFN0eWxlKDB4ZDliZmE0LCAxKTtcbiAgICBiYWNrQ291bnRlci5maWxsUm91bmRlZFJlY3QoODIsIDc0LCA4NzYsIDU0LCAxMCk7XG4gICAgYmFja0NvdW50ZXIubGluZVN0eWxlKDQsIDB4NGEyYzFkLCAxKTtcbiAgICBiYWNrQ291bnRlci5zdHJva2VSb3VuZGVkUmVjdCg4MiwgNzQsIDg3NiwgNTQsIDEwKTtcblxuICAgIC8vIFRvcCBXYWxsIE1lbnUgQm9hcmRcbiAgICB0aGlzLmFkZC5pbWFnZSg1MjAsIDU2LCAnbWVudV9ib2FyZCcpLnNldFNjYWxlKDAuNzIpLnNldERlcHRoKDEyKTtcblxuICAgIC8vIEtpdGNoZW4gYmFjay1jb3VudGVyIHByb3BzOiBTaW5rICYgVXRlbnNpbHMgUmFjaywgQ3VwL0dsYXNzL1BsYXRlIFN0YWNrc1xuICAgIHRoaXMuYWRkLmltYWdlKDIxNSwgMTAxLCAncHJvcF9zaW5rX3V0ZW5zaWxzJykuc2V0U2NhbGUoMC42Mikuc2V0RGVwdGgoOCk7XG4gICAgdGhpcy5hZGQuaW1hZ2UoNDA1LCAxMDEsICdwcm9wX2N1cF9zdGFjaycpLnNldFNjYWxlKDAuNTIpLnNldERlcHRoKDgpO1xuICAgIHRoaXMuYWRkLmltYWdlKDg2NSwgMTAxLCAncHJvcF9jdXBfc3RhY2snKS5zZXRTY2FsZSgwLjUyKS5zZXREZXB0aCg4KTtcblxuICAgIC8vIE1haW4gU2VydmljZSBDb3VudGVyIGRpdmlkaW5nIEtpdGNoZW4gJiBEaW5pbmcgQXJlYVxuICAgIGNvbnN0IGNvdW50ZXIgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDkpO1xuICAgIC8vIENvdW50ZXIgc2hhZG93XG4gICAgY291bnRlci5maWxsU3R5bGUoMHgzYjIzMTYsIDAuMjIpO1xuICAgIGNvdW50ZXIuZmlsbFJvdW5kZWRSZWN0KDkyLCAxOTYsIDg1NiwgNjIsIDE0KTtcbiAgICAvLyBXYXJtIHdvb2QgY291bnRlciBmcm9udCAmIGNyZWFtIG1hcmJsZSB0b3BcbiAgICBjb3VudGVyLmZpbGxTdHlsZSgweDhjNTgzYSwgMSk7XG4gICAgY291bnRlci5maWxsUm91bmRlZFJlY3QoOTAsIDE4OCwgODU2LCA2MiwgMTQpO1xuICAgIGNvdW50ZXIuZmlsbFN0eWxlKDB4ZmZmNWU2LCAxKTtcbiAgICBjb3VudGVyLmZpbGxSb3VuZGVkUmVjdCg5NiwgMTkyLCA4NDQsIDQ4LCAxMCk7XG4gICAgY291bnRlci5saW5lU3R5bGUoNCwgMHg0YTJjMWQsIDEpO1xuICAgIGNvdW50ZXIuc3Ryb2tlUm91bmRlZFJlY3QoOTAsIDE4OCwgODU2LCA2MiwgMTQpO1xuXG4gICAgLy8gU2VydmljZSBDb3VudGVyIERlY29yYXRpdmUgUHJvcHMgKFBhc3RyeSBDYXNlLCBDYXNoIFJlZ2lzdGVyICYgVGlwIEphciwgQ291bnRlciBTdG9vbHMpXG4gICAgdGhpcy5hZGQuaW1hZ2UoNDg1LCAyMTQsICdwcm9wX3Bhc3RyeV9jYXNlJykuc2V0U2NhbGUoMC42Mikuc2V0RGVwdGgoMTIpO1xuICAgIHRoaXMuYWRkLmltYWdlKDU4NSwgMjE0LCAncHJvcF9yZWdpc3RlcicpLnNldFNjYWxlKDAuNTgpLnNldERlcHRoKDEyKTtcbiAgICB0aGlzLmFkZC5pbWFnZSg0NzUsIDI2OCwgJ3N0b29sX2NvdW50ZXInKS5zZXRTY2FsZSgwLjU4KS5zZXREZXB0aCg3KTtcbiAgICB0aGlzLmFkZC5pbWFnZSg1NTUsIDI2OCwgJ3N0b29sX2NvdW50ZXInKS5zZXRTY2FsZSgwLjU4KS5zZXREZXB0aCg3KTtcblxuICAgIC8vIEJvdHRvbSBXYWxsOiBEb3VibGUgR2xhc3MgRW50cmFuY2UgRG9vciArIFdlbGNvbWUgTWF0ICsgMiBDYWZlIFdpbmRvd3Mgd2l0aCBHbGFzcyBSZWZsZWN0aW9uc1xuICAgIHRoaXMuYWRkLmltYWdlKDI1MCwgNTg2LCAnd2luZG93X3BhbmUnKS5zZXRTY2FsZSgwLjg2KS5zZXREZXB0aCgxMik7XG4gICAgdGhpcy5hZGQuaW1hZ2UoNzkwLCA1ODYsICd3aW5kb3dfcGFuZScpLnNldFNjYWxlKDAuODYpLnNldERlcHRoKDEyKTtcbiAgICB0aGlzLmFkZC5pbWFnZSg1MjAsIDU4NiwgJ2Rvb3JfZG91YmxlJykuc2V0U2NhbGUoMC43Nikuc2V0RGVwdGgoMTIpO1xuICAgIHRoaXMuYWRkLmltYWdlKDUyMCwgNTQ4LCAnd2VsY29tZV9tYXQnKS5zZXRTY2FsZSgwLjc4KS5zZXREZXB0aCg0KTtcblxuICAgIC8vIEx1c2ggUG90dGVkIFBsYW50cyBpbiBEaW5pbmcgQ29ybmVyc1xuICAgIHRoaXMuYWRkLmltYWdlKDEwMiwgNTQwLCAncGxhbnRfcG90dGVkJykuc2V0U2NhbGUoMC42Mikuc2V0RGVwdGgoMTEpO1xuICAgIHRoaXMuYWRkLmltYWdlKDkzOCwgNTQwLCAncGxhbnRfcG90dGVkJykuc2V0U2NhbGUoMC42Mikuc2V0RGVwdGgoMTEpO1xuICAgIHRoaXMuYWRkLmltYWdlKDEwMiwgMjg2LCAncGxhbnRfcG90dGVkJykuc2V0U2NhbGUoMC41Nikuc2V0RGVwdGgoMTEpO1xuXG4gICAgLy8gU3VidGxlIHpvbmUgc2lnbmlmaWVyc1xuICAgIHRoaXMuYWRkXG4gICAgICAudGV4dCgxMzIsIDE1NCwgJ0tJVENIRU4nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlZhcmVsYSBSb3VuZFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjOEM2QTUwJyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0QWxwaGEoMC43KVxuICAgICAgLnNldERlcHRoKDMpO1xuXG4gICAgLy8gVGFwIGZlZWRiYWNrIHJpbmdcbiAgICB0aGlzLnRhcFJpbmcgPSB0aGlzLmFkZC5jaXJjbGUoMCwgMCwgMTgsIDB4ZjRiOTQyLCAwKS5zZXRTdHJva2VTdHlsZSgzLCAweGY0Yjk0MiwgMC45KS5zZXREZXB0aCg2KS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRTdGF0aW9ucygpOiB2b2lkIHtcbiAgICBjb25zdCBjb25maWdzOiBBcnJheTx7XG4gICAgICBpZDogc3RyaW5nO1xuICAgICAga2luZDogU3RhdGlvbktpbmQ7XG4gICAgICBpdGVtSWQ/OiBNZW51SXRlbUlkO1xuICAgICAgeDogbnVtYmVyO1xuICAgICAgeTogbnVtYmVyO1xuICAgICAgaW50ZXJhY3RYOiBudW1iZXI7XG4gICAgICBpbnRlcmFjdFk6IG51bWJlcjtcbiAgICAgIHRleHR1cmU6IHN0cmluZztcbiAgICAgIHNjYWxlOiBudW1iZXI7XG4gICAgICBsYWJlbDogc3RyaW5nO1xuICAgIH0+ID0gW1xuICAgICAge1xuICAgICAgICBpZDogJ2VzcHJlc3NvJyxcbiAgICAgICAga2luZDogJ2VzcHJlc3NvJyxcbiAgICAgICAgaXRlbUlkOiAnbGF0dGUnLFxuICAgICAgICB4OiAxOTUsXG4gICAgICAgIHk6IDIxNCxcbiAgICAgICAgaW50ZXJhY3RYOiAxOTUsXG4gICAgICAgIGludGVyYWN0WTogMjc0LFxuICAgICAgICB0ZXh0dXJlOiAnc3RhdGlvbl9lc3ByZXNzbycsXG4gICAgICAgIHNjYWxlOiAwLjY4LFxuICAgICAgICBsYWJlbDogJ0xhdHRlJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnY29sZF9kcmluaycsXG4gICAgICAgIGtpbmQ6ICdjb2xkX2RyaW5rJyxcbiAgICAgICAgaXRlbUlkOiAnaWNlZF9kcmluaycsXG4gICAgICAgIHg6IDM0NSxcbiAgICAgICAgeTogMjE0LFxuICAgICAgICBpbnRlcmFjdFg6IDM0NSxcbiAgICAgICAgaW50ZXJhY3RZOiAyNzQsXG4gICAgICAgIHRleHR1cmU6ICdzdGF0aW9uX2NvbGRfZHJpbmsnLFxuICAgICAgICBzY2FsZTogMC42OCxcbiAgICAgICAgbGFiZWw6ICdJY2VkJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZm9vZF9vdmVuJyxcbiAgICAgICAga2luZDogJ2Zvb2Rfb3ZlbicsXG4gICAgICAgIGl0ZW1JZDogJ2Nyb2lzc2FudCcsXG4gICAgICAgIHg6IDcwNSxcbiAgICAgICAgeTogMjE0LFxuICAgICAgICBpbnRlcmFjdFg6IDcwNSxcbiAgICAgICAgaW50ZXJhY3RZOiAyNzQsXG4gICAgICAgIHRleHR1cmU6ICdzdGF0aW9uX292ZW4nLFxuICAgICAgICBzY2FsZTogMC42OCxcbiAgICAgICAgbGFiZWw6ICdQYXN0cnknLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdmb29kX3ByZXAnLFxuICAgICAgICBraW5kOiAnZm9vZF9wcmVwJyxcbiAgICAgICAgaXRlbUlkOiAnc2FuZHdpY2gnLFxuICAgICAgICB4OiA4NDUsXG4gICAgICAgIHk6IDIxNCxcbiAgICAgICAgaW50ZXJhY3RYOiA4NDUsXG4gICAgICAgIGludGVyYWN0WTogMjc0LFxuICAgICAgICB0ZXh0dXJlOiAnc3RhdGlvbl9mb29kX3ByZXAnLFxuICAgICAgICBzY2FsZTogMC42OCxcbiAgICAgICAgbGFiZWw6ICdUb2FzdGllJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYmluJyxcbiAgICAgICAga2luZDogJ2JpbicsXG4gICAgICAgIHg6IDkzOCxcbiAgICAgICAgeTogMjc2LFxuICAgICAgICBpbnRlcmFjdFg6IDg5MixcbiAgICAgICAgaW50ZXJhY3RZOiAyODgsXG4gICAgICAgIHRleHR1cmU6ICdzdGF0aW9uX2JpbicsXG4gICAgICAgIHNjYWxlOiAwLjc4LFxuICAgICAgICBsYWJlbDogJ0JpbicsXG4gICAgICB9LFxuICAgIF07XG5cbiAgICBmb3IgKGNvbnN0IGNmZyBvZiBjb25maWdzKSB7XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoY2ZnLngsIGNmZy55LCBjZmcudGV4dHVyZSlcbiAgICAgICAgLnNldFNjYWxlKGNmZy5zY2FsZSlcbiAgICAgICAgLnNldERlcHRoKDEzKVxuICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgICBjb25zdCBsYWJlbFRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChjZmcueCwgY2ZnLnkgKyA0MiwgY2ZnLmxhYmVsLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiVmFyZWxhIFJvdW5kXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgICAgY29sb3I6ICcjRkZGN0VCJyxcbiAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjNUMzNjIxJyxcbiAgICAgICAgICBwYWRkaW5nOiB7IHg6IDYsIHk6IDIgfSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAgIC5zZXREZXB0aCgxOCk7XG5cbiAgICAgIGNvbnN0IHByb2dyZXNzR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyMik7XG5cbiAgICAgIGNvbnN0IHN0YXRpb246IFN0YXRpb25FbnRpdHkgPSB7XG4gICAgICAgIGlkOiBjZmcuaWQsXG4gICAgICAgIGtpbmQ6IGNmZy5raW5kLFxuICAgICAgICBpdGVtSWQ6IGNmZy5pdGVtSWQsXG4gICAgICAgIHg6IGNmZy54LFxuICAgICAgICB5OiBjZmcueSxcbiAgICAgICAgaW50ZXJhY3RYOiBjZmcuaW50ZXJhY3RYLFxuICAgICAgICBpbnRlcmFjdFk6IGNmZy5pbnRlcmFjdFksXG4gICAgICAgIHNwcml0ZSxcbiAgICAgICAgbGFiZWxUZXh0LFxuICAgICAgICBwcm9ncmVzc0dmeCxcbiAgICAgICAgc3RhdGU6ICdpZGxlJyxcbiAgICAgICAgcHJlcFRpbWVyOiAwLFxuICAgICAgICBwcmVwRHVyYXRpb246IDIsXG4gICAgICB9O1xuXG4gICAgICBzcHJpdGUub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICAgIHBvaW50ZXIuZXZlbnQ/LnN0b3BQcm9wYWdhdGlvbj8uKCk7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICAgIHRoaXMuY29tbWFuZFdhbGtUb1N0YXRpb24oc3RhdGlvbik7XG4gICAgICB9KTtcblxuICAgICAgdGhpcy5zdGF0aW9ucy5wdXNoKHN0YXRpb24pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRUYWJsZXMoKTogdm9pZCB7XG4gICAgY29uc3QgcG9zaXRpb25zOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0+ID0gW1xuICAgICAgeyB4OiAyMjAsIHk6IDM2OCB9LCAvLyBUYWJsZSAwICh1bmxvY2tlZClcbiAgICAgIHsgeDogNTIwLCB5OiAzNjggfSwgLy8gVGFibGUgMSAodW5sb2NrZWQpXG4gICAgICB7IHg6IDgyMCwgeTogMzY4IH0sIC8vIFRhYmxlIDIgKHVubG9ja2VkKVxuICAgICAgeyB4OiAyMjAsIHk6IDQ5MiB9LCAvLyBUYWJsZSAzIChTZWF0aW5nIEx2IDEpXG4gICAgICB7IHg6IDgyMCwgeTogNDkyIH0sIC8vIFRhYmxlIDQgKFNlYXRpbmcgTHYgMilcbiAgICAgIHsgeDogNjc1LCB5OiA0OTIgfSwgLy8gVGFibGUgNSAoU2VhdGluZyBMdiAzKVxuICAgIF07XG5cbiAgICBwb3NpdGlvbnMuZm9yRWFjaCgocG9zLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcihwb3MueCwgcG9zLnkpLnNldERlcHRoKDEwKTtcblxuICAgICAgLy8gTGVmdCAmIFJpZ2h0IHdvb2RlbiBjaGFpcnNcbiAgICAgIGNvbnN0IGxlZnRDaGFpciA9IHRoaXMuYWRkLmltYWdlKC01NCwgMCwgJ2NoYWlyX3dvb2QnKS5zZXRTY2FsZSgwLjcyKS5zZXRBbmdsZSgtOTApO1xuICAgICAgY29uc3QgcmlnaHRDaGFpciA9IHRoaXMuYWRkLmltYWdlKDU0LCAwLCAnY2hhaXJfd29vZCcpLnNldFNjYWxlKDAuNzIpLnNldEFuZ2xlKDkwKTtcbiAgICAgIGNvbnN0IHRhYmxlU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKDAsIDAsICd0YWJsZV9yb3VuZCcpXG4gICAgICAgIC5zZXRTY2FsZSgwLjc2KVxuICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgICBjb250YWluZXIuYWRkKFtsZWZ0Q2hhaXIsIHJpZ2h0Q2hhaXIsIHRhYmxlU3ByaXRlXSk7XG5cbiAgICAgIGNvbnN0IHRhYmxlOiBUYWJsZUVudGl0eSA9IHtcbiAgICAgICAgaW5kZXg6IGlkeCxcbiAgICAgICAgeDogcG9zLngsXG4gICAgICAgIHk6IHBvcy55LFxuICAgICAgICBpbnRlcmFjdFg6IHBvcy54ICsgNTYsXG4gICAgICAgIGludGVyYWN0WTogcG9zLnkgLSAyNixcbiAgICAgICAgdW5sb2NrZWQ6IGlkeCA8IDMsXG4gICAgICAgIGNvbnRhaW5lcixcbiAgICAgICAgdGFibGVTcHJpdGUsXG4gICAgICAgIGN1c3RvbWVyOiBudWxsLFxuICAgICAgfTtcblxuICAgICAgdGFibGVTcHJpdGUub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICAgIHBvaW50ZXIuZXZlbnQ/LnN0b3BQcm9wYWdhdGlvbj8uKCk7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8ICF0YWJsZS51bmxvY2tlZCkgcmV0dXJuO1xuICAgICAgICB0aGlzLmNvbW1hbmRXYWxrVG9UYWJsZSh0YWJsZSk7XG4gICAgICB9KTtcblxuICAgICAgY29udGFpbmVyLnNldFZpc2libGUodGFibGUudW5sb2NrZWQpO1xuICAgICAgdGhpcy50YWJsZXMucHVzaCh0YWJsZSk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNUYWJsZVVubG9ja3MoKTogdm9pZCB7XG4gICAgY29uc3QgdW5sb2NrZWRDb3VudCA9IDMgKyB0aGlzLnNhdmUudXBncmFkZXMuc2VhdGluZztcbiAgICB0aGlzLnRhYmxlcy5mb3JFYWNoKCh0LCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHNob3VsZFVubG9jayA9IGlkeCA8IHVubG9ja2VkQ291bnQ7XG4gICAgICBpZiAoc2hvdWxkVW5sb2NrICYmICF0LnVubG9ja2VkKSB7XG4gICAgICAgIHQudW5sb2NrZWQgPSB0cnVlO1xuICAgICAgICB0LmNvbnRhaW5lci5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgICB0LmNvbnRhaW5lci5zZXRTY2FsZSgwLjUpO1xuICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgIHRhcmdldHM6IHQuY29udGFpbmVyLFxuICAgICAgICAgIHNjYWxlOiAxLFxuICAgICAgICAgIGR1cmF0aW9uOiAzMjAsXG4gICAgICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgICAgIH0pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdC51bmxvY2tlZCA9IHNob3VsZFVubG9jaztcbiAgICAgICAgdC5jb250YWluZXIuc2V0VmlzaWJsZShzaG91bGRVbmxvY2spO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZENoYXJhY3RlcnMoKTogdm9pZCB7XG4gICAgLy8gQ2hlZiBiZWhpbmQga2l0Y2hlbiBmb29kIHN0YXRpb25zXG4gICAgdGhpcy5jaGVmU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoNzY1LCAxNjIsICdjaGFyX2NoZWYnKS5zZXRTY2FsZSgwLjY0KS5zZXREZXB0aCgxNCk7XG5cbiAgICAvLyBQbGF5ZXIgKFdhaXRlciAvIENhZmUgTWFuYWdlcilcbiAgICB0aGlzLnBsYXllciA9IHRoaXMuYWRkLmNvbnRhaW5lcih0aGlzLnBsYXllclgsIHRoaXMucGxheWVyWSkuc2V0RGVwdGgoMjApO1xuICAgIHRoaXMucGxheWVyU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2NoYXJfd2FpdGVyJykuc2V0U2NhbGUoMC42NCk7XG4gICAgdGhpcy5wbGF5ZXIuYWRkKHRoaXMucGxheWVyU3ByaXRlKTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgTUFYX1RSQVk7IGkrKykge1xuICAgICAgY29uc3QgaWNvbiA9IHRoaXMuYWRkLmltYWdlKGkgPT09IDAgPyAtMTIgOiAxMiwgMjIsICdpdGVtX2xhdHRlJykuc2V0U2NhbGUoMC40Mikuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLnBsYXllci5hZGQoaWNvbik7XG4gICAgICB0aGlzLnRyYXlTcHJpdGVzLnB1c2goaWNvbik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cElucHV0KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmlucHV0LmtleWJvYXJkKSB7XG4gICAgICB0aGlzLmN1cnNvcnMgPSB0aGlzLmlucHV0LmtleWJvYXJkLmNyZWF0ZUN1cnNvcktleXMoKTtcbiAgICAgIHRoaXMud2FzZCA9IHtcbiAgICAgICAgVzogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlcpLFxuICAgICAgICBBOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuQSksXG4gICAgICAgIFM6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TKSxcbiAgICAgICAgRDogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkQpLFxuICAgICAgICBFOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRSksXG4gICAgICAgIFE6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5RKSxcbiAgICAgICAgU1BBQ0U6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TUEFDRSksXG4gICAgICB9O1xuICAgICAgdGhpcy5pbnB1dC5rZXlib2FyZC5vbigna2V5ZG93bi1FTlRFUicsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB0aGlzLnN0YXJ0UGxheSgpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmlucHV0LmtleWJvYXJkLm9uKCdrZXlkb3duLVNQQUNFJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHRoaXMuc3RhcnRQbGF5KCk7XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBGbG9vciB0YXAvY2xpY2stdG8tbW92ZVxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyLCBjdXJyZW50bHlPdmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuR2FtZU9iamVjdFtdKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIGlmIChjdXJyZW50bHlPdmVyICYmIGN1cnJlbnRseU92ZXIubGVuZ3RoID4gMCkgcmV0dXJuO1xuXG4gICAgICBjb25zdCB3b3JsZFB0ID0gdGhpcy5jYW1lcmFzLm1haW4uZ2V0V29ybGRQb2ludChwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICBjb25zdCBjbGFtcGVkWCA9IFBoYXNlci5NYXRoLkNsYW1wKHdvcmxkUHQueCwgODYsIFdPUkxEX1cgLSA4Nik7XG4gICAgICBjb25zdCBjbGFtcGVkWSA9IFBoYXNlci5NYXRoLkNsYW1wKHdvcmxkUHQueSwgMjY4LCBXT1JMRF9IIC0gODQpO1xuICAgICAgdGhpcy5wZW5kaW5nU3RhdGlvbiA9IG51bGw7XG4gICAgICB0aGlzLnBlbmRpbmdUYWJsZSA9IG51bGw7XG4gICAgICB0aGlzLnRhcmdldFBvcyA9IHsgeDogY2xhbXBlZFgsIHk6IGNsYW1wZWRZIH07XG4gICAgICB0aGlzLnNob3dUYXBSaXBwbGUoY2xhbXBlZFgsIGNsYW1wZWRZKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBVSSgpOiB2b2lkIHtcbiAgICB0aGlzLnVpID0gbmV3IENhZmVVSSh7XG4gICAgICBvblN0YXJ0UGxheTogKCkgPT4gdGhpcy5zdGFydFBsYXkoKSxcbiAgICAgIG9uT3BlblNob3A6ICgpID0+IHRoaXMub3BlblNob3AoKSxcbiAgICAgIG9uQ2xvc2VTaG9wOiAoKSA9PiB0aGlzLmNsb3NlU2hvcCgpLFxuICAgICAgb25CdXlVcGdyYWRlOiAoaWQpID0+IHRoaXMuYnV5VXBncmFkZShpZCksXG4gICAgICBvblRvZ2dsZU11dGU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgICAgcmV0dXJuIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgfSxcbiAgICAgIG9uQ2xlYXJUcmF5OiAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICAgIHRoaXMuY2xlYXJUcmF5KCk7XG4gICAgICB9LFxuICAgICAgb25OZXh0RGF5OiAoKSA9PiB0aGlzLnN0YXJ0TmV4dERheSgpLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cFJlc3BvbnNpdmVDYW1lcmEoKTogdm9pZCB7XG4gICAgY29uc3QgdXBkYXRlQ2FtZXJhID0gKCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLmNhbWVyYXM/Lm1haW4pIHJldHVybjtcbiAgICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgICAgLy8gTGVhdmUgc2xpZ2h0IHZlcnRpY2FsIGJyZWF0aGluZyByb29tIGZvciB0b3AvYm90dG9tIEhVRCBwaWxsc1xuICAgICAgY29uc3QgaHVkVG9wUGFkID0gaCA8IDQ1MCA/IDQ4IDogNjY7XG4gICAgICBjb25zdCBodWRCb3RQYWQgPSBoIDwgNDUwID8gNDQgOiA1ODtcbiAgICAgIGNvbnN0IGF2YWlsVyA9IE1hdGgubWF4KDIwMCwgdyAtIDE2KTtcbiAgICAgIGNvbnN0IGF2YWlsSCA9IE1hdGgubWF4KDIwMCwgaCAtIGh1ZFRvcFBhZCAtIGh1ZEJvdFBhZCk7XG4gICAgICBjb25zdCB6b29tID0gTWF0aC5taW4oYXZhaWxXIC8gV09STERfVywgYXZhaWxIIC8gV09STERfSCk7XG5cbiAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldFpvb20oTWF0aC5tYXgoMC4zNSwgem9vbSkpO1xuICAgICAgLy8gU2xpZ2h0IHZlcnRpY2FsIGNlbnRyZSBvZmZzZXQgc28gdGhlIGNhZmUgc2l0cyBuZWF0bHkgYmV0d2VlbiB0b3AgJiBib3R0b20gSFVEXG4gICAgICBjb25zdCB5T2Zmc2V0ID0gKGh1ZFRvcFBhZCAtIGh1ZEJvdFBhZCkgLyAoMiAqIE1hdGgubWF4KDAuMzUsIHpvb20pKTtcbiAgICAgIHRoaXMuY2FtZXJhcy5tYWluLmNlbnRlck9uKFdPUkxEX1cgLyAyLCBXT1JMRF9IIC8gMiAtIHlPZmZzZXQpO1xuICAgIH07XG5cbiAgICB1cGRhdGVDYW1lcmEoKTtcbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSB1cGRhdGVDYW1lcmE7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdXBkYXRlQ2FtZXJhKTtcbiAgfVxuXG4gIHByaXZhdGUgZXhwb3NlR2FtZUhhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzZWxmID0gdGhpcztcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIGdldCBzdGF0ZSgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgICAgIHJldHVybiBzZWxmLmdldFNuYXBzaG90KCk7XG4gICAgICB9LFxuICAgICAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBzZWxmLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIHBhdXNlKCk6IHZvaWQge1xuICAgICAgICBzZWxmLmlzUGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWUoKTogdm9pZCB7XG4gICAgICAgIHNlbGYuaXNQYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBzdGFydFBsYXkoKTogdm9pZCB7XG4gICAgICAgIHNlbGYuc3RhcnRQbGF5KCk7XG4gICAgICB9LFxuICAgICAgb3BlblNob3AoKTogdm9pZCB7XG4gICAgICAgIHNlbGYub3BlblNob3AoKTtcbiAgICAgIH0sXG4gICAgICBjbG9zZVNob3AoKTogdm9pZCB7XG4gICAgICAgIHNlbGYuY2xvc2VTaG9wKCk7XG4gICAgICB9LFxuICAgICAgYnV5VXBncmFkZShpZDogVXBncmFkZUlkKTogYm9vbGVhbiB7XG4gICAgICAgIHJldHVybiBzZWxmLmJ1eVVwZ3JhZGUoaWQpO1xuICAgICAgfSxcbiAgICAgIHRyaWdnZXJWaXAoKTogdm9pZCB7XG4gICAgICAgIHNlbGYuc3Bhd25DdXN0b21lcih0cnVlKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0U25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBjb2luczogdGhpcy5zYXZlLmNvaW5zLFxuICAgICAgbGl2ZXM6IHRoaXMubGl2ZXMsXG4gICAgICBkYXk6IHRoaXMuc2F2ZS5kYXksXG4gICAgICBnb2xkZW5CYWRnZXM6IHRoaXMuc2F2ZS5nb2xkZW5CYWRnZXMsXG4gICAgICBzZXJ2ZWRUb2RheTogdGhpcy5zZXJ2ZWRUb2RheSxcbiAgICAgIGRheVRpbWVMZWZ0OiBNYXRoLm1heCgwLCBNYXRoLnJvdW5kKHRoaXMuZGF5VGltZUxlZnQgKiAxMCkgLyAxMCksXG4gICAgICB0cmF5OiBbLi4udGhpcy50cmF5XSxcbiAgICAgIHVwZ3JhZGVzOiB7IC4uLnRoaXMuc2F2ZS51cGdyYWRlcyB9LFxuICAgICAgcGxheWVyOiB7IHg6IE1hdGgucm91bmQodGhpcy5wbGF5ZXJYKSwgeTogTWF0aC5yb3VuZCh0aGlzLnBsYXllclkpIH0sXG4gICAgICBhY3RpdmVDdXN0b21lcnM6IHRoaXMuY3VzdG9tZXJzLmZpbHRlcigoYykgPT4gYy5zdGF0ZSAhPT0gJ2xlYXZpbmcnKS5sZW5ndGgsXG4gICAgICB2aXBQcmVzZW50OiB0aGlzLmN1c3RvbWVycy5zb21lKChjKSA9PiBjLmlzVmlwICYmIGMuc3RhdGUgIT09ICdsZWF2aW5nJyksXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydFBsYXkoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMuYmVnaW5EYXlTaGlmdCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmVnaW5EYXlTaGlmdCgpOiB2b2lkIHtcbiAgICB0aGlzLmNsZWFyQWN0aXZlQ3VzdG9tZXJzQW5kU3RhdGlvbnMoKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLmxpdmVzID0gTUFYX0xJVkVTO1xuICAgIHRoaXMuc2VydmVkVG9kYXkgPSAwO1xuICAgIHRoaXMuY29pbnNFYXJuZWRUb2RheSA9IDA7XG4gICAgdGhpcy5kYXlUaW1lTGVmdCA9IERBWV9EVVJBVElPTjtcbiAgICB0aGlzLnNwYXduVGltZXIgPSAwLjg7XG4gICAgdGhpcy52aXBTcGF3bmVkVG9kYXkgPSBmYWxzZTtcbiAgICB0aGlzLnRyYXkgPSBbXTtcbiAgICB0aGlzLnJlZnJlc2hUcmF5VmlzdWFscygpO1xuICAgIHRoaXMuc3luY1RhYmxlVW5sb2NrcygpO1xuICAgIHRoaXMuYXVkaW8ucGxheURvb3JCZWxsKGZhbHNlKTtcbiAgICB0aGlzLnVpLnN5bmModGhpcy5nZXRTbmFwc2hvdCgpLCBEQVlfRFVSQVRJT04sIHRoaXMuY29pbnNFYXJuZWRUb2RheSk7XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0TmV4dERheSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2RheV9zdW1tYXJ5Jykge1xuICAgICAgdGhpcy5zYXZlLmRheSArPSAxO1xuICAgICAgcGVyc2lzdFNhdmVEYXRhKHRoaXMuc2F2ZSk7XG4gICAgfVxuICAgIHRoaXMuYmVnaW5EYXlTaGlmdCgpO1xuICB9XG5cbiAgcHVibGljIG9wZW5TaG9wKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnIHx8IHRoaXMuc2NyZWVuID09PSAnc2hvcCcpIHJldHVybjtcbiAgICB0aGlzLnBhdXNlZEJlZm9yZVNob3AgPSB0aGlzLnNjcmVlbjtcbiAgICB0aGlzLnNjcmVlbiA9ICdzaG9wJztcbiAgICB0aGlzLnVpLnN5bmModGhpcy5nZXRTbmFwc2hvdCgpLCBEQVlfRFVSQVRJT04sIHRoaXMuY29pbnNFYXJuZWRUb2RheSk7XG4gIH1cblxuICBwdWJsaWMgY2xvc2VTaG9wKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3Nob3AnKSByZXR1cm47XG4gICAgdGhpcy5zY3JlZW4gPSB0aGlzLnBhdXNlZEJlZm9yZVNob3A7XG4gICAgdGhpcy51aS5zeW5jKHRoaXMuZ2V0U25hcHNob3QoKSwgREFZX0RVUkFUSU9OLCB0aGlzLmNvaW5zRWFybmVkVG9kYXkpO1xuICB9XG5cbiAgcHVibGljIGJ1eVVwZ3JhZGUoaWQ6IFVwZ3JhZGVJZCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IGRlZiA9IFVQR1JBREVfREVGUy5maW5kKChkKSA9PiBkLmlkID09PSBpZCk7XG4gICAgaWYgKCFkZWYpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBsdmwgPSB0aGlzLnNhdmUudXBncmFkZXNbaWRdO1xuICAgIGlmIChsdmwgPj0gZGVmLm1heExldmVsKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgY29zdCA9IGdldFVwZ3JhZGVDb3N0KGRlZiwgbHZsKTtcbiAgICBpZiAodGhpcy5zYXZlLmNvaW5zIDwgY29zdCkgcmV0dXJuIGZhbHNlO1xuXG4gICAgdGhpcy5zYXZlLmNvaW5zIC09IGNvc3Q7XG4gICAgdGhpcy5zYXZlLnVwZ3JhZGVzW2lkXSA9IGx2bCArIDE7XG4gICAgdGhpcy5hdWRpby5wbGF5VXBncmFkZSgpO1xuICAgIHRoaXMuc3luY1RhYmxlVW5sb2NrcygpO1xuICAgIHBlcnNpc3RTYXZlRGF0YSh0aGlzLnNhdmUpO1xuICAgIHRoaXMudWkuc3luYyh0aGlzLmdldFNuYXBzaG90KCksIERBWV9EVVJBVElPTiwgdGhpcy5jb2luc0Vhcm5lZFRvZGF5KTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJBY3RpdmVDdXN0b21lcnNBbmRTdGF0aW9ucygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jdXN0b21lcnMpIHtcbiAgICAgIGMuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgIGMuYnViYmxlQ29udGFpbmVyLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5jdXN0b21lcnMgPSBbXTtcbiAgICBmb3IgKGNvbnN0IHQgb2YgdGhpcy50YWJsZXMpIHtcbiAgICAgIHQuY3VzdG9tZXIgPSBudWxsO1xuICAgICAgaWYgKHQuc2VydmVkUHJvcCkge1xuICAgICAgICB0LnNlcnZlZFByb3AuZGVzdHJveSgpO1xuICAgICAgICB0LnNlcnZlZFByb3AgPSB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgfVxuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnN0YXRpb25zKSB7XG4gICAgICBzLnN0YXRlID0gJ2lkbGUnO1xuICAgICAgcy5wcmVwVGltZXIgPSAwO1xuICAgICAgcy5wcm9ncmVzc0dmeC5jbGVhcigpO1xuICAgICAgaWYgKHMucmVhZHlJY29uKSB7XG4gICAgICAgIHMucmVhZHlJY29uLmRlc3Ryb3koKTtcbiAgICAgICAgcy5yZWFkeUljb24gPSB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjb21tYW5kV2Fsa1RvU3RhdGlvbihzdGF0aW9uOiBTdGF0aW9uRW50aXR5KTogdm9pZCB7XG4gICAgdGhpcy5wZW5kaW5nU3RhdGlvbiA9IHN0YXRpb247XG4gICAgdGhpcy5wZW5kaW5nVGFibGUgPSBudWxsO1xuICAgIHRoaXMudGFyZ2V0UG9zID0geyB4OiBzdGF0aW9uLmludGVyYWN0WCwgeTogc3RhdGlvbi5pbnRlcmFjdFkgfTtcbiAgICB0aGlzLnNob3dUYXBSaXBwbGUoc3RhdGlvbi54LCBzdGF0aW9uLnkpO1xuICB9XG5cbiAgcHJpdmF0ZSBjb21tYW5kV2Fsa1RvVGFibGUodGFibGU6IFRhYmxlRW50aXR5KTogdm9pZCB7XG4gICAgdGhpcy5wZW5kaW5nVGFibGUgPSB0YWJsZTtcbiAgICB0aGlzLnBlbmRpbmdTdGF0aW9uID0gbnVsbDtcbiAgICB0aGlzLnRhcmdldFBvcyA9IHsgeDogdGFibGUuaW50ZXJhY3RYLCB5OiB0YWJsZS5pbnRlcmFjdFkgfTtcbiAgICB0aGlzLnNob3dUYXBSaXBwbGUodGFibGUueCwgdGFibGUueSk7XG4gIH1cblxuICBwcml2YXRlIHNob3dUYXBSaXBwbGUoeDogbnVtYmVyLCB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnRhcFJpbmcuc2V0UG9zaXRpb24oeCwgeSkuc2V0U2NhbGUoMC40KS5zZXRBbHBoYSgwLjk1KS5zZXRWaXNpYmxlKHRydWUpO1xuICAgIHRoaXMudHdlZW5zLmtpbGxUd2VlbnNPZih0aGlzLnRhcFJpbmcpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLnRhcFJpbmcsXG4gICAgICBzY2FsZTogMS41LFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogMzIwLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4gdGhpcy50YXBSaW5nLnNldFZpc2libGUoZmFsc2UpLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuaXNQYXVzZWQpIHJldHVybjtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIGRlbHRhIC8gMTAwMCk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cblxuICBwcml2YXRlIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICAvLyBBbWJpZW50IGNhZmUgbGlmZSBldmVuIG9uIHRpdGxlIHNjcmVlbiAoc3RlYW0gZnJvbSBlc3ByZXNzbyBtYWNoaW5lLCBnZW50bGUgY2hlZiBib2IpXG4gICAgdGhpcy5hbWJpZW50U3RlYW1UaW1lciArPSBkdDtcbiAgICBpZiAodGhpcy5hbWJpZW50U3RlYW1UaW1lciA+PSAxLjEpIHtcbiAgICAgIHRoaXMuYW1iaWVudFN0ZWFtVGltZXIgPSAwO1xuICAgICAgdGhpcy5zcGF3blN0ZWFtUHVmZigxOTUsIDE5NCwgMC40NSk7XG4gICAgfVxuXG4gICAgY29uc3QgY2hlZkJ1c3kgPSB0aGlzLnN0YXRpb25zLnNvbWUoXG4gICAgICAocykgPT4gKHMua2luZCA9PT0gJ2Zvb2Rfb3ZlbicgfHwgcy5raW5kID09PSAnZm9vZF9wcmVwJykgJiYgcy5zdGF0ZSA9PT0gJ3ByZXBwaW5nJ1xuICAgICk7XG4gICAgdGhpcy5jaGVmQm9iICs9IGR0ICogKGNoZWZCdXN5ID8gMTEgOiAzLjIpO1xuICAgIHRoaXMuY2hlZlNwcml0ZS5zZXRZKDE2MiArIE1hdGguc2luKHRoaXMuY2hlZkJvYikgKiAoY2hlZkJ1c3kgPyAzLjUgOiAxLjUpKTtcbiAgICBjb25zdCBjaGVmU3F1YXNoID0gTWF0aC5zaW4odGhpcy5jaGVmQm9iICogMikgKiAoY2hlZkJ1c3kgPyAwLjA0IDogMC4wMTUpO1xuICAgIHRoaXMuY2hlZlNwcml0ZS5zZXRTY2FsZSgwLjY0ICogKDEgKyBjaGVmU3F1YXNoKSwgMC42NCAqICgxIC0gY2hlZlNxdWFzaCkpO1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgIC8vIDEuIFVwZGF0ZSBwbGF5ZXIgbW92ZW1lbnQgJiBpbnB1dFxuICAgIHRoaXMudXBkYXRlUGxheWVyKGR0KTtcblxuICAgIC8vIDIuIFVwZGF0ZSBwcmVwIHN0YXRpb25zXG4gICAgdGhpcy51cGRhdGVTdGF0aW9ucyhkdCk7XG5cbiAgICAvLyAzLiBVcGRhdGUgZGF5IHRpbWVyICYgY3VzdG9tZXIgc3Bhd25pbmdcbiAgICBpZiAodGhpcy5kYXlUaW1lTGVmdCA+IDApIHtcbiAgICAgIHRoaXMuZGF5VGltZUxlZnQgPSBNYXRoLm1heCgwLCB0aGlzLmRheVRpbWVMZWZ0IC0gZHQpO1xuICAgICAgdGhpcy5zcGF3blRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMuc3Bhd25UaW1lciA8PSAwKSB7XG4gICAgICAgIGNvbnN0IHNob3VsZFZpcCA9XG4gICAgICAgICAgIXRoaXMudmlwU3Bhd25lZFRvZGF5ICYmXG4gICAgICAgICAgdGhpcy5kYXlUaW1lTGVmdCA8IERBWV9EVVJBVElPTiAqIDAuNjUgJiZcbiAgICAgICAgICB0aGlzLnNlcnZlZFRvZGF5ID49IDI7XG4gICAgICAgIGlmICh0aGlzLnNwYXduQ3VzdG9tZXIoc2hvdWxkVmlwKSkge1xuICAgICAgICAgIGlmIChzaG91bGRWaXApIHRoaXMudmlwU3Bhd25lZFRvZGF5ID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgICAvLyBHb2xkZW4gYmFkZ2VzIHBlcm1hbmVudGx5IGJvb3N0IGN1c3RvbWVyIHRyYWZmaWMgKGZhc3RlciBhcnJpdmFscylcbiAgICAgICAgY29uc3QgdHJhZmZpY0ZhY3RvciA9IE1hdGgubWF4KDAuNDgsIDEgLSB0aGlzLnNhdmUuZ29sZGVuQmFkZ2VzICogMC4wOCAtICh0aGlzLnNhdmUuZGF5IC0gMSkgKiAwLjA1KTtcbiAgICAgICAgdGhpcy5zcGF3blRpbWVyID0gUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDMuMiwgNS4yKSAqIHRyYWZmaWNGYWN0b3I7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNC4gVXBkYXRlIGN1c3RvbWVyc1xuICAgIHRoaXMudXBkYXRlQ3VzdG9tZXJzKGR0KTtcblxuICAgIC8vIDUuIENoZWNrIGRheSBjb21wbGV0aW9uIG9uY2UgY2xvc2luZyB0aW1lIHBhc3NlcyBhbmQgYWxsIHNlYXRlZC9lbnRlcmluZyBjdXN0b21lcnMgYXJlIGRvbmVcbiAgICBpZiAodGhpcy5kYXlUaW1lTGVmdCA8PSAwICYmIHRoaXMuY3VzdG9tZXJzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgdGhpcy5zY3JlZW4gPSAnZGF5X3N1bW1hcnknO1xuICAgICAgcGVyc2lzdFNhdmVEYXRhKHRoaXMuc2F2ZSk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlVcGdyYWRlKCk7XG4gICAgfVxuXG4gICAgdGhpcy51aS5zeW5jKHRoaXMuZ2V0U25hcHNob3QoKSwgREFZX0RVUkFUSU9OLCB0aGlzLmNvaW5zRWFybmVkVG9kYXkpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVQbGF5ZXIoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHNwZWVkID0gMjY1ICogKDEgKyB0aGlzLnNhdmUudXBncmFkZXMud2FpdGVyU3BlZWQgKiAwLjE4KTtcblxuICAgIC8vIEtleWJvYXJkICYgR2FtZXBhZCB2ZWxvY2l0eVxuICAgIGxldCB2eCA9IDA7XG4gICAgbGV0IHZ5ID0gMDtcbiAgICBpZiAodGhpcy5jdXJzb3JzICYmIHRoaXMud2FzZCkge1xuICAgICAgaWYgKHRoaXMuY3Vyc29ycy5sZWZ0LmlzRG93biB8fCB0aGlzLndhc2QuQS5pc0Rvd24pIHZ4IC09IDE7XG4gICAgICBpZiAodGhpcy5jdXJzb3JzLnJpZ2h0LmlzRG93biB8fCB0aGlzLndhc2QuRC5pc0Rvd24pIHZ4ICs9IDE7XG4gICAgICBpZiAodGhpcy5jdXJzb3JzLnVwLmlzRG93biB8fCB0aGlzLndhc2QuVy5pc0Rvd24pIHZ5IC09IDE7XG4gICAgICBpZiAodGhpcy5jdXJzb3JzLmRvd24uaXNEb3duIHx8IHRoaXMud2FzZC5TLmlzRG93bikgdnkgKz0gMTtcblxuICAgICAgaWYgKFBoYXNlci5JbnB1dC5LZXlib2FyZC5KdXN0RG93bih0aGlzLndhc2QuU1BBQ0UpIHx8IFBoYXNlci5JbnB1dC5LZXlib2FyZC5KdXN0RG93bih0aGlzLndhc2QuRSkpIHtcbiAgICAgICAgdGhpcy5pbnRlcmFjdE5lYXJlc3QoKTtcbiAgICAgIH1cbiAgICAgIGlmIChQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuSnVzdERvd24odGhpcy53YXNkLlEpKSB7XG4gICAgICAgIHRoaXMuY2xlYXJUcmF5KCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gSGFyZHdhcmUgZ2FtZXBhZCBzdXBwb3J0XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcyA/IG5hdmlnYXRvci5nZXRHYW1lcGFkcygpIDogW107XG4gICAgY29uc3QgcGFkID0gcGFkc1swXTtcbiAgICBpZiAocGFkKSB7XG4gICAgICBjb25zdCBheCA9IHBhZC5heGVzWzBdID8/IDA7XG4gICAgICBjb25zdCBheSA9IHBhZC5heGVzWzFdID8/IDA7XG4gICAgICBpZiAoTWF0aC5hYnMoYXgpID4gMC4yMikgdnggKz0gYXg7XG4gICAgICBpZiAoTWF0aC5hYnMoYXkpID4gMC4yMikgdnkgKz0gYXk7XG4gICAgICBjb25zdCBhUHJlc3NlZCA9IEJvb2xlYW4ocGFkLmJ1dHRvbnNbMF0/LnByZXNzZWQpO1xuICAgICAgaWYgKGFQcmVzc2VkICYmICF0aGlzLmdhbWVwYWRJbnRlcmFjdExhdGNoKSB7XG4gICAgICAgIHRoaXMuaW50ZXJhY3ROZWFyZXN0KCk7XG4gICAgICB9XG4gICAgICB0aGlzLmdhbWVwYWRJbnRlcmFjdExhdGNoID0gYVByZXNzZWQ7XG4gICAgfVxuXG4gICAgbGV0IG1vdmVkID0gZmFsc2U7XG4gICAgaWYgKE1hdGguYWJzKHZ4KSA+IDAuMDEgfHwgTWF0aC5hYnModnkpID4gMC4wMSkge1xuICAgICAgLy8gTWFudWFsIGNvbnRyb2wgY2FuY2VscyBjbGljay10by1tb3ZlIHRhcmdldFxuICAgICAgdGhpcy50YXJnZXRQb3MgPSBudWxsO1xuICAgICAgdGhpcy5wZW5kaW5nU3RhdGlvbiA9IG51bGw7XG4gICAgICB0aGlzLnBlbmRpbmdUYWJsZSA9IG51bGw7XG4gICAgICBjb25zdCBsZW4gPSBNYXRoLmh5cG90KHZ4LCB2eSk7XG4gICAgICB0aGlzLnBsYXllclggKz0gKHZ4IC8gbGVuKSAqIHNwZWVkICogZHQ7XG4gICAgICB0aGlzLnBsYXllclkgKz0gKHZ5IC8gbGVuKSAqIHNwZWVkICogZHQ7XG4gICAgICBtb3ZlZCA9IHRydWU7XG4gICAgfSBlbHNlIGlmICh0aGlzLnRhcmdldFBvcykge1xuICAgICAgY29uc3QgZHggPSB0aGlzLnRhcmdldFBvcy54IC0gdGhpcy5wbGF5ZXJYO1xuICAgICAgY29uc3QgZHkgPSB0aGlzLnRhcmdldFBvcy55IC0gdGhpcy5wbGF5ZXJZO1xuICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgIGlmIChkaXN0IDw9IHNwZWVkICogZHQgKyA0KSB7XG4gICAgICAgIHRoaXMucGxheWVyWCA9IHRoaXMudGFyZ2V0UG9zLng7XG4gICAgICAgIHRoaXMucGxheWVyWSA9IHRoaXMudGFyZ2V0UG9zLnk7XG4gICAgICAgIHRoaXMudGFyZ2V0UG9zID0gbnVsbDtcbiAgICAgICAgdGhpcy5vbkFycml2ZUF0UGVuZGluZ1RhcmdldCgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5wbGF5ZXJYICs9IChkeCAvIGRpc3QpICogc3BlZWQgKiBkdDtcbiAgICAgICAgdGhpcy5wbGF5ZXJZICs9IChkeSAvIGRpc3QpICogc3BlZWQgKiBkdDtcbiAgICAgICAgbW92ZWQgPSB0cnVlO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMucGxheWVyWCA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMucGxheWVyWCwgODYsIFdPUkxEX1cgLSA4Nik7XG4gICAgdGhpcy5wbGF5ZXJZID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5wbGF5ZXJZLCAyNjYsIFdPUkxEX0ggLSA4Mik7XG5cbiAgICAvLyBTbW9vdGggYm9iYmluZyBhbmltYXRpb24gd2hpbGUgd2Fsa2luZ1xuICAgIGlmIChtb3ZlZCkge1xuICAgICAgdGhpcy5wbGF5ZXJCb2IgKz0gZHQgKiAxNTtcbiAgICAgIGNvbnN0IHNxID0gTWF0aC5zaW4odGhpcy5wbGF5ZXJCb2IpICogMC4wNTtcbiAgICAgIHRoaXMucGxheWVyU3ByaXRlLnNldFNjYWxlKDAuNjQgKiAoMSArIHNxKSwgMC42NCAqICgxIC0gc3EpKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5wbGF5ZXJTcHJpdGUuc2V0U2NhbGUoMC42NCwgMC42NCk7XG4gICAgfVxuICAgIHRoaXMucGxheWVyLnNldFBvc2l0aW9uKHRoaXMucGxheWVyWCwgdGhpcy5wbGF5ZXJZKTtcblxuICAgIC8vIEF1dG8tcGlja3VwIGlmIHN0YW5kaW5nIGJ5IGEgcGVuZGluZyBzdGF0aW9uIHRoYXQganVzdCBiZWNhbWUgcmVhZHlcbiAgICBpZiAodGhpcy5wZW5kaW5nU3RhdGlvbiAmJiAhdGhpcy50YXJnZXRQb3MgJiYgdGhpcy5wZW5kaW5nU3RhdGlvbi5zdGF0ZSA9PT0gJ3JlYWR5Jykge1xuICAgICAgY29uc3QgZGlzdCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4oXG4gICAgICAgIHRoaXMucGxheWVyWCxcbiAgICAgICAgdGhpcy5wbGF5ZXJZLFxuICAgICAgICB0aGlzLnBlbmRpbmdTdGF0aW9uLmludGVyYWN0WCxcbiAgICAgICAgdGhpcy5wZW5kaW5nU3RhdGlvbi5pbnRlcmFjdFlcbiAgICAgICk7XG4gICAgICBpZiAoZGlzdCA8IDQyKSB7XG4gICAgICAgIHRoaXMuaW50ZXJhY3RXaXRoU3RhdGlvbih0aGlzLnBlbmRpbmdTdGF0aW9uKTtcbiAgICAgICAgdGhpcy5wZW5kaW5nU3RhdGlvbiA9IG51bGw7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRm9yZ2l2aW5nIHByb3hpbWl0eSBhdXRvLXNlcnZlIHdoZW4gd2Fsa2luZyByaWdodCBiZXNpZGUgYSBzZWF0ZWQgY3VzdG9tZXIgd2hvc2UgaXRlbSBpcyBvbiB0cmF5XG4gICAgaWYgKHRoaXMudHJheS5sZW5ndGggPiAwKSB7XG4gICAgICBmb3IgKGNvbnN0IHRhYmxlIG9mIHRoaXMudGFibGVzKSB7XG4gICAgICAgIGNvbnN0IGN1c3QgPSB0YWJsZS5jdXN0b21lcjtcbiAgICAgICAgaWYgKCFjdXN0IHx8IGN1c3Quc3RhdGUgIT09ICdzZWF0ZWQnKSBjb250aW51ZTtcbiAgICAgICAgaWYgKCF0aGlzLnRyYXkuaW5jbHVkZXMoY3VzdC5vcmRlcikpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBkaXN0ID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbih0aGlzLnBsYXllclgsIHRoaXMucGxheWVyWSwgdGFibGUueCwgdGFibGUueSk7XG4gICAgICAgIGlmIChkaXN0IDwgNzgpIHtcbiAgICAgICAgICB0aGlzLnNlcnZlQ3VzdG9tZXIodGFibGUsIGN1c3QpO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBvbkFycml2ZUF0UGVuZGluZ1RhcmdldCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wZW5kaW5nU3RhdGlvbikge1xuICAgICAgY29uc3Qgc3QgPSB0aGlzLnBlbmRpbmdTdGF0aW9uO1xuICAgICAgaWYgKHN0LnN0YXRlID09PSAncHJlcHBpbmcnKSB7XG4gICAgICAgIC8vIFN0YXkgcGVuZGluZyB1bnRpbCByZWFkeSBzbyB3YWl0ZXIgcGlja3MgaXQgdXAgYXV0b21hdGljYWxseSFcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgdGhpcy5pbnRlcmFjdFdpdGhTdGF0aW9uKHN0KTtcbiAgICAgIGlmICgoc3Quc3RhdGUgYXMgU3RhdGlvbkVudGl0eVsnc3RhdGUnXSkgIT09ICdwcmVwcGluZycpIHtcbiAgICAgICAgdGhpcy5wZW5kaW5nU3RhdGlvbiA9IG51bGw7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLnBlbmRpbmdUYWJsZSkge1xuICAgICAgY29uc3QgdGIgPSB0aGlzLnBlbmRpbmdUYWJsZTtcbiAgICAgIHRoaXMucGVuZGluZ1RhYmxlID0gbnVsbDtcbiAgICAgIHRoaXMuaW50ZXJhY3RXaXRoVGFibGUodGIpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaW50ZXJhY3ROZWFyZXN0KCk6IHZvaWQge1xuICAgIGxldCBiZXN0RGlzdCA9IDExMDtcbiAgICBsZXQgYmVzdFN0YXRpb246IFN0YXRpb25FbnRpdHkgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgYmVzdFRhYmxlOiBUYWJsZUVudGl0eSB8IG51bGwgPSBudWxsO1xuXG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc3RhdGlvbnMpIHtcbiAgICAgIGNvbnN0IGQgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHRoaXMucGxheWVyWCwgdGhpcy5wbGF5ZXJZLCBzLmludGVyYWN0WCwgcy5pbnRlcmFjdFkpO1xuICAgICAgaWYgKGQgPCBiZXN0RGlzdCkge1xuICAgICAgICBiZXN0RGlzdCA9IGQ7XG4gICAgICAgIGJlc3RTdGF0aW9uID0gcztcbiAgICAgICAgYmVzdFRhYmxlID0gbnVsbDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IHQgb2YgdGhpcy50YWJsZXMpIHtcbiAgICAgIGlmICghdC51bmxvY2tlZCB8fCAhdC5jdXN0b21lciB8fCB0LmN1c3RvbWVyLnN0YXRlICE9PSAnc2VhdGVkJykgY29udGludWU7XG4gICAgICBjb25zdCBkID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbih0aGlzLnBsYXllclgsIHRoaXMucGxheWVyWSwgdC54LCB0LnkpO1xuICAgICAgaWYgKGQgPCBiZXN0RGlzdCkge1xuICAgICAgICBiZXN0RGlzdCA9IGQ7XG4gICAgICAgIGJlc3RUYWJsZSA9IHQ7XG4gICAgICAgIGJlc3RTdGF0aW9uID0gbnVsbDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoYmVzdFN0YXRpb24pIHRoaXMuaW50ZXJhY3RXaXRoU3RhdGlvbihiZXN0U3RhdGlvbik7XG4gICAgZWxzZSBpZiAoYmVzdFRhYmxlKSB0aGlzLmludGVyYWN0V2l0aFRhYmxlKGJlc3RUYWJsZSk7XG4gIH1cblxuICBwcml2YXRlIGludGVyYWN0V2l0aFN0YXRpb24oc3RhdGlvbjogU3RhdGlvbkVudGl0eSk6IHZvaWQge1xuICAgIGlmIChzdGF0aW9uLmtpbmQgPT09ICdiaW4nKSB7XG4gICAgICB0aGlzLmNsZWFyVHJheSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoIXN0YXRpb24uaXRlbUlkKSByZXR1cm47XG5cbiAgICBpZiAoc3RhdGlvbi5zdGF0ZSA9PT0gJ2lkbGUnKSB7XG4gICAgICBjb25zdCBkZWYgPSBNRU5VX0lURU1TW3N0YXRpb24uaXRlbUlkXTtcbiAgICAgIGNvbnN0IHNwZWVkTXVsdCA9IE1hdGgubWF4KDAuMzIsIDEgLSB0aGlzLnNhdmUudXBncmFkZXMucHJlcFNwZWVkICogMC4yKTtcbiAgICAgIHN0YXRpb24ucHJlcER1cmF0aW9uID0gTWF0aC5tYXgoMC41NSwgZGVmLmJhc2VQcmVwVGltZSAqIHNwZWVkTXVsdCk7XG4gICAgICBzdGF0aW9uLnByZXBUaW1lciA9IDA7XG4gICAgICBzdGF0aW9uLnN0YXRlID0gJ3ByZXBwaW5nJztcbiAgICAgIHRoaXMuYXVkaW8ucGxheVByZXBTdGFydCgpO1xuICAgICAgdGhpcy5zcGF3blN0ZWFtUHVmZihzdGF0aW9uLngsIHN0YXRpb24ueSAtIDE2LCAwLjcpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogc3RhdGlvbi5zcHJpdGUsXG4gICAgICAgIHNjYWxlWDogc3RhdGlvbi5zcHJpdGUuc2NhbGVYICogMS4xLFxuICAgICAgICBzY2FsZVk6IHN0YXRpb24uc3ByaXRlLnNjYWxlWSAqIDAuOTIsXG4gICAgICAgIHlveW86IHRydWUsXG4gICAgICAgIGR1cmF0aW9uOiAxMjAsXG4gICAgICB9KTtcbiAgICB9IGVsc2UgaWYgKHN0YXRpb24uc3RhdGUgPT09ICdyZWFkeScpIHtcbiAgICAgIGlmICh0aGlzLnRyYXkubGVuZ3RoID49IE1BWF9UUkFZKSB7XG4gICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQodGhpcy5wbGF5ZXJYLCB0aGlzLnBsYXllclkgLSAzOCwgJ1RyYXkgRnVsbCEnLCAnI0UwNUE1QScpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICB0aGlzLnRyYXkucHVzaChzdGF0aW9uLml0ZW1JZCk7XG4gICAgICBzdGF0aW9uLnN0YXRlID0gJ2lkbGUnO1xuICAgICAgaWYgKHN0YXRpb24ucmVhZHlJY29uKSB7XG4gICAgICAgIHN0YXRpb24ucmVhZHlJY29uLmRlc3Ryb3koKTtcbiAgICAgICAgc3RhdGlvbi5yZWFkeUljb24gPSB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICBzdGF0aW9uLnByb2dyZXNzR2Z4LmNsZWFyKCk7XG4gICAgICB0aGlzLnJlZnJlc2hUcmF5VmlzdWFscygpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q3VwQ2xpbmsoKTtcbiAgICAgIHRoaXMudWkuc3luYyh0aGlzLmdldFNuYXBzaG90KCksIERBWV9EVVJBVElPTiwgdGhpcy5jb2luc0Vhcm5lZFRvZGF5KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGludGVyYWN0V2l0aFRhYmxlKHRhYmxlOiBUYWJsZUVudGl0eSk6IHZvaWQge1xuICAgIGNvbnN0IGN1c3QgPSB0YWJsZS5jdXN0b21lcjtcbiAgICBpZiAoIWN1c3QgfHwgY3VzdC5zdGF0ZSAhPT0gJ3NlYXRlZCcpIHJldHVybjtcbiAgICBpZiAodGhpcy50cmF5LmluY2x1ZGVzKGN1c3Qub3JkZXIpKSB7XG4gICAgICB0aGlzLnNlcnZlQ3VzdG9tZXIodGFibGUsIGN1c3QpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBuZWVkZWQgPSBNRU5VX0lURU1TW2N1c3Qub3JkZXJdLnNob3J0TGFiZWw7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHRhYmxlLngsIHRhYmxlLnkgLSA0NiwgYE5lZWRzICR7bmVlZGVkfSFgLCAnI0Q5NkI0MycpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2VydmVDdXN0b21lcih0YWJsZTogVGFibGVFbnRpdHksIGN1c3Q6IEN1c3RvbWVyRW50aXR5KTogdm9pZCB7XG4gICAgY29uc3QgaWR4ID0gdGhpcy50cmF5LmluZGV4T2YoY3VzdC5vcmRlcik7XG4gICAgaWYgKGlkeCA9PT0gLTEpIHJldHVybjtcbiAgICB0aGlzLnRyYXkuc3BsaWNlKGlkeCwgMSk7XG4gICAgdGhpcy5yZWZyZXNoVHJheVZpc3VhbHMoKTtcblxuICAgIGNvbnN0IGl0ZW1EZWYgPSBNRU5VX0lURU1TW2N1c3Qub3JkZXJdO1xuICAgIGNvbnN0IHBhdGllbmNlUmF0aW8gPSBQaGFzZXIuTWF0aC5DbGFtcChjdXN0LnBhdGllbmNlIC8gY3VzdC5tYXhQYXRpZW5jZSwgMCwgMSk7XG4gICAgY29uc3QgdGlwVXBncmFkZU11bHQgPSAxICsgdGhpcy5zYXZlLnVwZ3JhZGVzLnRpcHMgKiAwLjI1ICsgdGhpcy5zYXZlLmdvbGRlbkJhZGdlcyAqIDAuMTtcbiAgICBjb25zdCBzcGVlZFRpcCA9IE1hdGgucm91bmQoaXRlbURlZi5iYXNlUHJpY2UgKiAwLjUgKiBwYXRpZW5jZVJhdGlvKTtcbiAgICBsZXQgcGF5b3V0ID0gTWF0aC5yb3VuZCgoaXRlbURlZi5iYXNlUHJpY2UgKyBzcGVlZFRpcCkgKiB0aXBVcGdyYWRlTXVsdCk7XG5cbiAgICBpZiAoY3VzdC5pc1ZpcCkge1xuICAgICAgcGF5b3V0ICo9IDM7XG4gICAgICB0aGlzLnNhdmUuZ29sZGVuQmFkZ2VzICs9IDE7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlVcGdyYWRlKCk7XG4gICAgICB0aGlzLnNwYXduR29sZGVuU3BhcmtsZXModGFibGUueCwgdGFibGUueSwgMTQpO1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dCh0YWJsZS54LCB0YWJsZS55IC0gNTQsIGArJHtwYXlvdXR9IENvaW5zIFx1MjAyMiBHb2xkZW4gQmFkZ2UhYCwgJyNEOThFMDQnKTtcbiAgICAgIGNvbnN0IGJhZGdlUG9wID0gdGhpcy5hZGQuaW1hZ2UodGFibGUueCwgdGFibGUueSAtIDI2LCAnZnhfYmFkZ2UnKS5zZXRTY2FsZSgwLjY1KS5zZXREZXB0aCgzMik7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBiYWRnZVBvcCxcbiAgICAgICAgeTogdGFibGUueSAtIDg4LFxuICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgc2NhbGU6IDEuMDUsXG4gICAgICAgIGR1cmF0aW9uOiAxMTAwLFxuICAgICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IGJhZGdlUG9wLmRlc3Ryb3koKSxcbiAgICAgIH0pO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTdGVhbVB1ZmYoKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNvaW5DaGltZSgpO1xuICAgICAgdGhpcy5zcGF3bkdvbGRlblNwYXJrbGVzKHRhYmxlLngsIHRhYmxlLnksIDgpO1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dCh0YWJsZS54LCB0YWJsZS55IC0gNDQsIGArJHtwYXlvdXR9IENvaW5zYCwgJyMzQzhBNUUnKTtcbiAgICB9XG5cbiAgICB0aGlzLnNwYXduU3RlYW1QdWZmKHRhYmxlLngsIHRhYmxlLnkgLSAxMiwgMC45KTtcbiAgICB0aGlzLnNhdmUuY29pbnMgKz0gcGF5b3V0O1xuICAgIHRoaXMuc2F2ZS50b3RhbFNlcnZlZCArPSAxO1xuICAgIHRoaXMuc2NvcmUgKz0gcGF5b3V0O1xuICAgIHRoaXMuc2VydmVkVG9kYXkgKz0gMTtcbiAgICB0aGlzLmNvaW5zRWFybmVkVG9kYXkgKz0gcGF5b3V0O1xuICAgIHBlcnNpc3RTYXZlRGF0YSh0aGlzLnNhdmUpO1xuXG4gICAgLy8gUGxhY2Ugc2VydmVkIGZvb2QvZHJpbmsgb24gdGhlIHRhYmxlIHdoaWxlIGN1c3RvbWVyIGVuam95cyBpdFxuICAgIGlmICh0YWJsZS5zZXJ2ZWRQcm9wKSB0YWJsZS5zZXJ2ZWRQcm9wLmRlc3Ryb3koKTtcbiAgICB0YWJsZS5zZXJ2ZWRQcm9wID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSh0YWJsZS54LCB0YWJsZS55IC0gNCwgaXRlbURlZi50ZXh0dXJlS2V5KVxuICAgICAgLnNldFNjYWxlKDAuNTQpXG4gICAgICAuc2V0RGVwdGgoMTQpO1xuXG4gICAgY3VzdC5zdGF0ZSA9ICdlYXRpbmcnO1xuICAgIGN1c3QuZWF0VGltZXIgPSAyLjI7XG4gICAgY3VzdC5idWJibGVDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICB0aGlzLnVpLnN5bmModGhpcy5nZXRTbmFwc2hvdCgpLCBEQVlfRFVSQVRJT04sIHRoaXMuY29pbnNFYXJuZWRUb2RheSk7XG4gIH1cblxuICBwcml2YXRlIGNsZWFyVHJheSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy50cmF5Lmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuICAgIHRoaXMudHJheSA9IFtdO1xuICAgIHRoaXMucmVmcmVzaFRyYXlWaXN1YWxzKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5UHJlcFN0YXJ0KCk7XG4gICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dCh0aGlzLnBsYXllclgsIHRoaXMucGxheWVyWSAtIDM0LCAnQ2xlYXJlZCcsICcjOEM1ODNBJyk7XG4gICAgdGhpcy51aS5zeW5jKHRoaXMuZ2V0U25hcHNob3QoKSwgREFZX0RVUkFUSU9OLCB0aGlzLmNvaW5zRWFybmVkVG9kYXkpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoVHJheVZpc3VhbHMoKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBNQVhfVFJBWTsgaSsrKSB7XG4gICAgICBjb25zdCBpdGVtID0gdGhpcy50cmF5W2ldO1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLnRyYXlTcHJpdGVzW2ldO1xuICAgICAgaWYgKGl0ZW0pIHtcbiAgICAgICAgc3Auc2V0VGV4dHVyZShNRU5VX0lURU1TW2l0ZW1dLnRleHR1cmVLZXkpLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzcC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVN0YXRpb25zKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zdGF0aW9ucykge1xuICAgICAgaWYgKHMuc3RhdGUgIT09ICdwcmVwcGluZycgfHwgIXMuaXRlbUlkKSBjb250aW51ZTtcbiAgICAgIHMucHJlcFRpbWVyICs9IGR0O1xuICAgICAgY29uc3QgcmF0aW8gPSBQaGFzZXIuTWF0aC5DbGFtcChzLnByZXBUaW1lciAvIHMucHJlcER1cmF0aW9uLCAwLCAxKTtcblxuICAgICAgcy5wcm9ncmVzc0dmeC5jbGVhcigpO1xuICAgICAgLy8gQ2lyY3VsYXIgcHJvZ3Jlc3MgYmFkZ2UgYWJvdmUgc3RhdGlvblxuICAgICAgcy5wcm9ncmVzc0dmeC5maWxsU3R5bGUoMHhmZmY3ZWIsIDAuOTYpO1xuICAgICAgcy5wcm9ncmVzc0dmeC5maWxsQ2lyY2xlKHMueCwgcy55IC0gMzQsIDE2KTtcbiAgICAgIHMucHJvZ3Jlc3NHZngubGluZVN0eWxlKDMsIDB4NWMzNjIxLCAxKTtcbiAgICAgIHMucHJvZ3Jlc3NHZnguc3Ryb2tlQ2lyY2xlKHMueCwgcy55IC0gMzQsIDE2KTtcbiAgICAgIHMucHJvZ3Jlc3NHZngubGluZVN0eWxlKDQsIDB4NWZhNjdlLCAxKTtcbiAgICAgIHMucHJvZ3Jlc3NHZnguYmVnaW5QYXRoKCk7XG4gICAgICBzLnByb2dyZXNzR2Z4LmFyYyhcbiAgICAgICAgcy54LFxuICAgICAgICBzLnkgLSAzNCxcbiAgICAgICAgMTEsXG4gICAgICAgIC1NYXRoLlBJIC8gMixcbiAgICAgICAgLU1hdGguUEkgLyAyICsgTWF0aC5QSSAqIDIgKiByYXRpbyxcbiAgICAgICAgZmFsc2VcbiAgICAgICk7XG4gICAgICBzLnByb2dyZXNzR2Z4LnN0cm9rZVBhdGgoKTtcblxuICAgICAgaWYgKHJhdGlvID49IDEpIHtcbiAgICAgICAgcy5zdGF0ZSA9ICdyZWFkeSc7XG4gICAgICAgIHMucHJvZ3Jlc3NHZnguY2xlYXIoKTtcbiAgICAgICAgY29uc3QgaXRlbURlZiA9IE1FTlVfSVRFTVNbcy5pdGVtSWRdO1xuICAgICAgICBzLnJlYWR5SWNvbiA9IHRoaXMuYWRkXG4gICAgICAgICAgLmltYWdlKHMueCwgcy55IC0gMzQsIGl0ZW1EZWYudGV4dHVyZUtleSlcbiAgICAgICAgICAuc2V0U2NhbGUoMC41OClcbiAgICAgICAgICAuc2V0RGVwdGgoMjMpO1xuICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgIHRhcmdldHM6IHMucmVhZHlJY29uLFxuICAgICAgICAgIHk6IHMueSAtIDQwLFxuICAgICAgICAgIHlveW86IHRydWUsXG4gICAgICAgICAgcmVwZWF0OiAtMSxcbiAgICAgICAgICBkdXJhdGlvbjogNDYwLFxuICAgICAgICAgIGVhc2U6ICdTaW5lLmVhc2VJbk91dCcsXG4gICAgICAgIH0pO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlPcmRlclJlYWR5KCk7XG4gICAgICAgIHRoaXMuc3Bhd25TdGVhbVB1ZmYocy54LCBzLnkgLSAyNiwgMC44NSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkN1c3RvbWVyKGlzVmlwID0gZmFsc2UpOiBib29sZWFuIHtcbiAgICBjb25zdCBmcmVlVGFibGVzID0gdGhpcy50YWJsZXMuZmlsdGVyKCh0KSA9PiB0LnVubG9ja2VkICYmIHQuY3VzdG9tZXIgPT09IG51bGwpO1xuICAgIGlmIChmcmVlVGFibGVzLmxlbmd0aCA9PT0gMCkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IHRhYmxlID0gUGhhc2VyLlV0aWxzLkFycmF5LkdldFJhbmRvbShmcmVlVGFibGVzKTtcblxuICAgIGNvbnN0IGl0ZW1JZHM6IE1lbnVJdGVtSWRbXSA9IFsnbGF0dGUnLCAnaWNlZF9kcmluaycsICdjcm9pc3NhbnQnLCAnc2FuZHdpY2gnXTtcbiAgICBjb25zdCBvcmRlciA9IFBoYXNlci5VdGlscy5BcnJheS5HZXRSYW5kb20oaXRlbUlkcyk7XG4gICAgY29uc3QgdGV4dHVyZUtleSA9IGlzVmlwXG4gICAgICA/ICdjaGFyX3ZpcCdcbiAgICAgIDogYGNoYXJfcGF0cm9uXyR7UGhhc2VyLk1hdGguQmV0d2VlbigwLCA1KX1gO1xuXG4gICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSg1MjAsIDU2MCwgdGV4dHVyZUtleSlcbiAgICAgIC5zZXRTY2FsZShpc1ZpcCA/IDAuNjggOiAwLjYyKVxuICAgICAgLnNldERlcHRoKDE1KTtcblxuICAgIC8vIE9yZGVyIEJ1YmJsZSAoaGlkZGVuIHVudGlsIHNlYXRlZClcbiAgICBjb25zdCBidWJibGVDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIodGFibGUueCAtIDU0LCB0YWJsZS55IC0gNTQpLnNldERlcHRoKDI1KS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICBjb25zdCBidWJibGVCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgYnViYmxlQmcuZmlsbFN0eWxlKGlzVmlwID8gMHhmZmYzY2MgOiAweGZmZmRmOSwgMSk7XG4gICAgYnViYmxlQmcubGluZVN0eWxlKDMuNSwgaXNWaXAgPyAweGM5OGUxZCA6IDB4NWMzNjIxLCAxKTtcbiAgICBidWJibGVCZy5maWxsUm91bmRlZFJlY3QoLTI4LCAtMjgsIDU2LCA2MiwgMTQpO1xuICAgIGJ1YmJsZUJnLnN0cm9rZVJvdW5kZWRSZWN0KC0yOCwgLTI4LCA1NiwgNjIsIDE0KTtcblxuICAgIGNvbnN0IG9yZGVySWNvbiA9IHRoaXMuYWRkLmltYWdlKDAsIC02LCBNRU5VX0lURU1TW29yZGVyXS50ZXh0dXJlS2V5KS5zZXRTY2FsZSgwLjU2KTtcbiAgICBjb25zdCBwYXRpZW5jZUJhckJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBwYXRpZW5jZUJhckJnLmZpbGxTdHlsZSgweGUyY2JiMiwgMSk7XG4gICAgcGF0aWVuY2VCYXJCZy5maWxsUm91bmRlZFJlY3QoLTIwLCAyMCwgNDAsIDgsIDQpO1xuICAgIGNvbnN0IHBhdGllbmNlQmFyRmlsbCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICBidWJibGVDb250YWluZXIuYWRkKFtidWJibGVCZywgb3JkZXJJY29uLCBwYXRpZW5jZUJhckJnLCBwYXRpZW5jZUJhckZpbGxdKTtcblxuICAgIGlmIChpc1ZpcCkge1xuICAgICAgY29uc3QgdmlwVGFnID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgLTM0LCAnVklQJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdcIkxpbGl0YSBPbmVcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgICBjb2xvcjogJyMzQjIzMTYnLFxuICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogJyNGNEI5NDInLFxuICAgICAgICAgIHBhZGRpbmc6IHsgeDogNSwgeTogMSB9LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgICBidWJibGVDb250YWluZXIuYWRkKHZpcFRhZyk7XG4gICAgfVxuXG4gICAgY29uc3QgbWF4UGF0aWVuY2UgPSBpc1ZpcCA/IDIwIDogTWF0aC5tYXgoMjIsIDMwIC0gKHRoaXMuc2F2ZS5kYXkgLSAxKSAqIDEuMik7XG4gICAgY29uc3QgY3VzdG9tZXI6IEN1c3RvbWVyRW50aXR5ID0ge1xuICAgICAgaWQ6IHRoaXMubmV4dEN1c3RvbWVySWQrKyxcbiAgICAgIGlzVmlwLFxuICAgICAgdGFibGVJbmRleDogdGFibGUuaW5kZXgsXG4gICAgICBvcmRlcixcbiAgICAgIHN0YXRlOiAnZW50ZXJpbmcnLFxuICAgICAgeDogNTIwLFxuICAgICAgeTogNTYwLFxuICAgICAgcGF0aWVuY2U6IG1heFBhdGllbmNlLFxuICAgICAgbWF4UGF0aWVuY2UsXG4gICAgICBhbGVydGVkTG93OiBmYWxzZSxcbiAgICAgIGVhdFRpbWVyOiAwLFxuICAgICAgc3ByaXRlLFxuICAgICAgYnViYmxlQ29udGFpbmVyLFxuICAgICAgcGF0aWVuY2VCYXJCZyxcbiAgICAgIHBhdGllbmNlQmFyRmlsbCxcbiAgICAgIGJvYlBoYXNlOiAwLFxuICAgIH07XG5cbiAgICB0YWJsZS5jdXN0b21lciA9IGN1c3RvbWVyO1xuICAgIHRoaXMuY3VzdG9tZXJzLnB1c2goY3VzdG9tZXIpO1xuICAgIHRoaXMuYXVkaW8ucGxheURvb3JCZWxsKGlzVmlwKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQ3VzdG9tZXJzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB3YWxrU3BlZWQgPSAxNDU7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuY3VzdG9tZXJzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBjID0gdGhpcy5jdXN0b21lcnNbaV07XG4gICAgICBjb25zdCB0YWJsZSA9IHRoaXMudGFibGVzW2MudGFibGVJbmRleF07XG4gICAgICBjb25zdCBzZWF0WCA9IHRhYmxlLnggLSA1NDtcbiAgICAgIGNvbnN0IHNlYXRZID0gdGFibGUueTtcblxuICAgICAgaWYgKGMuc3RhdGUgPT09ICdlbnRlcmluZycpIHtcbiAgICAgICAgY29uc3QgZHggPSBzZWF0WCAtIGMueDtcbiAgICAgICAgY29uc3QgZHkgPSBzZWF0WSAtIGMueTtcbiAgICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgICAgY29uc3QgYmFzZVNjYWxlID0gYy5pc1ZpcCA/IDAuNjggOiAwLjYyO1xuICAgICAgICBpZiAoZGlzdCA8PSB3YWxrU3BlZWQgKiBkdCArIDMpIHtcbiAgICAgICAgICBjLnggPSBzZWF0WDtcbiAgICAgICAgICBjLnkgPSBzZWF0WTtcbiAgICAgICAgICBjLnN0YXRlID0gJ3NlYXRlZCc7XG4gICAgICAgICAgYy5zcHJpdGUuc2V0U2NhbGUoYmFzZVNjYWxlLCBiYXNlU2NhbGUpO1xuICAgICAgICAgIGMuYnViYmxlQ29udGFpbmVyLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgYy54ICs9IChkeCAvIGRpc3QpICogd2Fsa1NwZWVkICogZHQ7XG4gICAgICAgICAgYy55ICs9IChkeSAvIGRpc3QpICogd2Fsa1NwZWVkICogZHQ7XG4gICAgICAgICAgYy5ib2JQaGFzZSArPSBkdCAqIDExO1xuICAgICAgICAgIGNvbnN0IHNxID0gTWF0aC5zaW4oYy5ib2JQaGFzZSkgKiAwLjA0NTtcbiAgICAgICAgICBjLnNwcml0ZS5zZXRTY2FsZShiYXNlU2NhbGUgKiAoMSArIHNxKSwgYmFzZVNjYWxlICogKDEgLSBzcSkpO1xuICAgICAgICB9XG4gICAgICAgIGMuc3ByaXRlLnNldFBvc2l0aW9uKGMueCwgYy55KTtcbiAgICAgIH0gZWxzZSBpZiAoYy5zdGF0ZSA9PT0gJ3NlYXRlZCcpIHtcbiAgICAgICAgYy5wYXRpZW5jZSAtPSBkdDtcbiAgICAgICAgY29uc3QgcmF0aW8gPSBQaGFzZXIuTWF0aC5DbGFtcChjLnBhdGllbmNlIC8gYy5tYXhQYXRpZW5jZSwgMCwgMSk7XG5cbiAgICAgICAgLy8gRHJhdyBzbW9vdGggY29sb3VyLWNvZGVkIHBhdGllbmNlIGJhclxuICAgICAgICBjLnBhdGllbmNlQmFyRmlsbC5jbGVhcigpO1xuICAgICAgICBjb25zdCBiYXJDb2wgPSByYXRpbyA+IDAuNSA/IDB4NWZhNjdlIDogcmF0aW8gPiAwLjI1ID8gMHhmNGI5NDIgOiAweGUwNWE1YTtcbiAgICAgICAgYy5wYXRpZW5jZUJhckZpbGwuZmlsbFN0eWxlKGJhckNvbCwgMSk7XG4gICAgICAgIGMucGF0aWVuY2VCYXJGaWxsLmZpbGxSb3VuZGVkUmVjdCgtMjAsIDIwLCBNYXRoLm1heCg0LCA0MCAqIHJhdGlvKSwgOCwgNCk7XG5cbiAgICAgICAgaWYgKHJhdGlvIDwgMC4yNSAmJiAhYy5hbGVydGVkTG93KSB7XG4gICAgICAgICAgYy5hbGVydGVkTG93ID0gdHJ1ZTtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlMb3dQYXRpZW5jZSgpO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKHJhdGlvIDwgMC4yNSkge1xuICAgICAgICAgIGMuYnViYmxlQ29udGFpbmVyLnNldFgoc2VhdFggKyBNYXRoLnNpbih0aGlzLnRpbWUubm93ICogMC4wMykgKiAyLjUpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGMuYnViYmxlQ29udGFpbmVyLnNldFgoc2VhdFgpO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKGMucGF0aWVuY2UgPD0gMCkge1xuICAgICAgICAgIC8vIEN1c3RvbWVyIGxlYXZlcyBmcnVzdHJhdGVkIVxuICAgICAgICAgIGMuc3RhdGUgPSAnbGVhdmluZyc7XG4gICAgICAgICAgYy5idWJibGVDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgICAgdGFibGUuY3VzdG9tZXIgPSBudWxsO1xuICAgICAgICAgIHRoaXMubGl2ZXMgPSBNYXRoLm1heCgwLCB0aGlzLmxpdmVzIC0gMSk7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5Q3VzdG9tZXJBbmdyeSgpO1xuICAgICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQodGFibGUueCwgdGFibGUueSAtIDQyLCBjLmlzVmlwID8gJ1ZJUCBMZWZ0IScgOiAnVG9vIFNsb3chJywgJyNFMDVBNUEnKTtcblxuICAgICAgICAgIGlmICh0aGlzLmxpdmVzIDw9IDApIHtcbiAgICAgICAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgICAgICAgIHBlcnNpc3RTYXZlRGF0YSh0aGlzLnNhdmUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChjLnN0YXRlID09PSAnZWF0aW5nJykge1xuICAgICAgICBjLmVhdFRpbWVyIC09IGR0O1xuICAgICAgICBpZiAoYy5lYXRUaW1lciA8PSAwKSB7XG4gICAgICAgICAgYy5zdGF0ZSA9ICdsZWF2aW5nJztcbiAgICAgICAgICB0YWJsZS5jdXN0b21lciA9IG51bGw7XG4gICAgICAgICAgaWYgKHRhYmxlLnNlcnZlZFByb3ApIHtcbiAgICAgICAgICAgIHRhYmxlLnNlcnZlZFByb3AuZGVzdHJveSgpO1xuICAgICAgICAgICAgdGFibGUuc2VydmVkUHJvcCA9IHVuZGVmaW5lZDtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYy5zdGF0ZSA9PT0gJ2xlYXZpbmcnKSB7XG4gICAgICAgIGNvbnN0IGV4aXRYID0gNTIwO1xuICAgICAgICBjb25zdCBleGl0WSA9IDU3NjtcbiAgICAgICAgY29uc3QgZHggPSBleGl0WCAtIGMueDtcbiAgICAgICAgY29uc3QgZHkgPSBleGl0WSAtIGMueTtcbiAgICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgICAgaWYgKGRpc3QgPD0gd2Fsa1NwZWVkICogZHQgKyA1KSB7XG4gICAgICAgICAgYy5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgICAgIGMuYnViYmxlQ29udGFpbmVyLmRlc3Ryb3koKTtcbiAgICAgICAgICB0aGlzLmN1c3RvbWVycy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgYy54ICs9IChkeCAvIGRpc3QpICogd2Fsa1NwZWVkICogZHQ7XG4gICAgICAgICAgYy55ICs9IChkeSAvIGRpc3QpICogd2Fsa1NwZWVkICogZHQ7XG4gICAgICAgICAgYy5ib2JQaGFzZSArPSBkdCAqIDExO1xuICAgICAgICAgIGNvbnN0IGJhc2VTY2FsZSA9IGMuaXNWaXAgPyAwLjY4IDogMC42MjtcbiAgICAgICAgICBjb25zdCBzcSA9IE1hdGguc2luKGMuYm9iUGhhc2UpICogMC4wNDU7XG4gICAgICAgICAgYy5zcHJpdGUuc2V0UG9zaXRpb24oYy54LCBjLnkpO1xuICAgICAgICAgIGMuc3ByaXRlLnNldFNjYWxlKGJhc2VTY2FsZSAqICgxICsgc3EpLCBiYXNlU2NhbGUgKiAoMSAtIHNxKSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduR29sZGVuU3BhcmtsZXMoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gKE1hdGguUEkgKiAyICogaSkgLyBjb3VudCArIFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtMC4yNSwgMC4yNSk7XG4gICAgICBjb25zdCBkaXN0ID0gUGhhc2VyLk1hdGguQmV0d2VlbigyNCwgNTgpO1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLmFkZC5pbWFnZSh4LCB5LCAnZnhfc3BhcmtsZScpLnNldFNjYWxlKFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLjI4LCAwLjUpKS5zZXREZXB0aCgzMCk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBzcCxcbiAgICAgICAgeDogeCArIE1hdGguY29zKGFuZ2xlKSAqIGRpc3QsXG4gICAgICAgIHk6IHkgKyBNYXRoLnNpbihhbmdsZSkgKiBkaXN0IC0gMTQsXG4gICAgICAgIGFscGhhOiAwLFxuICAgICAgICBzY2FsZTogMC4xLFxuICAgICAgICBhbmdsZTogUGhhc2VyLk1hdGguQmV0d2VlbigtOTAsIDkwKSxcbiAgICAgICAgZHVyYXRpb246IFBoYXNlci5NYXRoLkJldHdlZW4oNDIwLCA2ODApLFxuICAgICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHNwLmRlc3Ryb3koKSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25TdGVhbVB1ZmYoeDogbnVtYmVyLCB5OiBudW1iZXIsIHNjYWxlID0gMC42KTogdm9pZCB7XG4gICAgY29uc3QgcHVmZiA9IHRoaXMuYWRkLmltYWdlKHgsIHksICdmeF9zdGVhbScpLnNldFNjYWxlKHNjYWxlICogMC41KS5zZXRBbHBoYSgwLjc1KS5zZXREZXB0aCgyNik7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHB1ZmYsXG4gICAgICB5OiB5IC0gMzQsXG4gICAgICB4OiB4ICsgUGhhc2VyLk1hdGguQmV0d2VlbigtMTAsIDEwKSxcbiAgICAgIHNjYWxlOiBzY2FsZSAqIDEuMSxcbiAgICAgIGFscGhhOiAwLFxuICAgICAgZHVyYXRpb246IDcyMCxcbiAgICAgIGVhc2U6ICdTaW5lLmVhc2VPdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4gcHVmZi5kZXN0cm95KCksXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduRmxvYXRpbmdUZXh0KHg6IG51bWJlciwgeTogbnVtYmVyLCBtc2c6IHN0cmluZywgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh4LCB5LCBtc2csIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiTGlsaXRhIE9uZVwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxOXB4JyxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIHN0cm9rZTogJyNGRkY3RUInLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDUsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMzUpO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHR4dCxcbiAgICAgIHk6IHkgLSA0MixcbiAgICAgIGFscGhhOiAwLFxuICAgICAgZHVyYXRpb246IDk1MCxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHR4dC5kZXN0cm95KCksXG4gICAgfSk7XG4gIH1cbn1cbiIsICIvKipcbiAqIFByb2NlZHVyYWwgV2ViIEF1ZGlvIHN5bnRoZXNpemVyIGZvciBCdXN0bGluZyBCcmV3IENhZmU6XG4gKiAtIFdhcm0gYm9zc2Etbm92YSBjYWZlIGJhY2tncm91bmQgbG9vcCAocmhvZGVzIGNob3JkcywgdXByaWdodCBiYXNzLCBzb2Z0IHNoYWtlcilcbiAqIC0gQ3Jpc3AgY2FmZSBTRlg6IHN0ZWFtIHB1ZmYsIGN1cCBjbGluaywgY29pbiBjaGltZSwgZG9vciBiZWxsLCBWSVAgZmFuZmFyZSwgcHJlcCB0YXAsIHJlYWR5IGRpbmcsIGxvdy1wYXRpZW5jZSBhbGVydCwgYW5ncnkgbGVhdmUsIHVwZ3JhZGUgY2hpbWVcbiAqL1xuZXhwb3J0IGNsYXNzIENhZmVBdWRpbyB7XG4gIHByaXZhdGUgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBtdXRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVRpbWVyOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzdGVwID0gMDtcbiAgcHJpdmF0ZSB1bmxvY2tlZCA9IGZhbHNlO1xuXG4gIHB1YmxpYyB1bmxvY2soKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudW5sb2NrZWQgJiYgdGhpcy5jdHgpIHtcbiAgICAgIGlmICh0aGlzLmN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgdGhpcy5jdHgucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0cnkge1xuICAgICAgY29uc3QgQXVkaW9DdHggPSB3aW5kb3cuQXVkaW9Db250ZXh0IHx8ICh3aW5kb3cgYXMgdW5rbm93biBhcyB7IHdlYmtpdEF1ZGlvQ29udGV4dDogdHlwZW9mIEF1ZGlvQ29udGV4dCB9KS53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICBpZiAoIUF1ZGlvQ3R4KSByZXR1cm47XG4gICAgICB0aGlzLmN0eCA9IG5ldyBBdWRpb0N0eCgpO1xuICAgICAgdGhpcy5tYXN0ZXJHYWluID0gdGhpcy5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgdGhpcy5tYXN0ZXJHYWluLmdhaW4udmFsdWUgPSB0aGlzLm11dGVkID8gMCA6IDAuNztcbiAgICAgIHRoaXMubWFzdGVyR2Fpbi5jb25uZWN0KHRoaXMuY3R4LmRlc3RpbmF0aW9uKTtcblxuICAgICAgdGhpcy5iZ21HYWluID0gdGhpcy5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgdGhpcy5iZ21HYWluLmdhaW4udmFsdWUgPSAwLjI0O1xuICAgICAgdGhpcy5iZ21HYWluLmNvbm5lY3QodGhpcy5tYXN0ZXJHYWluKTtcblxuICAgICAgdGhpcy5zZnhHYWluID0gdGhpcy5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgdGhpcy5zZnhHYWluLmdhaW4udmFsdWUgPSAwLjY1O1xuICAgICAgdGhpcy5zZnhHYWluLmNvbm5lY3QodGhpcy5tYXN0ZXJHYWluKTtcblxuICAgICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG4gICAgICBpZiAodGhpcy5jdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHRoaXMuY3R4LnJlc3VtZSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc3RhcnRCZ20oKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBhdWRpbyBlcnJvcnMgaW4gaGVhZGxlc3MgZW52aXJvbm1lbnRzXG4gICAgfVxuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLm11dGVkID0gIXRoaXMubXV0ZWQ7XG4gICAgaWYgKHRoaXMubWFzdGVyR2FpbiAmJiB0aGlzLmN0eCkge1xuICAgICAgdGhpcy5tYXN0ZXJHYWluLmdhaW4uc2V0VGFyZ2V0QXRUaW1lKHRoaXMubXV0ZWQgPyAwIDogMC43LCB0aGlzLmN0eC5jdXJyZW50VGltZSwgMC4wMyk7XG4gICAgfVxuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGFydEJnbSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5iZ21UaW1lciAhPT0gbnVsbCkgcmV0dXJuO1xuICAgIC8vIFdhcm0gY296eSBjYWZlIGNob3JkIHByb2dyZXNzaW9uIChDbWFqNyAtPiBBbTcgLT4gRG03IC0+IEc3KSBhdCB+MTA4IEJQTSAoZWlnaHRoIG5vdGVzIH4gMjc3bXMpXG4gICAgY29uc3QgY2hvcmRzID0gW1xuICAgICAgWzI2MS42MywgMzI5LjYzLCAzOTIuMCwgNDkzLjg4XSwgLy8gQ21hajdcbiAgICAgIFsyMjAuMCwgMjYxLjYzLCAzMjkuNjMsIDM5Mi4wXSwgIC8vIEFtN1xuICAgICAgWzI5My42NiwgMzQ5LjIzLCA0NDAuMCwgNTIzLjI1XSwgLy8gRG03XG4gICAgICBbMjQ2Ljk0LCAyOTMuNjYsIDM0OS4yMywgMzkyLjBdLCAvLyBHN1xuICAgIF07XG4gICAgY29uc3QgYmFzc05vdGVzID0gWzEzMC44MSwgMTEwLjAsIDE0Ni44MywgOTguMF07XG4gICAgY29uc3QgbWVsb2R5ID0gW1xuICAgICAgNTIzLjI1LCAwLCA2NTkuMjUsIDU4Ny4zMywgMCwgNDkzLjg4LCA1MjMuMjUsIDAsXG4gICAgICA0NDAuMCwgMCwgNTIzLjI1LCA2NTkuMjUsIDAsIDU4Ny4zMywgNTIzLjI1LCAwLFxuICAgICAgNTg3LjMzLCAwLCA2OTguNDYsIDY1OS4yNSwgMCwgNTIzLjI1LCA0NDAuMCwgMCxcbiAgICAgIDQ5My44OCwgMCwgNTg3LjMzLCA1MjMuMjUsIDM5Mi4wLCAwLCA0NDAuMCwgMCxcbiAgICBdO1xuXG4gICAgdGhpcy5iZ21UaW1lciA9IHdpbmRvdy5zZXRJbnRlcnZhbCgoKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuY3R4IHx8ICF0aGlzLmJnbUdhaW4gfHwgdGhpcy5tdXRlZCB8fCB0aGlzLmN0eC5zdGF0ZSAhPT0gJ3J1bm5pbmcnKSByZXR1cm47XG4gICAgICBjb25zdCBub3cgPSB0aGlzLmN0eC5jdXJyZW50VGltZTtcbiAgICAgIGNvbnN0IGJhciA9IE1hdGguZmxvb3IodGhpcy5zdGVwIC8gOCkgJSA0O1xuICAgICAgY29uc3QgYmVhdEluQmFyID0gdGhpcy5zdGVwICUgODtcblxuICAgICAgLy8gU29mdCBib3NzYSBjaG9yZCBwbHVjayBvbiBzdGVwcyAwLCAzLCA2XG4gICAgICBpZiAoYmVhdEluQmFyID09PSAwIHx8IGJlYXRJbkJhciA9PT0gMyB8fCBiZWF0SW5CYXIgPT09IDYpIHtcbiAgICAgICAgY29uc3QgY2hvcmQgPSBjaG9yZHNbYmFyXTtcbiAgICAgICAgZm9yIChjb25zdCBmcmVxIG9mIGNob3JkKSB7XG4gICAgICAgICAgdGhpcy5wbGF5VG9uZShmcmVxLCAndHJpYW5nbGUnLCAwLjI4LCAwLjA3LCBub3csIHRoaXMuYmdtR2Fpbik7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gV2FybSB1cHJpZ2h0IGJhc3Mgb24gc3RlcHMgMCBhbmQgNFxuICAgICAgaWYgKGJlYXRJbkJhciA9PT0gMCB8fCBiZWF0SW5CYXIgPT09IDQpIHtcbiAgICAgICAgY29uc3QgYiA9IGJlYXRJbkJhciA9PT0gMCA/IGJhc3NOb3Rlc1tiYXJdIDogYmFzc05vdGVzW2Jhcl0gKiAxLjU7XG4gICAgICAgIHRoaXMucGxheVRvbmUoYiwgJ3NpbmUnLCAwLjM0LCAwLjE2LCBub3csIHRoaXMuYmdtR2Fpbik7XG4gICAgICB9XG5cbiAgICAgIC8vIExpZ2h0IGNhZmUgbWFyaW1iYSBtZWxvZHlcbiAgICAgIGNvbnN0IG1lbEZyZXEgPSBtZWxvZHlbdGhpcy5zdGVwICUgbWVsb2R5Lmxlbmd0aF07XG4gICAgICBpZiAobWVsRnJlcSA+IDApIHtcbiAgICAgICAgdGhpcy5wbGF5VG9uZShtZWxGcmVxLCAnc2luZScsIDAuMTgsIDAuMDksIG5vdywgdGhpcy5iZ21HYWluKTtcbiAgICAgIH1cblxuICAgICAgLy8gU29mdCBicnVzaGVkIHNoYWtlciBvbiBldmVuIGJlYXRzXG4gICAgICBpZiAoYmVhdEluQmFyICUgMiA9PT0gMCkge1xuICAgICAgICB0aGlzLnBsYXlOb2lzZSgwLjA0LCA0ODAwLCAwLjAzLCBub3csIHRoaXMuYmdtR2Fpbik7XG4gICAgICB9XG5cbiAgICAgIHRoaXMuc3RlcCA9ICh0aGlzLnN0ZXAgKyAxKSAlIDMyO1xuICAgIH0sIDI3NSk7XG4gIH1cblxuICBwcml2YXRlIHBsYXlUb25lKFxuICAgIGZyZXE6IG51bWJlcixcbiAgICB0eXBlOiBPc2NpbGxhdG9yVHlwZSxcbiAgICBkdXJhdGlvbjogbnVtYmVyLFxuICAgIHZvbHVtZTogbnVtYmVyLFxuICAgIHN0YXJ0VGltZTogbnVtYmVyLFxuICAgIGRlc3Q6IEF1ZGlvTm9kZSxcbiAgICBlbmRGcmVxPzogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdHgpIHJldHVybjtcbiAgICBjb25zdCBvc2MgPSB0aGlzLmN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IHRoaXMuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9IHR5cGU7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCBzdGFydFRpbWUpO1xuICAgIGlmIChlbmRGcmVxICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZShNYXRoLm1heCgyMCwgZW5kRnJlcSksIHN0YXJ0VGltZSArIGR1cmF0aW9uKTtcbiAgICB9XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAwMSwgc3RhcnRUaW1lKTtcbiAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodm9sdW1lLCBzdGFydFRpbWUgKyAwLjAxNSk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDAxLCBzdGFydFRpbWUgKyBkdXJhdGlvbik7XG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KGRlc3QpO1xuICAgIG9zYy5zdGFydChzdGFydFRpbWUpO1xuICAgIG9zYy5zdG9wKHN0YXJ0VGltZSArIGR1cmF0aW9uICsgMC4wMik7XG4gIH1cblxuICBwcml2YXRlIHBsYXlOb2lzZShcbiAgICBkdXJhdGlvbjogbnVtYmVyLFxuICAgIGZpbHRlckZyZXE6IG51bWJlcixcbiAgICB2b2x1bWU6IG51bWJlcixcbiAgICBzdGFydFRpbWU6IG51bWJlcixcbiAgICBkZXN0OiBBdWRpb05vZGVcbiAgKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmN0eCkgcmV0dXJuO1xuICAgIGNvbnN0IGJ1ZmZlclNpemUgPSBNYXRoLm1heCgxLCBNYXRoLmZsb29yKHRoaXMuY3R4LnNhbXBsZVJhdGUgKiBkdXJhdGlvbikpO1xuICAgIGNvbnN0IGJ1ZmZlciA9IHRoaXMuY3R4LmNyZWF0ZUJ1ZmZlcigxLCBidWZmZXJTaXplLCB0aGlzLmN0eC5zYW1wbGVSYXRlKTtcbiAgICBjb25zdCBkYXRhID0gYnVmZmVyLmdldENoYW5uZWxEYXRhKDApO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgYnVmZmVyU2l6ZTsgaSsrKSB7XG4gICAgICBkYXRhW2ldID0gTWF0aC5yYW5kb20oKSAqIDIgLSAxO1xuICAgIH1cbiAgICBjb25zdCBub2lzZSA9IHRoaXMuY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgIG5vaXNlLmJ1ZmZlciA9IGJ1ZmZlcjtcblxuICAgIGNvbnN0IGZpbHRlciA9IHRoaXMuY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgIGZpbHRlci50eXBlID0gJ2JhbmRwYXNzJztcbiAgICBmaWx0ZXIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZpbHRlckZyZXEsIHN0YXJ0VGltZSk7XG4gICAgZmlsdGVyLlEuc2V0VmFsdWVBdFRpbWUoMS4yLCBzdGFydFRpbWUpO1xuXG4gICAgY29uc3QgZ2FpbiA9IHRoaXMuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHN0YXJ0VGltZSk7XG4gICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHZvbHVtZSwgc3RhcnRUaW1lICsgMC4wMik7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDAxLCBzdGFydFRpbWUgKyBkdXJhdGlvbik7XG5cbiAgICBub2lzZS5jb25uZWN0KGZpbHRlcik7XG4gICAgZmlsdGVyLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KGRlc3QpO1xuICAgIG5vaXNlLnN0YXJ0KHN0YXJ0VGltZSk7XG4gICAgbm9pc2Uuc3RvcChzdGFydFRpbWUgKyBkdXJhdGlvbiArIDAuMDIpO1xuICB9XG5cbiAgcHVibGljIHBsYXlTdGVhbVB1ZmYoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmN0eCB8fCAhdGhpcy5zZnhHYWluIHx8IHRoaXMubXV0ZWQpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSB0aGlzLmN0eC5jdXJyZW50VGltZTtcbiAgICB0aGlzLnBsYXlOb2lzZSgwLjI2LCAyNjAwLCAwLjIyLCBub3csIHRoaXMuc2Z4R2Fpbik7XG4gICAgdGhpcy5wbGF5VG9uZSg0MjAsICdzaW5lJywgMC4xLCAwLjA4LCBub3csIHRoaXMuc2Z4R2FpbiwgNjgwKTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5Q3VwQ2xpbmsoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmN0eCB8fCAhdGhpcy5zZnhHYWluIHx8IHRoaXMubXV0ZWQpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSB0aGlzLmN0eC5jdXJyZW50VGltZTtcbiAgICB0aGlzLnBsYXlUb25lKDEzMjAsICdzaW5lJywgMC4xMiwgMC4xNiwgbm93LCB0aGlzLnNmeEdhaW4pO1xuICAgIHRoaXMucGxheVRvbmUoMTk4MCwgJ3RyaWFuZ2xlJywgMC4xLCAwLjEsIG5vdyArIDAuMDMsIHRoaXMuc2Z4R2Fpbik7XG4gIH1cblxuICBwdWJsaWMgcGxheUNvaW5DaGltZSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3R4IHx8ICF0aGlzLnNmeEdhaW4gfHwgdGhpcy5tdXRlZCkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IHRoaXMuY3R4LmN1cnJlbnRUaW1lO1xuICAgIHRoaXMucGxheVRvbmUoODgwLCAnc2luZScsIDAuMTQsIDAuMjIsIG5vdywgdGhpcy5zZnhHYWluKTtcbiAgICB0aGlzLnBsYXlUb25lKDExMDguNzMsICdzaW5lJywgMC4xNiwgMC4yMiwgbm93ICsgMC4wNywgdGhpcy5zZnhHYWluKTtcbiAgICB0aGlzLnBsYXlUb25lKDEzMTguNTEsICd0cmlhbmdsZScsIDAuMjQsIDAuMTgsIG5vdyArIDAuMTQsIHRoaXMuc2Z4R2Fpbik7XG4gIH1cblxuICBwdWJsaWMgcGxheURvb3JCZWxsKGlzVmlwID0gZmFsc2UpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3R4IHx8ICF0aGlzLnNmeEdhaW4gfHwgdGhpcy5tdXRlZCkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IHRoaXMuY3R4LmN1cnJlbnRUaW1lO1xuICAgIGlmIChpc1ZpcCkge1xuICAgICAgdGhpcy5wbGF5VG9uZSg2NTkuMjUsICd0cmlhbmdsZScsIDAuMTYsIDAuMjQsIG5vdywgdGhpcy5zZnhHYWluKTtcbiAgICAgIHRoaXMucGxheVRvbmUoNzgzLjk5LCAndHJpYW5nbGUnLCAwLjE2LCAwLjI0LCBub3cgKyAwLjEsIHRoaXMuc2Z4R2Fpbik7XG4gICAgICB0aGlzLnBsYXlUb25lKDk4Ny43NywgJ3RyaWFuZ2xlJywgMC4xOCwgMC4yNCwgbm93ICsgMC4yLCB0aGlzLnNmeEdhaW4pO1xuICAgICAgdGhpcy5wbGF5VG9uZSgxMzE4LjUxLCAnc2luZScsIDAuMzYsIDAuMjYsIG5vdyArIDAuMywgdGhpcy5zZnhHYWluKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5wbGF5VG9uZSgxMDQ2LjUsICdzaW5lJywgMC4yMiwgMC4xOCwgbm93LCB0aGlzLnNmeEdhaW4pO1xuICAgICAgdGhpcy5wbGF5VG9uZSgxNTY3Ljk4LCAnc2luZScsIDAuMjgsIDAuMTQsIG5vdyArIDAuMDYsIHRoaXMuc2Z4R2Fpbik7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXlQcmVwU3RhcnQoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmN0eCB8fCAhdGhpcy5zZnhHYWluIHx8IHRoaXMubXV0ZWQpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSB0aGlzLmN0eC5jdXJyZW50VGltZTtcbiAgICB0aGlzLnBsYXlUb25lKDM0MCwgJ3RyaWFuZ2xlJywgMC4wOCwgMC4xNiwgbm93LCB0aGlzLnNmeEdhaW4sIDQ4MCk7XG4gIH1cblxuICBwdWJsaWMgcGxheU9yZGVyUmVhZHkoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmN0eCB8fCAhdGhpcy5zZnhHYWluIHx8IHRoaXMubXV0ZWQpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSB0aGlzLmN0eC5jdXJyZW50VGltZTtcbiAgICB0aGlzLnBsYXlUb25lKDc4NCwgJ3NpbmUnLCAwLjE0LCAwLjIsIG5vdywgdGhpcy5zZnhHYWluKTtcbiAgICB0aGlzLnBsYXlUb25lKDExNzQuNjYsICdzaW5lJywgMC4yMiwgMC4yLCBub3cgKyAwLjA4LCB0aGlzLnNmeEdhaW4pO1xuICB9XG5cbiAgcHVibGljIHBsYXlMb3dQYXRpZW5jZSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3R4IHx8ICF0aGlzLnNmeEdhaW4gfHwgdGhpcy5tdXRlZCkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IHRoaXMuY3R4LmN1cnJlbnRUaW1lO1xuICAgIHRoaXMucGxheVRvbmUoNTIwLCAnc2luZScsIDAuMSwgMC4xMiwgbm93LCB0aGlzLnNmeEdhaW4sIDQ2MCk7XG4gICAgdGhpcy5wbGF5VG9uZSg0NjAsICdzaW5lJywgMC4xLCAwLjEyLCBub3cgKyAwLjEyLCB0aGlzLnNmeEdhaW4sIDQyMCk7XG4gIH1cblxuICBwdWJsaWMgcGxheUN1c3RvbWVyQW5ncnkoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmN0eCB8fCAhdGhpcy5zZnhHYWluIHx8IHRoaXMubXV0ZWQpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSB0aGlzLmN0eC5jdXJyZW50VGltZTtcbiAgICB0aGlzLnBsYXlUb25lKDI4MCwgJ3Nhd3Rvb3RoJywgMC4xOCwgMC4xMiwgbm93LCB0aGlzLnNmeEdhaW4sIDE3MCk7XG4gICAgdGhpcy5wbGF5VG9uZSgyMDAsICdzYXd0b290aCcsIDAuMjIsIDAuMTIsIG5vdyArIDAuMTQsIHRoaXMuc2Z4R2FpbiwgMTMwKTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5VXBncmFkZSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3R4IHx8ICF0aGlzLnNmeEdhaW4gfHwgdGhpcy5tdXRlZCkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IHRoaXMuY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG5vdGVzID0gWzUyMy4yNSwgNjU5LjI1LCA3ODMuOTksIDEwNDYuNV07XG4gICAgbm90ZXMuZm9yRWFjaCgobiwgaSkgPT4ge1xuICAgICAgdGhpcy5wbGF5VG9uZShuLCAndHJpYW5nbGUnLCAwLjE4LCAwLjIyLCBub3cgKyBpICogMC4wNywgdGhpcy5zZnhHYWluISk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgZGVzdHJveSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5iZ21UaW1lciAhPT0gbnVsbCkge1xuICAgICAgY2xlYXJJbnRlcnZhbCh0aGlzLmJnbVRpbWVyKTtcbiAgICAgIHRoaXMuYmdtVGltZXIgPSBudWxsO1xuICAgIH1cbiAgICBpZiAodGhpcy5jdHgpIHtcbiAgICAgIHRoaXMuY3R4LmNsb3NlKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgdGhpcy5jdHggPSBudWxsO1xuICAgIH1cbiAgfVxufVxuIiwgImV4cG9ydCB0eXBlIE1lbnVJdGVtSWQgPSAnbGF0dGUnIHwgJ2ljZWRfZHJpbmsnIHwgJ2Nyb2lzc2FudCcgfCAnc2FuZHdpY2gnO1xuXG5leHBvcnQgdHlwZSBTdGF0aW9uS2luZCA9ICdlc3ByZXNzbycgfCAnY29sZF9kcmluaycgfCAnZm9vZF9vdmVuJyB8ICdmb29kX3ByZXAnIHwgJ2Jpbic7XG5cbmV4cG9ydCB0eXBlIFVwZ3JhZGVJZCA9ICdwcmVwU3BlZWQnIHwgJ3NlYXRpbmcnIHwgJ3dhaXRlclNwZWVkJyB8ICd0aXBzJztcblxuZXhwb3J0IGludGVyZmFjZSBVcGdyYWRlU3RhdGUge1xuICBwcmVwU3BlZWQ6IG51bWJlcjtcbiAgc2VhdGluZzogbnVtYmVyO1xuICB3YWl0ZXJTcGVlZDogbnVtYmVyO1xuICB0aXBzOiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgVXBncmFkZURlZiB7XG4gIGlkOiBVcGdyYWRlSWQ7XG4gIG5hbWU6IHN0cmluZztcbiAgZGVzYzogc3RyaW5nO1xuICBtYXhMZXZlbDogbnVtYmVyO1xuICBiYXNlQ29zdDogbnVtYmVyO1xuICBjb3N0U3RlcDogbnVtYmVyO1xufVxuXG5leHBvcnQgY29uc3QgVVBHUkFERV9ERUZTOiBVcGdyYWRlRGVmW10gPSBbXG4gIHtcbiAgICBpZDogJ3ByZXBTcGVlZCcsXG4gICAgbmFtZTogJ1R1cmJvIEVzcHJlc3NvICYgT3ZlbicsXG4gICAgZGVzYzogJ1ByZXBzIGNvZmZlZSwgaWNlZCBkcmlua3MgJiBmb29kIDIwJSBmYXN0ZXIgcGVyIGxldmVsLicsXG4gICAgbWF4TGV2ZWw6IDQsXG4gICAgYmFzZUNvc3Q6IDM1LFxuICAgIGNvc3RTdGVwOiAzMCxcbiAgfSxcbiAge1xuICAgIGlkOiAnc2VhdGluZycsXG4gICAgbmFtZTogJ0V4dHJhIFNlYXRpbmcnLFxuICAgIGRlc2M6ICdBZGRzIGEgbmV3IGRpbmluZyB0YWJsZSAmIGNoYWlycyB0byBzZXJ2ZSBtb3JlIHBhdHJvbnMuJyxcbiAgICBtYXhMZXZlbDogMyxcbiAgICBiYXNlQ29zdDogNDUsXG4gICAgY29zdFN0ZXA6IDQwLFxuICB9LFxuICB7XG4gICAgaWQ6ICd3YWl0ZXJTcGVlZCcsXG4gICAgbmFtZTogJ1NwZWVkeSBTaG9lcycsXG4gICAgZGVzYzogJ0Jvb3N0cyB3YWl0ZXIgZGFzaCBzcGVlZCBhY3Jvc3MgdGhlIGNhZmUgZmxvb3IuJyxcbiAgICBtYXhMZXZlbDogNCxcbiAgICBiYXNlQ29zdDogMzAsXG4gICAgY29zdFN0ZXA6IDI1LFxuICB9LFxuICB7XG4gICAgaWQ6ICd0aXBzJyxcbiAgICBuYW1lOiAnQXJ0aXNhbiBSb2FzdCAmIFRpcHMnLFxuICAgIGRlc2M6ICdJbmNyZWFzZXMgQ29pbnMgJiB0aXBzIGVhcm5lZCBmcm9tIGV2ZXJ5IHNlcnZlZCBvcmRlci4nLFxuICAgIG1heExldmVsOiA0LFxuICAgIGJhc2VDb3N0OiA0MCxcbiAgICBjb3N0U3RlcDogMzUsXG4gIH0sXG5dO1xuXG5leHBvcnQgaW50ZXJmYWNlIE1lbnVJdGVtRGVmIHtcbiAgaWQ6IE1lbnVJdGVtSWQ7XG4gIGxhYmVsOiBzdHJpbmc7XG4gIHNob3J0TGFiZWw6IHN0cmluZztcbiAgc3RhdGlvbjogU3RhdGlvbktpbmQ7XG4gIGJhc2VQcmVwVGltZTogbnVtYmVyOyAvLyBzZWNvbmRzXG4gIGJhc2VQcmljZTogbnVtYmVyO1xuICB0ZXh0dXJlS2V5OiBzdHJpbmc7XG59XG5cbmV4cG9ydCBjb25zdCBNRU5VX0lURU1TOiBSZWNvcmQ8TWVudUl0ZW1JZCwgTWVudUl0ZW1EZWY+ID0ge1xuICBsYXR0ZToge1xuICAgIGlkOiAnbGF0dGUnLFxuICAgIGxhYmVsOiAnVmVsdmV0IExhdHRlJyxcbiAgICBzaG9ydExhYmVsOiAnTGF0dGUnLFxuICAgIHN0YXRpb246ICdlc3ByZXNzbycsXG4gICAgYmFzZVByZXBUaW1lOiAyLjAsXG4gICAgYmFzZVByaWNlOiAxMixcbiAgICB0ZXh0dXJlS2V5OiAnaXRlbV9sYXR0ZScsXG4gIH0sXG4gIGljZWRfZHJpbms6IHtcbiAgICBpZDogJ2ljZWRfZHJpbmsnLFxuICAgIGxhYmVsOiAnSWNlZCBNYXRjaGEnLFxuICAgIHNob3J0TGFiZWw6ICdJY2VkJyxcbiAgICBzdGF0aW9uOiAnY29sZF9kcmluaycsXG4gICAgYmFzZVByZXBUaW1lOiAyLjIsXG4gICAgYmFzZVByaWNlOiAxNCxcbiAgICB0ZXh0dXJlS2V5OiAnaXRlbV9pY2VkJyxcbiAgfSxcbiAgY3JvaXNzYW50OiB7XG4gICAgaWQ6ICdjcm9pc3NhbnQnLFxuICAgIGxhYmVsOiAnQ3JvaXNzYW50JyxcbiAgICBzaG9ydExhYmVsOiAnUGFzdHJ5JyxcbiAgICBzdGF0aW9uOiAnZm9vZF9vdmVuJyxcbiAgICBiYXNlUHJlcFRpbWU6IDIuNixcbiAgICBiYXNlUHJpY2U6IDE1LFxuICAgIHRleHR1cmVLZXk6ICdpdGVtX2Nyb2lzc2FudCcsXG4gIH0sXG4gIHNhbmR3aWNoOiB7XG4gICAgaWQ6ICdzYW5kd2ljaCcsXG4gICAgbGFiZWw6ICdDYWZlIFNhbmR3aWNoJyxcbiAgICBzaG9ydExhYmVsOiAnVG9hc3RpZScsXG4gICAgc3RhdGlvbjogJ2Zvb2RfcHJlcCcsXG4gICAgYmFzZVByZXBUaW1lOiAyLjgsXG4gICAgYmFzZVByaWNlOiAxOCxcbiAgICB0ZXh0dXJlS2V5OiAnaXRlbV9zYW5kd2ljaCcsXG4gIH0sXG59O1xuXG5leHBvcnQgaW50ZXJmYWNlIFNhdmVEYXRhIHtcbiAgc2NoZW1hVmVyc2lvbjogbnVtYmVyO1xuICBjb2luczogbnVtYmVyO1xuICBkYXk6IG51bWJlcjtcbiAgZ29sZGVuQmFkZ2VzOiBudW1iZXI7XG4gIHRvdGFsU2VydmVkOiBudW1iZXI7XG4gIHVwZ3JhZGVzOiBVcGdyYWRlU3RhdGU7XG59XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBjb2luczogMCxcbiAgZGF5OiAxLFxuICBnb2xkZW5CYWRnZXM6IDAsXG4gIHRvdGFsU2VydmVkOiAwLFxuICB1cGdyYWRlczoge1xuICAgIHByZXBTcGVlZDogMCxcbiAgICBzZWF0aW5nOiAwLFxuICAgIHdhaXRlclNwZWVkOiAwLFxuICAgIHRpcHM6IDAsXG4gIH0sXG59O1xuXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgc2NyZWVuOiAndGl0bGUnIHwgJ3BsYXlpbmcnIHwgJ3Nob3AnIHwgJ2RheV9zdW1tYXJ5JyB8ICdnYW1lb3Zlcic7XG4gIHNjb3JlOiBudW1iZXI7XG4gIGNvaW5zOiBudW1iZXI7XG4gIGxpdmVzOiBudW1iZXI7XG4gIGRheTogbnVtYmVyO1xuICBnb2xkZW5CYWRnZXM6IG51bWJlcjtcbiAgc2VydmVkVG9kYXk6IG51bWJlcjtcbiAgZGF5VGltZUxlZnQ6IG51bWJlcjtcbiAgdHJheTogTWVudUl0ZW1JZFtdO1xuICB1cGdyYWRlczogVXBncmFkZVN0YXRlO1xuICBwbGF5ZXI6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfTtcbiAgYWN0aXZlQ3VzdG9tZXJzOiBudW1iZXI7XG4gIHZpcFByZXNlbnQ6IGJvb2xlYW47XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZUhhbmRsZSB7XG4gIHN0YXRlOiBHYW1lU3RhdGVTbmFwc2hvdDtcbiAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQ7XG4gIHBhdXNlKCk6IHZvaWQ7XG4gIHJlc3VtZSgpOiB2b2lkO1xuICBzdGFydFBsYXkoKTogdm9pZDtcbiAgb3BlblNob3AoKTogdm9pZDtcbiAgY2xvc2VTaG9wKCk6IHZvaWQ7XG4gIGJ1eVVwZ3JhZGUoaWQ6IFVwZ3JhZGVJZCk6IGJvb2xlYW47XG4gIHRyaWdnZXJWaXAoKTogdm9pZDtcbn1cblxuZGVjbGFyZSBnbG9iYWwge1xuICBpbnRlcmZhY2UgV2luZG93IHtcbiAgICBnYW1lPzogR2FtZUhhbmRsZTtcbiAgICBwaWxsb3dmb3J0Pzoge1xuICAgICAgc3RvcmFnZT86IHtcbiAgICAgICAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VD47XG4gICAgICAgIHNldChrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiBQcm9taXNlPHZvaWQ+O1xuICAgICAgICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICAgICAgICBvbkF1dG9TYXZlPyhcbiAgICAgICAgICBwcm92aWRlcjogKCkgPT4gUmVjb3JkPHN0cmluZywgdW5rbm93bj4sXG4gICAgICAgICAgb3B0aW9ucz86IHsgaW50ZXJ2YWxNcz86IG51bWJlciB9XG4gICAgICAgICk6ICgpID0+IHZvaWQ7XG4gICAgICB9O1xuICAgICAgZ2FtZXBhZD86IHtcbiAgICAgICAgc2V0Q29udHJvbHM/OiAoY29uZmlnOiB1bmtub3duKSA9PiB2b2lkO1xuICAgICAgfTtcbiAgICB9O1xuICB9XG59XG4iLCAiaW1wb3J0IHsgREVGQVVMVF9TQVZFLCBTYXZlRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBTVE9SQUdFX0tFWSA9ICdidXN0bGluZ19icmV3X3NhdmVfdjEnO1xuY29uc3QgbWVtb3J5RmFsbGJhY2sgPSBuZXcgTWFwPHN0cmluZywgc3RyaW5nPigpO1xuXG5mdW5jdGlvbiByZWFkTG9jYWxGYWxsYmFjayhrZXk6IHN0cmluZyk6IHVua25vd24ge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcpIHJldHVybiBKU09OLnBhcnNlKHJhdyk7XG4gIH0gY2F0Y2gge1xuICAgIGNvbnN0IG1lbSA9IG1lbW9yeUZhbGxiYWNrLmdldChrZXkpO1xuICAgIGlmIChtZW0pIHJldHVybiBKU09OLnBhcnNlKG1lbSk7XG4gIH1cbiAgcmV0dXJuIG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxGYWxsYmFjayhrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgdHJ5IHtcbiAgICB3aW5kb3cubG9jYWxTdG9yYWdlLnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgfSBjYXRjaCB7XG4gICAgbWVtb3J5RmFsbGJhY2suc2V0KGtleSwgc2VyaWFsaXplZCk7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIG5vcm1hbGl6ZVNhdmUocmF3OiB1bmtub3duKTogU2F2ZURhdGEge1xuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0Jykge1xuICAgIHJldHVybiB7XG4gICAgICAuLi5ERUZBVUxUX1NBVkUsXG4gICAgICB1cGdyYWRlczogeyAuLi5ERUZBVUxUX1NBVkUudXBncmFkZXMgfSxcbiAgICB9O1xuICB9XG4gIGNvbnN0IG9iaiA9IHJhdyBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPjtcbiAgY29uc3QgdSA9IChvYmoudXBncmFkZXMgJiYgdHlwZW9mIG9iai51cGdyYWRlcyA9PT0gJ29iamVjdCdcbiAgICA/IG9iai51cGdyYWRlc1xuICAgIDoge30pIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+O1xuXG4gIGNvbnN0IGNsYW1wTnVtID0gKHY6IHVua25vd24sIGZhbGxiYWNrOiBudW1iZXIsIG1pbiA9IDAsIG1heCA9IDk5OTk5OSk6IG51bWJlciA9PlxuICAgIHR5cGVvZiB2ID09PSAnbnVtYmVyJyAmJiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1heChtaW4sIE1hdGgubWluKG1heCwgTWF0aC5mbG9vcih2KSkpIDogZmFsbGJhY2s7XG5cbiAgcmV0dXJuIHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIGNvaW5zOiBjbGFtcE51bShvYmouY29pbnMsIERFRkFVTFRfU0FWRS5jb2lucyksXG4gICAgZGF5OiBjbGFtcE51bShvYmouZGF5LCBERUZBVUxUX1NBVkUuZGF5LCAxLCA5OTkpLFxuICAgIGdvbGRlbkJhZGdlczogY2xhbXBOdW0ob2JqLmdvbGRlbkJhZGdlcywgREVGQVVMVF9TQVZFLmdvbGRlbkJhZGdlcywgMCwgOTk5KSxcbiAgICB0b3RhbFNlcnZlZDogY2xhbXBOdW0ob2JqLnRvdGFsU2VydmVkLCBERUZBVUxUX1NBVkUudG90YWxTZXJ2ZWQpLFxuICAgIHVwZ3JhZGVzOiB7XG4gICAgICBwcmVwU3BlZWQ6IGNsYW1wTnVtKHUucHJlcFNwZWVkLCAwLCAwLCA0KSxcbiAgICAgIHNlYXRpbmc6IGNsYW1wTnVtKHUuc2VhdGluZywgMCwgMCwgMyksXG4gICAgICB3YWl0ZXJTcGVlZDogY2xhbXBOdW0odS53YWl0ZXJTcGVlZCwgMCwgMCwgNCksXG4gICAgICB0aXBzOiBjbGFtcE51bSh1LnRpcHMsIDAsIDAsIDQpLFxuICAgIH0sXG4gIH07XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU2F2ZURhdGEoKTogUHJvbWlzZTxTYXZlRGF0YT4ge1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHRpbWVvdXQgPSBuZXcgUHJvbWlzZTxudWxsPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKG51bGwpLCA2MDApKTtcbiAgICAgIGNvbnN0IHJhdyA9IGF3YWl0IFByb21pc2UucmFjZShbc3RvcmFnZS5nZXQoU1RPUkFHRV9LRVksIG51bGwpLCB0aW1lb3V0XSk7XG4gICAgICByZXR1cm4gbm9ybWFsaXplU2F2ZShyYXcpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG5vcm1hbGl6ZVNhdmUobnVsbCk7XG4gICAgfVxuICB9XG4gIHJldHVybiBub3JtYWxpemVTYXZlKHJlYWRMb2NhbEZhbGxiYWNrKFNUT1JBR0VfS0VZKSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBwZXJzaXN0U2F2ZURhdGEoZGF0YTogU2F2ZURhdGEpOiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZSkge1xuICAgIHN0b3JhZ2Uuc2V0KFNUT1JBR0VfS0VZLCBkYXRhKS5jYXRjaCgoKSA9PiB7fSk7XG4gIH0gZWxzZSB7XG4gICAgd3JpdGVMb2NhbEZhbGxiYWNrKFNUT1JBR0VfS0VZLCBkYXRhKTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShwcm92aWRlcjogKCkgPT4gU2F2ZURhdGEpOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoKCkgPT4gKHsgW1NUT1JBR0VfS0VZXTogcHJvdmlkZXIoKSB9KSwgeyBpbnRlcnZhbE1zOiAxMDAwMCB9KTtcbiAgfVxuICBjb25zdCBvblVubG9hZCA9ICgpID0+IHdyaXRlTG9jYWxGYWxsYmFjayhTVE9SQUdFX0tFWSwgcHJvdmlkZXIoKSk7XG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdiZWZvcmV1bmxvYWQnLCBvblVubG9hZCk7XG4gIHJldHVybiAoKSA9PiB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcignYmVmb3JldW5sb2FkJywgb25VbmxvYWQpO1xufVxuIiwgImltcG9ydCB7XG4gIEdhbWVTdGF0ZVNuYXBzaG90LFxuICBNRU5VX0lURU1TLFxuICBVUEdSQURFX0RFRlMsXG4gIFVwZ3JhZGVEZWYsXG4gIFVwZ3JhZGVJZCxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgVUlDYWxsYmFja3Mge1xuICBvblN0YXJ0UGxheTogKCkgPT4gdm9pZDtcbiAgb25PcGVuU2hvcDogKCkgPT4gdm9pZDtcbiAgb25DbG9zZVNob3A6ICgpID0+IHZvaWQ7XG4gIG9uQnV5VXBncmFkZTogKGlkOiBVcGdyYWRlSWQpID0+IGJvb2xlYW47XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gYm9vbGVhbjtcbiAgb25DbGVhclRyYXk6ICgpID0+IHZvaWQ7XG4gIG9uTmV4dERheTogKCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldFVwZ3JhZGVDb3N0KGRlZjogVXBncmFkZURlZiwgY3VycmVudExldmVsOiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gZGVmLmJhc2VDb3N0ICsgY3VycmVudExldmVsICogZGVmLmNvc3RTdGVwO1xufVxuXG5leHBvcnQgY2xhc3MgQ2FmZVVJIHtcbiAgcHJpdmF0ZSBodWRCYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJhcicpITtcbiAgcHJpdmF0ZSBodWRCb3R0b20gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJvdHRvbScpITtcbiAgcHJpdmF0ZSBodWREYXlUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1kYXktdGV4dCcpITtcbiAgcHJpdmF0ZSBodWREYXlGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1kYXktZmlsbCcpITtcbiAgcHJpdmF0ZSBodWRDb2lucyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtY29pbnMnKSE7XG4gIHByaXZhdGUgaHVkQmFkZ2VzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1iYWRnZXMnKSE7XG4gIHByaXZhdGUgaHVkTGl2ZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWxpdmVzJykhO1xuICBwcml2YXRlIGJ0blNob3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNob3AnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgbXV0ZUxhYmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ211dGUtbGFiZWwnKSE7XG4gIHByaXZhdGUgdHJheVNsb3QwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RyYXktc2xvdC0wJykhO1xuICBwcml2YXRlIHRyYXlTbG90MSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0cmF5LXNsb3QtMScpITtcbiAgcHJpdmF0ZSBidG5DbGVhclRyYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNsZWFyLXRyYXknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSB2aXBCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmlwLWJhbm5lcicpITtcbiAgcHJpdmF0ZSBjb250cm9sc0hpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29udHJvbHMtaGludCcpITtcbiAgcHJpdmF0ZSB0aXRsZUNvbnRyb2xzQ2hpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1jb250cm9scy1jaGlwJykhO1xuXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgYnRuUGxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcGxheScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgc2hvcE92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2hvcC1vdmVybGF5JykhO1xuICBwcml2YXRlIHNob3BDb2lucyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzaG9wLWNvaW5zJykhO1xuICBwcml2YXRlIHNob3BHcmlkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Nob3AtZ3JpZCcpITtcbiAgcHJpdmF0ZSBidG5DbG9zZVNob3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNsb3NlLXNob3AnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHN1bW1hcnlPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktb3ZlcmxheScpITtcbiAgcHJpdmF0ZSBzdW1tYXJ5VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS10aXRsZScpITtcbiAgcHJpdmF0ZSBzdW1tYXJ5U3ViID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktc3ViJykhO1xuICBwcml2YXRlIHN1bVNlcnZlZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW0tc2VydmVkJykhO1xuICBwcml2YXRlIHN1bUNvaW5zID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bS1jb2lucycpITtcbiAgcHJpdmF0ZSBzdW1CYWRnZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtLWJhZGdlcycpITtcbiAgcHJpdmF0ZSBidG5TdW1tYXJ5U2hvcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3VtbWFyeS1zaG9wJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTmV4dERheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbmV4dC1kYXknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGNhbGxiYWNrczogVUlDYWxsYmFja3M7XG4gIHByaXZhdGUgbGFzdFNjcmVlbjogc3RyaW5nID0gJyc7XG4gIHByaXZhdGUgYm91bmRIYW5kbGVyczogQXJyYXk8W0hUTUxFbGVtZW50LCBzdHJpbmcsIEV2ZW50TGlzdGVuZXJdPiA9IFtdO1xuXG4gIGNvbnN0cnVjdG9yKGNhbGxiYWNrczogVUlDYWxsYmFja3MpIHtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcbiAgICB0aGlzLnVwZGF0ZVBvaW50ZXJDb3B5KCk7XG5cbiAgICBjb25zdCBiaW5kID0gKGVsOiBIVE1MRWxlbWVudCwgZXY6IHN0cmluZywgZm46IEV2ZW50TGlzdGVuZXIpID0+IHtcbiAgICAgIGVsLmFkZEV2ZW50TGlzdGVuZXIoZXYsIGZuKTtcbiAgICAgIHRoaXMuYm91bmRIYW5kbGVycy5wdXNoKFtlbCwgZXYsIGZuXSk7XG4gICAgfTtcblxuICAgIGJpbmQodGhpcy5idG5QbGF5LCAnY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblN0YXJ0UGxheSgpKTtcbiAgICBiaW5kKHRoaXMuYnRuU2hvcCwgJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25PcGVuU2hvcCgpKTtcbiAgICBiaW5kKHRoaXMuYnRuQ2xvc2VTaG9wLCAnY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vbkNsb3NlU2hvcCgpKTtcbiAgICBiaW5kKHRoaXMuYnRuQ2xlYXJUcmF5LCAnY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vbkNsZWFyVHJheSgpKTtcbiAgICBiaW5kKHRoaXMuYnRuU3VtbWFyeVNob3AsICdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uT3BlblNob3AoKSk7XG4gICAgYmluZCh0aGlzLmJ0bk5leHREYXksICdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uTmV4dERheSgpKTtcbiAgICBiaW5kKHRoaXMuYnRuTXV0ZSwgJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmNhbGxiYWNrcy5vblRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMubXV0ZUxhYmVsLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnTXV0ZWQnIDogJ1NvdW5kJztcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBkZXN0cm95KCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgW2VsLCBldiwgZm5dIG9mIHRoaXMuYm91bmRIYW5kbGVycykge1xuICAgICAgZWwucmVtb3ZlRXZlbnRMaXN0ZW5lcihldiwgZm4pO1xuICAgIH1cbiAgICB0aGlzLmJvdW5kSGFuZGxlcnMgPSBbXTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUG9pbnRlckNvcHkoKTogdm9pZCB7XG4gICAgY29uc3QgaXNDb2Fyc2UgPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG4gICAgaWYgKGlzQ29hcnNlKSB7XG4gICAgICB0aGlzLnRpdGxlQ29udHJvbHNDaGlwLnRleHRDb250ZW50ID0gJ1RhcCBzdGF0aW9ucyB0byBwcmVwIFx1MjAyMiBUYXAgdGFibGVzIHRvIHNlcnZlJztcbiAgICAgIHRoaXMuY29udHJvbHNIaW50LnRleHRDb250ZW50ID0gJ1RhcCBzdGF0aW9ucyAmIHRhYmxlcyB0byBzZXJ2ZSc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudGl0bGVDb250cm9sc0NoaXAudGV4dENvbnRlbnQgPSAnQ2xpY2sgc3RhdGlvbnMgJiB0YWJsZXMgdG8gc2VydmUgXHUyMDIyIFdBU0QgKyBTcGFjZSc7XG4gICAgICB0aGlzLmNvbnRyb2xzSGludC50ZXh0Q29udGVudCA9ICdDbGljayBzdGF0aW9ucyAmIHRhYmxlcyBcdTIwMjIgV0FTRCArIFNwYWNlJztcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3luYyhzdGF0ZTogR2FtZVN0YXRlU25hcHNob3QsIGRheUR1cmF0aW9uOiBudW1iZXIsIGNvaW5zRWFybmVkVG9kYXk6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHNob3dIdWQgPSBzdGF0ZS5zY3JlZW4gIT09ICd0aXRsZSc7XG4gICAgdGhpcy5odWRCYXIuY2xhc3NMaXN0LnRvZ2dsZSgndmlzaWJsZScsIHNob3dIdWQpO1xuICAgIHRoaXMuaHVkQm90dG9tLmNsYXNzTGlzdC50b2dnbGUoJ3Zpc2libGUnLCBzdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJyk7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCd2aXNpYmxlJywgc3RhdGUuc2NyZWVuID09PSAndGl0bGUnKTtcbiAgICB0aGlzLnNob3BPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ3Zpc2libGUnLCBzdGF0ZS5zY3JlZW4gPT09ICdzaG9wJyk7XG4gICAgY29uc3Qgc2hvd1N1bW1hcnkgPSBzdGF0ZS5zY3JlZW4gPT09ICdkYXlfc3VtbWFyeScgfHwgc3RhdGUuc2NyZWVuID09PSAnZ2FtZW92ZXInO1xuICAgIHRoaXMuc3VtbWFyeU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgndmlzaWJsZScsIHNob3dTdW1tYXJ5KTtcblxuICAgIHRoaXMuaHVkRGF5VGV4dC50ZXh0Q29udGVudCA9IGBEYXkgJHtzdGF0ZS5kYXl9YDtcbiAgICBjb25zdCBwY3QgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIChzdGF0ZS5kYXlUaW1lTGVmdCAvIE1hdGgubWF4KDEsIGRheUR1cmF0aW9uKSkgKiAxMDApKTtcbiAgICB0aGlzLmh1ZERheUZpbGwuc3R5bGUud2lkdGggPSBgJHtwY3QudG9GaXhlZCgxKX0lYDtcblxuICAgIHRoaXMuaHVkQ29pbnMudGV4dENvbnRlbnQgPSBgJHtzdGF0ZS5jb2luc31gO1xuICAgIHRoaXMuaHVkQmFkZ2VzLnRleHRDb250ZW50ID0gYCR7c3RhdGUuZ29sZGVuQmFkZ2VzfWA7XG4gICAgdGhpcy5odWRMaXZlcy50ZXh0Q29udGVudCA9IGAke3N0YXRlLmxpdmVzfWA7XG4gICAgdGhpcy5zaG9wQ29pbnMudGV4dENvbnRlbnQgPSBgJHtzdGF0ZS5jb2luc31gO1xuXG4gICAgLy8gVHJheSBzbG90c1xuICAgIGNvbnN0IHNsb3RzID0gW3RoaXMudHJheVNsb3QwLCB0aGlzLnRyYXlTbG90MV07XG4gICAgc2xvdHMuZm9yRWFjaCgoc2xvdCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBpdGVtID0gc3RhdGUudHJheVtpZHhdO1xuICAgICAgaWYgKGl0ZW0pIHtcbiAgICAgICAgc2xvdC50ZXh0Q29udGVudCA9IE1FTlVfSVRFTVNbaXRlbV0uc2hvcnRMYWJlbDtcbiAgICAgICAgc2xvdC5jbGFzc0xpc3QuYWRkKCdmaWxsZWQnKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNsb3QudGV4dENvbnRlbnQgPSAnXHUyMDE0JztcbiAgICAgICAgc2xvdC5jbGFzc0xpc3QucmVtb3ZlKCdmaWxsZWQnKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIFZJUCBCYW5uZXJcbiAgICB0aGlzLnZpcEJhbm5lci5jbGFzc0xpc3QudG9nZ2xlKCd2aXNpYmxlJywgc3RhdGUudmlwUHJlc2VudCAmJiBzdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJyk7XG5cbiAgICAvLyBBZmZvcmRhYmxlIHVwZ3JhZGUgaW5kaWNhdG9yIGRvdFxuICAgIGNvbnN0IGNhbkFmZm9yZEFueSA9IFVQR1JBREVfREVGUy5zb21lKChkZWYpID0+IHtcbiAgICAgIGNvbnN0IGx2bCA9IHN0YXRlLnVwZ3JhZGVzW2RlZi5pZF07XG4gICAgICByZXR1cm4gbHZsIDwgZGVmLm1heExldmVsICYmIHN0YXRlLmNvaW5zID49IGdldFVwZ3JhZGVDb3N0KGRlZiwgbHZsKTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0blNob3AuY2xhc3NMaXN0LnRvZ2dsZSgnaGFzLWFmZm9yZGFibGUnLCBjYW5BZmZvcmRBbnkpO1xuXG4gICAgaWYgKHN0YXRlLnNjcmVlbiA9PT0gJ3Nob3AnKSB7XG4gICAgICB0aGlzLnJlbmRlclNob3Aoc3RhdGUpO1xuICAgIH1cblxuICAgIGlmIChzaG93U3VtbWFyeSAmJiB0aGlzLmxhc3RTY3JlZW4gIT09IHN0YXRlLnNjcmVlbikge1xuICAgICAgaWYgKHN0YXRlLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgICB0aGlzLnN1bW1hcnlUaXRsZS50ZXh0Q29udGVudCA9ICdSb3VnaCBTaGlmdCEnO1xuICAgICAgICB0aGlzLnN1bW1hcnlTdWIudGV4dENvbnRlbnQgPVxuICAgICAgICAgICdUb28gbWFueSBwYXRyb25zIGxlZnQgdW5oYXBweSwgYnV0IHlvdSBrZWVwIGFsbCB5b3VyIENvaW5zICYgVXBncmFkZXMuJztcbiAgICAgICAgdGhpcy5idG5OZXh0RGF5LnRleHRDb250ZW50ID0gJ1RyeSBBZ2Fpbic7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnN1bW1hcnlUaXRsZS50ZXh0Q29udGVudCA9IGBEYXkgJHtzdGF0ZS5kYXl9IENvbXBsZXRlIWA7XG4gICAgICAgIHRoaXMuc3VtbWFyeVN1Yi50ZXh0Q29udGVudCA9XG4gICAgICAgICAgc3RhdGUuZ29sZGVuQmFkZ2VzID4gMFxuICAgICAgICAgICAgPyBgQnJpbGxpYW50IHNlcnZpY2UhIFlvdXIgJHtzdGF0ZS5nb2xkZW5CYWRnZXN9IEdvbGRlbiBCYWRnZSR7c3RhdGUuZ29sZGVuQmFkZ2VzID4gMSA/ICdzJyA6ICcnfSBib29zdCBkYWlseSB0cmFmZmljICYgdGlwcy5gXG4gICAgICAgICAgICA6ICdTcGxlbmRpZCBzZXJ2aWNlIHRvZGF5ISBJbnZlc3QgeW91ciBDb2lucyBpbiB1cGdyYWRlcyBiZWZvcmUgdG9tb3Jyb3cuJztcbiAgICAgICAgdGhpcy5idG5OZXh0RGF5LnRleHRDb250ZW50ID0gYFN0YXJ0IERheSAke3N0YXRlLmRheSArIDF9YDtcbiAgICAgIH1cbiAgICAgIHRoaXMuc3VtU2VydmVkLnRleHRDb250ZW50ID0gYCR7c3RhdGUuc2VydmVkVG9kYXl9YDtcbiAgICAgIHRoaXMuc3VtQ29pbnMudGV4dENvbnRlbnQgPSBgKyR7Y29pbnNFYXJuZWRUb2RheX1gO1xuICAgICAgdGhpcy5zdW1CYWRnZXMudGV4dENvbnRlbnQgPSBgJHtzdGF0ZS5nb2xkZW5CYWRnZXN9YDtcbiAgICB9XG5cbiAgICB0aGlzLmxhc3RTY3JlZW4gPSBzdGF0ZS5zY3JlZW47XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclNob3Aoc3RhdGU6IEdhbWVTdGF0ZVNuYXBzaG90KTogdm9pZCB7XG4gICAgdGhpcy5zaG9wR3JpZC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IGRlZiBvZiBVUEdSQURFX0RFRlMpIHtcbiAgICAgIGNvbnN0IGx2bCA9IHN0YXRlLnVwZ3JhZGVzW2RlZi5pZF07XG4gICAgICBjb25zdCBtYXhlZCA9IGx2bCA+PSBkZWYubWF4TGV2ZWw7XG4gICAgICBjb25zdCBjb3N0ID0gZ2V0VXBncmFkZUNvc3QoZGVmLCBsdmwpO1xuICAgICAgY29uc3QgY2FuQnV5ID0gIW1heGVkICYmIHN0YXRlLmNvaW5zID49IGNvc3Q7XG5cbiAgICAgIGNvbnN0IGNhcmQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGNhcmQuY2xhc3NOYW1lID0gJ3VwZ3JhZGUtaXRlbSc7XG5cbiAgICAgIGNvbnN0IHRvcCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgdG9wLmNsYXNzTmFtZSA9ICd1cGdyYWRlLXRvcCc7XG5cbiAgICAgIGNvbnN0IGluZm8gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGNvbnN0IHRpdGxlID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnaDMnKTtcbiAgICAgIHRpdGxlLmNsYXNzTmFtZSA9ICd1cGdyYWRlLW5hbWUnO1xuICAgICAgdGl0bGUudGV4dENvbnRlbnQgPSBkZWYubmFtZTtcblxuICAgICAgY29uc3QgZGVzYyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3AnKTtcbiAgICAgIGRlc2MuY2xhc3NOYW1lID0gJ3VwZ3JhZGUtZGVzYyc7XG4gICAgICBkZXNjLnRleHRDb250ZW50ID0gZGVmLmRlc2M7XG5cbiAgICAgIGNvbnN0IHBpcHMgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIHBpcHMuY2xhc3NOYW1lID0gJ2xldmVsLXBpcHMnO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBkZWYubWF4TGV2ZWw7IGkrKykge1xuICAgICAgICBjb25zdCBwaXAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICAgIHBpcC5jbGFzc05hbWUgPSBpIDwgbHZsID8gJ3BpcCBmaWxsZWQnIDogJ3BpcCc7XG4gICAgICAgIHBpcHMuYXBwZW5kQ2hpbGQocGlwKTtcbiAgICAgIH1cblxuICAgICAgaW5mby5hcHBlbmRDaGlsZCh0aXRsZSk7XG4gICAgICBpbmZvLmFwcGVuZENoaWxkKGRlc2MpO1xuICAgICAgaW5mby5hcHBlbmRDaGlsZChwaXBzKTtcbiAgICAgIHRvcC5hcHBlbmRDaGlsZChpbmZvKTtcblxuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9IG1heGVkID8gJ2J1eS1idG4gbWF4ZWQnIDogJ2J1eS1idG4nO1xuICAgICAgYnRuLmRpc2FibGVkID0gIWNhbkJ1eTtcbiAgICAgIGJ0bi50ZXh0Q29udGVudCA9IG1heGVkID8gJ01heCBMZXZlbCcgOiBgVXBncmFkZSBcdTIwMjIgJHtjb3N0fSBDb2luc2A7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLmNhbGxiYWNrcy5vbkJ1eVVwZ3JhZGUoZGVmLmlkKSkge1xuICAgICAgICAgIHRoaXMucmVuZGVyU2hvcChzdGF0ZSk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICBjYXJkLmFwcGVuZENoaWxkKHRvcCk7XG4gICAgICBjYXJkLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgICB0aGlzLnNob3BHcmlkLmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcblxuY29uc3QgSU5LID0gJyM0QTJDMUQnO1xuXG5mdW5jdGlvbiBtYWtlQ2FudmFzKFxuICBzY2VuZTogUGhhc2VyLlNjZW5lLFxuICBrZXk6IHN0cmluZyxcbiAgdzogbnVtYmVyLFxuICBoOiBudW1iZXIsXG4gIGRyYXc6IChjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgdzogbnVtYmVyLCBoOiBudW1iZXIpID0+IHZvaWRcbik6IHZvaWQge1xuICBpZiAoc2NlbmUudGV4dHVyZXMuZXhpc3RzKGtleSkpIHJldHVybjtcbiAgY29uc3QgdGV4ID0gc2NlbmUudGV4dHVyZXMuY3JlYXRlQ2FudmFzKGtleSwgdywgaCk7XG4gIGlmICghdGV4KSByZXR1cm47XG4gIGNvbnN0IGN0eCA9IHRleC5nZXRDb250ZXh0KCk7XG4gIGN0eC5jbGVhclJlY3QoMCwgMCwgdywgaCk7XG4gIGN0eC5saW5lSm9pbiA9ICdyb3VuZCc7XG4gIGN0eC5saW5lQ2FwID0gJ3JvdW5kJztcbiAgZHJhdyhjdHgsIHcsIGgpO1xuICB0ZXgucmVmcmVzaCgpO1xufVxuXG5mdW5jdGlvbiByb3VuZFJlY3RQYXRoKFxuICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgeDogbnVtYmVyLFxuICB5OiBudW1iZXIsXG4gIHc6IG51bWJlcixcbiAgaDogbnVtYmVyLFxuICByOiBudW1iZXJcbik6IHZvaWQge1xuICBjb25zdCByYWQgPSBNYXRoLm1pbihyLCB3IC8gMiwgaCAvIDIpO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5tb3ZlVG8oeCArIHJhZCwgeSk7XG4gIGN0eC5hcmNUbyh4ICsgdywgeSwgeCArIHcsIHkgKyBoLCByYWQpO1xuICBjdHguYXJjVG8oeCArIHcsIHkgKyBoLCB4LCB5ICsgaCwgcmFkKTtcbiAgY3R4LmFyY1RvKHgsIHkgKyBoLCB4LCB5LCByYWQpO1xuICBjdHguYXJjVG8oeCwgeSwgeCArIHcsIHksIHJhZCk7XG4gIGN0eC5jbG9zZVBhdGgoKTtcbn1cblxuZnVuY3Rpb24gZHJhd1RvcERvd25QZXJzb24oXG4gIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICB3OiBudW1iZXIsXG4gIGg6IG51bWJlcixcbiAgb3B0czoge1xuICAgIHNoaXJ0OiBzdHJpbmc7XG4gICAgc2tpbjogc3RyaW5nO1xuICAgIGhhaXI6IHN0cmluZztcbiAgICBoYWlyU3R5bGU6ICdyb3VuZCcgfCAnYnVuJyB8ICdwYXJ0ZWQnIHwgJ2N1cmx5JyB8ICdib2InIHwgJ2hhdF9jaGVmJyB8ICdoYXRfdmlwJztcbiAgICBhcHJvbj86IHN0cmluZztcbiAgICB0cmF5PzogYm9vbGVhbjtcbiAgICBtb25vY2xlPzogYm9vbGVhbjtcbiAgICBzcG9vbj86IGJvb2xlYW47XG4gIH1cbik6IHZvaWQge1xuICBjb25zdCBjeCA9IHcgLyAyO1xuICBjb25zdCBjeSA9IGggLyAyO1xuXG4gIC8vIFNvZnQgZmxvb3Igc2hhZG93XG4gIGN0eC5maWxsU3R5bGUgPSAncmdiYSg1OSwgMzUsIDIyLCAwLjIyKSc7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4LmVsbGlwc2UoY3gsIGN5ICsgMTAsIDM2LCAyNiwgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICBjdHguZmlsbCgpO1xuXG4gIC8vIFNob3VsZGVycyAvIHRvcnNvIChyb3VuZGVkIHBpbGwpXG4gIHJvdW5kUmVjdFBhdGgoY3R4LCBjeCAtIDM0LCBjeSAtIDE2LCA2OCwgMzYsIDE4KTtcbiAgY3R4LmZpbGxTdHlsZSA9IG9wdHMuc2hpcnQ7XG4gIGN0eC5maWxsKCk7XG4gIGN0eC5saW5lV2lkdGggPSA0O1xuICBjdHguc3Ryb2tlU3R5bGUgPSBJTks7XG4gIGN0eC5zdHJva2UoKTtcblxuICAvLyBDaGVmIG5lY2tlcmNoaWVmICYgZG91YmxlLWJyZWFzdGVkIGJ1dHRvbnNcbiAgaWYgKG9wdHMuaGFpclN0eWxlID09PSAnaGF0X2NoZWYnKSB7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjRDk2QjQzJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhjeCAtIDEyLCBjeSArIDEwKTtcbiAgICBjdHgubGluZVRvKGN4ICsgMTIsIGN5ICsgMTApO1xuICAgIGN0eC5saW5lVG8oY3gsIGN5ICsgMjMpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjU7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gSU5LO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgfVxuXG4gIC8vIEFwcm9uIGZyb250IGlmIHdhaXRlclxuICBpZiAob3B0cy5hcHJvbikge1xuICAgIHJvdW5kUmVjdFBhdGgoY3R4LCBjeCAtIDIyLCBjeSArIDQsIDQ0LCAxOCwgOCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IG9wdHMuYXByb247XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBJTks7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gQXByb24gdGllc1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjRkZGN0VCJztcbiAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhjeCAtIDIwLCBjeSArIDgpO1xuICAgIGN0eC5saW5lVG8oY3ggKyAyMCwgY3kgKyA4KTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gIH1cblxuICAvLyBIYW5kc1xuICBjdHguZmlsbFN0eWxlID0gb3B0cy5za2luO1xuICBjdHguc3Ryb2tlU3R5bGUgPSBJTks7XG4gIGN0eC5saW5lV2lkdGggPSAzO1xuICBpZiAob3B0cy50cmF5KSB7XG4gICAgLy8gRXh0ZW5kZWQgaGFuZHMgaG9sZGluZyB0cmF5IGluIGZyb250ICgrWSlcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCAtIDIyLCBjeSArIDI2LCA4LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmFyYyhjeCArIDIyLCBjeSArIDI2LCA4LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBXb29kZW4gc2VydmluZyB0cmF5XG4gICAgcm91bmRSZWN0UGF0aChjdHgsIGN4IC0gMzAsIGN5ICsgMjIsIDYwLCAyNiwgMTApO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI0I4N0I0Qic7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgubGluZVdpZHRoID0gMy41O1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IElOSztcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICByb3VuZFJlY3RQYXRoKGN0eCwgY3ggLSAyNCwgY3kgKyAyNiwgNDgsIDE4LCA2KTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyNENDlBNkEnO1xuICAgIGN0eC5maWxsKCk7XG4gIH0gZWxzZSBpZiAob3B0cy5zcG9vbikge1xuICAgIC8vIENoZWYgaGFuZCBob2xkaW5nIHdvb2RlbiB3aGlzay9zcG9vblxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4ICsgMjQsIGN5ICsgMTYsIDgsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI0M5OEE0Qic7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDU7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oY3ggKyAyNCwgY3kgKyAxNik7XG4gICAgY3R4LmxpbmVUbyhjeCArIDM4LCBjeSArIDMyKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjRTBBODZCJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmVsbGlwc2UoY3ggKyA0MSwgY3kgKyAzNSwgNywgNSwgMC43LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgubGluZVdpZHRoID0gMi41O1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IElOSztcbiAgICBjdHguc3Ryb2tlKCk7XG4gIH0gZWxzZSB7XG4gICAgLy8gUmVzdGluZyBoYW5kc1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4IC0gMjYsIGN5ICsgMTAsIDcsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguYXJjKGN4ICsgMjYsIGN5ICsgMTAsIDcsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgfVxuXG4gIC8vIEhlYWRcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHguYXJjKGN4LCBjeSAtIDIsIDIyLCAwLCBNYXRoLlBJICogMik7XG4gIGN0eC5maWxsU3R5bGUgPSBvcHRzLnNraW47XG4gIGN0eC5maWxsKCk7XG4gIGN0eC5saW5lV2lkdGggPSA0O1xuICBjdHguc3Ryb2tlU3R5bGUgPSBJTks7XG4gIGN0eC5zdHJva2UoKTtcblxuICAvLyBGcmllbmRseSBleWVzIChmYWNpbmcgZG93bndhcmQvZnJvbnQgaW4gdG9wLWRvd24pXG4gIGN0eC5maWxsU3R5bGUgPSBJTks7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4LmFyYyhjeCAtIDcsIGN5ICsgNiwgMi44LCAwLCBNYXRoLlBJICogMik7XG4gIGN0eC5hcmMoY3ggKyA3LCBjeSArIDYsIDIuOCwgMCwgTWF0aC5QSSAqIDIpO1xuICBjdHguZmlsbCgpO1xuXG4gIC8vIFdhcm0gcm9zeSBjaGVla3NcbiAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDIzNSwgMTE4LCAxMDIsIDAuNDUpJztcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHguYXJjKGN4IC0gMTIsIGN5ICsgOSwgMy41LCAwLCBNYXRoLlBJICogMik7XG4gIGN0eC5hcmMoY3ggKyAxMiwgY3kgKyA5LCAzLjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgY3R4LmZpbGwoKTtcblxuICAvLyBNb25vY2xlIGZvciBWSVAgY3JpdGljXG4gIGlmIChvcHRzLm1vbm9jbGUpIHtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI0Y0Qjk0Mic7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDIuODtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCArIDgsIGN5ICsgNiwgNi4yLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxODAsIDIzMiwgMjU1LCAwLjQ1KSc7XG4gICAgY3R4LmZpbGwoKTtcbiAgfVxuXG4gIC8vIEhhaXIgLyBIYXRcbiAgaWYgKG9wdHMuaGFpclN0eWxlID09PSAnaGF0X2NoZWYnKSB7XG4gICAgLy8gUHVmZnkgd2hpdGUgcGxlYXRlZCBjaGVmIHRvcXVlXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjRkZGREY5JztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBJTks7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDMuNTtcbiAgICBjb25zdCBwdWZmcyA9IFtcbiAgICAgIFtjeCAtIDEyLCBjeSAtIDEwLCAxM10sXG4gICAgICBbY3ggKyAxMiwgY3kgLSAxMCwgMTNdLFxuICAgICAgW2N4LCBjeSAtIDE2LCAxNV0sXG4gICAgICBbY3ggLSA4LCBjeSAtIDIsIDEyXSxcbiAgICAgIFtjeCArIDgsIGN5IC0gMiwgMTJdLFxuICAgIF07XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIGN5IC0gOCwgMjEsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBmb3IgKGNvbnN0IFtweCwgcHksIHByXSBvZiBwdWZmcykge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhweCwgcHksIHByLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY3kgLSA4LCAyMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICAvLyBQbGVhdCBsaW5lc1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjREZENUM4JztcbiAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhjeCAtIDEwLCBjeSAtIDE2KTtcbiAgICBjdHgubGluZVRvKGN4IC0gNiwgY3kgLSA0KTtcbiAgICBjdHgubW92ZVRvKGN4ICsgMTAsIGN5IC0gMTYpO1xuICAgIGN0eC5saW5lVG8oY3ggKyA2LCBjeSAtIDQpO1xuICAgIGN0eC5tb3ZlVG8oY3gsIGN5IC0gMjApO1xuICAgIGN0eC5saW5lVG8oY3gsIGN5IC0gNSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9IGVsc2UgaWYgKG9wdHMuaGFpclN0eWxlID09PSAnaGF0X3ZpcCcpIHtcbiAgICAvLyBEYXBwZXIgVklQIGZlZG9yYSB3aXRoIGdvbGRlbiBiYW5kICYgc3RhciBlbWJsZW1cbiAgICBjdHguZmlsbFN0eWxlID0gJyM1MjI2M0EnO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IElOSztcbiAgICBjdHgubGluZVdpZHRoID0gMy41O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguZWxsaXBzZShjeCwgY3kgLSA0LCAyNywgMjMsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIEdvbGQgcmliYm9uIGJhbmRcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmVsbGlwc2UoY3gsIGN5IC0gNSwgMTksIDE2LCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjRjRCOTQyJztcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIENyb3duIHRvcFxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguZWxsaXBzZShjeCwgY3kgLSA2LCAxNSwgMTIsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyM2QjMwNEEnO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gR29sZGVuIHBpblxuICAgIGN0eC5maWxsU3R5bGUgPSAnI0ZGRjNDQyc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3ggKyAxMSwgY3kgLSAxMCwgMy41LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgfSBlbHNlIHtcbiAgICBjdHguZmlsbFN0eWxlID0gb3B0cy5oYWlyO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IElOSztcbiAgICBjdHgubGluZVdpZHRoID0gMy41O1xuICAgIC8vIE1haW4gaGFpciBjYXAgY292ZXJpbmcgdG9wL2JhY2sgb2YgaGVhZFxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSAtIDUsIDIyLCBNYXRoLlBJICogMC45MiwgTWF0aC5QSSAqIDIuMDgpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKGN4LCBjeSAtIDEwLCBjeCAtIDIxLCBjeSAtIDEpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGlmIChvcHRzLmhhaXJTdHlsZSA9PT0gJ2J1bicpIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoY3gsIGN5IC0gMjQsIDEwLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgLy8gSGFpciB0aWVcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjRjRCOTQyJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhjeCwgY3kgLSAyMiwgNiwgMCwgTWF0aC5QSSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfSBlbHNlIGlmIChvcHRzLmhhaXJTdHlsZSA9PT0gJ2N1cmx5Jykge1xuICAgICAgY29uc3QgY3VybHMgPSBbXG4gICAgICAgIFtjeCAtIDE3LCBjeSAtIDE0XSxcbiAgICAgICAgW2N4IC0gOCwgY3kgLSAyMl0sXG4gICAgICAgIFtjeCArIDYsIGN5IC0gMjJdLFxuICAgICAgICBbY3ggKyAxNywgY3kgLSAxNF0sXG4gICAgICBdO1xuICAgICAgZm9yIChjb25zdCBbcXgsIHF5XSBvZiBjdXJscykge1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMocXgsIHF5LCA4LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKG9wdHMuaGFpclN0eWxlID09PSAnYm9iJykge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhjeCAtIDE4LCBjeSArIDEsIDcsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5hcmMoY3ggKyAxOCwgY3kgKyAxLCA3LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH0gZWxzZSBpZiAob3B0cy5oYWlyU3R5bGUgPT09ICdwYXJ0ZWQnKSB7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsMjU1LDI1NSwwLjI4KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoY3ggLSA1LCBjeSAtIDEyLCA4LCBNYXRoLlBJICogMS4xLCBNYXRoLlBJICogMS44KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdlbmVyYXRlQWxsVmVjdG9yVGV4dHVyZXMoc2NlbmU6IFBoYXNlci5TY2VuZSk6IHZvaWQge1xuICAvLyAxLiBEaW5pbmcgQXJlYSBXYXJtIFdvb2QgRmxvb3IgKDI1NngyNTYgc2VhbWxlc3MpXG4gIG1ha2VDYW52YXMoc2NlbmUsICdmbG9vcl93b29kJywgMjU2LCAyNTYsIChjdHgsIHcsIGgpID0+IHtcbiAgICBjdHguZmlsbFN0eWxlID0gJyNFOEM2OUInO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIGNvbnN0IHBsYW5rSCA9IDMyO1xuICAgIGNvbnN0IHRvbmVzID0gWycjRTZDMTk0JywgJyNFQkNCQTInLCAnI0UyQkE4QicsICcjRThDNDk3J107XG4gICAgZm9yIChsZXQgcm93ID0gMDsgcm93IDwgaCAvIHBsYW5rSDsgcm93KyspIHtcbiAgICAgIGNvbnN0IHkgPSByb3cgKiBwbGFua0g7XG4gICAgICBjb25zdCBvZmZzZXQgPSAocm93ICUgMikgKiAxMjg7XG4gICAgICBmb3IgKGxldCBjb2wgPSAtMTsgY29sIDwgMzsgY29sKyspIHtcbiAgICAgICAgY29uc3QgeCA9IGNvbCAqIDEyOCArIG9mZnNldDtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IHRvbmVzWyhyb3cgKyBNYXRoLmFicyhjb2wpKSAlIHRvbmVzLmxlbmd0aF07XG4gICAgICAgIGN0eC5maWxsUmVjdCh4LCB5LCAxMjgsIHBsYW5rSCk7XG5cbiAgICAgICAgLy8gU3VidGxlIGdyYWluIGxpbmVzXG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE0MCwgODgsIDU4LCAwLjE0KSc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbyh4ICsgMTIsIHkgKyAxMCk7XG4gICAgICAgIGN0eC5saW5lVG8oeCArIDExMiwgeSArIDEwKTtcbiAgICAgICAgY3R4Lm1vdmVUbyh4ICsgMjgsIHkgKyAyMik7XG4gICAgICAgIGN0eC5saW5lVG8oeCArIDk4LCB5ICsgMjIpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgICAgLy8gUGxhbmsgc2VhbVxuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxMTAsIDY4LCA0MiwgMC4yMiknO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgICAgY3R4LnN0cm9rZVJlY3QoeCwgeSwgMTI4LCBwbGFua0gpO1xuICAgICAgfVxuICAgIH1cbiAgfSk7XG5cbiAgLy8gMi4gS2l0Y2hlbiBDaGVja2VyYm9hcmQgVGlsZSBGbG9vciAoMjU2eDI1NiBzZWFtbGVzcylcbiAgbWFrZUNhbnZhcyhzY2VuZSwgJ2Zsb29yX2tpdGNoZW4nLCAyNTYsIDI1NiwgKGN0eCwgdywgaCkgPT4ge1xuICAgIGNvbnN0IHRpbGUgPSA2NDtcbiAgICBmb3IgKGxldCByID0gMDsgciA8IDQ7IHIrKykge1xuICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCA0OyBjKyspIHtcbiAgICAgICAgY29uc3QgZXZlbiA9IChyICsgYykgJSAyID09PSAwO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gZXZlbiA/ICcjRjlFRkUyJyA6ICcjRTVDREI0JztcbiAgICAgICAgY3R4LmZpbGxSZWN0KGMgKiB0aWxlLCByICogdGlsZSwgdGlsZSwgdGlsZSk7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDEzMCwgOTIsIDY0LCAwLjIyKSc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgICAgICBjdHguc3Ryb2tlUmVjdChjICogdGlsZSArIDEsIHIgKiB0aWxlICsgMSwgdGlsZSAtIDIsIHRpbGUgLSAyKTtcbiAgICAgIH1cbiAgICB9XG4gIH0pO1xuXG4gIC8vIDMuIENhZmUgV2luZG93IHdpdGggU2t5ICYgR2xhc3MgUmVmbGVjdGlvbnMgKDI1Nng2NClcbiAgbWFrZUNhbnZhcyhzY2VuZSwgJ3dpbmRvd19wYW5lJywgMjU2LCA2NCwgKGN0eCwgdywgaCkgPT4ge1xuICAgIC8vIE91dGVyIHdvb2RlbiBmcmFtZVxuICAgIHJvdW5kUmVjdFBhdGgoY3R4LCA0LCA4LCB3IC0gOCwgaCAtIDE2LCAxMCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjN0M0QjJGJztcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5saW5lV2lkdGggPSA0O1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IElOSztcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBTa3ktYmx1ZSBnbGFzcyBwYW5lc1xuICAgIHJvdW5kUmVjdFBhdGgoY3R4LCAxNCwgMTUsIHcgLSAyOCwgaCAtIDMwLCA1KTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyNCOEU0RjInO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBEaWFnb25hbCBjcmlzcCBnbGFzcyByZWZsZWN0aW9uc1xuICAgIGN0eC5zYXZlKCk7XG4gICAgcm91bmRSZWN0UGF0aChjdHgsIDE0LCAxNSwgdyAtIDI4LCBoIC0gMzAsIDUpO1xuICAgIGN0eC5jbGlwKCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDI1NSwgMjU1LCAyNTUsIDAuNTUpJztcbiAgICBmb3IgKGxldCB4ID0gMjQ7IHggPCB3OyB4ICs9IDY4KSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHgsIDEyKTtcbiAgICAgIGN0eC5saW5lVG8oeCArIDE4LCAxMik7XG4gICAgICBjdHgubGluZVRvKHggLSA0LCBoIC0gMTIpO1xuICAgICAgY3R4LmxpbmVUbyh4IC0gMjIsIGggLSAxMik7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gTXVsbGlvbnNcbiAgICBjdHguZmlsbFN0eWxlID0gJyM3QzRCMkYnO1xuICAgIGN0eC5maWxsUmVjdCh3IC8gMiAtIDQsIDEyLCA4LCBoIC0gMjQpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IElOSztcbiAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICByb3VuZFJlY3RQYXRoKGN0eCwgMTQsIDE1LCB3IC0gMjgsIGggLSAzMCwgNSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9KTtcblxuICAvLyA0LiBEb3VibGUgR2xhc3MgRW50cmFuY2UgRG9vciAoMjU2eDY0KVxuICBtYWtlQ2FudmFzKHNjZW5lLCAnZG9vcl9kb3VibGUnLCAyNTYsIDY0LCAoY3R4LCB3LCBoKSA9PiB7XG4gICAgLy8gRnJhbWVcbiAgICByb3VuZFJlY3RQYXRoKGN0eCwgOCwgNiwgdyAtIDE2LCBoIC0gMTIsIDgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzZEM0YyNic7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBJTks7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gTGVmdCAmIFJpZ2h0IGdsYXNzIGRvb3IgcGFuZWxzXG4gICAgZm9yIChjb25zdCBkeCBvZiBbMTgsIHcgLyAyICsgNF0pIHtcbiAgICAgIHJvdW5kUmVjdFBhdGgoY3R4LCBkeCwgMTQsIHcgLyAyIC0gMjIsIGggLSAyOCwgNCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNDN0VDRjcnO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gSU5LO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBTaGVlblxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDI1NSwyNTUsMjU1LDAuNTUpJztcbiAgICAgIGN0eC5maWxsUmVjdChkeCArIDEwLCAxOCwgMTgsIGggLSAzNik7XG4gICAgfVxuXG4gICAgLy8gQnJhc3MgaGFuZGxlc1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI0Y0Qjk0Mic7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gSU5LO1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjU7XG4gICAgcm91bmRSZWN0UGF0aChjdHgsIHcgLyAyIC0gMTQsIGggLyAyIC0gNSwgOCwgMTAsIDMpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIHJvdW5kUmVjdFBhdGgoY3R4LCB3IC8gMiArIDYsIGggLyAyIC0gNSwgOCwgMTAsIDMpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9KTtcblxuICAvLyA1LiBXZWxjb21lIE1hdCAoMTI4eDY0KVxuICBtYWtlQ2FudmFzKHNjZW5lLCAnd2VsY29tZV9tYXQnLCAxMjgsIDY0LCAoY3R4LCB3LCBoKSA9PiB7XG4gICAgcm91bmRSZWN0UGF0aChjdHgsIDgsIDEwLCB3IC0gMTYsIGggLSAyMCwgMTApO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI0M3OEE1Mic7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgubGluZVdpZHRoID0gMy41O1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IElOSztcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICByb3VuZFJlY3RQYXRoKGN0eCwgMTYsIDE3LCB3IC0gMzIsIGggLSAzNCwgNik7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyM3QzRCMkYnO1xuICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzVDMzYyMSc7XG4gICAgY3R4LmZvbnQgPSAnYm9sZCAxNHB4IFwiVmFyZWxhIFJvdW5kXCIsIHNhbnMtc2VyaWYnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY3R4LmZpbGxUZXh0KCdXRUxDT01FJywgdyAvIDIsIGggLyAyICsgMSk7XG4gIH0pO1xuXG4gIC8vIDYuIFdhbGwgTWVudSBCb2FyZCAoMjU2eDY0KVxuICBtYWtlQ2FudmFzKHNjZW5lLCAnbWVudV9ib2FyZCcsIDI1NiwgNjQsIChjdHgsIHcsIGgpID0+IHtcbiAgICByb3VuZFJlY3RQYXRoKGN0eCwgNiwgOCwgdyAtIDEyLCBoIC0gMTYsIDEwKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyM4QzU4M0EnO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDQ7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gSU5LO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIHJvdW5kUmVjdFBhdGgoY3R4LCAxNCwgMTQsIHcgLSAyOCwgaCAtIDI4LCA2KTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyMzNjRBNDInO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gJyNGRkY3RUInO1xuICAgIGN0eC5mb250ID0gJ2JvbGQgMTZweCBcIlZhcmVsYSBSb3VuZFwiLCBzYW5zLXNlcmlmJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGN0eC5maWxsVGV4dCgnQ0FGRSBNRU5VICBcdTIwMjIgIFx1MDBBMzEyIC0gXHUwMEEzMTgnLCB3IC8gMiwgaCAvIDIgKyAxKTtcbiAgfSk7XG5cbiAgLy8gNy4gRXNwcmVzc28gTWFjaGluZSBTdGF0aW9uICgxMjh4MTI4KVxuICBtYWtlQ2FudmFzKHNjZW5lLCAnc3RhdGlvbl9lc3ByZXNzbycsIDEyOCwgMTI4LCAoY3R4LCB3LCBoKSA9PiB7XG4gICAgLy8gU2hhZG93XG4gICAgcm91bmRSZWN0UGF0aChjdHgsIDE0LCAyMiwgMTAwLCA5MiwgMTYpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg1OSwgMzUsIDIyLCAwLjIpJztcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gQmFzZSBtYWNoaW5lIGJvZHkgKHRlcnJhY290dGEpXG4gICAgcm91bmRSZWN0UGF0aChjdHgsIDE0LCAxNiwgMTAwLCA4OCwgMTYpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI0Q5NkI0Myc7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBJTks7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gQnJ1c2hlZCBzdGVlbCB0b3AgdHJheSAoY3VwIHdhcm1lcilcbiAgICByb3VuZFJlY3RQYXRoKGN0eCwgMjIsIDIyLCA4NCwgMzQsIDgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI0U2RUNFRic7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBJTks7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gTWluaSB3YXJtaW5nIGN1cHMgb24gdG9wXG4gICAgZm9yIChjb25zdCBjeCBvZiBbNDAsIDY0LCA4OF0pIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoY3gsIDM5LCA5LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNGRkZERjknO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyLjU7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBJTks7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gRHJpcCB0cmF5XG4gICAgcm91bmRSZWN0UGF0aChjdHgsIDI0LCA3MCwgODAsIDI0LCA2KTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyM5QkE3QUUnO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gSU5LO1xuICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIER1YWwgZ3JvdXAgaGVhZHMgJiBwb3J0YWZpbHRlcnNcbiAgICBmb3IgKGNvbnN0IGd4IG9mIFs0NiwgODJdKSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGd4LCA3NCwgMTAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzVENjk3MCc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBIYW5kbGVcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IElOSztcbiAgICAgIGN0eC5saW5lV2lkdGggPSA2O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhneCwgODQpO1xuICAgICAgY3R4LmxpbmVUbyhneCwgMTAwKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyBQcmVzc3VyZSBnYXVnZVxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKDY0LCA2MiwgNywgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI0ZGRjdFQic7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgubGluZVdpZHRoID0gMi41O1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IElOSztcbiAgICBjdHguc3Ryb2tlKCk7XG4gIH0pO1xuXG4gIC8vIDguIENvbGQgRHJpbmsgLyBCbGVuZGVyIFN0YXRpb24gKDEyOHgxMjgpXG4gIG1ha2VDYW52YXMoc2NlbmUsICdzdGF0aW9uX2NvbGRfZHJpbmsnLCAxMjgsIDEyOCwgKGN0eCwgdywgaCkgPT4ge1xuICAgIC8vIFNoYWRvd1xuICAgIHJvdW5kUmVjdFBhdGgoY3R4LCAxNCwgMjIsIDEwMCwgOTIsIDE2KTtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNTksIDM1LCAyMiwgMC4yKSc7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIE1pbnQgcHJlcCBtYXRcbiAgICByb3VuZFJlY3RQYXRoKGN0eCwgMTQsIDE2LCAxMDAsIDg4LCAxNik7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjN0NDNDlFJztcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5saW5lV2lkdGggPSA0O1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IElOSztcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBCbGVuZGVyIGJhc2UgJiBjbGVhciBwaXRjaGVyXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoNDYsIDU4LCAyMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI0U2RUNFRic7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgubGluZVdpZHRoID0gMy41O1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IElOSztcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyg0NiwgNTgsIDE1LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjOUZFMEE4JztcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIExpZCBrbm9iXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoNDYsIDU4LCA1LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjNUMzNjIxJztcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gSWNlIGJ1Y2tldFxuICAgIHJvdW5kUmVjdFBhdGgoY3R4LCA3NiwgMjYsIDMwLCAzMiwgOCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjQzdFQ0Y3JztcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IElOSztcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgLy8gSWNlIGN1YmVzXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjRkZGRkZGJztcbiAgICBjdHguZmlsbFJlY3QoODIsIDMyLCA4LCA4KTtcbiAgICBjdHguZmlsbFJlY3QoOTIsIDQwLCA4LCA4KTtcbiAgICBjdHguZmlsbFJlY3QoODIsIDQ0LCA3LCA3KTtcblxuICAgIC8vIEZsYXZvdXIgc3lydXAgYm90dGxlc1xuICAgIGNvbnN0IHN5cnVwcyA9IFtcbiAgICAgIFs4MiwgNzgsICcjRjRCOTQyJ10sXG4gICAgICBbOTgsIDc4LCAnI0UwNkM3NSddLFxuICAgIF0gYXMgY29uc3Q7XG4gICAgZm9yIChjb25zdCBbc3gsIHN5LCBjb2xdIG9mIHN5cnVwcykge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhzeCwgc3ksIDgsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBjb2w7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IElOSztcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoc3gsIHN5LCAzLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNGRkZERjknO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG4gIH0pO1xuXG4gIC8vIDkuIFBhc3RyeSBPdmVuIFN0YXRpb24gKDEyOHgxMjgpXG4gIG1ha2VDYW52YXMoc2NlbmUsICdzdGF0aW9uX292ZW4nLCAxMjgsIDEyOCwgKGN0eCwgdywgaCkgPT4ge1xuICAgIHJvdW5kUmVjdFBhdGgoY3R4LCAxNCwgMjIsIDEwMCwgOTIsIDE0KTtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNTksIDM1LCAyMiwgMC4yKSc7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIFdhcm0gY3JlYW0gJiB0ZXJyYWNvdHRhIG92ZW4gYm9keVxuICAgIHJvdW5kUmVjdFBhdGgoY3R4LCAxNCwgMTYsIDEwMCwgODgsIDE0KTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyNFNTk2NUUnO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDQ7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gSU5LO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIEJha2luZyBzaGVldCB0cmF5IG9uIHRvcFxuICAgIHJvdW5kUmVjdFBhdGgoY3R4LCAyNCwgMjQsIDgwLCA1MCwgOCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjNUU2ODcwJztcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IElOSztcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBNaW5pIGdvbGRlbiBjcm9pc3NhbnRzIGJha2luZ1xuICAgIGZvciAoY29uc3QgW2J4LCBieV0gb2YgW1xuICAgICAgWzQ2LCA0OV0sXG4gICAgICBbODIsIDQ5XSxcbiAgICBdKSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZWxsaXBzZShieCwgYnksIDEzLCA4LCAtMC4zLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNGMkI4NTcnO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyLjU7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBJTks7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gT3ZlbiBjb250cm9sIGRpYWxzIGFsb25nIGZyb250XG4gICAgZm9yIChjb25zdCBkeCBvZiBbMzYsIDY0LCA5Ml0pIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoZHgsIDkwLCA2LjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI0ZGRjdFQic7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IElOSztcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gIH0pO1xuXG4gIC8vIDEwLiBGb29kIFByZXAgQ3V0dGluZyBCb2FyZCBTdGF0aW9uICgxMjh4MTI4KVxuICBtYWtlQ2FudmFzKHNjZW5lLCAnc3RhdGlvbl9mb29kX3ByZXAnLCAxMjgsIDEyOCwgKGN0eCwgdywgaCkgPT4ge1xuICAgIHJvdW5kUmVjdFBhdGgoY3R4LCAxNCwgMjIsIDEwMCwgOTIsIDE0KTtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNTksIDM1LCAyMiwgMC4yKSc7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIFdvb2RlbiBidXRjaGVyIGJsb2NrXG4gICAgcm91bmRSZWN0UGF0aChjdHgsIDE0LCAxNiwgMTAwLCA4OCwgMTQpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI0Q2QTE2Qic7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBJTks7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gSW5uZXIgY3V0dGluZyBib2FyZFxuICAgIHJvdW5kUmVjdFBhdGgoY3R4LCAyNCwgMjYsIDU2LCA2NCwgOCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjRUFDMzk0JztcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IElOSztcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBCcmVhZCAmIGZyZXNoIGxldHR1Y2Ugb24gYm9hcmRcbiAgICByb3VuZFJlY3RQYXRoKGN0eCwgMzQsIDQyLCAzMCwgMjgsIDYpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI0Y2RDc5QSc7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjNkNCODc4JztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyg0OSwgNTYsIDksIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gQ2hlZiBrbmlmZSByZXN0aW5nIGJlc2lkZSBib2FyZFxuICAgIGN0eC5maWxsU3R5bGUgPSAnI0RDRTRFOCc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gSU5LO1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjU7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oOTIsIDI2KTtcbiAgICBjdHgubGluZVRvKDEwMiwgMjYpO1xuICAgIGN0eC5saW5lVG8oMTAyLCA2Nik7XG4gICAgY3R4LmxpbmVUbyg5MiwgNjIpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICByb3VuZFJlY3RQYXRoKGN0eCwgOTMsIDY2LCA4LCAyMiwgMyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjNUMzNjIxJztcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgfSk7XG5cbiAgLy8gMTEuIEtpdGNoZW4gU2luayAmIFV0ZW5zaWxzIFJhY2sgKDI1NngxMjgpXG4gIG1ha2VDYW52YXMoc2NlbmUsICdwcm9wX3NpbmtfdXRlbnNpbHMnLCAyNTYsIDEyOCwgKGN0eCwgdywgaCkgPT4ge1xuICAgIC8vIENvdW50ZXIgYmFzZVxuICAgIHJvdW5kUmVjdFBhdGgoY3R4LCA4LCAxNiwgMjQwLCA5NiwgMTQpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI0U1RDVDMyc7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBJTks7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gU3RhaW5sZXNzIHNpbmsgYmFzaW4gKGxlZnQgaGFsZilcbiAgICByb3VuZFJlY3RQYXRoKGN0eCwgMjIsIDI4LCA5MiwgNzIsIDEwKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyNDOUQ1REMnO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDMuNTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBJTks7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgcm91bmRSZWN0UGF0aChjdHgsIDMyLCAzOCwgNzIsIDUyLCA4KTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyNBN0JBQzUnO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gRHJhaW4gJiBUYXBcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyg2OCwgNjQsIDYsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyM1RDY5NzAnO1xuICAgIGN0eC5maWxsKCk7XG4gICAgcm91bmRSZWN0UGF0aChjdHgsIDYzLCAyMiwgMTAsIDI2LCA0KTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyNFNkVDRUYnO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gVXRlbnNpbCByYWNrIChyaWdodCBoYWxmKTogd2hpc2ssIHNwYXR1bGEsIGtuaWZlLCBsYWRsZVxuICAgIHJvdW5kUmVjdFBhdGgoY3R4LCAxMzAsIDI4LCAxMDQsIDcyLCAxMCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjRDQ5QTZBJztcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IElOSztcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBLbmlmZVxuICAgIGN0eC5maWxsU3R5bGUgPSAnI0U2RUNFRic7XG4gICAgY3R4LmZpbGxSZWN0KDE0NCwgMzgsIDgsIDMwKTtcbiAgICBjdHguc3Ryb2tlUmVjdCgxNDQsIDM4LCA4LCAzMCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjNUMzNjIxJztcbiAgICBjdHguZmlsbFJlY3QoMTQ1LCA2OCwgNiwgMjApO1xuXG4gICAgLy8gU3BhdHVsYVxuICAgIGN0eC5maWxsU3R5bGUgPSAnI0Q5NkI0Myc7XG4gICAgcm91bmRSZWN0UGF0aChjdHgsIDE2OCwgMzgsIDE2LCAyMiwgNCk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjNUMzNjIxJztcbiAgICBjdHguZmlsbFJlY3QoMTczLCA2MCwgNiwgMjgpO1xuXG4gICAgLy8gV2hpc2tcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzVENjk3MCc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDIuNTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmVsbGlwc2UoMjAyLCA1MCwgNywgMTMsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5lbGxpcHNlKDIwMiwgNTAsIDMsIDEzLCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzVGQTY3RSc7XG4gICAgY3R4LmZpbGxSZWN0KDE5OSwgNjMsIDYsIDI0KTtcblxuICAgIC8vIExhZGxlXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoMjIyLCA0OCwgNywgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI0M5RDVEQyc7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBJTks7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzVDMzYyMSc7XG4gICAgY3R4LmZpbGxSZWN0KDIxOSwgNTUsIDYsIDMyKTtcbiAgfSk7XG5cbiAgLy8gMTIuIEN1cCwgR2xhc3MgJiBQbGF0ZSBTdGFja3MgKDEyOHgxMjgpXG4gIG1ha2VDYW52YXMoc2NlbmUsICdwcm9wX2N1cF9zdGFjaycsIDEyOCwgMTI4LCAoY3R4KSA9PiB7XG4gICAgLy8gUG9yY2VsYWluIHBsYXRlcyBzdGFja1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKDQyLCA0NiwgMjIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyNGRkZERjknO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDMuNTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBJTks7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKDQyLCA0NiwgMTMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI0Q5QzhCNic7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gQ2VyYW1pYyBjb2ZmZWUgY3Vwc1xuICAgIGZvciAoY29uc3QgW2N4LCBjeV0gb2YgW1xuICAgICAgWzg4LCA0Ml0sXG4gICAgICBbOTQsIDc0XSxcbiAgICBdKSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGN4LCBjeSwgMTMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI0ZGRjdFQic7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBJTks7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGN4LCBjeSwgNywgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjRThEOEM2JztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuXG4gICAgLy8gQ2xlYXIgZ2xhc3Nlc1xuICAgIGZvciAoY29uc3QgW2d4LCBneV0gb2YgW1xuICAgICAgWzQwLCA4OF0sXG4gICAgICBbNjYsIDk0XSxcbiAgICBdKSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGd4LCBneSwgMTEsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxODQsIDIyOCwgMjQyLCAwLjg1KSc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuODtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IElOSztcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gIH0pO1xuXG4gIC8vIDEzLiBDYXNoIFJlZ2lzdGVyICYgVGlwIEphciAoMTI4eDEyOClcbiAgbWFrZUNhbnZhcyhzY2VuZSwgJ3Byb3BfcmVnaXN0ZXInLCAxMjgsIDEyOCwgKGN0eCkgPT4ge1xuICAgIC8vIFJlZ2lzdGVyIGJvZHlcbiAgICByb3VuZFJlY3RQYXRoKGN0eCwgMTgsIDI4LCA1OCwgNjIsIDEwKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyM1RkE2N0UnO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDMuNTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBJTks7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gU2NyZWVuXG4gICAgcm91bmRSZWN0UGF0aChjdHgsIDI2LCAzNiwgNDIsIDE4LCA0KTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyMyRjNFMzcnO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjQThGMEM2JztcbiAgICBjdHguZmlsbFJlY3QoMzIsIDQyLCAyMiwgNik7XG5cbiAgICAvLyBLZXlwYWQgYnV0dG9uc1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI0ZGRjdFQic7XG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCAyOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgMzsgYysrKSB7XG4gICAgICAgIGN0eC5maWxsUmVjdCgyOCArIGMgKiAxMywgNjIgKyByICogMTEsIDksIDcpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEdsYXNzIFRpcCBKYXIgd2l0aCBjb2luc1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKDk4LCA2NiwgMTcsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjA1LCAyMzgsIDI0OCwgMC44NSknO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gSU5LO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICAvLyBHb2xkIGNvaW5zIGluc2lkZVxuICAgIGN0eC5maWxsU3R5bGUgPSAnI0Y0Qjk0Mic7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoOTQsIDY0LCA1LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmFyYygxMDMsIDY4LCA1LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmFyYyg5OCwgNzIsIDUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICB9KTtcblxuICAvLyAxNC4gUGFzdHJ5IEdsYXNzIERpc3BsYXkgQ2FzZSAoMTI4eDEyOClcbiAgbWFrZUNhbnZhcyhzY2VuZSwgJ3Byb3BfcGFzdHJ5X2Nhc2UnLCAxMjgsIDEyOCwgKGN0eCkgPT4ge1xuICAgIHJvdW5kUmVjdFBhdGgoY3R4LCAxNCwgMjIsIDEwMCwgODQsIDEyKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyNGRkY3RUInO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDQ7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gSU5LO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFBhc3RyaWVzIHZpc2libGUgaW5zaWRlXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjRjJCODU3JztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBJTks7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDIuNTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmVsbGlwc2UoNDIsIDQ4LCAxNCwgOSwgLTAuMywgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gQmVycnkgY2FrZSBzbGljZVxuICAgIGN0eC5maWxsU3R5bGUgPSAnI0Y3QzlENCc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oNzYsIDQwKTtcbiAgICBjdHgubGluZVRvKDk4LCA1Mik7XG4gICAgY3R4LmxpbmVUbyg3NCwgNTgpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIE11ZmZpbnNcbiAgICBjdHguZmlsbFN0eWxlID0gJyNDOThBNEInO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKDQ2LCA4MCwgMTAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguYXJjKDgyLCA4MCwgMTAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIEdsYXNzIHNoZWVuIG92ZXIgdG9wXG4gICAgcm91bmRSZWN0UGF0aChjdHgsIDE4LCAyNiwgOTIsIDc2LCA4KTtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTk1LCAyMzYsIDI0OCwgMC4zNSknO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjU1LCAyNTUsIDI1NSwgMC43KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDQ7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oMjgsIDM0KTtcbiAgICBjdHgubGluZVRvKDQ4LCAzNCk7XG4gICAgY3R4Lm1vdmVUbygyOCwgNDQpO1xuICAgIGN0eC5saW5lVG8oMzgsIDQ0KTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gIH0pO1xuXG4gIC8vIDE1LiBDYWZlIFBlZGFsIEJpbiAoNjR4NjQpXG4gIG1ha2VDYW52YXMoc2NlbmUsICdzdGF0aW9uX2JpbicsIDY0LCA2NCwgKGN0eCkgPT4ge1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKDMyLCAzNCwgMjIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNTksIDM1LCAyMiwgMC4yKSc7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKDMyLCAzMiwgMjAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyM3MzhDODInO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDMuNTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBJTks7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoMzIsIDMyLCAxMywgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzRCNUU1Nic7XG4gICAgY3R4LmZpbGwoKTtcbiAgfSk7XG5cbiAgLy8gMTYuIFJvdW5kIERpbmluZyBUYWJsZSAoMTI4eDEyOClcbiAgbWFrZUNhbnZhcyhzY2VuZSwgJ3RhYmxlX3JvdW5kJywgMTI4LCAxMjgsIChjdHgpID0+IHtcbiAgICAvLyBTaGFkb3dcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyg2NCwgNzAsIDQ4LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDU5LCAzNSwgMjIsIDAuMjIpJztcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gV29vZCB0YWJsZXRvcFxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKDY0LCA2MiwgNDYsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyNCODc2NDYnO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDQuNTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBJTks7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gSW5uZXIgYmV2ZWwgJiB3YXJtIGhpZ2hsaWdodFxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKDY0LCA2MiwgMzcsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyNDOTg5NTcnO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBDZW50cmUgY29hc3RlciAvIG5hcGtpbiBhY2NlbnRcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyg2NCwgNjIsIDEyLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjRkZGN0VCJztcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjOUM2MjM5JztcbiAgICBjdHguc3Ryb2tlKCk7XG4gIH0pO1xuXG4gIC8vIDE3LiBXb29kZW4gQ2hhaXIgKDY0eDY0KVxuICBtYWtlQ2FudmFzKHNjZW5lLCAnY2hhaXJfd29vZCcsIDY0LCA2NCwgKGN0eCkgPT4ge1xuICAgIC8vIFNoYWRvd1xuICAgIHJvdW5kUmVjdFBhdGgoY3R4LCAxMiwgMTYsIDQwLCAzOCwgMTApO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg1OSwgMzUsIDIyLCAwLjIpJztcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gQ3VzaGlvbiBzZWF0XG4gICAgcm91bmRSZWN0UGF0aChjdHgsIDEyLCAxMiwgNDAsIDM2LCAxMCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjRDk2QjQzJztcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5saW5lV2lkdGggPSAzLjU7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gSU5LO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFdvb2RlbiBiYWNrcmVzdCBiYXIgKHRvcCBlZGdlKVxuICAgIHJvdW5kUmVjdFBhdGgoY3R4LCAxMCwgOCwgNDQsIDEyLCA2KTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyM4QzU4M0EnO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9KTtcblxuICAvLyAxOC4gQ291bnRlciBTdG9vbCAoNjR4NjQpXG4gIG1ha2VDYW52YXMoc2NlbmUsICdzdG9vbF9jb3VudGVyJywgNjQsIDY0LCAoY3R4KSA9PiB7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoMzIsIDM1LCAxOSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg1OSwgMzUsIDIyLCAwLjIpJztcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoMzIsIDMyLCAxOCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI0Q5NkI0Myc7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgubGluZVdpZHRoID0gMy41O1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IElOSztcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYygzMiwgMzIsIDEwLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjRTU4MDVCJztcbiAgICBjdHguZmlsbCgpO1xuICB9KTtcblxuICAvLyAxOS4gUG90dGVkIFBsYW50ICgxMjh4MTI4KVxuICBtYWtlQ2FudmFzKHNjZW5lLCAncGxhbnRfcG90dGVkJywgMTI4LCAxMjgsIChjdHgpID0+IHtcbiAgICAvLyBTaGFkb3dcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyg2NCwgNzAsIDM2LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDU5LCAzNSwgMjIsIDAuMiknO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBUZXJyYWNvdHRhIHBvdCByaW1cbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyg2NCwgNjQsIDI4LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjRDk2QjQzJztcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5saW5lV2lkdGggPSA0O1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IElOSztcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBTb2lsXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoNjQsIDY0LCAyMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzZCNDIyOSc7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIEx1c2ggcmFkaWF0aW5nIHZlY3RvciBsZWF2ZXNcbiAgICBjb25zdCBsZWF2ZXMgPSBbMCwgMC45LCAxLjgsIDIuNywgMy42LCA0LjUsIDUuNF07XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBsZWF2ZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSBsZWF2ZXNbaV07XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnRyYW5zbGF0ZSg2NCwgNjQpO1xuICAgICAgY3R4LnJvdGF0ZShhKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKDIyLCAwLCAxOCwgMTAsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBpICUgMiA9PT0gMCA/ICcjNUZBNjdFJyA6ICcjN0JDMjk4JztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IElOSztcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuICB9KTtcblxuICAvLyAyMC4gTWVudSBJdGVtOiBWZWx2ZXQgTGF0dGUgKDY0eDY0KVxuICBtYWtlQ2FudmFzKHNjZW5lLCAnaXRlbV9sYXR0ZScsIDY0LCA2NCwgKGN0eCkgPT4ge1xuICAgIC8vIFNhdWNlclxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKDMyLCAzMiwgMjQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyNGRkZERjknO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gSU5LO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIEN1cCBoYW5kbGVcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyg1MiwgMzIsIDYsIC1NYXRoLlBJIC8gMiwgTWF0aC5QSSAvIDIpO1xuICAgIGN0eC5saW5lV2lkdGggPSA0O1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IElOSztcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBDdXAgcmltXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoMzIsIDMyLCAxNywgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI0ZGRjdFQic7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBDb2ZmZWUgY3JlbWFcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYygzMiwgMzIsIDEzLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjQTY2QTQzJztcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gSGVhcnQgbGF0dGUgYXJ0XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjRkZGN0VCJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbygzMiwgMzkpO1xuICAgIGN0eC5iZXppZXJDdXJ2ZVRvKDIzLCAzMywgMjQsIDI0LCAzMiwgMjkpO1xuICAgIGN0eC5iZXppZXJDdXJ2ZVRvKDQwLCAyNCwgNDEsIDMzLCAzMiwgMzkpO1xuICAgIGN0eC5maWxsKCk7XG4gIH0pO1xuXG4gIC8vIDIxLiBNZW51IEl0ZW06IEljZWQgTWF0Y2hhIC8gQ29sZCBEcmluayAoNjR4NjQpXG4gIG1ha2VDYW52YXMoc2NlbmUsICdpdGVtX2ljZWQnLCA2NCwgNjQsIChjdHgpID0+IHtcbiAgICAvLyBDbGVhciBnbGFzcyBib2R5XG4gICAgcm91bmRSZWN0UGF0aChjdHgsIDE2LCAxNCwgMzIsIDQwLCA4KTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyNDN0VDRjcnO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gSU5LO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIE1hdGNoYSBkcmluayBmaWxsXG4gICAgcm91bmRSZWN0UGF0aChjdHgsIDE5LCAyNCwgMjYsIDI3LCA1KTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyM3Q0M0OUUnO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBDcmVhbSBmb2FtIGxheWVyXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjRkZGN0VCJztcbiAgICBjdHguZmlsbFJlY3QoMTksIDIwLCAyNiwgNyk7XG5cbiAgICAvLyBJY2UgY3ViZXNcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjU1LDI1NSwyNTUsMC44KSc7XG4gICAgY3R4LmZpbGxSZWN0KDIyLCAyOSwgOCwgOCk7XG4gICAgY3R4LmZpbGxSZWN0KDM0LCAzNSwgOCwgOCk7XG5cbiAgICAvLyBTdHJpcGVkIHN0cmF3XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyNEOTZCNDMnO1xuICAgIGN0eC5saW5lV2lkdGggPSA0LjU7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oMzYsIDI2KTtcbiAgICBjdHgubGluZVRvKDQ0LCA2KTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gIH0pO1xuXG4gIC8vIDIyLiBNZW51IEl0ZW06IEJ1dHRlciBDcm9pc3NhbnQgKDY0eDY0KVxuICBtYWtlQ2FudmFzKHNjZW5lLCAnaXRlbV9jcm9pc3NhbnQnLCA2NCwgNjQsIChjdHgpID0+IHtcbiAgICAvLyBQbGF0ZVxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKDMyLCAzMiwgMjQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyNGRkZERjknO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gSU5LO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIEdvbGRlbiBjcm9pc3NhbnQgY3Jlc2NlbnRcbiAgICBjdHguZmlsbFN0eWxlID0gJyNGMkI4NTcnO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IElOSztcbiAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmVsbGlwc2UoMzIsIDMyLCAxOCwgMTEsIC0wLjM1LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBGbGFreSByaWRnZXNcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI0I4NzYyRSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDIuNTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbygyNCwgMjYpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKDI2LCAzNCwgMjIsIDM4KTtcbiAgICBjdHgubW92ZVRvKDMyLCAyMik7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oMzUsIDMyLCAzMiwgNDEpO1xuICAgIGN0eC5tb3ZlVG8oNDEsIDI0KTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyg0MywgMzAsIDQwLCAzNik7XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9KTtcblxuICAvLyAyMy4gTWVudSBJdGVtOiBDYWZlIFNhbmR3aWNoICg2NHg2NClcbiAgbWFrZUNhbnZhcyhzY2VuZSwgJ2l0ZW1fc2FuZHdpY2gnLCA2NCwgNjQsIChjdHgpID0+IHtcbiAgICAvLyBQbGF0ZVxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKDMyLCAzMiwgMjQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyNGRkZERjknO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gSU5LO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFRyaWFuZ2xlIGNsdWIgc2FuZHdpY2hcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbygxOCwgNDQpO1xuICAgIGN0eC5saW5lVG8oNDgsIDQ0KTtcbiAgICBjdHgubGluZVRvKDMyLCAxNik7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI0Y0RDA4Qic7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBJTks7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gTGV0dHVjZSAmIHRvbWF0byBwZWVrXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjNUZBNjdFJztcbiAgICBjdHguZmlsbFJlY3QoMjEsIDM5LCAyNCwgNSk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjRTA1QTVBJztcbiAgICBjdHguZmlsbFJlY3QoMjUsIDM0LCAxNiwgNCk7XG5cbiAgICAvLyBPbGl2ZSB0b290aHBpY2sgb24gdG9wXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoMzIsIDI0LCA0LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjNUZBNjdFJztcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgfSk7XG5cbiAgLy8gMjQuIENoYXJhY3RlcnMgKDEyOHgxMjgpXG4gIG1ha2VDYW52YXMoc2NlbmUsICdjaGFyX3dhaXRlcicsIDEyOCwgMTI4LCAoY3R4LCB3LCBoKSA9PiB7XG4gICAgZHJhd1RvcERvd25QZXJzb24oY3R4LCB3LCBoLCB7XG4gICAgICBzaGlydDogJyNGRkY3RUInLFxuICAgICAgc2tpbjogJyNGNUM5QTYnLFxuICAgICAgaGFpcjogJyM1QTM1MjInLFxuICAgICAgaGFpclN0eWxlOiAnYnVuJyxcbiAgICAgIGFwcm9uOiAnIzVGQTY3RScsXG4gICAgICB0cmF5OiB0cnVlLFxuICAgIH0pO1xuICB9KTtcblxuICBtYWtlQ2FudmFzKHNjZW5lLCAnY2hhcl9jaGVmJywgMTI4LCAxMjgsIChjdHgsIHcsIGgpID0+IHtcbiAgICBkcmF3VG9wRG93blBlcnNvbihjdHgsIHcsIGgsIHtcbiAgICAgIHNoaXJ0OiAnI0ZGRkRGOScsXG4gICAgICBza2luOiAnI0U4QjU4RicsXG4gICAgICBoYWlyOiAnIzRBMkMxRCcsXG4gICAgICBoYWlyU3R5bGU6ICdoYXRfY2hlZicsXG4gICAgICBzcG9vbjogdHJ1ZSxcbiAgICB9KTtcbiAgfSk7XG5cbiAgY29uc3QgcGF0cm9uUGFsZXR0ZXM6IEFycmF5PHtcbiAgICBzaGlydDogc3RyaW5nO1xuICAgIHNraW46IHN0cmluZztcbiAgICBoYWlyOiBzdHJpbmc7XG4gICAgaGFpclN0eWxlOiAncm91bmQnIHwgJ2J1bicgfCAncGFydGVkJyB8ICdjdXJseScgfCAnYm9iJztcbiAgfT4gPSBbXG4gICAgeyBzaGlydDogJyNFOEE4NDgnLCBza2luOiAnI0Y1QzlBNicsIGhhaXI6ICcjNEIyRTFFJywgaGFpclN0eWxlOiAnYm9iJyB9LFxuICAgIHsgc2hpcnQ6ICcjNEM3Njk5Jywgc2tpbjogJyNDODhFNjgnLCBoYWlyOiAnIzJBMUQxNycsIGhhaXJTdHlsZTogJ2N1cmx5JyB9LFxuICAgIHsgc2hpcnQ6ICcjRDk2QjQzJywgc2tpbjogJyNGN0Q0QjYnLCBoYWlyOiAnI0I4NUMyQScsIGhhaXJTdHlsZTogJ3BhcnRlZCcgfSxcbiAgICB7IHNoaXJ0OiAnIzdBNjhBNicsIHNraW46ICcjOUU2QjRCJywgaGFpcjogJyMyMzE5MTUnLCBoYWlyU3R5bGU6ICdidW4nIH0sXG4gICAgeyBzaGlydDogJyM1RkE2N0UnLCBza2luOiAnI0VDQzA5QicsIGhhaXI6ICcjRDlBNzRBJywgaGFpclN0eWxlOiAncm91bmQnIH0sXG4gICAgeyBzaGlydDogJyNFMDdBOEMnLCBza2luOiAnI0Q5QTM3QycsIGhhaXI6ICcjM0QyNjFDJywgaGFpclN0eWxlOiAnYm9iJyB9LFxuICBdO1xuXG4gIHBhdHJvblBhbGV0dGVzLmZvckVhY2goKHAsIGlkeCkgPT4ge1xuICAgIG1ha2VDYW52YXMoc2NlbmUsIGBjaGFyX3BhdHJvbl8ke2lkeH1gLCAxMjgsIDEyOCwgKGN0eCwgdywgaCkgPT4ge1xuICAgICAgZHJhd1RvcERvd25QZXJzb24oY3R4LCB3LCBoLCBwKTtcbiAgICB9KTtcbiAgfSk7XG5cbiAgLy8gVklQIEZvb2QgQ3JpdGljIChcIkJvc3NcIilcbiAgbWFrZUNhbnZhcyhzY2VuZSwgJ2NoYXJfdmlwJywgMTI4LCAxMjgsIChjdHgsIHcsIGgpID0+IHtcbiAgICAvLyBHb2xkZW4gYXVyYSByaW5nXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmModyAvIDIsIGggLyAyLCA0NiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNDQsIDE4NSwgNjYsIDAuMjgpJztcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjRjRCOTQyJztcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBkcmF3VG9wRG93blBlcnNvbihjdHgsIHcsIGgsIHtcbiAgICAgIHNoaXJ0OiAnIzZCMzA0QScsXG4gICAgICBza2luOiAnI0YyQzRBMCcsXG4gICAgICBoYWlyOiAnIzRBMkMxRCcsXG4gICAgICBoYWlyU3R5bGU6ICdoYXRfdmlwJyxcbiAgICAgIG1vbm9jbGU6IHRydWUsXG4gICAgfSk7XG4gIH0pO1xuXG4gIC8vIDI1LiBGWCBQYXJ0aWNsZXMgKDY0eDY0KVxuICBtYWtlQ2FudmFzKHNjZW5lLCAnZnhfc3BhcmtsZScsIDY0LCA2NCwgKGN0eCkgPT4ge1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI0ZGRDc1RSc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyNDOThFMUQnO1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjU7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oMzIsIDYpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKDM0LCAzMCwgNTgsIDMyKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbygzNCwgMzQsIDMyLCA1OCk7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oMzAsIDM0LCA2LCAzMik7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oMzAsIDMwLCAzMiwgNik7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9KTtcblxuICBtYWtlQ2FudmFzKHNjZW5lLCAnZnhfc3RlYW0nLCA2NCwgNjQsIChjdHgpID0+IHtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjU1LCAyNTAsIDI0MiwgMC44NSknO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKDI0LCAzNiwgMTMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguYXJjKDM4LCAzNCwgMTQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguYXJjKDMxLCAyNCwgMTIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICB9KTtcblxuICBtYWtlQ2FudmFzKHNjZW5lLCAnZnhfY29pbicsIDY0LCA2NCwgKGN0eCkgPT4ge1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKDMyLCAzMiwgMjIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyNGNEI5NDInO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDMuNTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBJTks7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKDMyLCAzMiwgMTQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI0ZGRjNDQyc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDIuNTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gIH0pO1xuXG4gIG1ha2VDYW52YXMoc2NlbmUsICdmeF9iYWRnZScsIDY0LCA2NCwgKGN0eCkgPT4ge1xuICAgIC8vIFJpYmJvbiB0YWlsc1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI0Q5NkI0Myc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gSU5LO1xuICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKDIwLCAzOCk7XG4gICAgY3R4LmxpbmVUbygxNCwgNTgpO1xuICAgIGN0eC5saW5lVG8oMjYsIDUyKTtcbiAgICBjdHgubGluZVRvKDMyLCA1OCk7XG4gICAgY3R4LmxpbmVUbygzMiwgMzgpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKDQ0LCAzOCk7XG4gICAgY3R4LmxpbmVUbyg1MCwgNTgpO1xuICAgIGN0eC5saW5lVG8oMzgsIDUyKTtcbiAgICBjdHgubGluZVRvKDMyLCA1OCk7XG4gICAgY3R4LmxpbmVUbygzMiwgMzgpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIEdvbGQgbWVkYWxsaW9uXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoMzIsIDI2LCAxOCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI0Y0Qjk0Mic7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBJbm5lciBzdGFyXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjRkZGN0VCJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA1OyBpKyspIHtcbiAgICAgIGNvbnN0IGExID0gLU1hdGguUEkgLyAyICsgKGkgKiBNYXRoLlBJICogMikgLyA1O1xuICAgICAgY29uc3QgYTIgPSBhMSArIE1hdGguUEkgLyA1O1xuICAgICAgY29uc3QgcjEgPSAxMDtcbiAgICAgIGNvbnN0IHIyID0gNC41O1xuICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8oMzIgKyBNYXRoLmNvcyhhMSkgKiByMSwgMjYgKyBNYXRoLnNpbihhMSkgKiByMSk7XG4gICAgICBlbHNlIGN0eC5saW5lVG8oMzIgKyBNYXRoLmNvcyhhMSkgKiByMSwgMjYgKyBNYXRoLnNpbihhMSkgKiByMSk7XG4gICAgICBjdHgubGluZVRvKDMyICsgTWF0aC5jb3MoYTIpICogcjIsIDI2ICsgTWF0aC5zaW4oYTIpICogcjIpO1xuICAgIH1cbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmZpbGwoKTtcbiAgfSk7XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ0FuQixzQkFBbUI7OztBQ0taLE1BQU0sWUFBTixNQUFnQjtBQUFBLElBQ2IsTUFBMkI7QUFBQSxJQUMzQixhQUE4QjtBQUFBLElBQzlCLFVBQTJCO0FBQUEsSUFDM0IsVUFBMkI7QUFBQSxJQUMzQixRQUFRO0FBQUEsSUFDUixXQUEwQjtBQUFBLElBQzFCLE9BQU87QUFBQSxJQUNQLFdBQVc7QUFBQSxJQUVaLFNBQWU7QUFDcEIsVUFBSSxLQUFLLFlBQVksS0FBSyxLQUFLO0FBQzdCLFlBQUksS0FBSyxJQUFJLFVBQVUsYUFBYTtBQUNsQyxlQUFLLElBQUksT0FBTyxFQUFFLE1BQU0sTUFBTTtBQUFBLFVBQUMsQ0FBQztBQUFBLFFBQ2xDO0FBQ0E7QUFBQSxNQUNGO0FBQ0EsVUFBSTtBQUNGLGNBQU0sV0FBVyxPQUFPLGdCQUFpQixPQUFrRTtBQUMzRyxZQUFJLENBQUMsU0FBVTtBQUNmLGFBQUssTUFBTSxJQUFJLFNBQVM7QUFDeEIsYUFBSyxhQUFhLEtBQUssSUFBSSxXQUFXO0FBQ3RDLGFBQUssV0FBVyxLQUFLLFFBQVEsS0FBSyxRQUFRLElBQUk7QUFDOUMsYUFBSyxXQUFXLFFBQVEsS0FBSyxJQUFJLFdBQVc7QUFFNUMsYUFBSyxVQUFVLEtBQUssSUFBSSxXQUFXO0FBQ25DLGFBQUssUUFBUSxLQUFLLFFBQVE7QUFDMUIsYUFBSyxRQUFRLFFBQVEsS0FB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QUssSUFBSSxFQUFFO0FBQzlCLFlBQU0sSUFBSSxLQUFLO0FBQ2YsWUFBTSxRQUFRLEdBQUcsUUFBUTtBQUN6QixZQUFNLFdBQ0osQ0FBQyxHQUFHLGFBQ0osT0FBTyxVQUFVLGVBQUFDLFFBQU8sU0FBUyxTQUFTLFVBQzFDLE9BQU8sVUFBVSxlQUFBQSxRQUFPLFNBQVMsU0FBUyxVQUMxQyxFQUFFLE9BQU8sS0FDVCxFQUFFLE9BQU8sS0FDVCxFQUFFLE9BQU8sS0FDVCxFQUFFLE9BQU87QUFDWCxnQkFBVSxlQUFlLFlBQVksQ0FBQztBQUN0QyxVQUFJLFVBQVU7QUFDWixjQUFNLElBQUksS0FBSyxTQUFTO0FBQ3hCLFVBQUUsQ0FBQyxJQUFJLElBQUksRUFBRSxDQUFDO0FBQ2QsVUFBRSxDQUFDLElBQUksSUFBSSxFQUFFLENBQUM7QUFDZCxVQUFFLENBQUMsSUFBSSxJQUFJLEVBQUUsQ0FBQztBQUNkLFVBQUUsQ0FBQyxJQUFJLElBQUksRUFBRSxDQUFDO0FBQUEsTUFDaEI7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLGlCQUFlLE9BQXNCO0FBRW5DLFFBQUksU0FBUyxPQUFPLE9BQU87QUFDekIsWUFBTSxRQUFRLEtBQUs7QUFBQSxRQUNqQixTQUFTLE1BQU07QUFBQSxRQUNmLElBQUksUUFBYyxDQUFDLFlBQVksV0FBVyxTQUFTLEdBQUcsQ0FBQztBQUFBLE1BQ3pELENBQUM7QUFBQSxJQUNIO0FBRUEsVUFBTSxZQUFZLFNBQVMsZUFBZSxnQkFBZ0I7QUFDMUQsVUFBTSxTQUF1QztBQUFBLE1BQzNDLE1BQU0sZUFBQUEsUUFBTztBQUFBLE1BQ2IsUUFBUSxhQUFhO0FBQUEsTUFDckIsaUJBQWlCO0FBQUEsTUFDakIsT0FBTztBQUFBLFFBQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxRQUNuQixPQUFPLE9BQU8sY0FBYztBQUFBLFFBQzVCLFFBQVEsT0FBTyxlQUFlO0FBQUEsTUFDaEM7QUFBQSxNQUNBLFFBQVE7QUFBQSxRQUNOLFdBQVc7QUFBQSxRQUNYLGNBQWM7QUFBQSxNQUNoQjtBQUFBLE1BQ0EsV0FBVztBQUFBLFFBQ1QsVUFBVSxDQUFDLFNBQVM7QUFDbEIseUNBQStCLElBQUk7QUFDbkMsZ0JBQU0sU0FBUyxLQUFLO0FBQ3BCLGNBQUksUUFBUTtBQUNWLG1CQUFPLGlCQUFpQixvQkFBb0IsQ0FBQyxNQUFNO0FBQ2pELGdCQUFFLGVBQWU7QUFBQSxZQUNuQixDQUFDO0FBQUEsVUFDSDtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsTUFDQSxPQUFPLENBQUMsU0FBUztBQUFBLElBQ25CO0FBRUEsUUFBSSxlQUFBQSxRQUFPLEtBQUssTUFBTTtBQUFBLEVBQ3hCO0FBRUEsT0FBSzsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=

import Phaser from 'phaser';
import { CafeAudio } from '../audio';
import { loadSaveData, persistSaveData, registerAutoSave } from '../platform';
import { CafeUI, getUpgradeCost } from '../ui';
import {
  DEFAULT_SAVE,
  GameStateSnapshot,
  MENU_ITEMS,
  MenuItemId,
  SaveData,
  StationKind,
  UPGRADE_DEFS,
  UpgradeId,
} from '../types';
import { generateAllVectorTextures } from '../vectors';

interface StationEntity {
  id: string;
  kind: StationKind;
  itemId?: MenuItemId;
  x: number;
  y: number;
  interactX: number;
  interactY: number;
  sprite: Phaser.GameObjects.Image;
  labelText: Phaser.GameObjects.Text;
  progressGfx: Phaser.GameObjects.Graphics;
  readyIcon?: Phaser.GameObjects.Image;
  state: 'idle' | 'prepping' | 'ready';
  prepTimer: number;
  prepDuration: number;
}

interface TableEntity {
  index: number;
  x: number;
  y: number;
  interactX: number;
  interactY: number;
  unlocked: boolean;
  container: Phaser.GameObjects.Container;
  tableSprite: Phaser.GameObjects.Image;
  servedProp?: Phaser.GameObjects.Image;
  customer: CustomerEntity | null;
}

interface CustomerEntity {
  id: number;
  isVip: boolean;
  tableIndex: number;
  order: MenuItemId;
  state: 'entering' | 'seated' | 'eating' | 'leaving';
  x: number;
  y: number;
  patience: number;
  maxPatience: number;
  alertedLow: boolean;
  eatTimer: number;
  sprite: Phaser.GameObjects.Image;
  bubbleContainer: Phaser.GameObjects.Container;
  patienceBarBg: Phaser.GameObjects.Graphics;
  patienceBarFill: Phaser.GameObjects.Graphics;
  bobPhase: number;
}

const WORLD_W = 1040;
const WORLD_H = 640;
const DAY_DURATION = 75;
const MAX_LIVES = 5;
const MAX_TRAY = 2;

export class CafeScene extends Phaser.Scene {
  private audio!: CafeAudio;
  private ui!: CafeUI;
  private save: SaveData = {
    ...DEFAULT_SAVE,
    upgrades: { ...DEFAULT_SAVE.upgrades },
  };

  private screen: GameStateSnapshot['screen'] = 'title';
  private pausedBeforeShop: GameStateSnapshot['screen'] = 'playing';
  private lives = MAX_LIVES;
  private score = 0;
  private servedToday = 0;
  private coinsEarnedToday = 0;
  private dayTimeLeft = DAY_DURATION;
  private spawnTimer = 1.2;
  private vipSpawnedToday = false;
  private nextCustomerId = 1;

  // World actors
  private player!: Phaser.GameObjects.Container;
  private playerSprite!: Phaser.GameObjects.Image;
  private traySprites: Phaser.GameObjects.Image[] = [];
  private playerX = 520;
  private playerY = 300;
  private playerBob = 0;
  private tray: MenuItemId[] = [];

  private chefSprite!: Phaser.GameObjects.Image;
  private chefBob = 0;
  private ambientSteamTimer = 0;

  // Click-to-move / target interaction
  private targetPos: { x: number; y: number } | null = null;
  private pendingStation: StationEntity | null = null;
  private pendingTable: TableEntity | null = null;
  private tapRing!: Phaser.GameObjects.Arc;

  private stations: StationEntity[] = [];
  private tables: TableEntity[] = [];
  private customers: CustomerEntity[] = [];

  // Input
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: Record<'W' | 'A' | 'S' | 'D' | 'E' | 'Q' | 'SPACE', Phaser.Input.Keyboard.Key>;
  private gamepadInteractLatch = false;

  private unsubscribeAutoSave?: () => void;
  private resizeHandler?: () => void;
  private isPaused = false;

  constructor() {
    super({ key: 'CafeScene' });
  }

  public create(): void {
    this.screen = 'title';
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

    // Hydrate saved state asynchronously without blocking first paint
    loadSaveData().then((loaded) => {
      this.save = loaded;
      this.syncTableUnlocks();
      this.ui.sync(this.getSnapshot(), DAY_DURATION, this.coinsEarnedToday);
    });

    this.unsubscribeAutoSave = registerAutoSave(() => this.save);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
      if (this.unsubscribeAutoSave) {
        this.unsubscribeAutoSave();
        this.unsubscribeAutoSave = undefined;
      }
      this.ui?.destroy();
      this.audio?.destroy();
    });

    this.ui.sync(this.getSnapshot(), DAY_DURATION, this.coinsEarnedToday);
  }

  private buildCafeRoom(): void {
    // Cozy outer backdrop around cafe walls
    this.add.rectangle(WORLD_W / 2, WORLD_H / 2, WORLD_W + 600, WORLD_H + 600, 0x4a2e1e).setDepth(0);

    // Outer wall drop shadow
    this.add.rectangle(WORLD_W / 2, WORLD_H / 2 + 8, 976, 568, 0x2f1b11, 0.45).setDepth(1);

    // Warm Dining Area wood floor
    this.add
      .tileSprite(WORLD_W / 2, 412, 916, 336, 'floor_wood')
      .setDepth(2);

    // Kitchen checkerboard tile floor
    this.add
      .tileSprite(WORLD_W / 2, 152, 916, 184, 'floor_kitchen')
      .setDepth(2);

    // Walls (cream latte interior trim + dark espresso wood outer frame)
    const wallGfx = this.add.graphics().setDepth(5);
    // Outer dark wood wall shell
    wallGfx.lineStyle(22, 0x5c3621, 1);
    wallGfx.strokeRoundedRect(52, 52, WORLD_W - 104, WORLD_H - 104, 18);
    // Inner cream wall molding
    wallGfx.lineStyle(8, 0xf3e1c8, 1);
    wallGfx.strokeRoundedRect(62, 62, WORLD_W - 124, WORLD_H - 124, 12);

    // Back kitchen countertop along top wall
    const backCounter = this.add.graphics().setDepth(6);
    backCounter.fillStyle(0xd9bfa4, 1);
    backCounter.fillRoundedRect(82, 74, 876, 54, 10);
    backCounter.lineStyle(4, 0x4a2c1d, 1);
    backCounter.strokeRoundedRect(82, 74, 876, 54, 10);

    // Top Wall Menu Board
    this.add.image(520, 56, 'menu_board').setScale(0.72).setDepth(12);

    // Kitchen back-counter props: Sink & Utensils Rack, Cup/Glass/Plate Stacks
    this.add.image(215, 101, 'prop_sink_utensils').setScale(0.62).setDepth(8);
    this.add.image(405, 101, 'prop_cup_stack').setScale(0.52).setDepth(8);
    this.add.image(865, 101, 'prop_cup_stack').setScale(0.52).setDepth(8);

    // Main Service Counter dividing Kitchen & Dining Area
    const counter = this.add.graphics().setDepth(9);
    // Counter shadow
    counter.fillStyle(0x3b2316, 0.22);
    counter.fillRoundedRect(92, 196, 856, 62, 14);
    // Warm wood counter front & cream marble top
    counter.fillStyle(0x8c583a, 1);
    counter.fillRoundedRect(90, 188, 856, 62, 14);
    counter.fillStyle(0xfff5e6, 1);
    counter.fillRoundedRect(96, 192, 844, 48, 10);
    counter.lineStyle(4, 0x4a2c1d, 1);
    counter.strokeRoundedRect(90, 188, 856, 62, 14);

    // Service Counter Decorative Props (Pastry Case, Cash Register & Tip Jar, Counter Stools)
    this.add.image(485, 214, 'prop_pastry_case').setScale(0.62).setDepth(12);
    this.add.image(585, 214, 'prop_register').setScale(0.58).setDepth(12);
    this.add.image(475, 268, 'stool_counter').setScale(0.58).setDepth(7);
    this.add.image(555, 268, 'stool_counter').setScale(0.58).setDepth(7);

    // Bottom Wall: Double Glass Entrance Door + Welcome Mat + 2 Cafe Windows with Glass Reflections
    this.add.image(250, 586, 'window_pane').setScale(0.86).setDepth(12);
    this.add.image(790, 586, 'window_pane').setScale(0.86).setDepth(12);
    this.add.image(520, 586, 'door_double').setScale(0.76).setDepth(12);
    this.add.image(520, 548, 'welcome_mat').setScale(0.78).setDepth(4);

    // Lush Potted Plants in Dining Corners
    this.add.image(102, 540, 'plant_potted').setScale(0.62).setDepth(11);
    this.add.image(938, 540, 'plant_potted').setScale(0.62).setDepth(11);
    this.add.image(102, 286, 'plant_potted').setScale(0.56).setDepth(11);

    // Subtle zone signifiers
    this.add
      .text(132, 154, 'KITCHEN', {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: '13px',
        color: '#8C6A50',
        fontStyle: 'bold',
      })
      .setOrigin(0.5)
      .setAlpha(0.7)
      .setDepth(3);

    // Tap feedback ring
    this.tapRing = this.add.circle(0, 0, 18, 0xf4b942, 0).setStrokeStyle(3, 0xf4b942, 0.9).setDepth(6).setVisible(false);
  }

  private buildStations(): void {
    const configs: Array<{
      id: string;
      kind: StationKind;
      itemId?: MenuItemId;
      x: number;
      y: number;
      interactX: number;
      interactY: number;
      texture: string;
      scale: number;
      label: string;
    }> = [
      {
        id: 'espresso',
        kind: 'espresso',
        itemId: 'latte',
        x: 195,
        y: 214,
        interactX: 195,
        interactY: 274,
        texture: 'station_espresso',
        scale: 0.68,
        label: 'Latte',
      },
      {
        id: 'cold_drink',
        kind: 'cold_drink',
        itemId: 'iced_drink',
        x: 345,
        y: 214,
        interactX: 345,
        interactY: 274,
        texture: 'station_cold_drink',
        scale: 0.68,
        label: 'Iced',
      },
      {
        id: 'food_oven',
        kind: 'food_oven',
        itemId: 'croissant',
        x: 705,
        y: 214,
        interactX: 705,
        interactY: 274,
        texture: 'station_oven',
        scale: 0.68,
        label: 'Pastry',
      },
      {
        id: 'food_prep',
        kind: 'food_prep',
        itemId: 'sandwich',
        x: 845,
        y: 214,
        interactX: 845,
        interactY: 274,
        texture: 'station_food_prep',
        scale: 0.68,
        label: 'Toastie',
      },
      {
        id: 'bin',
        kind: 'bin',
        x: 938,
        y: 276,
        interactX: 892,
        interactY: 288,
        texture: 'station_bin',
        scale: 0.78,
        label: 'Bin',
      },
    ];

    for (const cfg of configs) {
      const sprite = this.add
        .image(cfg.x, cfg.y, cfg.texture)
        .setScale(cfg.scale)
        .setDepth(13)
        .setInteractive({ useHandCursor: true });

      const labelText = this.add
        .text(cfg.x, cfg.y + 42, cfg.label, {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: '13px',
          color: '#FFF7EB',
          backgroundColor: '#5C3621',
          padding: { x: 6, y: 2 },
        })
        .setOrigin(0.5)
        .setDepth(18);

      const progressGfx = this.add.graphics().setDepth(22);

      const station: StationEntity = {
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
        state: 'idle',
        prepTimer: 0,
        prepDuration: 2,
      };

      sprite.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        pointer.event?.stopPropagation?.();
        this.audio.unlock();
        if (this.screen !== 'playing') return;
        this.commandWalkToStation(station);
      });

      this.stations.push(station);
    }
  }

  private buildTables(): void {
    const positions: Array<{ x: number; y: number }> = [
      { x: 220, y: 368 }, // Table 0 (unlocked)
      { x: 520, y: 368 }, // Table 1 (unlocked)
      { x: 820, y: 368 }, // Table 2 (unlocked)
      { x: 220, y: 492 }, // Table 3 (Seating Lv 1)
      { x: 820, y: 492 }, // Table 4 (Seating Lv 2)
      { x: 675, y: 492 }, // Table 5 (Seating Lv 3)
    ];

    positions.forEach((pos, idx) => {
      const container = this.add.container(pos.x, pos.y).setDepth(10);

      // Left & Right wooden chairs
      const leftChair = this.add.image(-54, 0, 'chair_wood').setScale(0.72).setAngle(-90);
      const rightChair = this.add.image(54, 0, 'chair_wood').setScale(0.72).setAngle(90);
      const tableSprite = this.add
        .image(0, 0, 'table_round')
        .setScale(0.76)
        .setInteractive({ useHandCursor: true });

      container.add([leftChair, rightChair, tableSprite]);

      const table: TableEntity = {
        index: idx,
        x: pos.x,
        y: pos.y,
        interactX: pos.x + 56,
        interactY: pos.y - 26,
        unlocked: idx < 3,
        container,
        tableSprite,
        customer: null,
      };

      tableSprite.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        pointer.event?.stopPropagation?.();
        this.audio.unlock();
        if (this.screen !== 'playing' || !table.unlocked) return;
        this.commandWalkToTable(table);
      });

      container.setVisible(table.unlocked);
      this.tables.push(table);
    });
  }

  private syncTableUnlocks(): void {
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
          ease: 'Back.easeOut',
        });
      } else {
        t.unlocked = shouldUnlock;
        t.container.setVisible(shouldUnlock);
      }
    });
  }

  private buildCharacters(): void {
    // Chef behind kitchen food stations
    this.chefSprite = this.add.image(765, 162, 'char_chef').setScale(0.64).setDepth(14);

    // Player (Waiter / Cafe Manager)
    this.player = this.add.container(this.playerX, this.playerY).setDepth(20);
    this.playerSprite = this.add.image(0, 0, 'char_waiter').setScale(0.64);
    this.player.add(this.playerSprite);

    for (let i = 0; i < MAX_TRAY; i++) {
      const icon = this.add.image(i === 0 ? -12 : 12, 22, 'item_latte').setScale(0.42).setVisible(false);
      this.player.add(icon);
      this.traySprites.push(icon);
    }
  }

  private setupInput(): void {
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.wasd = {
        W: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        A: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        S: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        D: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        E: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E),
        Q: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.Q),
        SPACE: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
      };
      this.input.keyboard.on('keydown-ENTER', () => {
        if (this.screen === 'title') this.startPlay();
      });
      this.input.keyboard.on('keydown-SPACE', () => {
        if (this.screen === 'title') this.startPlay();
      });
    }

    // Floor tap/click-to-move
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer, currentlyOver: Phaser.GameObjects.GameObject[]) => {
      this.audio.unlock();
      if (this.screen !== 'playing') return;
      if (currentlyOver && currentlyOver.length > 0) return;

      const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      const clampedX = Phaser.Math.Clamp(worldPt.x, 86, WORLD_W - 86);
      const clampedY = Phaser.Math.Clamp(worldPt.y, 268, WORLD_H - 84);
      this.pendingStation = null;
      this.pendingTable = null;
      this.targetPos = { x: clampedX, y: clampedY };
      this.showTapRipple(clampedX, clampedY);
    });
  }

  private setupUI(): void {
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
        if (this.screen !== 'playing') return;
        this.clearTray();
      },
      onNextDay: () => this.startNextDay(),
    });
  }

  private setupResponsiveCamera(): void {
    const updateCamera = () => {
      if (!this.cameras?.main) return;
      const w = this.scale.width;
      const h = this.scale.height;
      // Leave slight vertical breathing room for top/bottom HUD pills
      const hudTopPad = h < 450 ? 48 : 66;
      const hudBotPad = h < 450 ? 44 : 58;
      const availW = Math.max(200, w - 16);
      const availH = Math.max(200, h - hudTopPad - hudBotPad);
      const zoom = Math.min(availW / WORLD_W, availH / WORLD_H);

      this.cameras.main.setZoom(Math.max(0.35, zoom));
      // Slight vertical centre offset so the cafe sits neatly between top & bottom HUD
      const yOffset = (hudTopPad - hudBotPad) / (2 * Math.max(0.35, zoom));
      this.cameras.main.centerOn(WORLD_W / 2, WORLD_H / 2 - yOffset);
    };

    updateCamera();
    this.resizeHandler = updateCamera;
    this.scale.on('resize', updateCamera);
  }

  private exposeGameHandle(): void {
    const self = this;
    window.game = {
      get state(): GameStateSnapshot {
        return self.getSnapshot();
      },
      sim(seconds: number): void {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.stepSimulation(dt);
        }
      },
      pause(): void {
        self.isPaused = true;
      },
      resume(): void {
        self.isPaused = false;
      },
      startPlay(): void {
        self.startPlay();
      },
      openShop(): void {
        self.openShop();
      },
      closeShop(): void {
        self.closeShop();
      },
      buyUpgrade(id: UpgradeId): boolean {
        return self.buyUpgrade(id);
      },
      triggerVip(): void {
        self.spawnCustomer(true);
      },
    };
  }

  private getSnapshot(): GameStateSnapshot {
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
      activeCustomers: this.customers.filter((c) => c.state !== 'leaving').length,
      vipPresent: this.customers.some((c) => c.isVip && c.state !== 'leaving'),
    };
  }

  public startPlay(): void {
    this.audio.unlock();
    if (this.screen === 'title') {
      this.beginDayShift();
    }
  }

  private beginDayShift(): void {
    this.clearActiveCustomersAndStations();
    this.screen = 'playing';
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

  private startNextDay(): void {
    this.audio.unlock();
    if (this.screen === 'day_summary') {
      this.save.day += 1;
      persistSaveData(this.save);
    }
    this.beginDayShift();
  }

  public openShop(): void {
    this.audio.unlock();
    if (this.screen === 'title' || this.screen === 'shop') return;
    this.pausedBeforeShop = this.screen;
    this.screen = 'shop';
    this.ui.sync(this.getSnapshot(), DAY_DURATION, this.coinsEarnedToday);
  }

  public closeShop(): void {
    if (this.screen !== 'shop') return;
    this.screen = this.pausedBeforeShop;
    this.ui.sync(this.getSnapshot(), DAY_DURATION, this.coinsEarnedToday);
  }

  public buyUpgrade(id: UpgradeId): boolean {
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

  private clearActiveCustomersAndStations(): void {
    for (const c of this.customers) {
      c.sprite.destroy();
      c.bubbleContainer.destroy();
    }
    this.customers = [];
    for (const t of this.tables) {
      t.customer = null;
      if (t.servedProp) {
        t.servedProp.destroy();
        t.servedProp = undefined;
      }
    }
    for (const s of this.stations) {
      s.state = 'idle';
      s.prepTimer = 0;
      s.progressGfx.clear();
      if (s.readyIcon) {
        s.readyIcon.destroy();
        s.readyIcon = undefined;
      }
    }
  }

  private commandWalkToStation(station: StationEntity): void {
    this.pendingStation = station;
    this.pendingTable = null;
    this.targetPos = { x: station.interactX, y: station.interactY };
    this.showTapRipple(station.x, station.y);
  }

  private commandWalkToTable(table: TableEntity): void {
    this.pendingTable = table;
    this.pendingStation = null;
    this.targetPos = { x: table.interactX, y: table.interactY };
    this.showTapRipple(table.x, table.y);
  }

  private showTapRipple(x: number, y: number): void {
    this.tapRing.setPosition(x, y).setScale(0.4).setAlpha(0.95).setVisible(true);
    this.tweens.killTweensOf(this.tapRing);
    this.tweens.add({
      targets: this.tapRing,
      scale: 1.5,
      alpha: 0,
      duration: 320,
      ease: 'Cubic.easeOut',
      onComplete: () => this.tapRing.setVisible(false),
    });
  }

  public update(_time: number, delta: number): void {
    if (this.isPaused) return;
    const dt = Math.min(0.05, delta / 1000);
    this.stepSimulation(dt);
  }

  private stepSimulation(dt: number): void {
    // Ambient cafe life even on title screen (steam from espresso machine, gentle chef bob)
    this.ambientSteamTimer += dt;
    if (this.ambientSteamTimer >= 1.1) {
      this.ambientSteamTimer = 0;
      this.spawnSteamPuff(195, 194, 0.45);
    }

    const chefBusy = this.stations.some(
      (s) => (s.kind === 'food_oven' || s.kind === 'food_prep') && s.state === 'prepping'
    );
    this.chefBob += dt * (chefBusy ? 11 : 3.2);
    this.chefSprite.setY(162 + Math.sin(this.chefBob) * (chefBusy ? 3.5 : 1.5));
    const chefSquash = Math.sin(this.chefBob * 2) * (chefBusy ? 0.04 : 0.015);
    this.chefSprite.setScale(0.64 * (1 + chefSquash), 0.64 * (1 - chefSquash));

    if (this.screen !== 'playing') return;

    // 1. Update player movement & input
    this.updatePlayer(dt);

    // 2. Update prep stations
    this.updateStations(dt);

    // 3. Update day timer & customer spawning
    if (this.dayTimeLeft > 0) {
      this.dayTimeLeft = Math.max(0, this.dayTimeLeft - dt);
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        const shouldVip =
          !this.vipSpawnedToday &&
          this.dayTimeLeft < DAY_DURATION * 0.65 &&
          this.servedToday >= 2;
        if (this.spawnCustomer(shouldVip)) {
          if (shouldVip) this.vipSpawnedToday = true;
        }
        // Golden badges permanently boost customer traffic (faster arrivals)
        const trafficFactor = Math.max(0.48, 1 - this.save.goldenBadges * 0.08 - (this.save.day - 1) * 0.05);
        this.spawnTimer = Phaser.Math.FloatBetween(3.2, 5.2) * trafficFactor;
      }
    }

    // 4. Update customers
    this.updateCustomers(dt);

    // 5. Check day completion once closing time passes and all seated/entering customers are done
    if (this.dayTimeLeft <= 0 && this.customers.length === 0) {
      this.screen = 'day_summary';
      persistSaveData(this.save);
      this.audio.playUpgrade();
    }

    this.ui.sync(this.getSnapshot(), DAY_DURATION, this.coinsEarnedToday);
  }

  private updatePlayer(dt: number): void {
    const speed = 265 * (1 + this.save.upgrades.waiterSpeed * 0.18);

    // Keyboard & Gamepad velocity
    let vx = 0;
    let vy = 0;
    if (this.cursors && this.wasd) {
      if (this.cursors.left.isDown || this.wasd.A.isDown) vx -= 1;
      if (this.cursors.right.isDown || this.wasd.D.isDown) vx += 1;
      if (this.cursors.up.isDown || this.wasd.W.isDown) vy -= 1;
      if (this.cursors.down.isDown || this.wasd.S.isDown) vy += 1;

      if (Phaser.Input.Keyboard.JustDown(this.wasd.SPACE) || Phaser.Input.Keyboard.JustDown(this.wasd.E)) {
        this.interactNearest();
      }
      if (Phaser.Input.Keyboard.JustDown(this.wasd.Q)) {
        this.clearTray();
      }
    }

    // Hardware gamepad support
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
      // Manual control cancels click-to-move target
      this.targetPos = null;
      this.pendingStation = null;
      this.pendingTable = null;
      const len = Math.hypot(vx, vy);
      this.playerX += (vx / len) * speed * dt;
      this.playerY += (vy / len) * speed * dt;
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
        this.playerX += (dx / dist) * speed * dt;
        this.playerY += (dy / dist) * speed * dt;
        moved = true;
      }
    }

    this.playerX = Phaser.Math.Clamp(this.playerX, 86, WORLD_W - 86);
    this.playerY = Phaser.Math.Clamp(this.playerY, 266, WORLD_H - 82);

    // Smooth bobbing animation while walking
    if (moved) {
      this.playerBob += dt * 15;
      const sq = Math.sin(this.playerBob) * 0.05;
      this.playerSprite.setScale(0.64 * (1 + sq), 0.64 * (1 - sq));
    } else {
      this.playerSprite.setScale(0.64, 0.64);
    }
    this.player.setPosition(this.playerX, this.playerY);

    // Auto-pickup if standing by a pending station that just became ready
    if (this.pendingStation && !this.targetPos && this.pendingStation.state === 'ready') {
      const dist = Phaser.Math.Distance.Between(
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

    // Forgiving proximity auto-serve when walking right beside a seated customer whose item is on tray
    if (this.tray.length > 0) {
      for (const table of this.tables) {
        const cust = table.customer;
        if (!cust || cust.state !== 'seated') continue;
        if (!this.tray.includes(cust.order)) continue;
        const dist = Phaser.Math.Distance.Between(this.playerX, this.playerY, table.x, table.y);
        if (dist < 78) {
          this.serveCustomer(table, cust);
          break;
        }
      }
    }
  }

  private onArriveAtPendingTarget(): void {
    if (this.pendingStation) {
      const st = this.pendingStation;
      if (st.state === 'prepping') {
        // Stay pending until ready so waiter picks it up automatically!
        return;
      }
      this.interactWithStation(st);
      if ((st.state as StationEntity['state']) !== 'prepping') {
        this.pendingStation = null;
      }
    } else if (this.pendingTable) {
      const tb = this.pendingTable;
      this.pendingTable = null;
      this.interactWithTable(tb);
    }
  }

  private interactNearest(): void {
    let bestDist = 110;
    let bestStation: StationEntity | null = null;
    let bestTable: TableEntity | null = null;

    for (const s of this.stations) {
      const d = Phaser.Math.Distance.Between(this.playerX, this.playerY, s.interactX, s.interactY);
      if (d < bestDist) {
        bestDist = d;
        bestStation = s;
        bestTable = null;
      }
    }

    for (const t of this.tables) {
      if (!t.unlocked || !t.customer || t.customer.state !== 'seated') continue;
      const d = Phaser.Math.Distance.Between(this.playerX, this.playerY, t.x, t.y);
      if (d < bestDist) {
        bestDist = d;
        bestTable = t;
        bestStation = null;
      }
    }

    if (bestStation) this.interactWithStation(bestStation);
    else if (bestTable) this.interactWithTable(bestTable);
  }

  private interactWithStation(station: StationEntity): void {
    if (station.kind === 'bin') {
      this.clearTray();
      return;
    }
    if (!station.itemId) return;

    if (station.state === 'idle') {
      const def = MENU_ITEMS[station.itemId];
      const speedMult = Math.max(0.32, 1 - this.save.upgrades.prepSpeed * 0.2);
      station.prepDuration = Math.max(0.55, def.basePrepTime * speedMult);
      station.prepTimer = 0;
      station.state = 'prepping';
      this.audio.playPrepStart();
      this.spawnSteamPuff(station.x, station.y - 16, 0.7);
      this.tweens.add({
        targets: station.sprite,
        scaleX: station.sprite.scaleX * 1.1,
        scaleY: station.sprite.scaleY * 0.92,
        yoyo: true,
        duration: 120,
      });
    } else if (station.state === 'ready') {
      if (this.tray.length >= MAX_TRAY) {
        this.spawnFloatingText(this.playerX, this.playerY - 38, 'Tray Full!', '#E05A5A');
        return;
      }
      this.tray.push(station.itemId);
      station.state = 'idle';
      if (station.readyIcon) {
        station.readyIcon.destroy();
        station.readyIcon = undefined;
      }
      station.progressGfx.clear();
      this.refreshTrayVisuals();
      this.audio.playCupClink();
      this.ui.sync(this.getSnapshot(), DAY_DURATION, this.coinsEarnedToday);
    }
  }

  private interactWithTable(table: TableEntity): void {
    const cust = table.customer;
    if (!cust || cust.state !== 'seated') return;
    if (this.tray.includes(cust.order)) {
      this.serveCustomer(table, cust);
    } else {
      const needed = MENU_ITEMS[cust.order].shortLabel;
      this.spawnFloatingText(table.x, table.y - 46, `Needs ${needed}!`, '#D96B43');
    }
  }

  private serveCustomer(table: TableEntity, cust: CustomerEntity): void {
    const idx = this.tray.indexOf(cust.order);
    if (idx === -1) return;
    this.tray.splice(idx, 1);
    this.refreshTrayVisuals();

    const itemDef = MENU_ITEMS[cust.order];
    const patienceRatio = Phaser.Math.Clamp(cust.patience / cust.maxPatience, 0, 1);
    const tipUpgradeMult = 1 + this.save.upgrades.tips * 0.25 + this.save.goldenBadges * 0.1;
    const speedTip = Math.round(itemDef.basePrice * 0.5 * patienceRatio);
    let payout = Math.round((itemDef.basePrice + speedTip) * tipUpgradeMult);

    if (cust.isVip) {
      payout *= 3;
      this.save.goldenBadges += 1;
      this.audio.playUpgrade();
      this.spawnGoldenSparkles(table.x, table.y, 14);
      this.spawnFloatingText(table.x, table.y - 54, `+${payout} Coins • Golden Badge!`, '#D98E04');
      const badgePop = this.add.image(table.x, table.y - 26, 'fx_badge').setScale(0.65).setDepth(32);
      this.tweens.add({
        targets: badgePop,
        y: table.y - 88,
        alpha: 0,
        scale: 1.05,
        duration: 1100,
        ease: 'Cubic.easeOut',
        onComplete: () => badgePop.destroy(),
      });
    } else {
      this.audio.playSteamPuff();
      this.audio.playCoinChime();
      this.spawnGoldenSparkles(table.x, table.y, 8);
      this.spawnFloatingText(table.x, table.y - 44, `+${payout} Coins`, '#3C8A5E');
    }

    this.spawnSteamPuff(table.x, table.y - 12, 0.9);
    this.save.coins += payout;
    this.save.totalServed += 1;
    this.score += payout;
    this.servedToday += 1;
    this.coinsEarnedToday += payout;
    persistSaveData(this.save);

    // Place served food/drink on the table while customer enjoys it
    if (table.servedProp) table.servedProp.destroy();
    table.servedProp = this.add
      .image(table.x, table.y - 4, itemDef.textureKey)
      .setScale(0.54)
      .setDepth(14);

    cust.state = 'eating';
    cust.eatTimer = 2.2;
    cust.bubbleContainer.setVisible(false);

    this.ui.sync(this.getSnapshot(), DAY_DURATION, this.coinsEarnedToday);
  }

  private clearTray(): void {
    if (this.tray.length === 0) return;
    this.tray = [];
    this.refreshTrayVisuals();
    this.audio.playPrepStart();
    this.spawnFloatingText(this.playerX, this.playerY - 34, 'Cleared', '#8C583A');
    this.ui.sync(this.getSnapshot(), DAY_DURATION, this.coinsEarnedToday);
  }

  private refreshTrayVisuals(): void {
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

  private updateStations(dt: number): void {
    for (const s of this.stations) {
      if (s.state !== 'prepping' || !s.itemId) continue;
      s.prepTimer += dt;
      const ratio = Phaser.Math.Clamp(s.prepTimer / s.prepDuration, 0, 1);

      s.progressGfx.clear();
      // Circular progress badge above station
      s.progressGfx.fillStyle(0xfff7eb, 0.96);
      s.progressGfx.fillCircle(s.x, s.y - 34, 16);
      s.progressGfx.lineStyle(3, 0x5c3621, 1);
      s.progressGfx.strokeCircle(s.x, s.y - 34, 16);
      s.progressGfx.lineStyle(4, 0x5fa67e, 1);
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
        s.state = 'ready';
        s.progressGfx.clear();
        const itemDef = MENU_ITEMS[s.itemId];
        s.readyIcon = this.add
          .image(s.x, s.y - 34, itemDef.textureKey)
          .setScale(0.58)
          .setDepth(23);
        this.tweens.add({
          targets: s.readyIcon,
          y: s.y - 40,
          yoyo: true,
          repeat: -1,
          duration: 460,
          ease: 'Sine.easeInOut',
        });
        this.audio.playOrderReady();
        this.spawnSteamPuff(s.x, s.y - 26, 0.85);
      }
    }
  }

  private spawnCustomer(isVip = false): boolean {
    const freeTables = this.tables.filter((t) => t.unlocked && t.customer === null);
    if (freeTables.length === 0) return false;
    const table = Phaser.Utils.Array.GetRandom(freeTables);

    const itemIds: MenuItemId[] = ['latte', 'iced_drink', 'croissant', 'sandwich'];
    const order = Phaser.Utils.Array.GetRandom(itemIds);
    const textureKey = isVip
      ? 'char_vip'
      : `char_patron_${Phaser.Math.Between(0, 5)}`;

    const sprite = this.add
      .image(520, 560, textureKey)
      .setScale(isVip ? 0.68 : 0.62)
      .setDepth(15);

    // Order Bubble (hidden until seated)
    const bubbleContainer = this.add.container(table.x - 54, table.y - 54).setDepth(25).setVisible(false);
    const bubbleBg = this.add.graphics();
    bubbleBg.fillStyle(isVip ? 0xfff3cc : 0xfffdf9, 1);
    bubbleBg.lineStyle(3.5, isVip ? 0xc98e1d : 0x5c3621, 1);
    bubbleBg.fillRoundedRect(-28, -28, 56, 62, 14);
    bubbleBg.strokeRoundedRect(-28, -28, 56, 62, 14);

    const orderIcon = this.add.image(0, -6, MENU_ITEMS[order].textureKey).setScale(0.56);
    const patienceBarBg = this.add.graphics();
    patienceBarBg.fillStyle(0xe2cbb2, 1);
    patienceBarBg.fillRoundedRect(-20, 20, 40, 8, 4);
    const patienceBarFill = this.add.graphics();

    bubbleContainer.add([bubbleBg, orderIcon, patienceBarBg, patienceBarFill]);

    if (isVip) {
      const vipTag = this.add
        .text(0, -34, 'VIP', {
          fontFamily: '"Lilita One", sans-serif',
          fontSize: '12px',
          color: '#3B2316',
          backgroundColor: '#F4B942',
          padding: { x: 5, y: 1 },
        })
        .setOrigin(0.5);
      bubbleContainer.add(vipTag);
    }

    const maxPatience = isVip ? 20 : Math.max(22, 30 - (this.save.day - 1) * 1.2);
    const customer: CustomerEntity = {
      id: this.nextCustomerId++,
      isVip,
      tableIndex: table.index,
      order,
      state: 'entering',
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
      bobPhase: 0,
    };

    table.customer = customer;
    this.customers.push(customer);
    this.audio.playDoorBell(isVip);
    return true;
  }

  private updateCustomers(dt: number): void {
    const walkSpeed = 145;
    for (let i = this.customers.length - 1; i >= 0; i--) {
      const c = this.customers[i];
      const table = this.tables[c.tableIndex];
      const seatX = table.x - 54;
      const seatY = table.y;

      if (c.state === 'entering') {
        const dx = seatX - c.x;
        const dy = seatY - c.y;
        const dist = Math.hypot(dx, dy);
        const baseScale = c.isVip ? 0.68 : 0.62;
        if (dist <= walkSpeed * dt + 3) {
          c.x = seatX;
          c.y = seatY;
          c.state = 'seated';
          c.sprite.setScale(baseScale, baseScale);
          c.bubbleContainer.setVisible(true);
        } else {
          c.x += (dx / dist) * walkSpeed * dt;
          c.y += (dy / dist) * walkSpeed * dt;
          c.bobPhase += dt * 11;
          const sq = Math.sin(c.bobPhase) * 0.045;
          c.sprite.setScale(baseScale * (1 + sq), baseScale * (1 - sq));
        }
        c.sprite.setPosition(c.x, c.y);
      } else if (c.state === 'seated') {
        c.patience -= dt;
        const ratio = Phaser.Math.Clamp(c.patience / c.maxPatience, 0, 1);

        // Draw smooth colour-coded patience bar
        c.patienceBarFill.clear();
        const barCol = ratio > 0.5 ? 0x5fa67e : ratio > 0.25 ? 0xf4b942 : 0xe05a5a;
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
          // Customer leaves frustrated!
          c.state = 'leaving';
          c.bubbleContainer.setVisible(false);
          table.customer = null;
          this.lives = Math.max(0, this.lives - 1);
          this.audio.playCustomerAngry();
          this.spawnFloatingText(table.x, table.y - 42, c.isVip ? 'VIP Left!' : 'Too Slow!', '#E05A5A');

          if (this.lives <= 0) {
            this.screen = 'gameover';
            persistSaveData(this.save);
          }
        }
      } else if (c.state === 'eating') {
        c.eatTimer -= dt;
        if (c.eatTimer <= 0) {
          c.state = 'leaving';
          table.customer = null;
          if (table.servedProp) {
            table.servedProp.destroy();
            table.servedProp = undefined;
          }
        }
      } else if (c.state === 'leaving') {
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
          c.x += (dx / dist) * walkSpeed * dt;
          c.y += (dy / dist) * walkSpeed * dt;
          c.bobPhase += dt * 11;
          const baseScale = c.isVip ? 0.68 : 0.62;
          const sq = Math.sin(c.bobPhase) * 0.045;
          c.sprite.setPosition(c.x, c.y);
          c.sprite.setScale(baseScale * (1 + sq), baseScale * (1 - sq));
        }
      }
    }
  }

  private spawnGoldenSparkles(x: number, y: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Phaser.Math.FloatBetween(-0.25, 0.25);
      const dist = Phaser.Math.Between(24, 58);
      const sp = this.add.image(x, y, 'fx_sparkle').setScale(Phaser.Math.FloatBetween(0.28, 0.5)).setDepth(30);
      this.tweens.add({
        targets: sp,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist - 14,
        alpha: 0,
        scale: 0.1,
        angle: Phaser.Math.Between(-90, 90),
        duration: Phaser.Math.Between(420, 680),
        ease: 'Cubic.easeOut',
        onComplete: () => sp.destroy(),
      });
    }
  }

  private spawnSteamPuff(x: number, y: number, scale = 0.6): void {
    const puff = this.add.image(x, y, 'fx_steam').setScale(scale * 0.5).setAlpha(0.75).setDepth(26);
    this.tweens.add({
      targets: puff,
      y: y - 34,
      x: x + Phaser.Math.Between(-10, 10),
      scale: scale * 1.1,
      alpha: 0,
      duration: 720,
      ease: 'Sine.easeOut',
      onComplete: () => puff.destroy(),
    });
  }

  private spawnFloatingText(x: number, y: number, msg: string, color: string): void {
    const txt = this.add
      .text(x, y, msg, {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: '19px',
        color,
        stroke: '#FFF7EB',
        strokeThickness: 5,
      })
      .setOrigin(0.5)
      .setDepth(35);

    this.tweens.add({
      targets: txt,
      y: y - 42,
      alpha: 0,
      duration: 950,
      ease: 'Cubic.easeOut',
      onComplete: () => txt.destroy(),
    });
  }
}

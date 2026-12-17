import {
  GameStateSnapshot,
  MENU_ITEMS,
  UPGRADE_DEFS,
  UpgradeDef,
  UpgradeId,
} from './types';

export interface UICallbacks {
  onStartPlay: () => void;
  onOpenShop: () => void;
  onCloseShop: () => void;
  onBuyUpgrade: (id: UpgradeId) => boolean;
  onToggleMute: () => boolean;
  onClearTray: () => void;
  onNextDay: () => void;
}

export function getUpgradeCost(def: UpgradeDef, currentLevel: number): number {
  return def.baseCost + currentLevel * def.costStep;
}

export class CafeUI {
  private hudBar = document.getElementById('hud-bar')!;
  private hudBottom = document.getElementById('hud-bottom')!;
  private hudDayText = document.getElementById('hud-day-text')!;
  private hudDayFill = document.getElementById('hud-day-fill')!;
  private hudCoins = document.getElementById('hud-coins')!;
  private hudBadges = document.getElementById('hud-badges')!;
  private hudLives = document.getElementById('hud-lives')!;
  private btnShop = document.getElementById('btn-shop') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private muteLabel = document.getElementById('mute-label')!;
  private traySlot0 = document.getElementById('tray-slot-0')!;
  private traySlot1 = document.getElementById('tray-slot-1')!;
  private btnClearTray = document.getElementById('btn-clear-tray') as HTMLButtonElement;
  private vipBanner = document.getElementById('vip-banner')!;
  private controlsHint = document.getElementById('controls-hint')!;
  private titleControlsChip = document.getElementById('title-controls-chip')!;

  private titleOverlay = document.getElementById('title-overlay')!;
  private btnPlay = document.getElementById('btn-play') as HTMLButtonElement;

  private shopOverlay = document.getElementById('shop-overlay')!;
  private shopCoins = document.getElementById('shop-coins')!;
  private shopGrid = document.getElementById('shop-grid')!;
  private btnCloseShop = document.getElementById('btn-close-shop') as HTMLButtonElement;

  private summaryOverlay = document.getElementById('summary-overlay')!;
  private summaryTitle = document.getElementById('summary-title')!;
  private summarySub = document.getElementById('summary-sub')!;
  private sumServed = document.getElementById('sum-served')!;
  private sumCoins = document.getElementById('sum-coins')!;
  private sumBadges = document.getElementById('sum-badges')!;
  private btnSummaryShop = document.getElementById('btn-summary-shop') as HTMLButtonElement;
  private btnNextDay = document.getElementById('btn-next-day') as HTMLButtonElement;

  private callbacks: UICallbacks;
  private lastScreen: string = '';
  private boundHandlers: Array<[HTMLElement, string, EventListener]> = [];

  constructor(callbacks: UICallbacks) {
    this.callbacks = callbacks;
    this.updatePointerCopy();

    const bind = (el: HTMLElement, ev: string, fn: EventListener) => {
      el.addEventListener(ev, fn);
      this.boundHandlers.push([el, ev, fn]);
    };

    bind(this.btnPlay, 'click', () => this.callbacks.onStartPlay());
    bind(this.btnShop, 'click', () => this.callbacks.onOpenShop());
    bind(this.btnCloseShop, 'click', () => this.callbacks.onCloseShop());
    bind(this.btnClearTray, 'click', () => this.callbacks.onClearTray());
    bind(this.btnSummaryShop, 'click', () => this.callbacks.onOpenShop());
    bind(this.btnNextDay, 'click', () => this.callbacks.onNextDay());
    bind(this.btnMute, 'click', () => {
      const muted = this.callbacks.onToggleMute();
      this.muteLabel.textContent = muted ? 'Muted' : 'Sound';
    });
  }

  public destroy(): void {
    for (const [el, ev, fn] of this.boundHandlers) {
      el.removeEventListener(ev, fn);
    }
    this.boundHandlers = [];
  }

  private updatePointerCopy(): void {
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
    if (isCoarse) {
      this.titleControlsChip.textContent = 'Tap stations to prep • Tap tables to serve';
      this.controlsHint.textContent = 'Tap stations & tables to serve';
    } else {
      this.titleControlsChip.textContent = 'Click stations & tables to serve • WASD + Space';
      this.controlsHint.textContent = 'Click stations & tables • WASD + Space';
    }
  }

  public sync(state: GameStateSnapshot, dayDuration: number, coinsEarnedToday: number): void {
    const showHud = state.screen !== 'title';
    this.hudBar.classList.toggle('visible', showHud);
    this.hudBottom.classList.toggle('visible', state.screen === 'playing');

    this.titleOverlay.classList.toggle('visible', state.screen === 'title');
    this.shopOverlay.classList.toggle('visible', state.screen === 'shop');
    const showSummary = state.screen === 'day_summary' || state.screen === 'gameover';
    this.summaryOverlay.classList.toggle('visible', showSummary);

    this.hudDayText.textContent = `Day ${state.day}`;
    const pct = Math.max(0, Math.min(100, (state.dayTimeLeft / Math.max(1, dayDuration)) * 100));
    this.hudDayFill.style.width = `${pct.toFixed(1)}%`;

    this.hudCoins.textContent = `${state.coins}`;
    this.hudBadges.textContent = `${state.goldenBadges}`;
    this.hudLives.textContent = `${state.lives}`;
    this.shopCoins.textContent = `${state.coins}`;

    // Tray slots
    const slots = [this.traySlot0, this.traySlot1];
    slots.forEach((slot, idx) => {
      const item = state.tray[idx];
      if (item) {
        slot.textContent = MENU_ITEMS[item].shortLabel;
        slot.classList.add('filled');
      } else {
        slot.textContent = '—';
        slot.classList.remove('filled');
      }
    });

    // VIP Banner
    this.vipBanner.classList.toggle('visible', state.vipPresent && state.screen === 'playing');

    // Affordable upgrade indicator dot
    const canAffordAny = UPGRADE_DEFS.some((def) => {
      const lvl = state.upgrades[def.id];
      return lvl < def.maxLevel && state.coins >= getUpgradeCost(def, lvl);
    });
    this.btnShop.classList.toggle('has-affordable', canAffordAny);

    if (state.screen === 'shop') {
      this.renderShop(state);
    }

    if (showSummary && this.lastScreen !== state.screen) {
      if (state.screen === 'gameover') {
        this.summaryTitle.textContent = 'Rough Shift!';
        this.summarySub.textContent =
          'Too many patrons left unhappy, but you keep all your Coins & Upgrades.';
        this.btnNextDay.textContent = 'Try Again';
      } else {
        this.summaryTitle.textContent = `Day ${state.day} Complete!`;
        this.summarySub.textContent =
          state.goldenBadges > 0
            ? `Brilliant service! Your ${state.goldenBadges} Golden Badge${state.goldenBadges > 1 ? 's' : ''} boost daily traffic & tips.`
            : 'Splendid service today! Invest your Coins in upgrades before tomorrow.';
        this.btnNextDay.textContent = `Start Day ${state.day + 1}`;
      }
      this.sumServed.textContent = `${state.servedToday}`;
      this.sumCoins.textContent = `+${coinsEarnedToday}`;
      this.sumBadges.textContent = `${state.goldenBadges}`;
    }

    this.lastScreen = state.screen;
  }

  private renderShop(state: GameStateSnapshot): void {
    this.shopGrid.innerHTML = '';
    for (const def of UPGRADE_DEFS) {
      const lvl = state.upgrades[def.id];
      const maxed = lvl >= def.maxLevel;
      const cost = getUpgradeCost(def, lvl);
      const canBuy = !maxed && state.coins >= cost;

      const card = document.createElement('div');
      card.className = 'upgrade-item';

      const top = document.createElement('div');
      top.className = 'upgrade-top';

      const info = document.createElement('div');
      const title = document.createElement('h3');
      title.className = 'upgrade-name';
      title.textContent = def.name;

      const desc = document.createElement('p');
      desc.className = 'upgrade-desc';
      desc.textContent = def.desc;

      const pips = document.createElement('div');
      pips.className = 'level-pips';
      for (let i = 0; i < def.maxLevel; i++) {
        const pip = document.createElement('span');
        pip.className = i < lvl ? 'pip filled' : 'pip';
        pips.appendChild(pip);
      }

      info.appendChild(title);
      info.appendChild(desc);
      info.appendChild(pips);
      top.appendChild(info);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = maxed ? 'buy-btn maxed' : 'buy-btn';
      btn.disabled = !canBuy;
      btn.textContent = maxed ? 'Max Level' : `Upgrade • ${cost} Coins`;
      btn.addEventListener('click', () => {
        if (this.callbacks.onBuyUpgrade(def.id)) {
          this.renderShop(state);
        }
      });

      card.appendChild(top);
      card.appendChild(btn);
      this.shopGrid.appendChild(card);
    }
  }
}

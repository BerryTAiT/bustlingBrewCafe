export type MenuItemId = 'latte' | 'iced_drink' | 'croissant' | 'sandwich';

export type StationKind = 'espresso' | 'cold_drink' | 'food_oven' | 'food_prep' | 'bin';

export type UpgradeId = 'prepSpeed' | 'seating' | 'waiterSpeed' | 'tips';

export interface UpgradeState {
  prepSpeed: number;
  seating: number;
  waiterSpeed: number;
  tips: number;
}

export interface UpgradeDef {
  id: UpgradeId;
  name: string;
  desc: string;
  maxLevel: number;
  baseCost: number;
  costStep: number;
}

export const UPGRADE_DEFS: UpgradeDef[] = [
  {
    id: 'prepSpeed',
    name: 'Turbo Espresso & Oven',
    desc: 'Preps coffee, iced drinks & food 20% faster per level.',
    maxLevel: 4,
    baseCost: 35,
    costStep: 30,
  },
  {
    id: 'seating',
    name: 'Extra Seating',
    desc: 'Adds a new dining table & chairs to serve more patrons.',
    maxLevel: 3,
    baseCost: 45,
    costStep: 40,
  },
  {
    id: 'waiterSpeed',
    name: 'Speedy Shoes',
    desc: 'Boosts waiter dash speed across the cafe floor.',
    maxLevel: 4,
    baseCost: 30,
    costStep: 25,
  },
  {
    id: 'tips',
    name: 'Artisan Roast & Tips',
    desc: 'Increases Coins & tips earned from every served order.',
    maxLevel: 4,
    baseCost: 40,
    costStep: 35,
  },
];

export interface MenuItemDef {
  id: MenuItemId;
  label: string;
  shortLabel: string;
  station: StationKind;
  basePrepTime: number; // seconds
  basePrice: number;
  textureKey: string;
}

export const MENU_ITEMS: Record<MenuItemId, MenuItemDef> = {
  latte: {
    id: 'latte',
    label: 'Velvet Latte',
    shortLabel: 'Latte',
    station: 'espresso',
    basePrepTime: 2.0,
    basePrice: 12,
    textureKey: 'item_latte',
  },
  iced_drink: {
    id: 'iced_drink',
    label: 'Iced Matcha',
    shortLabel: 'Iced',
    station: 'cold_drink',
    basePrepTime: 2.2,
    basePrice: 14,
    textureKey: 'item_iced',
  },
  croissant: {
    id: 'croissant',
    label: 'Croissant',
    shortLabel: 'Pastry',
    station: 'food_oven',
    basePrepTime: 2.6,
    basePrice: 15,
    textureKey: 'item_croissant',
  },
  sandwich: {
    id: 'sandwich',
    label: 'Cafe Sandwich',
    shortLabel: 'Toastie',
    station: 'food_prep',
    basePrepTime: 2.8,
    basePrice: 18,
    textureKey: 'item_sandwich',
  },
};

export interface SaveData {
  schemaVersion: number;
  coins: number;
  day: number;
  goldenBadges: number;
  totalServed: number;
  upgrades: UpgradeState;
}

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  coins: 0,
  day: 1,
  goldenBadges: 0,
  totalServed: 0,
  upgrades: {
    prepSpeed: 0,
    seating: 0,
    waiterSpeed: 0,
    tips: 0,
  },
};

export interface GameStateSnapshot {
  screen: 'title' | 'playing' | 'shop' | 'day_summary' | 'gameover';
  score: number;
  coins: number;
  lives: number;
  day: number;
  goldenBadges: number;
  servedToday: number;
  dayTimeLeft: number;
  tray: MenuItemId[];
  upgrades: UpgradeState;
  player: { x: number; y: number };
  activeCustomers: number;
  vipPresent: boolean;
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startPlay(): void;
  openShop(): void;
  closeShop(): void;
  buyUpgrade(id: UpgradeId): boolean;
  triggerVip(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T>;
        set(key: string, value: unknown): Promise<void>;
        delete(key: string): Promise<void>;
        onAutoSave?(
          provider: () => Record<string, unknown>,
          options?: { intervalMs?: number }
        ): () => void;
      };
      gamepad?: {
        setControls?: (config: unknown) => void;
      };
    };
  }
}

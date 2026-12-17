import Phaser from 'phaser';

const INK = '#4A2C1D';

function makeCanvas(
  scene: Phaser.Scene,
  key: string,
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
): void {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, w, h);
  if (!tex) return;
  const ctx = tex.getContext();
  ctx.clearRect(0, 0, w, h);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  draw(ctx, w, h);
  tex.refresh();
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawTopDownPerson(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  opts: {
    shirt: string;
    skin: string;
    hair: string;
    hairStyle: 'round' | 'bun' | 'parted' | 'curly' | 'bob' | 'hat_chef' | 'hat_vip';
    apron?: string;
    tray?: boolean;
    monocle?: boolean;
    spoon?: boolean;
  }
): void {
  const cx = w / 2;
  const cy = h / 2;

  // Soft floor shadow
  ctx.fillStyle = 'rgba(59, 35, 22, 0.22)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 10, 36, 26, 0, 0, Math.PI * 2);
  ctx.fill();

  // Shoulders / torso (rounded pill)
  roundRectPath(ctx, cx - 34, cy - 16, 68, 36, 18);
  ctx.fillStyle = opts.shirt;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = INK;
  ctx.stroke();

  // Chef neckerchief & double-breasted buttons
  if (opts.hairStyle === 'hat_chef') {
    ctx.fillStyle = '#D96B43';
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

  // Apron front if waiter
  if (opts.apron) {
    roundRectPath(ctx, cx - 22, cy + 4, 44, 18, 8);
    ctx.fillStyle = opts.apron;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Apron ties
    ctx.strokeStyle = '#FFF7EB';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 20, cy + 8);
    ctx.lineTo(cx + 20, cy + 8);
    ctx.stroke();
  }

  // Hands
  ctx.fillStyle = opts.skin;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  if (opts.tray) {
    // Extended hands holding tray in front (+Y)
    ctx.beginPath();
    ctx.arc(cx - 22, cy + 26, 8, 0, Math.PI * 2);
    ctx.arc(cx + 22, cy + 26, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Wooden serving tray
    roundRectPath(ctx, cx - 30, cy + 22, 60, 26, 10);
    ctx.fillStyle = '#B87B4B';
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = INK;
    ctx.stroke();

    roundRectPath(ctx, cx - 24, cy + 26, 48, 18, 6);
    ctx.fillStyle = '#D49A6A';
    ctx.fill();
  } else if (opts.spoon) {
    // Chef hand holding wooden whisk/spoon
    ctx.beginPath();
    ctx.arc(cx + 24, cy + 16, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#C98A4B';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx + 24, cy + 16);
    ctx.lineTo(cx + 38, cy + 32);
    ctx.stroke();
    ctx.fillStyle = '#E0A86B';
    ctx.beginPath();
    ctx.ellipse(cx + 41, cy + 35, 7, 5, 0.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = INK;
    ctx.stroke();
  } else {
    // Resting hands
    ctx.beginPath();
    ctx.arc(cx - 26, cy + 10, 7, 0, Math.PI * 2);
    ctx.arc(cx + 26, cy + 10, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Head
  ctx.beginPath();
  ctx.arc(cx, cy - 2, 22, 0, Math.PI * 2);
  ctx.fillStyle = opts.skin;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = INK;
  ctx.stroke();

  // Friendly eyes (facing downward/front in top-down)
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(cx - 7, cy + 6, 2.8, 0, Math.PI * 2);
  ctx.arc(cx + 7, cy + 6, 2.8, 0, Math.PI * 2);
  ctx.fill();

  // Warm rosy cheeks
  ctx.fillStyle = 'rgba(235, 118, 102, 0.45)';
  ctx.beginPath();
  ctx.arc(cx - 12, cy + 9, 3.5, 0, Math.PI * 2);
  ctx.arc(cx + 12, cy + 9, 3.5, 0, Math.PI * 2);
  ctx.fill();

  // Monocle for VIP critic
  if (opts.monocle) {
    ctx.strokeStyle = '#F4B942';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(cx + 8, cy + 6, 6.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(180, 232, 255, 0.45)';
    ctx.fill();
  }

  // Hair / Hat
  if (opts.hairStyle === 'hat_chef') {
    // Puffy white pleated chef toque
    ctx.fillStyle = '#FFFDF9';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    const puffs = [
      [cx - 12, cy - 10, 13],
      [cx + 12, cy - 10, 13],
      [cx, cy - 16, 15],
      [cx - 8, cy - 2, 12],
      [cx + 8, cy - 2, 12],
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
    // Pleat lines
    ctx.strokeStyle = '#DFD5C8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 10, cy - 16);
    ctx.lineTo(cx - 6, cy - 4);
    ctx.moveTo(cx + 10, cy - 16);
    ctx.lineTo(cx + 6, cy - 4);
    ctx.moveTo(cx, cy - 20);
    ctx.lineTo(cx, cy - 5);
    ctx.stroke();
  } else if (opts.hairStyle === 'hat_vip') {
    // Dapper VIP fedora with golden band & star emblem
    ctx.fillStyle = '#52263A';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 4, 27, 23, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Gold ribbon band
    ctx.beginPath();
    ctx.ellipse(cx, cy - 5, 19, 16, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#F4B942';
    ctx.fill();
    ctx.stroke();

    // Crown top
    ctx.beginPath();
    ctx.ellipse(cx, cy - 6, 15, 12, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#6B304A';
    ctx.fill();
    ctx.stroke();

    // Golden pin
    ctx.fillStyle = '#FFF3CC';
    ctx.beginPath();
    ctx.arc(cx + 11, cy - 10, 3.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = opts.hair;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    // Main hair cap covering top/back of head
    ctx.beginPath();
    ctx.arc(cx, cy - 5, 22, Math.PI * 0.92, Math.PI * 2.08);
    ctx.quadraticCurveTo(cx, cy - 10, cx - 21, cy - 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (opts.hairStyle === 'bun') {
      ctx.beginPath();
      ctx.arc(cx, cy - 24, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Hair tie
      ctx.strokeStyle = '#F4B942';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy - 22, 6, 0, Math.PI);
      ctx.stroke();
    } else if (opts.hairStyle === 'curly') {
      const curls = [
        [cx - 17, cy - 14],
        [cx - 8, cy - 22],
        [cx + 6, cy - 22],
        [cx + 17, cy - 14],
      ];
      for (const [qx, qy] of curls) {
        ctx.beginPath();
        ctx.arc(qx, qy, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    } else if (opts.hairStyle === 'bob') {
      ctx.beginPath();
      ctx.arc(cx - 18, cy + 1, 7, 0, Math.PI * 2);
      ctx.arc(cx + 18, cy + 1, 7, 0, Math.PI * 2);
      ctx.fill();
    } else if (opts.hairStyle === 'parted') {
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx - 5, cy - 12, 8, Math.PI * 1.1, Math.PI * 1.8);
      ctx.stroke();
    }
  }
}

export function generateAllVectorTextures(scene: Phaser.Scene): void {
  // 1. Dining Area Warm Wood Floor (256x256 seamless)
  makeCanvas(scene, 'floor_wood', 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#E8C69B';
    ctx.fillRect(0, 0, w, h);

    const plankH = 32;
    const tones = ['#E6C194', '#EBCBA2', '#E2BA8B', '#E8C497'];
    for (let row = 0; row < h / plankH; row++) {
      const y = row * plankH;
      const offset = (row % 2) * 128;
      for (let col = -1; col < 3; col++) {
        const x = col * 128 + offset;
        ctx.fillStyle = tones[(row + Math.abs(col)) % tones.length];
        ctx.fillRect(x, y, 128, plankH);

        // Subtle grain lines
        ctx.strokeStyle = 'rgba(140, 88, 58, 0.14)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x + 12, y + 10);
        ctx.lineTo(x + 112, y + 10);
        ctx.moveTo(x + 28, y + 22);
        ctx.lineTo(x + 98, y + 22);
        ctx.stroke();

        // Plank seam
        ctx.strokeStyle = 'rgba(110, 68, 42, 0.22)';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, 128, plankH);
      }
    }
  });

  // 2. Kitchen Checkerboard Tile Floor (256x256 seamless)
  makeCanvas(scene, 'floor_kitchen', 256, 256, (ctx, w, h) => {
    const tile = 64;
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const even = (r + c) % 2 === 0;
        ctx.fillStyle = even ? '#F9EFE2' : '#E5CDB4';
        ctx.fillRect(c * tile, r * tile, tile, tile);
        ctx.strokeStyle = 'rgba(130, 92, 64, 0.22)';
        ctx.lineWidth = 2;
        ctx.strokeRect(c * tile + 1, r * tile + 1, tile - 2, tile - 2);
      }
    }
  });

  // 3. Cafe Window with Sky & Glass Reflections (256x64)
  makeCanvas(scene, 'window_pane', 256, 64, (ctx, w, h) => {
    // Outer wooden frame
    roundRectPath(ctx, 4, 8, w - 8, h - 16, 10);
    ctx.fillStyle = '#7C4B2F';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Sky-blue glass panes
    roundRectPath(ctx, 14, 15, w - 28, h - 30, 5);
    ctx.fillStyle = '#B8E4F2';
    ctx.fill();

    // Diagonal crisp glass reflections
    ctx.save();
    roundRectPath(ctx, 14, 15, w - 28, h - 30, 5);
    ctx.clip();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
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

    // Mullions
    ctx.fillStyle = '#7C4B2F';
    ctx.fillRect(w / 2 - 4, 12, 8, h - 24);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    roundRectPath(ctx, 14, 15, w - 28, h - 30, 5);
    ctx.stroke();
  });

  // 4. Double Glass Entrance Door (256x64)
  makeCanvas(scene, 'door_double', 256, 64, (ctx, w, h) => {
    // Frame
    roundRectPath(ctx, 8, 6, w - 16, h - 12, 8);
    ctx.fillStyle = '#6D3F26';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Left & Right glass door panels
    for (const dx of [18, w / 2 + 4]) {
      roundRectPath(ctx, dx, 14, w / 2 - 22, h - 28, 4);
      ctx.fillStyle = '#C7ECF7';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = INK;
      ctx.stroke();

      // Sheen
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.fillRect(dx + 10, 18, 18, h - 36);
    }

    // Brass handles
    ctx.fillStyle = '#F4B942';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    roundRectPath(ctx, w / 2 - 14, h / 2 - 5, 8, 10, 3);
    ctx.fill();
    ctx.stroke();
    roundRectPath(ctx, w / 2 + 6, h / 2 - 5, 8, 10, 3);
    ctx.fill();
    ctx.stroke();
  });

  // 5. Welcome Mat (128x64)
  makeCanvas(scene, 'welcome_mat', 128, 64, (ctx, w, h) => {
    roundRectPath(ctx, 8, 10, w - 16, h - 20, 10);
    ctx.fillStyle = '#C78A52';
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = INK;
    ctx.stroke();

    roundRectPath(ctx, 16, 17, w - 32, h - 34, 6);
    ctx.strokeStyle = '#7C4B2F';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#5C3621';
    ctx.font = 'bold 14px "Varela Round", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('WELCOME', w / 2, h / 2 + 1);
  });

  // 6. Wall Menu Board (256x64)
  makeCanvas(scene, 'menu_board', 256, 64, (ctx, w, h) => {
    roundRectPath(ctx, 6, 8, w - 12, h - 16, 10);
    ctx.fillStyle = '#8C583A';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = INK;
    ctx.stroke();

    roundRectPath(ctx, 14, 14, w - 28, h - 28, 6);
    ctx.fillStyle = '#364A42';
    ctx.fill();

    ctx.fillStyle = '#FFF7EB';
    ctx.font = 'bold 16px "Varela Round", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('CAFE MENU  •  £12 - £18', w / 2, h / 2 + 1);
  });

  // 7. Espresso Machine Station (128x128)
  makeCanvas(scene, 'station_espresso', 128, 128, (ctx, w, h) => {
    // Shadow
    roundRectPath(ctx, 14, 22, 100, 92, 16);
    ctx.fillStyle = 'rgba(59, 35, 22, 0.2)';
    ctx.fill();

    // Base machine body (terracotta)
    roundRectPath(ctx, 14, 16, 100, 88, 16);
    ctx.fillStyle = '#D96B43';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Brushed steel top tray (cup warmer)
    roundRectPath(ctx, 22, 22, 84, 34, 8);
    ctx.fillStyle = '#E6ECEF';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Mini warming cups on top
    for (const cx of [40, 64, 88]) {
      ctx.beginPath();
      ctx.arc(cx, 39, 9, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFDF9';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
    }

    // Drip tray
    roundRectPath(ctx, 24, 70, 80, 24, 6);
    ctx.fillStyle = '#9BA7AE';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Dual group heads & portafilters
    for (const gx of [46, 82]) {
      ctx.beginPath();
      ctx.arc(gx, 74, 10, 0, Math.PI * 2);
      ctx.fillStyle = '#5D6970';
      ctx.fill();
      ctx.stroke();

      // Handle
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(gx, 84);
      ctx.lineTo(gx, 100);
      ctx.stroke();
    }

    // Pressure gauge
    ctx.beginPath();
    ctx.arc(64, 62, 7, 0, Math.PI * 2);
    ctx.fillStyle = '#FFF7EB';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = INK;
    ctx.stroke();
  });

  // 8. Cold Drink / Blender Station (128x128)
  makeCanvas(scene, 'station_cold_drink', 128, 128, (ctx, w, h) => {
    // Shadow
    roundRectPath(ctx, 14, 22, 100, 92, 16);
    ctx.fillStyle = 'rgba(59, 35, 22, 0.2)';
    ctx.fill();

    // Mint prep mat
    roundRectPath(ctx, 14, 16, 100, 88, 16);
    ctx.fillStyle = '#7CC49E';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Blender base & clear pitcher
    ctx.beginPath();
    ctx.arc(46, 58, 22, 0, Math.PI * 2);
    ctx.fillStyle = '#E6ECEF';
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = INK;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(46, 58, 15, 0, Math.PI * 2);
    ctx.fillStyle = '#9FE0A8';
    ctx.fill();
    ctx.stroke();

    // Lid knob
    ctx.beginPath();
    ctx.arc(46, 58, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#5C3621';
    ctx.fill();

    // Ice bucket
    roundRectPath(ctx, 76, 26, 30, 32, 8);
    ctx.fillStyle = '#C7ECF7';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = INK;
    ctx.stroke();
    // Ice cubes
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(82, 32, 8, 8);
    ctx.fillRect(92, 40, 8, 8);
    ctx.fillRect(82, 44, 7, 7);

    // Flavour syrup bottles
    const syrups = [
      [82, 78, '#F4B942'],
      [98, 78, '#E06C75'],
    ] as const;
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
      ctx.fillStyle = '#FFFDF9';
      ctx.fill();
    }
  });

  // 9. Pastry Oven Station (128x128)
  makeCanvas(scene, 'station_oven', 128, 128, (ctx, w, h) => {
    roundRectPath(ctx, 14, 22, 100, 92, 14);
    ctx.fillStyle = 'rgba(59, 35, 22, 0.2)';
    ctx.fill();

    // Warm cream & terracotta oven body
    roundRectPath(ctx, 14, 16, 100, 88, 14);
    ctx.fillStyle = '#E5965E';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Baking sheet tray on top
    roundRectPath(ctx, 24, 24, 80, 50, 8);
    ctx.fillStyle = '#5E6870';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Mini golden croissants baking
    for (const [bx, by] of [
      [46, 49],
      [82, 49],
    ]) {
      ctx.beginPath();
      ctx.ellipse(bx, by, 13, 8, -0.3, 0, Math.PI * 2);
      ctx.fillStyle = '#F2B857';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
    }

    // Oven control dials along front
    for (const dx of [36, 64, 92]) {
      ctx.beginPath();
      ctx.arc(dx, 90, 6.5, 0, Math.PI * 2);
      ctx.fillStyle = '#FFF7EB';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
    }
  });

  // 10. Food Prep Cutting Board Station (128x128)
  makeCanvas(scene, 'station_food_prep', 128, 128, (ctx, w, h) => {
    roundRectPath(ctx, 14, 22, 100, 92, 14);
    ctx.fillStyle = 'rgba(59, 35, 22, 0.2)';
    ctx.fill();

    // Wooden butcher block
    roundRectPath(ctx, 14, 16, 100, 88, 14);
    ctx.fillStyle = '#D6A16B';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Inner cutting board
    roundRectPath(ctx, 24, 26, 56, 64, 8);
    ctx.fillStyle = '#EAC394';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Bread & fresh lettuce on board
    roundRectPath(ctx, 34, 42, 30, 28, 6);
    ctx.fillStyle = '#F6D79A';
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#6CB878';
    ctx.beginPath();
    ctx.arc(49, 56, 9, 0, Math.PI * 2);
    ctx.fill();

    // Chef knife resting beside board
    ctx.fillStyle = '#DCE4E8';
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
    ctx.fillStyle = '#5C3621';
    ctx.fill();
    ctx.stroke();
  });

  // 11. Kitchen Sink & Utensils Rack (256x128)
  makeCanvas(scene, 'prop_sink_utensils', 256, 128, (ctx, w, h) => {
    // Counter base
    roundRectPath(ctx, 8, 16, 240, 96, 14);
    ctx.fillStyle = '#E5D5C3';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Stainless sink basin (left half)
    roundRectPath(ctx, 22, 28, 92, 72, 10);
    ctx.fillStyle = '#C9D5DC';
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = INK;
    ctx.stroke();

    roundRectPath(ctx, 32, 38, 72, 52, 8);
    ctx.fillStyle = '#A7BAC5';
    ctx.fill();
    ctx.stroke();

    // Drain & Tap
    ctx.beginPath();
    ctx.arc(68, 64, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#5D6970';
    ctx.fill();
    roundRectPath(ctx, 63, 22, 10, 26, 4);
    ctx.fillStyle = '#E6ECEF';
    ctx.fill();
    ctx.stroke();

    // Utensil rack (right half): whisk, spatula, knife, ladle
    roundRectPath(ctx, 130, 28, 104, 72, 10);
    ctx.fillStyle = '#D49A6A';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Knife
    ctx.fillStyle = '#E6ECEF';
    ctx.fillRect(144, 38, 8, 30);
    ctx.strokeRect(144, 38, 8, 30);
    ctx.fillStyle = '#5C3621';
    ctx.fillRect(145, 68, 6, 20);

    // Spatula
    ctx.fillStyle = '#D96B43';
    roundRectPath(ctx, 168, 38, 16, 22, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#5C3621';
    ctx.fillRect(173, 60, 6, 28);

    // Whisk
    ctx.strokeStyle = '#5D6970';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(202, 50, 7, 13, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(202, 50, 3, 13, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#5FA67E';
    ctx.fillRect(199, 63, 6, 24);

    // Ladle
    ctx.beginPath();
    ctx.arc(222, 48, 7, 0, Math.PI * 2);
    ctx.fillStyle = '#C9D5DC';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.fillStyle = '#5C3621';
    ctx.fillRect(219, 55, 6, 32);
  });

  // 12. Cup, Glass & Plate Stacks (128x128)
  makeCanvas(scene, 'prop_cup_stack', 128, 128, (ctx) => {
    // Porcelain plates stack
    ctx.beginPath();
    ctx.arc(42, 46, 22, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFDF9';
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(42, 46, 13, 0, Math.PI * 2);
    ctx.strokeStyle = '#D9C8B6';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Ceramic coffee cups
    for (const [cx, cy] of [
      [88, 42],
      [94, 74],
    ]) {
      ctx.beginPath();
      ctx.arc(cx, cy, 13, 0, Math.PI * 2);
      ctx.fillStyle = '#FFF7EB';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, 7, 0, Math.PI * 2);
      ctx.fillStyle = '#E8D8C6';
      ctx.fill();
    }

    // Clear glasses
    for (const [gx, gy] of [
      [40, 88],
      [66, 94],
    ]) {
      ctx.beginPath();
      ctx.arc(gx, gy, 11, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(184, 228, 242, 0.85)';
      ctx.fill();
      ctx.lineWidth = 2.8;
      ctx.strokeStyle = INK;
      ctx.stroke();
    }
  });

  // 13. Cash Register & Tip Jar (128x128)
  makeCanvas(scene, 'prop_register', 128, 128, (ctx) => {
    // Register body
    roundRectPath(ctx, 18, 28, 58, 62, 10);
    ctx.fillStyle = '#5FA67E';
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Screen
    roundRectPath(ctx, 26, 36, 42, 18, 4);
    ctx.fillStyle = '#2F3E37';
    ctx.fill();
    ctx.fillStyle = '#A8F0C6';
    ctx.fillRect(32, 42, 22, 6);

    // Keypad buttons
    ctx.fillStyle = '#FFF7EB';
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 3; c++) {
        ctx.fillRect(28 + c * 13, 62 + r * 11, 9, 7);
      }
    }

    // Glass Tip Jar with coins
    ctx.beginPath();
    ctx.arc(98, 66, 17, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(205, 238, 248, 0.85)';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = INK;
    ctx.stroke();
    // Gold coins inside
    ctx.fillStyle = '#F4B942';
    ctx.beginPath();
    ctx.arc(94, 64, 5, 0, Math.PI * 2);
    ctx.arc(103, 68, 5, 0, Math.PI * 2);
    ctx.arc(98, 72, 5, 0, Math.PI * 2);
    ctx.fill();
  });

  // 14. Pastry Glass Display Case (128x128)
  makeCanvas(scene, 'prop_pastry_case', 128, 128, (ctx) => {
    roundRectPath(ctx, 14, 22, 100, 84, 12);
    ctx.fillStyle = '#FFF7EB';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Pastries visible inside
    ctx.fillStyle = '#F2B857';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(42, 48, 14, 9, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Berry cake slice
    ctx.fillStyle = '#F7C9D4';
    ctx.beginPath();
    ctx.moveTo(76, 40);
    ctx.lineTo(98, 52);
    ctx.lineTo(74, 58);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Muffins
    ctx.fillStyle = '#C98A4B';
    ctx.beginPath();
    ctx.arc(46, 80, 10, 0, Math.PI * 2);
    ctx.arc(82, 80, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glass sheen over top
    roundRectPath(ctx, 18, 26, 92, 76, 8);
    ctx.fillStyle = 'rgba(195, 236, 248, 0.35)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(28, 34);
    ctx.lineTo(48, 34);
    ctx.moveTo(28, 44);
    ctx.lineTo(38, 44);
    ctx.stroke();
  });

  // 15. Cafe Pedal Bin (64x64)
  makeCanvas(scene, 'station_bin', 64, 64, (ctx) => {
    ctx.beginPath();
    ctx.arc(32, 34, 22, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(59, 35, 22, 0.2)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(32, 32, 20, 0, Math.PI * 2);
    ctx.fillStyle = '#738C82';
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = INK;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(32, 32, 13, 0, Math.PI * 2);
    ctx.fillStyle = '#4B5E56';
    ctx.fill();
  });

  // 16. Round Dining Table (128x128)
  makeCanvas(scene, 'table_round', 128, 128, (ctx) => {
    // Shadow
    ctx.beginPath();
    ctx.arc(64, 70, 48, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(59, 35, 22, 0.22)';
    ctx.fill();

    // Wood tabletop
    ctx.beginPath();
    ctx.arc(64, 62, 46, 0, Math.PI * 2);
    ctx.fillStyle = '#B87646';
    ctx.fill();
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Inner bevel & warm highlight
    ctx.beginPath();
    ctx.arc(64, 62, 37, 0, Math.PI * 2);
    ctx.fillStyle = '#C98957';
    ctx.fill();

    // Centre coaster / napkin accent
    ctx.beginPath();
    ctx.arc(64, 62, 12, 0, Math.PI * 2);
    ctx.fillStyle = '#FFF7EB';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#9C6239';
    ctx.stroke();
  });

  // 17. Wooden Chair (64x64)
  makeCanvas(scene, 'chair_wood', 64, 64, (ctx) => {
    // Shadow
    roundRectPath(ctx, 12, 16, 40, 38, 10);
    ctx.fillStyle = 'rgba(59, 35, 22, 0.2)';
    ctx.fill();

    // Cushion seat
    roundRectPath(ctx, 12, 12, 40, 36, 10);
    ctx.fillStyle = '#D96B43';
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Wooden backrest bar (top edge)
    roundRectPath(ctx, 10, 8, 44, 12, 6);
    ctx.fillStyle = '#8C583A';
    ctx.fill();
    ctx.stroke();
  });

  // 18. Counter Stool (64x64)
  makeCanvas(scene, 'stool_counter', 64, 64, (ctx) => {
    ctx.beginPath();
    ctx.arc(32, 35, 19, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(59, 35, 22, 0.2)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(32, 32, 18, 0, Math.PI * 2);
    ctx.fillStyle = '#D96B43';
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = INK;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(32, 32, 10, 0, Math.PI * 2);
    ctx.fillStyle = '#E5805B';
    ctx.fill();
  });

  // 19. Potted Plant (128x128)
  makeCanvas(scene, 'plant_potted', 128, 128, (ctx) => {
    // Shadow
    ctx.beginPath();
    ctx.arc(64, 70, 36, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(59, 35, 22, 0.2)';
    ctx.fill();

    // Terracotta pot rim
    ctx.beginPath();
    ctx.arc(64, 64, 28, 0, Math.PI * 2);
    ctx.fillStyle = '#D96B43';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Soil
    ctx.beginPath();
    ctx.arc(64, 64, 20, 0, Math.PI * 2);
    ctx.fillStyle = '#6B4229';
    ctx.fill();

    // Lush radiating vector leaves
    const leaves = [0, 0.9, 1.8, 2.7, 3.6, 4.5, 5.4];
    for (let i = 0; i < leaves.length; i++) {
      const a = leaves[i];
      ctx.save();
      ctx.translate(64, 64);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.ellipse(22, 0, 18, 10, 0, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 === 0 ? '#5FA67E' : '#7BC298';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.restore();
    }
  });

  // 20. Menu Item: Velvet Latte (64x64)
  makeCanvas(scene, 'item_latte', 64, 64, (ctx) => {
    // Saucer
    ctx.beginPath();
    ctx.arc(32, 32, 24, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFDF9';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Cup handle
    ctx.beginPath();
    ctx.arc(52, 32, 6, -Math.PI / 2, Math.PI / 2);
    ctx.lineWidth = 4;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Cup rim
    ctx.beginPath();
    ctx.arc(32, 32, 17, 0, Math.PI * 2);
    ctx.fillStyle = '#FFF7EB';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.stroke();

    // Coffee crema
    ctx.beginPath();
    ctx.arc(32, 32, 13, 0, Math.PI * 2);
    ctx.fillStyle = '#A66A43';
    ctx.fill();

    // Heart latte art
    ctx.fillStyle = '#FFF7EB';
    ctx.beginPath();
    ctx.moveTo(32, 39);
    ctx.bezierCurveTo(23, 33, 24, 24, 32, 29);
    ctx.bezierCurveTo(40, 24, 41, 33, 32, 39);
    ctx.fill();
  });

  // 21. Menu Item: Iced Matcha / Cold Drink (64x64)
  makeCanvas(scene, 'item_iced', 64, 64, (ctx) => {
    // Clear glass body
    roundRectPath(ctx, 16, 14, 32, 40, 8);
    ctx.fillStyle = '#C7ECF7';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Matcha drink fill
    roundRectPath(ctx, 19, 24, 26, 27, 5);
    ctx.fillStyle = '#7CC49E';
    ctx.fill();

    // Cream foam layer
    ctx.fillStyle = '#FFF7EB';
    ctx.fillRect(19, 20, 26, 7);

    // Ice cubes
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.fillRect(22, 29, 8, 8);
    ctx.fillRect(34, 35, 8, 8);

    // Striped straw
    ctx.strokeStyle = '#D96B43';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(36, 26);
    ctx.lineTo(44, 6);
    ctx.stroke();
  });

  // 22. Menu Item: Butter Croissant (64x64)
  makeCanvas(scene, 'item_croissant', 64, 64, (ctx) => {
    // Plate
    ctx.beginPath();
    ctx.arc(32, 32, 24, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFDF9';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Golden croissant crescent
    ctx.fillStyle = '#F2B857';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(32, 32, 18, 11, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Flaky ridges
    ctx.strokeStyle = '#B8762E';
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

  // 23. Menu Item: Cafe Sandwich (64x64)
  makeCanvas(scene, 'item_sandwich', 64, 64, (ctx) => {
    // Plate
    ctx.beginPath();
    ctx.arc(32, 32, 24, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFDF9';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Triangle club sandwich
    ctx.beginPath();
    ctx.moveTo(18, 44);
    ctx.lineTo(48, 44);
    ctx.lineTo(32, 16);
    ctx.closePath();
    ctx.fillStyle = '#F4D08B';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Lettuce & tomato peek
    ctx.fillStyle = '#5FA67E';
    ctx.fillRect(21, 39, 24, 5);
    ctx.fillStyle = '#E05A5A';
    ctx.fillRect(25, 34, 16, 4);

    // Olive toothpick on top
    ctx.beginPath();
    ctx.arc(32, 24, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#5FA67E';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.stroke();
  });

  // 24. Characters (128x128)
  makeCanvas(scene, 'char_waiter', 128, 128, (ctx, w, h) => {
    drawTopDownPerson(ctx, w, h, {
      shirt: '#FFF7EB',
      skin: '#F5C9A6',
      hair: '#5A3522',
      hairStyle: 'bun',
      apron: '#5FA67E',
      tray: true,
    });
  });

  makeCanvas(scene, 'char_chef', 128, 128, (ctx, w, h) => {
    drawTopDownPerson(ctx, w, h, {
      shirt: '#FFFDF9',
      skin: '#E8B58F',
      hair: '#4A2C1D',
      hairStyle: 'hat_chef',
      spoon: true,
    });
  });

  const patronPalettes: Array<{
    shirt: string;
    skin: string;
    hair: string;
    hairStyle: 'round' | 'bun' | 'parted' | 'curly' | 'bob';
  }> = [
    { shirt: '#E8A848', skin: '#F5C9A6', hair: '#4B2E1E', hairStyle: 'bob' },
    { shirt: '#4C7699', skin: '#C88E68', hair: '#2A1D17', hairStyle: 'curly' },
    { shirt: '#D96B43', skin: '#F7D4B6', hair: '#B85C2A', hairStyle: 'parted' },
    { shirt: '#7A68A6', skin: '#9E6B4B', hair: '#231915', hairStyle: 'bun' },
    { shirt: '#5FA67E', skin: '#ECC09B', hair: '#D9A74A', hairStyle: 'round' },
    { shirt: '#E07A8C', skin: '#D9A37C', hair: '#3D261C', hairStyle: 'bob' },
  ];

  patronPalettes.forEach((p, idx) => {
    makeCanvas(scene, `char_patron_${idx}`, 128, 128, (ctx, w, h) => {
      drawTopDownPerson(ctx, w, h, p);
    });
  });

  // VIP Food Critic ("Boss")
  makeCanvas(scene, 'char_vip', 128, 128, (ctx, w, h) => {
    // Golden aura ring
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 46, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(244, 185, 66, 0.28)';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#F4B942';
    ctx.stroke();

    drawTopDownPerson(ctx, w, h, {
      shirt: '#6B304A',
      skin: '#F2C4A0',
      hair: '#4A2C1D',
      hairStyle: 'hat_vip',
      monocle: true,
    });
  });

  // 25. FX Particles (64x64)
  makeCanvas(scene, 'fx_sparkle', 64, 64, (ctx) => {
    ctx.fillStyle = '#FFD75E';
    ctx.strokeStyle = '#C98E1D';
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

  makeCanvas(scene, 'fx_steam', 64, 64, (ctx) => {
    ctx.fillStyle = 'rgba(255, 250, 242, 0.85)';
    ctx.beginPath();
    ctx.arc(24, 36, 13, 0, Math.PI * 2);
    ctx.arc(38, 34, 14, 0, Math.PI * 2);
    ctx.arc(31, 24, 12, 0, Math.PI * 2);
    ctx.fill();
  });

  makeCanvas(scene, 'fx_coin', 64, 64, (ctx) => {
    ctx.beginPath();
    ctx.arc(32, 32, 22, 0, Math.PI * 2);
    ctx.fillStyle = '#F4B942';
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(32, 32, 14, 0, Math.PI * 2);
    ctx.strokeStyle = '#FFF3CC';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  });

  makeCanvas(scene, 'fx_badge', 64, 64, (ctx) => {
    // Ribbon tails
    ctx.fillStyle = '#D96B43';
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

    // Gold medallion
    ctx.beginPath();
    ctx.arc(32, 26, 18, 0, Math.PI * 2);
    ctx.fillStyle = '#F4B942';
    ctx.fill();
    ctx.stroke();

    // Inner star
    ctx.fillStyle = '#FFF7EB';
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a1 = -Math.PI / 2 + (i * Math.PI * 2) / 5;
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

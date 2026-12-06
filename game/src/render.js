// The painter: every background, character and panel is drawn on canvas —
// no images, no fonts beyond the system stack. Each scene gets a clear focal
// point (the tower, the desk, the lamp), the hotspots get pulsing markers so
// they read as usable, and the dialogue box and inventory strip are always
// painted during play.
import { COLORS, FLOOR_Y, HEIGHT, ITEM_NAMES, WIDTH } from './config.js';
import { createRandom } from './random.js';
import { SCREEN_END, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './world.js';

const stars = [];
{
  const rng = createRandom(7);
  for (let i = 0; i < 70; i += 1) stars.push({ x: rng.range(0, WIDTH), y: rng.range(0, 300), r: rng.range(0.6, 1.8), tw: rng.range(0, 6.28) });
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line !== '') lines.push(line);
  return lines;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function sky(time) {
    const g = ctx.createLinearGradient(0, 0, 0, 460);
    g.addColorStop(0, COLORS.skyTop);
    g.addColorStop(0.6, COLORS.skyMid);
    g.addColorStop(1, COLORS.skyLow);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, WIDTH, 470);
    for (const s of stars) {
      const a = 0.35 + 0.4 * Math.abs(Math.sin(time * 0.7 + s.tw));
      ctx.globalAlpha = a;
      ctx.fillStyle = '#dfe8ff';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, 6.283);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // A bruised moon behind the clouds.
    ctx.fillStyle = '#e8e2c8';
    ctx.beginPath();
    ctx.arc(1050, 110, 42, 0, 6.283);
    ctx.fill();
    ctx.fillStyle = COLORS.skyMid;
    ctx.beginPath();
    ctx.arc(1066, 100, 36, 0, 6.283);
    ctx.fill();
  }

  function sea(time, shipX, shipTurning) {
    ctx.fillStyle = COLORS.sea;
    ctx.fillRect(0, 470, WIDTH, 180);
    ctx.strokeStyle = COLORS.seaLight;
    ctx.lineWidth = 2;
    for (let row = 0; row < 4; row += 1) {
      ctx.beginPath();
      for (let x = 0; x <= WIDTH; x += 16) {
        const y = 492 + row * 34 + Math.sin(x * 0.02 + time * 1.4 + row * 2) * 5;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    drawShip(shipX, 505, shipTurning, time);
  }

  function drawShip(x, y, turning, time) {
    ctx.save();
    ctx.translate(x, y + Math.sin(time * 1.8) * 4);
    if (turning) ctx.rotate(-0.12);
    ctx.fillStyle = '#3a2c1e';
    ctx.beginPath();
    ctx.moveTo(-70, 0);
    ctx.lineTo(70, 0);
    ctx.lineTo(48, 26);
    ctx.lineTo(-48, 26);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5a3d26';
    ctx.fillRect(-6, -72, 8, 72);
    ctx.fillStyle = '#e8dcc0';
    ctx.beginPath();
    ctx.moveTo(2, -70);
    ctx.lineTo(2, -30);
    ctx.lineTo(38, -30);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = COLORS.gold;
    ctx.beginPath();
    ctx.arc(-40, -6, 5, 0, 6.283);
    ctx.arc(20, -6, 5, 0, 6.283);
    ctx.fill();
    ctx.restore();
  }

  function drawTower(x, baseY, lit, time) {
    // The lighthouse: the focal point of the cliff scene.
    ctx.fillStyle = COLORS.rock;
    ctx.beginPath();
    ctx.moveTo(x - 130, baseY);
    ctx.lineTo(x - 60, baseY - 60);
    ctx.lineTo(x + 130, baseY - 60);
    ctx.lineTo(x + 170, baseY);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = COLORS.towerShade;
    ctx.beginPath();
    ctx.moveTo(x - 34, baseY - 60);
    ctx.lineTo(x - 26, baseY - 330);
    ctx.lineTo(x + 26, baseY - 330);
    ctx.lineTo(x + 34, baseY - 60);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = COLORS.tower;
    ctx.beginPath();
    ctx.moveTo(x - 28, baseY - 60);
    ctx.lineTo(x - 21, baseY - 330);
    ctx.lineTo(x + 21, baseY - 330);
    ctx.lineTo(x + 28, baseY - 60);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = COLORS.roof;
    ctx.beginPath();
    ctx.moveTo(x - 34, baseY - 330);
    ctx.lineTo(x, baseY - 372);
    ctx.lineTo(x + 34, baseY - 330);
    ctx.closePath();
    ctx.fill();
    // Lamp room glass: dark until lit, then gold.
    ctx.fillStyle = lit ? COLORS.gold : '#1a2438';
    ctx.fillRect(x - 18, baseY - 326, 36, 26);
    if (lit) {
      ctx.fillStyle = 'rgba(242,193,78,0.85)';
      ctx.beginPath();
      ctx.arc(x, baseY - 313, 34, 0, 6.283);
      ctx.fill();
      const angle = Math.sin(time * 0.5) * 0.9;
      ctx.save();
      ctx.translate(x, baseY - 313);
      ctx.rotate(angle);
      const beam = ctx.createLinearGradient(0, 0, 700, 0);
      beam.addColorStop(0, 'rgba(255,217,122,0.55)');
      beam.addColorStop(1, 'rgba(255,217,122,0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(700, -70);
      ctx.lineTo(700, 70);
      ctx.lineTo(0, 14);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#2b2118';
    ctx.fillRect(x - 14, baseY - 250, 28, 44);
    ctx.fillStyle = COLORS.goldSoft;
    ctx.fillRect(x - 10, baseY - 246, 20, 18);
  }

  function drawWren(x, y, facing, walking, bob, time) {
    const lift = walking ? Math.abs(Math.sin(bob)) * 5 : Math.sin(time * 2) * 1.5;
    ctx.save();
    ctx.translate(x, y - lift);
    ctx.scale(facing, 1);
    // Yellow oilskin coat — the silhouette that reads at a glance.
    ctx.fillStyle = '#e8a91c';
    ctx.beginPath();
    ctx.moveTo(-16, 0);
    ctx.lineTo(-12, -58);
    ctx.quadraticCurveTo(0, -66, 12, -58);
    ctx.lineTo(16, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c98f14';
    ctx.fillRect(-16, -12, 32, 4);
    // Hood and face.
    ctx.fillStyle = '#e8a91c';
    ctx.beginPath();
    ctx.arc(0, -72, 15, 0, 6.283);
    ctx.fill();
    ctx.fillStyle = '#f2c9a0';
    ctx.beginPath();
    ctx.arc(4, -70, 10, 0, 6.283);
    ctx.fill();
    ctx.fillStyle = '#2b2118';
    ctx.beginPath();
    ctx.arc(7, -72, 1.8, 0, 6.283);
    ctx.fill();
    // Legs and a swinging lantern.
    ctx.fillStyle = '#3a2c1e';
    const stride = walking ? Math.sin(bob) * 8 : 0;
    ctx.fillRect(-10 + stride, -12, 7, 12);
    ctx.fillRect(3 - stride, -12, 7, 12);
    ctx.strokeStyle = '#2b2118';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(14, -40);
    ctx.lineTo(22, -26);
    ctx.stroke();
    ctx.fillStyle = COLORS.gold;
    ctx.beginPath();
    ctx.arc(23, -20, 6, 0, 6.283);
    ctx.fill();
    ctx.restore();
  }

  function drawTomas(x, y, time) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#4a5a6a';
    ctx.beginPath();
    ctx.moveTo(-18, 0);
    ctx.lineTo(-13, -64);
    ctx.quadraticCurveTo(0, -72, 13, -64);
    ctx.lineTo(18, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8e2c8';
    ctx.beginPath();
    ctx.arc(0, -78, 14, 0, 6.283);
    ctx.fill();
    // White beard and sailor's cap.
    ctx.fillStyle = '#f4f4f4';
    ctx.beginPath();
    ctx.moveTo(-10, -72);
    ctx.quadraticCurveTo(0, -52, 10, -72);
    ctx.quadraticCurveTo(0, -66, -10, -72);
    ctx.fill();
    ctx.fillStyle = '#2c3e50';
    ctx.beginPath();
    ctx.ellipse(0, -88, 16, 6, 0, 0, 6.283);
    ctx.fill();
    ctx.fillStyle = '#3a2c1e';
    ctx.fillRect(-16, -14, 6, 14);
    ctx.fillRect(10, -14, 6, 14);
    ctx.restore();
  }

  function drawItemIcon(item, x, y, size) {
    ctx.save();
    ctx.translate(x, y);
    const s = size / 40;
    ctx.scale(s, s);
    if (item === 'brass-key') {
      ctx.strokeStyle = COLORS.gold;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(-8, 0, 8, 0, 6.283);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(18, 0);
      ctx.moveTo(12, 0);
      ctx.lineTo(12, 7);
      ctx.moveTo(18, 0);
      ctx.lineTo(18, 7);
      ctx.stroke();
    } else if (item === 'oil-can') {
      ctx.fillStyle = '#7a8899';
      ctx.fillRect(-12, -8, 22, 20);
      ctx.fillStyle = '#5a6878';
      ctx.fillRect(10, -14, 6, 8);
      ctx.beginPath();
      ctx.moveTo(10, -14);
      ctx.lineTo(20, -20);
      ctx.lineTo(20, -12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = COLORS.gold;
      ctx.fillRect(-12, 2, 22, 4);
    } else if (item === 'compass') {
      ctx.fillStyle = COLORS.gold;
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, 6.283);
      ctx.fill();
      ctx.fillStyle = '#f4ead2';
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, 6.283);
      ctx.fill();
      ctx.strokeStyle = '#8c2f2f';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(6, -7);
      ctx.moveTo(0, 0);
      ctx.lineTo(-6, 7);
      ctx.stroke();
    } else if (item === 'matches') {
      ctx.fillStyle = '#8c2f2f';
      ctx.fillRect(-14, -10, 28, 18);
      ctx.fillStyle = '#e8dcc0';
      for (let i = 0; i < 3; i += 1) ctx.fillRect(-10 + i * 9, -6, 4, 12);
      ctx.fillStyle = '#f2c14e';
      ctx.fillRect(-10, -9, 4, 3);
      ctx.fillRect(-1, -9, 4, 3);
      ctx.fillRect(8, -9, 4, 3);
    } else if (item === 'logbook') {
      ctx.fillStyle = '#5a3d26';
      ctx.fillRect(-14, -12, 28, 24);
      ctx.fillStyle = COLORS.paper;
      ctx.fillRect(-11, -9, 22, 18);
      ctx.strokeStyle = '#2b2118';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-7, -3);
      ctx.lineTo(7, -3);
      ctx.moveTo(-7, 3);
      ctx.lineTo(4, 3);
      ctx.stroke();
    } else if (item === 'spare-lens') {
      ctx.strokeStyle = '#bfe3ff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 13, 0, 6.283);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-9, -9);
      ctx.lineTo(9, 9);
      ctx.moveTo(9, -9);
      ctx.lineTo(-9, 9);
      ctx.stroke();
      ctx.fillStyle = 'rgba(191,227,255,0.35)';
      ctx.beginPath();
      ctx.arc(0, 0, 13, 0, 6.283);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawHotspotMarkers(world, time) {
    // Markers only answer during play: on the title and ending screens they
    // would fight the text for attention.
    if (world.state.screen !== SCREEN_PLAY) return;
    const list = world.hotspots();
    for (const h of list) {
      const cx = h.x + h.w / 2;
      const cy = h.y + h.h / 2;
      const pulse = 1 + 0.12 * Math.sin(time * 3 + cx);
      const hovered = world.state.hoverId === h.id;
      ctx.save();
      ctx.globalAlpha = hovered ? 0.95 : 0.55;
      ctx.strokeStyle = COLORS.gold;
      ctx.lineWidth = hovered ? 3 : 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 16 * pulse, 0, 6.283);
      ctx.stroke();
      ctx.fillStyle = COLORS.gold;
      ctx.beginPath();
      ctx.arc(cx, cy, 4, 0, 6.283);
      ctx.fill();
      ctx.restore();
      if (world.state.shotMode || hovered) {
        ctx.font = 'bold 15px system-ui, sans-serif';
        const label = h.label;
        const w = ctx.measureText(label).width + 16;
        ctx.fillStyle = 'rgba(16,24,39,0.88)';
        roundRect(ctx, cx - w / 2, cy - 34, w, 24, 6);
        ctx.fill();
        ctx.fillStyle = COLORS.text;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, cx, cy - 22);
      }
    }
  }

  function drawDialogue(world) {
    const d = world.state.dialogue;
    if (!d) return;
    ctx.fillStyle = 'rgba(16,24,39,0.92)';
    roundRect(ctx, 60, 64, 1160, 110, 10);
    ctx.fill();
    ctx.strokeStyle = COLORS.uiEdge;
    ctx.lineWidth = 2;
    roundRect(ctx, 60, 64, 1160, 110, 10);
    ctx.stroke();
    ctx.fillStyle = COLORS.gold;
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(d.speaker, 84, 96);
    ctx.fillStyle = COLORS.text;
    ctx.font = '18px system-ui, sans-serif';
    const lines = wrapText(ctx, d.text, 1100);
    lines.slice(0, 2).forEach((line, i) => ctx.fillText(line, 84, 124 + i * 24));
    ctx.fillStyle = COLORS.muted;
    ctx.font = '13px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('click to continue ▸', 1196, 168);
    ctx.textAlign = 'left';
  }

  function drawInventory(world) {
    ctx.fillStyle = 'rgba(16,24,39,0.95)';
    ctx.fillRect(0, 700, WIDTH, 100);
    ctx.strokeStyle = COLORS.uiEdge;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 700);
    ctx.lineTo(WIDTH, 700);
    ctx.stroke();
    ctx.fillStyle = COLORS.muted;
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillText('PACK', 24, 726);
    world.state.inventory.forEach((item, i) => {
      const x = 100 + i * 76;
      const selected = world.state.selected === item;
      ctx.fillStyle = selected ? 'rgba(242,193,78,0.25)' : 'rgba(255,255,255,0.06)';
      roundRect(ctx, x, 712, 64, 64, 8);
      ctx.fill();
      ctx.strokeStyle = selected ? COLORS.gold : '#3a4a63';
      ctx.lineWidth = selected ? 3 : 1.5;
      roundRect(ctx, x, 712, 64, 64, 8);
      ctx.stroke();
      drawItemIcon(item, x + 32, 744, 40);
    });
    ctx.fillStyle = COLORS.muted;
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText(ITEM_NAMES[world.state.selected] ?? 'Click an object to look at it — click a hotspot to use what you carry.', 100, 792);
    // Solved counter.
    ctx.fillStyle = COLORS.gold;
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`Puzzles solved: ${world.state.solved.length}`, 1256, 726);
    ctx.textAlign = 'left';
  }

  function drawRain(world) {
    ctx.strokeStyle = 'rgba(174,194,224,0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (const drop of world.state.rain) {
      ctx.moveTo(drop.x, drop.y);
      ctx.lineTo(drop.x + 6, drop.y + 14);
    }
    ctx.stroke();
  }

  function drawCliff(world, time) {
    sky(time);
    const progress = world.shipProgress();
    const shipX = 1150 - progress * 620;
    sea(time, shipX, world.state.won);
    // Rocky cliff the player walks on.
    ctx.fillStyle = COLORS.rock;
    ctx.beginPath();
    ctx.moveTo(0, FLOOR_Y);
    ctx.lineTo(0, 560);
    ctx.lineTo(220, 540);
    ctx.lineTo(520, 560);
    ctx.lineTo(900, 545);
    ctx.lineTo(1280, 565);
    ctx.lineTo(1280, FLOOR_Y);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = COLORS.rockLight;
    ctx.fillRect(0, 636, WIDTH, 8);
    if (world.state.won) drawBeamFromTower(time);
    drawTower(1090, 640, world.state.won, time);
    // Shed and props.
    ctx.fillStyle = COLORS.wood;
    ctx.fillRect(900, 560, 90, 80);
    ctx.fillStyle = COLORS.roof;
    ctx.beginPath();
    ctx.moveTo(890, 560);
    ctx.lineTo(945, 528);
    ctx.lineTo(1000, 560);
    ctx.closePath();
    ctx.fill();
    if (!world.state.flags.oilTaken) drawItemIcon('oil-can', 958, 610, 44);
    if (!world.state.flags.keyTaken) drawItemIcon('brass-key', 303, 605, 40);
    if (!world.state.flags.compassTaken) drawItemIcon('compass', 530, 615, 36);
    drawTomas(705, FLOOR_Y, time);
    drawRain(world);
    const p = world.state.player;
    drawWren(p.x, FLOOR_Y, p.facing, p.walking, p.bob, time);
    drawHotspotMarkers(world, time);
  }

  function drawBeamFromTower(time) {
    const angle = Math.sin(time * 0.5) * 0.9;
    ctx.save();
    ctx.translate(1090, 327);
    ctx.rotate(angle);
    const beam = ctx.createLinearGradient(0, 0, 700, 0);
    beam.addColorStop(0, 'rgba(255,217,122,0.5)');
    beam.addColorStop(1, 'rgba(255,217,122,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(700, -60);
    ctx.lineTo(700, 60);
    ctx.lineTo(0, 12);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawStudy(world, time) {
    ctx.fillStyle = '#1d1610';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.fillStyle = '#2a2016';
    ctx.fillRect(0, 0, WIDTH, 470);
    // Timber walls, a round window, the keeper's portrait.
    ctx.fillStyle = COLORS.wood;
    for (let x = 0; x < WIDTH; x += 160) ctx.fillRect(x, 0, 10, 470);
    ctx.fillStyle = '#0b1026';
    ctx.beginPath();
    ctx.arc(220, 180, 70, 0, 6.283);
    ctx.fill();
    ctx.strokeStyle = COLORS.woodLight;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(220, 180, 70, 0, 6.283);
    ctx.stroke();
    ctx.fillStyle = '#dfe8ff';
    ctx.beginPath();
    ctx.arc(220, 180, 8, 0, 6.283);
    ctx.fill();
    ctx.fillStyle = '#3a2c1e';
    ctx.fillRect(600, 250, 110, 130);
    ctx.fillStyle = COLORS.gold;
    ctx.fillRect(606, 256, 98, 118);
    ctx.fillStyle = '#7a5a3a';
    ctx.beginPath();
    ctx.arc(655, 300, 26, 0, 6.283);
    ctx.fill();
    ctx.fillStyle = '#f4f4f4';
    ctx.beginPath();
    ctx.moveTo(632, 312);
    ctx.quadraticCurveTo(655, 340, 678, 312);
    ctx.fill();
    ctx.fillStyle = '#2c3e50';
    ctx.fillRect(625, 330, 60, 44);
    ctx.fillStyle = '#2c3e50';
    ctx.beginPath();
    ctx.ellipse(655, 272, 30, 10, 0, 0, 6.283);
    ctx.fill();
    // The desk with the logbook, the drawer cabinet, the stairs.
    ctx.fillStyle = COLORS.wood;
    ctx.fillRect(340, 470, 320, 24);
    ctx.fillRect(360, 494, 16, 146);
    ctx.fillRect(624, 494, 16, 146);
    ctx.fillStyle = COLORS.paper;
    ctx.fillRect(390, 428, 100, 46);
    ctx.strokeStyle = '#2b2118';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(400, 442);
    ctx.lineTo(480, 442);
    ctx.moveTo(400, 454);
    ctx.lineTo(470, 454);
    ctx.stroke();
    ctx.fillStyle = COLORS.woodLight;
    ctx.fillRect(780, 430, 150, 210);
    ctx.fillStyle = '#3a2c1e';
    for (let i = 0; i < 3; i += 1) ctx.fillRect(800, 452 + i * 56, 110, 40);
    ctx.fillStyle = COLORS.gold;
    for (let i = 0; i < 3; i += 1) ctx.beginPath(), ctx.arc(855, 472 + i * 56, 5, 0, 6.283), ctx.fill();
    if (world.state.flags.drawerOpen) {
      ctx.fillStyle = '#120d08';
      ctx.fillRect(800, 452, 110, 40);
      if (!world.state.flags.lensTaken && !world.state.inventory.includes('spare-lens')) drawItemIcon('spare-lens', 855, 472, 30);
    }
    // Stairs up and the door out.
    ctx.fillStyle = COLORS.wood;
    for (let i = 0; i < 6; i += 1) ctx.fillRect(1090 + i * 4, 560 - i * 22, 90 - i * 4, 18);
    ctx.fillStyle = '#3a2c1e';
    ctx.fillRect(90, 430, 100, 210);
    ctx.fillStyle = COLORS.gold;
    ctx.beginPath();
    ctx.arc(176, 540, 6, 0, 6.283);
    ctx.fill();
    // Floor.
    ctx.fillStyle = '#241a10';
    ctx.fillRect(0, FLOOR_Y, WIDTH, 60);
    const p = world.state.player;
    drawWren(p.x, FLOOR_Y, p.facing, p.walking, p.bob, time);
    drawHotspotMarkers(world, time);
    if (world.state.dialMode) drawDials(world);
  }

  function drawDials(world) {
    ctx.fillStyle = 'rgba(8,10,18,0.82)';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.fillStyle = COLORS.ui;
    roundRect(ctx, 440, 280, 400, 280, 12);
    ctx.fill();
    ctx.strokeStyle = COLORS.uiEdge;
    ctx.lineWidth = 2;
    roundRect(ctx, 440, 280, 400, 280, 12);
    ctx.stroke();
    ctx.fillStyle = COLORS.text;
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('The drawer — three dials', 640, 316);
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillStyle = COLORS.muted;
    ctx.fillText('Click a dial to turn it. The logbook said: two, five, eight.', 640, 340);
    world.dialBoxes().forEach((d, i) => {
      ctx.fillStyle = '#f4ead2';
      roundRect(ctx, d.x, d.y, d.w, d.h, 8);
      ctx.fill();
      ctx.fillStyle = COLORS.ink;
      ctx.font = 'bold 56px system-ui, sans-serif';
      ctx.fillText(String(world.state.dials[i]), d.x + d.w / 2, d.y + 88);
      ctx.fillStyle = COLORS.muted;
      ctx.font = '13px system-ui, sans-serif';
      ctx.fillText('click to turn', d.x + d.w / 2, d.y + 118);
    });
    const c = world.dialClose();
    ctx.fillStyle = COLORS.gold;
    roundRect(ctx, c.x, c.y, c.w, c.h, 8);
    ctx.fill();
    ctx.fillStyle = COLORS.ink;
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.fillText('Close', c.x + c.w / 2, c.y + 31);
    ctx.textAlign = 'left';
  }

  function drawLamp(world, time) {
    ctx.fillStyle = '#141a2e';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    // Big round window with the storm sea and the ship beyond it.
    ctx.fillStyle = '#0b1026';
    ctx.beginPath();
    ctx.arc(240, 320, 130, 0, 6.283);
    ctx.fill();
    ctx.fillStyle = COLORS.sea;
    ctx.fillRect(120, 380, 240, 70);
    const progress = world.shipProgress();
    drawShip(150 + progress * 130, 415, world.state.won, time);
    ctx.strokeStyle = COLORS.woodLight;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(240, 320, 130, 0, 6.283);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(110, 320);
    ctx.lineTo(370, 320);
    ctx.moveTo(240, 190);
    ctx.lineTo(240, 450);
    ctx.stroke();
    // The great lamp: brass housing, glass, and the cracked lens on the floor.
    ctx.fillStyle = '#6a5a2e';
    ctx.beginPath();
    ctx.moveTo(560, 560);
    ctx.lineTo(560, 340);
    ctx.lineTo(720, 340);
    ctx.lineTo(720, 560);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8a7a3e';
    ctx.fillRect(548, 320, 184, 24);
    ctx.fillRect(548, 556, 184, 24);
    const lit = world.state.won || world.state.flags.lampLit;
    ctx.fillStyle = lit ? COLORS.gold : '#22304a';
    ctx.fillRect(576, 344, 128, 196);
    if (world.state.flags.lensInstalled) {
      ctx.strokeStyle = '#bfe3ff';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(640, 442, 62, 0, 6.283);
      ctx.stroke();
    } else {
      ctx.strokeStyle = '#9fb8d8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(596, 396);
      ctx.lineTo(684, 488);
      ctx.moveTo(684, 396);
      ctx.lineTo(596, 488);
      ctx.stroke();
    }
    if (lit) {
      ctx.fillStyle = 'rgba(242,193,78,0.16)';
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
      const angle = Math.sin(time * 0.5) * 0.9;
      ctx.save();
      ctx.translate(640, 442);
      ctx.rotate(angle);
      const beam = ctx.createLinearGradient(0, 0, 800, 0);
      beam.addColorStop(0, 'rgba(255,217,122,0.6)');
      beam.addColorStop(1, 'rgba(255,217,122,0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.lineTo(800, -90);
      ctx.lineTo(800, 90);
      ctx.lineTo(0, 18);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    if (!world.state.flags.lensInstalled) {
      ctx.strokeStyle = '#bfe3ff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(865, 500, 26, 0, 6.283);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(845, 480);
      ctx.lineTo(885, 520);
      ctx.moveTo(885, 480);
      ctx.lineTo(845, 520);
      ctx.stroke();
    }
    // Stairs down.
    ctx.fillStyle = COLORS.wood;
    for (let i = 0; i < 6; i += 1) ctx.fillRect(1090 + i * 4, 560 - i * 22, 90 - i * 4, 18);
    ctx.fillStyle = '#241a10';
    ctx.fillRect(0, FLOOR_Y, WIDTH, 60);
    const p = world.state.player;
    drawWren(p.x, FLOOR_Y, p.facing, p.walking, p.bob, time);
    drawHotspotMarkers(world, time);
  }

  function drawTitle(world, time) {
    drawCliff(world, time);
    ctx.fillStyle = 'rgba(8,10,18,0.72)';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.fillStyle = COLORS.gold;
    ctx.font = 'bold 64px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('The Lighthouse Keeper’s', 640, 240);
    ctx.fillText('Last Night', 640, 320);
    ctx.fillStyle = COLORS.text;
    ctx.font = '22px Georgia, serif';
    ctx.fillText('A point-and-click tale of one storm, one lamp, and one ship.', 640, 380);
    ctx.fillStyle = COLORS.muted;
    ctx.font = '17px system-ui, sans-serif';
    ctx.fillText('Click the hotspots. Talk to Old Tomas. Relight the lamp before the ship reaches the rocks.', 640, 420);
    ctx.fillStyle = COLORS.gold;
    roundRect(ctx, 490, 560, 300, 60, 10);
    ctx.fill();
    ctx.fillStyle = COLORS.ink;
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText('Begin the night', 640, 598);
    ctx.textAlign = 'left';
  }

  function drawEnd(world, time) {
    drawLamp(world, time);
    ctx.fillStyle = 'rgba(8,10,18,0.55)';
    ctx.fillRect(0, 0, WIDTH, 560);
    ctx.fillStyle = COLORS.gold;
    ctx.font = 'bold 52px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('THE LIGHT HOLDS', 640, 250);
    ctx.fillStyle = COLORS.text;
    ctx.font = '22px Georgia, serif';
    ctx.fillText('The beam sweeps the sea, and the ship turns away from the rocks.', 640, 300);
    ctx.font = '19px system-ui, sans-serif';
    const minutes = Math.floor(world.state.elapsed / 60);
    const seconds = Math.floor(world.state.elapsed % 60);
    ctx.fillText(`Puzzles solved: ${world.state.solved.length}  ·  Time: ${minutes}:${String(seconds).padStart(2, '0')}`, 640, 350);
    ctx.fillText('Wren kept the keeper’s promise. The night is theirs.', 640, 390);
    ctx.fillStyle = COLORS.gold;
    roundRect(ctx, 490, 640, 300, 60, 10);
    ctx.fill();
    ctx.fillStyle = COLORS.ink;
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText('Play again', 640, 678);
    ctx.textAlign = 'left';
    drawDialogue(world);
    drawInventory(world);
  }

  function drawOver(world) {
    drawCliff(world, 0);
    ctx.fillStyle = 'rgba(8,10,18,0.8)';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.fillStyle = '#e86a5a';
    ctx.font = 'bold 52px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('TOO LATE', 640, 300);
    ctx.fillStyle = COLORS.text;
    ctx.font = '22px Georgia, serif';
    ctx.fillText('The ship struck the rocks in the dark. The lamp never woke.', 640, 360);
    ctx.fillStyle = COLORS.gold;
    roundRect(ctx, 490, 640, 300, 60, 10);
    ctx.fill();
    ctx.fillStyle = COLORS.ink;
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText('Try again, faster', 640, 678);
    ctx.textAlign = 'left';
  }

  function drawChrome(world, time, muted) {
    // Mute button, top right; the ship clock, top left.
    ctx.fillStyle = 'rgba(16,24,39,0.85)';
    roundRect(ctx, 1180, 16, 84, 36, 8);
    ctx.fill();
    ctx.strokeStyle = COLORS.uiEdge;
    ctx.lineWidth = 1.5;
    roundRect(ctx, 1180, 16, 84, 36, 8);
    ctx.stroke();
    ctx.fillStyle = COLORS.text;
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(muted ? '🔇 Muted' : '♪ Sound', 1222, 39);
    ctx.textAlign = 'left';
    if (world.state.screen === SCREEN_PLAY) {
      const left = Math.max(0, 480 - world.state.elapsed);
      const mm = Math.floor(left / 60);
      const ss = Math.floor(left % 60);
      ctx.fillStyle = 'rgba(16,24,39,0.85)';
      roundRect(ctx, 16, 16, 190, 36, 8);
      ctx.fill();
      ctx.fillStyle = left < 90 ? '#e86a5a' : COLORS.text;
      ctx.font = 'bold 15px system-ui, sans-serif';
      ctx.fillText(`Ship arrives in ${mm}:${String(ss).padStart(2, '0')}`, 30, 39);
    }
    // Hover label sits just under the dialogue box, clear of the scene.
    if (world.state.hoverLabel) {
      ctx.font = 'bold 15px system-ui, sans-serif';
      const w = ctx.measureText(world.state.hoverLabel).width + 18;
      ctx.fillStyle = 'rgba(16,24,39,0.9)';
      roundRect(ctx, 16, 184, w, 26, 6);
      ctx.fill();
      ctx.fillStyle = COLORS.gold;
      ctx.fillText(world.state.hoverLabel, 25, 202);
    }
  }

  function draw(world, muted) {
    const time = world.state.time;
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    ctx.textBaseline = 'alphabetic';
    if (world.state.screen === SCREEN_TITLE) drawTitle(world, time);
    else if (world.state.screen === SCREEN_END) drawEnd(world, time);
    else if (world.state.screen === SCREEN_OVER) drawOver(world);
    else if (world.state.scene === 'cliff') drawCliff(world, time);
    else if (world.state.scene === 'study') drawStudy(world, time);
    else drawLamp(world, time);
    if (world.state.screen === SCREEN_PLAY) {
      drawDialogue(world);
      drawInventory(world);
    }
    if (world.state.screen === SCREEN_PLAY || world.state.screen === SCREEN_END) drawChrome(world, time, muted);
  }

  return { draw, drawItemIcon };
}

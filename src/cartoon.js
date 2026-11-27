'use strict';

const HiveCartoon = (() => {
  const root = 'assets/generated/plush-hive/';
  const width = 800;
  const height = 450;
  const art = {};
  const paths = {
    entrance: 'cartoon/entrance.webp',
    denPath: 'cartoon/den-path.webp',
    denRoom: 'cartoon/den-room.webp',
    platform: 'production-v2/foreground/upper-lane-felt-tile.png',
    'j1-dodge-tuck': 'production-v2/sprites/bear/j1-dodge-tuck.png',
  };
  for (const [folder, names] of Object.entries({
    backgrounds: ['corridor-loop', 'storage', 'vestibule', 'forest'],
    foreground: ['amber-pillar', 'exit-jamb', 'split-tree'],
    sprites: ['bear-walk-sneak', 'bear-hungry-look', 'bear-first-taste',
      'bear-overeat', 'bear-caught-surprised', 'bear-embarrassed', 'bear-home-eating',
      'worker-hover', 'worker-notice', 'worker-chase'],
    props: ['jar-closed', 'jar-open-full', 'jar-open-low', 'spoon-u1'],
  })) {
    for (const name of names) paths[name] = `production-v1/${folder}/${name}.png`;
  }
  for (const prefix of ['', 'j1-']) {
    for (let i = 1; i <= 4; i++) {
      const name = `${prefix}run-0${i}`;
      paths[name] = `production-v2/sprites/bear/${name}.png`;
    }
  }

  function load(name) {
    art[name] ??= new Image();
    const image = art[name];
    if (!image.src) image.src = root + paths[name];
    return image.decode();
  }

  const clamp = (value) => Math.max(0, Math.min(1, value));
  const mix = (from, to, progress) => from + (to - from) * progress;
  function ease(value) {
    const t = clamp(value);
    return t * t * (3 - 2 * t);
  }
  const cue = (time, start, end) => ease((time - start) / (end - start));
  const beat = (time, start, end) => Math.sin(Math.PI * cue(time, start, end));

  function sprite(ctx, name, x, y, h, { flip = false, angle = 0, stretch = 1 } = {}) {
    const image = art[name];
    const w = h * image.naturalWidth / image.naturalHeight;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale((flip ? -1 : 1) / stretch, stretch);
    ctx.drawImage(image, -w / 2, -h, w, h);
    ctx.restore();
  }

  function stage(ctx, name, zoom = 1, focus = width / 2) {
    ctx.save();
    ctx.translate((1 - zoom) * focus, (1 - zoom) * height * 0.66);
    ctx.scale(zoom, zoom);
    ctx.drawImage(art[name], 0, 0, width, height);
  }

  // Changing the drawing anchor never changes the feet's position on the floor.
  function shadow(ctx, x, y, w) {
    ctx.fillStyle = 'rgba(63, 32, 14, .23)';
    ctx.beginPath();
    ctx.ellipse(x, y, w, w * 0.23, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function bear(ctx, pose, x, y, h, options) {
    shadow(ctx, x + 6, y, h * 0.28);
    sprite(ctx, `bear-${pose}`, x, y, h, options);
  }

  function run(ctx, time, x, y, h, jar, reduced, flip = false, tuck = false, turnScale = 1, stride = 1) {
    const frame = 1 + Math.floor(time / 0.105) % 4;
    const rise = reduced || tuck ? 0 : stride * 5 * Math.abs(Math.sin(time * Math.PI / 0.21));
    const name = tuck ? 'j1-dodge-tuck' : `${jar ? 'j1-' : ''}run-0${reduced ? 1 : frame}`;
    if (!tuck) shadow(ctx, x + 5, y, h * 0.27);
    ctx.save();
    ctx.translate(x, y - rise);
    ctx.scale(flip ? -turnScale : turnScale, 1);
    // Match the gameplay frames' registered foot point.
    const size = h * 128 / 101;
    ctx.drawImage(art[name], -size / 2, -size * 115 / 128, size, size);
    ctx.restore();
  }

  function worker(ctx, time, x, y, pose, height, reduced, flip = false, bank = 0) {
    const lift = reduced ? 0 : Math.sin(time * 16) * (pose === 'chase' ? 4 : 8);
    sprite(ctx, `worker-${pose}`, x, y + lift, height, { flip, angle: lift * 0.007 + bank });
    return y + lift;
  }

  function marks(ctx, x, y, amount, color = '#ffe8ab') {
    if (amount <= 0) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = amount;
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    for (const angle of [-1.35, -0.82, -0.3]) {
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * 12, Math.sin(angle) * 12);
      ctx.lineTo(Math.cos(angle) * 27, Math.sin(angle) * 27);
      ctx.stroke();
    }
    ctx.restore();
  }

  function entrance(ctx, t, reduced) {
    stage(ctx, 'entrance', reduced ? 1 : 1 + 0.05 * cue(t, 0, 3.25), 555);
    const walk = cue(t, 0, 1.8);
    const enter = cue(t, 2.0, 3.25);
    const x = 104 + 238 * walk + 235 * enter;
    const y = 391 - 14 * walk - 64 * enter;
    if (t > 1.72 && t < 2.08) bear(ctx, 'hungry-look', x, y, 138);
    else run(ctx, t * 0.64, x, y, 138 - enter * 49, false, reduced);
    ctx.restore();
  }

  function lost(ctx, t, reduced) {
    const walk = cue(t, 0, 2.35);
    const scroll = 106 + 620 * walk;
    ctx.drawImage(art['corridor-loop'], -scroll, 0, width * 2, height);
    const x = 94 + 250 * walk + 190 * cue(t, 3.15, 4.0);
    if (t < 2.35 || t > 3.15) run(ctx, t * 0.71, x, 379, 133, false, reduced);
    else bear(ctx, 'hungry-look', x, 379, 131, { angle: reduced ? 0 : -0.08 * beat(t, 2.35, 3.15) });
    if (!reduced) marks(ctx, x + 31, 242, beat(t, 2.38, 2.9), '#fff1cc');
    sprite(ctx, 'amber-pillar', 554 - 748 * walk, 455, 454);
  }

  function storage(ctx, t, reduced) {
    const approach = cue(t, 0.24, 2.04);
    const lift = cue(t, 2.04, 2.62);
    const scoop = cue(t, 2.64, 3.06);
    const caught = beat(t, 5.1, 5.64);
    const leave = cue(t, 6.4, 8.05);
    stage(ctx, 'storage', reduced ? 1 : 1 + 0.13 * cue(t, 1.2, 2.7) * (1 - cue(t, 5.25, 6.8)), 450);
    sprite(ctx, 'jar-open-full', 382, 242, 44);
    if (t < 2.63) {
      sprite(ctx, 'jar-closed', mix(470, 478, lift), mix(242, 324, lift), 47);
      sprite(ctx, 'spoon-u1', mix(432, 461, lift), mix(245, 296, lift), 31, { angle: mix(-1.05, 0.46, lift) });
    } else if (t >= 5.55) {
      sprite(ctx, 'spoon-u1', mix(473, 432, cue(t, 5.55, 6.08)),
        mix(314, 245, cue(t, 5.55, 6.08)), 31, { angle: -1.05 });
    }
    if (t < 2.63) {
      bear(ctx, t < 1.36 ? 'walk-sneak' : 'hungry-look', 164 + 245 * approach + 5 * lift,
        377 - (reduced ? 0 : 6 * Math.sin(t * 12) * Math.sin(Math.PI * approach)), 137);
    } else if (t < 3.89) {
      bear(ctx, 'first-taste', 414 - 4 * scoop, 377, 139,
        { angle: reduced ? 0 : -0.07 * beat(t, 2.67, 3.28) });
    } else if (t < 5.24) {
      bear(ctx, 'overeat', 424, 375, 120, { stretch: reduced ? 1 : 1 + 0.023 * Math.sin(t * 20) });
    } else if (t < 5.99) {
      bear(ctx, 'caught-surprised', 424, 377, 139,
        { stretch: reduced ? 1 : 1 + 0.12 * caught });
      sprite(ctx, 'jar-open-low', 464, 345, 43);
    } else if (t < 6.4) {
      bear(ctx, 'hungry-look', 424, 377, 135);
      sprite(ctx, 'jar-closed', 465, 341, 43);
    } else {
      run(ctx, t - 6.4, 424 + 315 * leave, 377 - 66 * leave, 135 - 45 * leave, true, reduced);
    }
    if (t >= 4.48) {
      const enter = cue(t, 4.48, 5.18);
      const chase = cue(t, 6.58, 8.05);
      worker(ctx, t, 858 - 289 * enter + 96 * chase, 228 - 48 * beat(t, 6.1, 7.34) + 14 * chase,
        t < 5.12 ? 'hover' : t < 7.03 ? 'notice' : 'chase', 74, reduced, t < 7.03);
    }
    if (!reduced) marks(ctx, 459, 225, caught);
    ctx.restore();
  }

  function startOfChase(ctx, t, reduced) {
    ctx.drawImage(art['corridor-loop'], 0, 0, width * 2, height);
    for (let x = 62; x < width; x += 128) ctx.drawImage(art.platform, x, 237.5, 128, 18);
    worker(ctx, t, -100 + 154 * cue(t, 0.27, 1.22), 268, 'chase', 66, reduced);
    run(ctx, t, mix(-53, 140, cue(t, 0, 1.22)), 383.5, 101, true, reduced);
  }

  function interiorExit(ctx, t, reduced, escaped) {
    const travel = cue(t, 0, escaped ? 1.32 : 2.48);
    stage(ctx, 'vestibule', reduced ? 1 : 1 + 0.1 * travel, 655);
    const x = mix(escaped ? 608 : 241, 680, travel);
    run(ctx, t * (escaped ? 1 : 0.53), x, mix(escaped ? 299 : 342, 295, travel),
      mix(101, 73, travel), escaped, reduced);
    if (!escaped) worker(ctx, t, x - 78, 269 - 29 * travel, 'hover', 66, reduced);
    ctx.restore();
  }

  const FOREST_DEN_WIPE_SECONDS = 0.20;
  const DEN_ENTRY_REVEAL_SECONDS = 0.175;

  function woods(ctx, t, reduced, escaped) {
    const sprint = cue(t, 0, escaped ? 2.38 : 5.65);
    stage(ctx, 'forest', reduced ? 1 : 1 + 0.07 * sprint, 600);
    if (escaped) {
      const approach = cue(t, 0, 1.46);
      const brace = cue(t, 1.27, 1.46);
      const hide = cue(t, 1.46, 2.25);
      const peek = cue(t, 2.82, 3.06) * (1 - cue(t, 3.42, 3.64));
      const stepOut = cue(t, 3.64, 4.12);
      const lookBack = cue(t, 1.72, 2.04);
      const turnRight = cue(t, 4.12, 4.27);
      const escape = cue(t, 4.27, 5.16);
      const onFrontPath = t >= 4.12;
      const x = mix(96, 443, approach) + 25 * hide - 16 * peek - 126 * stepOut + 415 * escape;
      const footPlant = beat(t, 4.12, 4.27);
      const feet = 327 + 5 * Math.sin(Math.PI * approach) + 63 * stepOut - 4 * escape - 3 * footPlant;
      const bearHeight = 103 - 5 * brace - 7 * hide + 6 * stepOut + 3 * turnRight;
      const tucked = t >= 1.46 && t < 4.27;
      const facingLeft = lookBack >= 0.5 && turnRight < 0.5;
      const turnScale = reduced ? 1 : 1 - 0.27 * (Math.sin(Math.PI * lookBack) + Math.sin(Math.PI * turnRight));
      // Change depth only after the bear has cleared the roots on screen left.
      if (onFrontPath) sprite(ctx, 'split-tree', 565, 357, 345);
      run(ctx, onFrontPath ? Math.max(0, t - 4.27) : t, x, feet, bearHeight, true, reduced,
        facingLeft, tucked, turnScale, onFrontPath ? cue(t, 4.27, 4.42) : 1 - brace);
      if (!onFrontPath) sprite(ctx, 'split-tree', 565, 357, 345);
      const chase = cue(t, 0.25, 3.85);
      worker(ctx, t, 37 + 868 * chase, 291 - 110 * chase, 'chase', 80 - 31 * chase, reduced);
      worker(ctx, t + 0.2, -68 + 904 * chase, 267 - 90 * chase, 'chase', 62 - 24 * chase, reduced);
    } else {
      const step = clamp(t / 1.18);
      const stepOut = 1 - (1 - step) ** 2;
      const brace = beat(t, 0.48, 1.18);
      const reconsider = cue(t, 2.20, 2.78);
      const retreat = cue(t, 3.17, 4.10);
      const depart = clamp((t - 4.10) / 1.55) ** 1.6;
      const x = 101 + 98 * stepOut - 21 * reconsider + 57 * retreat + 276 * depart;
      const feet = 318 + 36 * stepOut + 3 * retreat + 15 * depart;
      const h = 76 + 21 * stepOut + 6 * depart;

      // The two guards close ranks in the opening and remain there as the bear retreats.
      const block = cue(t, 2.38, 3.05);
      worker(ctx, t, mix(65, 68, block), mix(225, 263, block), 'hover', 49, reduced);
      worker(ctx, t, mix(105, 127, block), mix(255, 278, block), t >= 2.52 ? 'notice' : 'hover', 53, reduced);
      if (!reduced) marks(ctx, 134, 226, beat(t, 2.52, 3.36));

      if (t < 1.18) {
        const lean = 0.20 * (1 - step) - 0.16 * brace;
        const rise = reduced ? 0 : 3 * Math.abs(Math.sin(t * 19)) * (1 - step);
        bear(ctx, 'walk-sneak', x, feet - rise, h, { angle: reduced ? 0 : lean });
      } else if (t < 2.20) {
        const check = t < 1.56;
        bear(ctx, check ? 'caught-surprised' : 'embarrassed', x, feet, h,
          { angle: reduced || !check ? 0 : 0.11 * beat(t, 1.18, 1.56) });
      } else if (t < 3.17) {
        bear(ctx, 'hungry-look', x, feet, h, { flip: true });
      } else if (t < 4.10) {
        const stepBack = Math.sin((t - 3.17) * 17);
        bear(ctx, 'walk-sneak', x, feet - (reduced ? 0 : 2 * Math.abs(stepBack)), h,
          { flip: true, angle: reduced ? 0 : -0.04 * stepBack });
      } else if (t < 4.42) {
        reluctantWalk(ctx, t, x, feet, h, reduced);
      } else {
        run(ctx, t - 4.42, x, feet, h, false, reduced);
      }
    }
    ctx.restore();
  }

  function denPath(ctx, t, reduced) {
    const stepTime = reduced ? t : Math.max(0, t - DEN_ENTRY_REVEAL_SECONDS);
    const enter = cue(t, reduced ? 0 : DEN_ENTRY_REVEAL_SECONDS, 2.37);
    stage(ctx, 'denPath', reduced ? 1 : 1 + 0.06 * enter, 590);
    run(ctx, stepTime * 0.81, 36 + 564 * enter, 426 - 86 * enter, 151 - 62 * enter, true, reduced);
    ctx.restore();
  }

  const jarPlacementTime = count => count ? 0.50 : 0;
  const tableJars = [[674, 350], [725, 355], [664, 422], [746, 403]];
  function denRoom(ctx, t, reduced, room, extraJars = 0) {
    const walk = cue(t, 0, 1.12);
    stage(ctx, 'denRoom', reduced ? 1 : 1 + 0.075 * cue(t, 1.04, 2.8), 486);
    if (t < 1.12) {
      run(ctx, t * 0.55, 141 + 406 * walk, 326 + 77 * walk, 104 + 45 * walk, true, reduced);
    } else {
      const tasteAt = 1.77 + jarPlacementTime(extraJars);
      if (t < tasteAt) {
        bear(ctx, 'embarrassed', 547, 403, 138, { angle: -0.08 });
        sprite(ctx, 'jar-closed', 624, 379, 60);
      } else {
        const tasteTime = t - jarPlacementTime(extraJars);
        bear(ctx, 'home-eating', 574, 396, 150,
          { stretch: reduced ? 1 : 1 + 0.04 * beat(tasteTime, 1.77, 2.22) });
        if (!reduced) marks(ctx, 626, 266, 0.85 * beat(tasteTime, 1.82, 2.49));
      }
    }
    for (let i = 0; i < extraJars; i++) {
      const start = 1.00 + 0.10 * i;
      if (t <= start) continue;
      const place = cue(t, start, start + 0.35);
      const [x, y] = tableJars[i];
      ctx.save();
      ctx.globalAlpha = place;
      sprite(ctx, 'jar-closed', x - 17 * (1 - place), y - 17 * (1 - place), i < 2 ? 48 : 45);
      ctx.restore();
    }
    ctx.restore();
  }

  function reluctantWalk(ctx, t, x, y, h, reduced) {
    const step = reduced ? 0 : Math.sin(t * 12);
    bear(ctx, 'walk-sneak', x, y - 2 * Math.abs(step), h, { angle: 0.08 + step * 0.045 });
  }

  function escortStart(room) {
    const x = Math.min(610, (room?.x ?? 287) + 56);
    return { x, y: room?.y ?? 347, guideX: Math.min(650, x + 65) };
  }

  function caught(ctx, t, reduced, room, extraJars = 0) {
    if (room) ctx.drawImage(room.image, 0, 0, width, height);
    else ctx.drawImage(art['corridor-loop'], 0, 0, width * 2, height);
    const x = room?.x ?? 287;
    const y = room?.y ?? 347;
    const end = escortStart(room);
    if (extraJars) recoverExtraJars(ctx, t, x, y, extraJars, reduced);
    const walk = cue(t, 2.93, 3.62);
    const actorX = mix(x, end.x, walk);
    if (t >= 2.93 && t < 3.62) reluctantWalk(ctx, t, actorX, y, 102, reduced);
    else bear(ctx, t < 1.86 ? 'caught-surprised' : 'embarrassed', actorX, y, 102,
      { angle: reduced ? 0 : 0.12 * beat(t, 1.16, 1.86) });

    const receiveX = x + 82;
    const incoming = cue(t, 0.26, 1.10);
    const offer = cue(t, 1.20, 1.65);
    const take = cue(t, 1.85, 2.16);
    const lift = cue(t, 2.16, 2.56);
    const carry = cue(t, 2.52, 3.65);
    const bank = reduced ? 0 : 0.18 * beat(t, 2.16, 2.58);
    const carrierX = mix(mix(width + 56, receiveX, incoming), -72, carry);
    const carrierY = worker(ctx, t, carrierX, y - 31 - 88 * lift - 5 * carry,
      t < 1.1 ? 'notice' : 'hover', 79, reduced, true, bank);
    // The jar stays at chest height until the worker takes it and lifts away.
    const jarX = mix(mix(x + 27, receiveX - 40, offer), carrierX - 16, take);
    const jarY = mix(mix(y - 23, y - 19, offer), carrierY + 17 - 4 * lift, take);
    sprite(ctx, 'jar-closed', jarX, jarY, 41);

    const guideArrive = cue(t, 1.78, 2.72);
    const guideX = mix(width + 52, mix(Math.min(x + 120, 680), end.guideX, walk), guideArrive);
    worker(ctx, t, guideX, y - 46, 'hover', 66, reduced, t < 2.93);
  }

  function recoverExtraJars(ctx, t, x, feet, count, reduced) {
    const take = cue(t, 1.85, 2.16);
    const lift = cue(t, 2.16, 2.56);
    const carry = cue(t, 2.52, 3.65);
    const pileLeft = Math.max(29, x - 140) + 20;
    for (let i = count - 1; i >= 0; i--) {
      const back = i >= 2;
      const jarX = pileLeft + 43 * (i % 2) + (back ? 18 : 0);
      const jarY = feet + (back ? -26 : 12);
      const start = 0.54 + i * 0.12;
      const approach = cue(t, start, 1.43 + i * 0.08);
      const perchX = jarX + (i % 2 === 0 ? -6 : 6);
      const workerX = mix(perchX + (i % 2 === 0 ? -74 : 74), perchX, approach);
      const perchY = jarY - (back ? (i % 2 === 0 ? 37 : 60) : 25);
      const workerY = mix(jarY - (back ? 120 : 86), perchY, approach);
      const loft = back ? (i % 2 === 0 ? 111 : 125) : 82;
      const departingX = mix(workerX, -78 - i * 30, carry);
      const departingY = workerY - loft * lift;
      if (t > start) {
        ctx.save();
        ctx.globalAlpha = cue(t, start, start + 0.18);
        worker(ctx, t + i * 0.13, departingX, departingY, 'hover', back ? 43 : 49,
          reduced, take > 0 || i % 2 !== 0);
        ctx.restore();
      }
      ctx.save();
      ctx.globalAlpha = cue(t, 0.12, 0.43);
      sprite(ctx, 'jar-closed', mix(jarX, departingX, take), mix(jarY, departingY + 12, take), back ? 33 : 38);
      ctx.restore();
    }
  }

  function escortedExit(ctx, t, reduced, room) {
    const start = escortStart(room);
    const walk = cue(t, 0.44, 2.48);
    if (room?.atExit) ctx.drawImage(room.image, 0, 0, width, height);
    else ctx.drawImage(art.vestibule, 0, 0, width, height);
    const hurry = clamp((t - 2.02) / 0.46) ** 2;
    const x = mix(start.x, 660, walk) + 20 * hurry;
    const feet = mix(start.y, 295, walk);
    const h = mix(102, 76, walk);
    if (t <= 0.44) bear(ctx, 'embarrassed', x, feet, h);
    else if (t < 2.02) reluctantWalk(ctx, t, x, feet, h, reduced);
    else bear(ctx, 'walk-sneak', x, feet, h, { angle: reduced ? 0 : 0.08 + 0.12 * hurry });
    const guideX = mix(start.guideX, 609, cue(t, 0, 1.74)) + 12 * hurry;
    const guideY = mix(start.y - 46, 217, cue(t, 0, 1.68)) + 11 * hurry;
    if (t >= 1.80) {
      const join = cue(t, 1.80, 2.48);
      ctx.save();
      ctx.globalAlpha = join;
      worker(ctx, 3.8 + t, mix(535, 573, join), mix(200, 224, join), 'hover', 61, reduced);
      ctx.restore();
    }
    worker(ctx, 3.8 + t, guideX, guideY, hurry > 0.10 ? 'notice' : 'hover', 66, reduced,
      t >= 1.74 && t < 2.02);
  }

  const chapters = {
    opening: [
      { seconds: 3.25, draw: entrance },
      { seconds: 4, draw: lost, wipe: 'amber-pillar' },
      { seconds: 8.05, draw: storage, wipe: 'amber-pillar' },
      { seconds: 1.22, draw: startOfChase, wipe: 'amber-pillar' },
    ],
    success: [
      { seconds: 1.32, draw: (ctx, t, reduced) => interiorExit(ctx, t, reduced, true) },
      { seconds: 5.16, draw: (ctx, t, reduced) => woods(ctx, t, reduced, true), wipe: 'exit-jamb' },
      { seconds: 2.37, draw: denPath, wipe: 'split-tree' },
      { seconds: 3.4, draw: denRoom, wipe: 'threshold', extraTime: jarPlacementTime },
    ],
    failure: [
      { seconds: 3.8, draw: caught },
      { seconds: 2.48, draw: escortedExit, wipe: 'amber-pillar' },
      { seconds: 5.65, draw: (ctx, t, reduced) => woods(ctx, t, reduced, false), wipe: 'exit-jamb' },
    ],
  };
  const common = ['vestibule', 'forest', 'amber-pillar', 'exit-jamb', 'corridor-loop'];
  const workers = ['worker-hover', 'worker-notice', 'worker-chase'];
  const props = ['jar-closed', 'jar-open-full', 'jar-open-low', 'spoon-u1'];
  const runFrames = Object.keys(paths).filter((name) => name.includes('run-0'));
  const required = {
    opening: ['entrance', 'storage', 'corridor-loop', 'amber-pillar', 'platform', 'bear-walk-sneak',
      'bear-hungry-look', 'bear-first-taste', 'bear-overeat', 'bear-caught-surprised', ...workers, ...props, ...runFrames],
    success: [...common, 'denPath', 'denRoom', 'split-tree', 'bear-embarrassed', 'bear-home-eating', 'j1-dodge-tuck',
      ...workers, ...props, ...runFrames],
    failure: [...common, 'bear-caught-surprised', 'bear-embarrassed', 'bear-walk-sneak', 'bear-hungry-look',
      ...workers, ...props, ...runFrames],
  };

  const extraJarCount = total => Math.max(0, Math.min(4, Math.trunc(total) - 1));
  const shotLength = (shot, extraJars) => shot.seconds + (shot.extraTime?.(extraJars) ?? 0);

  function render(ctx, kind, elapsed, reduced, room, gameFrame, totalJarCount = 1) {
    const extraJars = extraJarCount(totalJarCount);
    const shots = chapters[kind];
    let index = 0;
    let t = elapsed;
    while (index < shots.length - 1 && t >= shotLength(shots[index], extraJars)) {
      t -= shotLength(shots[index], extraJars);
      index++;
    }
    const shot = shots[index];
    ctx.save();
    ctx.setTransform(ctx.canvas.width / width, 0, 0, ctx.canvas.height / height, 0, 0);
    const forestToDen = kind === 'success' && index === 2;
    const wipeSeconds = forestToDen ? FOREST_DEN_WIPE_SECONDS : kind === 'failure' && index === 2 ? 0.24 : 0.44;
    const crossing = index > 0 && !reduced && t < wipeSeconds &&
      !(kind === 'failure' && index === 1 && room?.atExit);
    if (kind === 'failure' && gameFrame && elapsed < 0.14) {
      ctx.drawImage(gameFrame, 0, 0, width, height);
      ctx.restore();
      return;
    }
    if (crossing) {
      const previous = shots[index - 1];
      if (shot.wipe === 'threshold') {
        const entering = t >= 0.22;
        ctx.fillStyle = '#302016';
        ctx.fillRect(0, 0, width, height);
        ctx.save();
        ctx.beginPath();
        ctx.arc(entering ? 125 : 601, 294, 800 * ease(Math.abs(t / 0.22 - 1)), 0, Math.PI * 2);
        ctx.clip();
        if (entering) shot.draw(ctx, t, reduced, room, extraJars);
        else previous.draw(ctx, shotLength(previous, extraJars), reduced, room, extraJars);
        ctx.restore();
      } else {
        previous.draw(ctx, shotLength(previous, extraJars), reduced, room, extraJars);
        const edge = mix(width + 96, -96, ease(t / wipeSeconds));
        ctx.save();
        ctx.beginPath();
        ctx.rect(edge, 0, width + 96 - edge, height);
        ctx.clip();
        shot.draw(ctx, t, reduced, room, extraJars);
        ctx.restore();
        ctx.fillStyle = shot.wipe === 'split-tree' ? '#543620' : '#754621';
        ctx.fillRect(edge - 19, 0, 38, height);
        sprite(ctx, shot.wipe, edge, 493, shot.wipe === 'split-tree' ? 555 : 498);
      }
    } else {
      shot.draw(ctx, t, reduced, room, extraJars);
    }
    if (kind !== 'failure' && gameFrame && elapsed < 0.38) {
      ctx.globalAlpha = 1 - ease(elapsed / 0.38);
      ctx.drawImage(gameFrame, 0, 0, width, height);
    }
    ctx.restore();
  }

  return {
    load: (kind) => Promise.all(required[kind].map(load)),
    duration: (kind, totalJarCount = 1) => chapters[kind].reduce(
      (total, shot) => total + shotLength(shot, extraJarCount(totalJarCount)), 0),
    render,
  };
})();

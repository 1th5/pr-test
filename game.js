const WIDTH = 960;
const HEIGHT = 540;
const TILE = 32;
const MOVE_SPEED = 220;
const JUMP_FORCE = 560;
const GRAVITY = 1400;

kaboom({
  width: WIDTH,
  height: HEIGHT,
  background: [135, 206, 235],
  canvas: document.getElementById("game"),
});

setGravity(GRAVITY);

/* ── helper components ─────────────────────────── */

const offset = (x, y) => ({
  id: "offset",
  require: ["pos"],
  add() {
    this.pos.x += x;
    this.pos.y += y;
  },
});

/* ── visual detail components ──────────────────── */

// Grass blades on ground tiles
function grassDetail() {
  return {
    id: "grassDetail",
    draw() {
      drawRect({ width: TILE, height: 6, pos: vec2(0, 0), color: rgb(46, 160, 46) });
      drawRect({ width: 2, height: 5, pos: vec2(4, -5), color: rgb(30, 140, 30) });
      drawRect({ width: 2, height: 7, pos: vec2(13, -7), color: rgb(50, 155, 40) });
      drawRect({ width: 2, height: 4, pos: vec2(22, -4), color: rgb(35, 145, 35) });
      drawRect({ width: 2, height: 6, pos: vec2(28, -6), color: rgb(45, 150, 45) });
    },
  };
}

// Enemy face with angry eyes, teeth
function enemyFace() {
  return {
    id: "enemyFace",
    draw() {
      drawRect({ width: 7, height: 7, pos: vec2(4, 6), color: rgb(255, 255, 255) });
      drawRect({ width: 7, height: 7, pos: vec2(21, 6), color: rgb(255, 255, 255) });
      drawRect({ width: 3, height: 3, pos: vec2(6, 8), color: rgb(0, 0, 0) });
      drawRect({ width: 3, height: 3, pos: vec2(23, 8), color: rgb(0, 0, 0) });
      drawRect({ width: 9, height: 2, pos: vec2(3, 4), color: rgb(80, 20, 20) });
      drawRect({ width: 9, height: 2, pos: vec2(20, 4), color: rgb(80, 20, 20) });
      drawRect({ width: 14, height: 3, pos: vec2(9, 20), color: rgb(0, 0, 0) });
      drawRect({ width: 3, height: 3, pos: vec2(11, 20), color: rgb(255, 255, 255) });
      drawRect({ width: 3, height: 3, pos: vec2(18, 20), color: rgb(255, 255, 255) });
      drawRect({ width: 8, height: 4, pos: vec2(2, 28), color: rgb(90, 50, 20) });
      drawRect({ width: 8, height: 4, pos: vec2(22, 28), color: rgb(90, 50, 20) });
    },
  };
}

// Coin highlight / dollar mark
function coinDetail() {
  return {
    id: "coinDetail",
    draw() {
      drawRect({ width: 4, height: 4, pos: vec2(2, 2), color: rgb(255, 245, 160) });
      drawRect({ width: 2, height: 10, pos: vec2(7, 3), color: rgb(200, 170, 0) });
    },
  };
}

// Player character: cap + eyes
function playerDetail() {
  return {
    id: "playerDetail",
    draw() {
      drawRect({ width: 26, height: 5, pos: vec2(0, 0), color: rgb(200, 35, 35) });
      drawRect({ width: 20, height: 3, pos: vec2(0, -3), color: rgb(200, 35, 35) });
      drawRect({ width: 5, height: 5, pos: vec2(4, 9), color: rgb(255, 255, 255) });
      drawRect({ width: 5, height: 5, pos: vec2(17, 9), color: rgb(255, 255, 255) });
      drawRect({ width: 3, height: 3, pos: vec2(6, 10), color: rgb(0, 0, 0) });
      drawRect({ width: 3, height: 3, pos: vec2(19, 10), color: rgb(0, 0, 0) });
    },
  };
}

// Flag banner on goal pole
function flagBanner() {
  return {
    id: "flagBanner",
    draw() {
      drawRect({ width: 18, height: 12, pos: vec2(3, 2), color: rgb(220, 40, 40) });
      drawRect({ width: 4, height: 4, pos: vec2(9, 6), color: rgb(255, 255, 255) });
    },
  };
}

/* ── scenes ────────────────────────────────────── */

scene("game", () => {

  // 17 rows × 32 px = 544 px  ≈  screen height 540 px
  const levelMap = [
    "                                                                                ",
    "                                                                                ",
    "                                                                                ",
    "                                                                                ",
    "                                                                                ",
    "                                                                                ",
    "                  $                                      $                      ",
    "                ====                                   ====                     ",
    "                                                                                ",
    "       $                        $                                $              ",
    "     ====                     ====                             ====             ",
    "         $          $               $            $               $              ",
    "                                                                                ",
    "       ===       ====            ====         ====           ====               ",
    "                                                                                ",
    " @       ^^          ^^               ^^           ^^                        F  ",
    "================  ======  ==================  ===========================  =====",
  ];

  /* ---- background clouds (fixed, don't scroll) ---- */
  for (let i = 0; i < 5; i++) {
    add([
      rect(70 + Math.random() * 50, 22 + Math.random() * 12),
      pos(80 + i * 180, 20 + Math.random() * 60),
      color(255, 255, 255),
      opacity(0.45),
      fixed(),
      z(-10),
    ]);
  }

  /* ---- build level ---- */
  const level = addLevel(levelMap, {
    tileWidth: TILE,
    tileHeight: TILE,
    tiles: {
      "=": () => [
        rect(TILE, TILE),
        area(),
        body({ isStatic: true }),
        color(101, 67, 33),
        grassDetail(),
        "solid",
      ],
      "^": () => [
        rect(TILE, TILE),
        area(),
        color(160, 45, 45),
        enemyFace(),
        "danger",
      ],
      "$": () => [
        rect(TILE * 0.5, TILE * 0.5),
        area(),
        color(255, 215, 0),
        offset(TILE / 4, TILE / 4),
        coinDetail(),
        "coin",
      ],
      "F": () => [
        rect(6, TILE * 2),
        area(),
        color(101, 67, 33),
        offset(TILE / 2 - 3, -TILE),
        flagBanner(),
        "goal",
      ],
    },
  });

  /* ---- vegetation: bushes on some ground tiles ---- */
  const groundRow = levelMap[16];
  const aboveRow  = levelMap[15];

  for (let col = 0; col < groundRow.length; col++) {
    if (groundRow[col] === "=" && aboveRow[col] === " " && Math.random() < 0.10) {
      add([
        rect(22, 14),
        pos(col * TILE + 5, 15 * TILE + 18),
        color(25, 120, 25),
        z(-1),
      ]);
      add([
        rect(16, 10),
        pos(col * TILE + 8, 15 * TILE + 10),
        color(40, 150, 40),
        z(-1),
      ]);
    }
  }

  /* ---- player ---- */
  const playerStart = vec2(TILE * 1.5, 14 * TILE);
  const player = add([
    rect(TILE * 0.8, TILE * 0.9),
    area(),
    body(),
    pos(playerStart),
    color(220, 160, 110),
    playerDetail(),
  ]);

  /* ---- HUD ---- */
  const scoreLabel = add([
    text("Mynt: 0", { size: 20 }),
    pos(16, 16),
    fixed(),
    color(13, 34, 56),
  ]);

  let score = 0;

  /* ---- controls ---- */
  onKeyDown("left",  () => player.move(-MOVE_SPEED, 0));
  onKeyDown("right", () => player.move( MOVE_SPEED, 0));
  onKeyPress("space", () => {
    if (player.isGrounded()) {
      player.jump(JUMP_FORCE);
    }
  });

  /* ---- collisions ---- */
  player.onCollide("coin", (coin) => {
    destroy(coin);
    score += 1;
    scoreLabel.text = `Mynt: ${score}`;
  });

  player.onCollide("danger", () => {
    player.pos = playerStart.clone();
  });

  player.onCollide("goal", () => {
    go("win", { score });
  });

  /* ---- camera + respawn on fall ---- */
  player.onUpdate(() => {
    const camX = Math.max(player.pos.x, WIDTH / 2);
    camPos(camX, HEIGHT / 2);

    if (player.pos.y > HEIGHT + TILE * 2) {
      player.pos = playerStart.clone();
    }
  });
});

/* ── win screen ────────────────────────────────── */

scene("win", ({ score }) => {
  add([
    text(`Bana klar! Mynt: ${score}`, { size: 32 }),
    pos(WIDTH / 2, HEIGHT / 2 - 20),
    anchor("center"),
    color(13, 34, 56),
  ]);

  add([
    text("Tryck Enter för att spela igen", { size: 20 }),
    pos(WIDTH / 2, HEIGHT / 2 + 30),
    anchor("center"),
    color(13, 34, 56),
  ]);

  onKeyPress("enter", () => go("game"));
});

go("game");

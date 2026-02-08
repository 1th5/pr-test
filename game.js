const WIDTH = 960;
const HEIGHT = 540;
const TILE = 32;
const MOVE_SPEED = 220;
const JUMP_FORCE = 520;
const GRAVITY = 1400;

kaboom({
  width: WIDTH,
  height: HEIGHT,
  background: [135, 206, 235],
  canvas: document.getElementById("game"),
});

setGravity(GRAVITY);

const offset = (x, y) => ({
  id: "offset",
  require: ["pos"],
  add() {
    this.pos.x += x;
    this.pos.y += y;
  },
});

scene("game", () => {
  const levelMap = [
    "                                                                                ",
    "                                                                                ",
    "                                                                                ",
    "                                                                                ",
    "                                                                                ",
    "                                             $                                  ",
    "                                   ===      ====                                ",
    "                                                                                ",
    "                         $                                                      ",
    "                  ===  ====                                                     ",
    "                                                                                ",
    "                                                                                ",
    "        $                                                                       ",
    "      ====          ^^^                                                         ",
    "                                                                                ",
    "                              ===                                               ",
    "                                                                                ",
    "   $                                                                            ",
    "  ====                                           $                              ",
    "                                                ====                            ",
    "                                                                                ",
    "                                                                                ",
    "                                                                                ",
    "                  ^^^                                                           ",
    "                                                                                ",
    "                                                                                ",
    "                                                                                ",
    "                                         ===                                    ",
    "                                                                                ",
    "                                                                                ",
    "                                                                                ",
    "                                                                                ",
    "  @                                                                             F",
    "=====================  ==========================  =============================",    
  ];

  const level = addLevel(levelMap, {
    tileWidth: TILE,
    tileHeight: TILE,
    tiles: {
      "=": () => [
        rect(TILE, TILE),
        area(),
        body({ isStatic: true }),
        color(40, 95, 35),
        "solid",
      ],
      "^": () => [
        rect(TILE, TILE / 2),
        area(),
        color(180, 50, 50),
        "danger",
      ],
      "$": () => [
        rect(TILE / 2, TILE / 2),
        area(),
        color(255, 215, 0),
        offset(TILE / 4, TILE / 4),
        "coin",
      ],
      "F": () => [
        rect(TILE / 2, TILE * 1.5),
        area(),
        color(255, 255, 255),
        offset(TILE / 4, -TILE / 2),
        "goal",
      ],
    },
  });

  const playerStart = vec2(64, HEIGHT - TILE * 6);
  const player = add([
    rect(TILE * 0.8, TILE * 0.9),
    area(),
    body(),
    pos(playerStart),
    color(240, 90, 60),
  ]);

  const scoreLabel = add([
    text("Mynt: 0", { size: 20 }),
    pos(16, 16),
    fixed(),
    color(13, 34, 56),
  ]);

  let score = 0;

  onKeyDown("left", () => player.move(-MOVE_SPEED, 0));
  onKeyDown("right", () => player.move(MOVE_SPEED, 0));
  onKeyPress("space", () => {
    if (player.isGrounded()) {
      player.jump(JUMP_FORCE);
    }
  });

  player.onCollide("coin", (coin) => {
    destroy(coin);
    score += 1;
    scoreLabel.text = `Mynt: ${score}`;
  });

  player.onCollide("danger", () => {
    player.pos = playerStart.clone();
    player.vel = vec2(0, 0);
  });

  player.onCollide("goal", () => {
    go("win", { score });
  });

  player.onUpdate(() => {
    const camX = Math.max(player.pos.x, WIDTH / 2);
    camPos(camX, HEIGHT / 2);
  });
});

scene("win", ({ score }) => {
  add([
    text(`Bana klar! Mynt: ${score}`, { size: 32 }),
    pos(WIDTH / 2, HEIGHT / 2 - 20),
    anchor("center"),
    color(13, 34, 56),
  ]);

  add([
    text("Tryck Enter for att spela igen", { size: 20 }),
    pos(WIDTH / 2, HEIGHT / 2 + 30),
    anchor("center"),
    color(13, 34, 56),
  ]);

  onKeyPress("enter", () => go("game"));
});

go("game");

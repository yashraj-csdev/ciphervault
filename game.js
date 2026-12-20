// ============================================================
// 1. ROSTER CONFIG (Edit stats, meme text, or drop asset files)
// ============================================================
const ROSTER = [
  {
    id: "chitti",
    name: "CHITTI 2.0",
    movie: "Enthiran / Robot",
    style: "Speed / Rushdown",
    primaryColor: "#d63031",
    accentColor: "#dfe6e9",
    visorColor: "#ff0000",
    speed: 355,
    lightDmg: 7,
    heavyDmg: 14,
    specialDmg: 32,
    memeTop: "RED CHIP ACTIVATED",
    memeBottom: "HAPPY DIWALI FOLKS!!",
    memeEmoji: "🤖🕶️💥",
    winQuote: "Speed 1 Terahertz. Memory 1 Zettabyte. Skill Issue: Yours.",
    hitPopups: ["BLACK SHEEP!", "DOT.", "CHITTI SMASH!"],
    sprite: "assets/sprites/chitti.png",
    memeGif: "assets/memes/chitti.gif",
    sfxSpecial: "assets/sfx/chitti.mp3",
    synthSpecial: "vineBoom"
  },
  {
    id: "gone",
    name: "G.ONE",
    movie: "Ra.One",
    style: "Balanced / Tech",
    primaryColor: "#0984e3",
    accentColor: "#00cec9",
    visorColor: "#74f9ff",
    speed: 325,
    lightDmg: 8,
    heavyDmg: 15,
    specialDmg: 30,
    memeTop: "H.A.R.T. OVERDRIVE",
    memeBottom: "WINDOWS XP SHUTDOWN!",
    memeEmoji: "⚡💙💻",
    winQuote: "Burai ka ant... aur tera Wi-Fi band.",
    hitPopups: ["H.A.R.T. HIT!", "404 ERROR!", "CHAMMAK CHALLO!"],
    sprite: "assets/sprites/gone.png",
    memeGif: "assets/memes/gone.gif",
    sfxSpecial: "assets/sfx/gone.mp3",
    synthSpecial: "shutdown"
  },
  {
    id: "optimus",
    name: "OPTIMUS PRIME",
    movie: "Transformers",
    style: "Heavy / Tank",
    primaryColor: "#c0392b",
    accentColor: "#2980b9",
    visorColor: "#00e5ff",
    speed: 270,
    lightDmg: 9,
    heavyDmg: 19,
    specialDmg: 35,
    memeTop: "AUTOBOTS, ROLL OUT",
    memeBottom: "*WHAT I'VE DONE INTENSIFIES*",
    memeEmoji: "🚛🔥🎸",
    winQuote: "Freedom is the right of all sentient beings... except campers.",
    hitPopups: ["TRUCKED!", "BONK!", "ROLL OUT!"],
    sprite: "assets/sprites/optimus.png",
    memeGif: "assets/memes/optimus.gif",
    sfxSpecial: "assets/sfx/optimus.mp3",
    synthSpecial: "vineBoom"
  },
  {
    id: "t800",
    name: "T-800",
    movie: "Terminator",
    style: "Bruiser / Heavy Hit",
    primaryColor: "#636e72",
    accentColor: "#2d3436",
    visorColor: "#ff1e1e",
    speed: 285,
    lightDmg: 8,
    heavyDmg: 18,
    specialDmg: 34,
    memeTop: "HASTA LA VISTA, BABY",
    memeBottom: "*FALLING METAL PIPE SFX*",
    memeEmoji: "💀🕶️🔧",
    winQuote: "I'll be back... after you learn how to block.",
    hitPopups: ["CLANK!", "EMOTIONAL DAMAGE!", "TERMINATED!"],
    sprite: "assets/sprites/t800.png",
    memeGif: "assets/memes/t800.gif",
    sfxSpecial: "assets/sfx/t800.mp3",
    synthSpecial: "metalPipe"
  }
];

// ============================================================
// 2. AUDIO ENGINE (Auto-loads MP3s, falls back to built-in synth)
// ============================================================
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.buffers = {};
    this.readyAudio = {};
    this.preloadDefaults();
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") this.ctx.resume();
  }

  preloadDefaults() {
    const paths = [
      "assets/sfx/hit.mp3",
      "assets/sfx/heavy.mp3",
      "assets/sfx/block.mp3",
      "assets/sfx/ko.mp3",
      ...ROSTER.map(r => r.sfxSpecial)
    ];
    paths.forEach(src => {
      const audio = new Audio();
      audio.src = src;
      audio.addEventListener("canplaythrough", () => {
        this.readyAudio[src] = src;
      }, { once: true });
      audio.addEventListener("error", () => {}, { once: true });
    });
  }

  play(customPath, fallbackType) {
    this.init();
    if (customPath && this.readyAudio[customPath]) {
      const clone = new Audio(customPath);
      clone.volume = 0.85;
      clone.play().catch(() => {});
      return;
    }
    this.playSynth(fallbackType);
  }

  playSynth(type) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    if (type === "light") {
      this.tone(240, 90, 0.08, "triangle", 0.35, now);
    } else if (type === "heavy") {
      this.tone(160, 42, 0.18, "sawtooth", 0.5, now);
      this.tone(95, 30, 0.22, "sine", 0.6, now);
    } else if (type === "block") {
      this.tone(680, 420, 0.09, "square", 0.25, now);
    } else if (type === "vineBoom") {
      this.tone(125, 28, 0.75, "sine", 0.9, now);
      this.tone(85, 24, 0.7, "triangle", 0.5, now);
    } else if (type === "metalPipe") {
      // Chaotic metallic clang harmonics
      [1120, 1480, 1890, 2430, 3110].forEach((freq, idx) => {
        this.tone(freq, freq * 0.94, 0.55 - idx * 0.05, "square", 0.16, now);
      });
    } else if (type === "shutdown") {
      // Classic descending 4-note meme chime
      const notes = [659, 523, 392, 261];
      notes.forEach((n, i) => {
        this.tone(n, n * 0.99, 0.22, "sine", 0.3, now + i * 0.17);
      });
    } else if (type === "ko") {
      this.tone(140, 26, 0.85, "sawtooth", 0.55, now);
      this.tone(90, 20, 0.95, "sine", 0.7, now);
    } else if (type === "round") {
      this.tone(440, 660, 0.16, "triangle", 0.3, now);
    }
  }

  tone(startFreq, endFreq, dur, wave, vol, startTime) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(startFreq, startTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(endFreq, 15), startTime + dur);

    gain.gain.setValueAtTime(vol, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + dur);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + dur);
  }
}

const sound = new SoundEngine();

// ============================================================
// 3. OPTIONAL SPRITE & MEME GIF PRELOADER
// ============================================================
const loadedSprites = {};
const loadedMemeGifs = {};

ROSTER.forEach(char => {
  const img = new Image();
  img.onload = () => { loadedSprites[char.id] = img; };
  img.onerror = () => {};
  img.src = char.sprite;

  const gif = new Image();
  gif.onload = () => { loadedMemeGifs[char.id] = char.memeGif; };
  gif.onerror = () => {};
  gif.src = char.memeGif;
});

// ============================================================
// 4. FIGHTER CLASS (FSM, Hitboxes, Blocking, Drawing)
// ============================================================
const STAGE_W = 960;
const STAGE_H = 480;
const FLOOR_Y = 415;

class Fighter {
  constructor(charData, x, facing, isP1) {
    this.data = charData;
    this.isP1 = isP1;
    this.reset(x, facing);
  }

  reset(x, facing) {
    this.x = x;
    this.y = FLOOR_Y;
    this.vx = 0;
    this.facing = facing;
    this.width = 66;
    this.height = 148;
    this.hp = 100;
    this.displayHp = 100;
    this.meter = 0;

    this.state = "IDLE"; // IDLE, WALK, LIGHT, HEAVY, HITSTUN, BLOCKSTUN, KO
    this.stateTimer = 0;
    this.attackHasHit = false;
    this.isBlocking = false;
    this.animTime = 0;
    this.flashTimer = 0;
  }

  update(dt, opponent, input) {
    this.animTime += dt;
    if (this.flashTimer > 0) this.flashTimer -= dt;

    // Smooth Tekken red trail bar
    if (this.displayHp > this.hp) {
      this.displayHp = Math.max(this.hp, this.displayHp - dt * 45);
    }

    if (this.state === "KO") {
      this.vx *= 0.88;
      this.x += this.vx * dt;
      this.clampToStage();
      return;
    }

    // State timers
    if (this.stateTimer > 0) {
      this.stateTimer -= dt;
      if (this.stateTimer <= 0) {
        this.state = "IDLE";
        this.attackHasHit = false;
      }
    }

    const canAct = this.state === "IDLE" || this.state === "WALK";

    // Auto-face opponent when neutral
    if (canAct) {
      this.facing = opponent.x >= this.x ? 1 : -1;
    }

    // Attack Triggers
    if (canAct && input.special && this.meter >= 100) {
      triggerMemeSpecial(this, opponent);
      return;
    }
    if (canAct && input.heavy) {
      this.state = "HEAVY";
      this.stateTimer = 0.44;
      this.attackHasHit = false;
      this.vx = this.facing * 120;
      this.isBlocking = false;
    } else if (canAct && input.light) {
      this.state = "LIGHT";
      this.stateTimer = 0.24;
      this.attackHasHit = false;
      this.vx = this.facing * 60;
      this.isBlocking = false;
    }

    // Movement & Tekken Hold-Back-to-Block
    if (this.state === "IDLE" || this.state === "WALK") {
      const moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      this.isBlocking = moveDir !== 0 && moveDir === -this.facing;

      if (moveDir !== 0) {
        this.state = "WALK";
        const speedMult = this.isBlocking ? 0.65 : 1.0;
        this.vx = moveDir * this.data.speed * speedMult;
      } else {
        this.state = "IDLE";
        this.vx = 0;
      }
    } else {
      // Friction during attacks/hitstun
      this.vx *= Math.pow(0.05, dt);
    }

    this.x += this.vx * dt;
    this.clampToStage();

    // Prevent fighters overlapping body-to-body
    const minDist = 56;
    const dx = this.x - opponent.x;
    if (Math.abs(dx) < minDist && opponent.state !== "KO") {
      const push = (minDist - Math.abs(dx)) / 2;
      const dir = dx >= 0 ? 1 : -1;
      this.x += dir * push;
      opponent.x -= dir * push;
      this.clampToStage();
      opponent.clampToStage();
    }

    // Active Hitbox Check
    if ((this.state === "LIGHT" || this.state === "HEAVY") && !this.attackHasHit) {
      const isHeavy = this.state === "HEAVY";
      // Active window in middle of attack
      const inActiveWindow = isHeavy
        ? (this.stateTimer < 0.30 && this.stateTimer > 0.14)
        : (this.stateTimer < 0.18 && this.stateTimer > 0.07);

      if (inActiveWindow) {
        const reach = isHeavy ? 115 : 94;
        const hitX = this.x + this.facing * (reach * 0.55);
        const dist = Math.abs(hitX - opponent.x);

        if (dist < reach * 0.62 && opponent.state !== "KO") {
          this.attackHasHit = true;
          resolveHit(this, opponent, isHeavy);
        }
      }
    }
  }

  clampToStage() {
    this.x = Math.max(58, Math.min(STAGE_W - 58, this.x));
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);

    // Ground Shadow
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.beginPath();
    ctx.ellipse(0, 4, 46, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.scale(this.facing, 1);

    // KO fall rotation
    if (this.state === "KO") {
      ctx.translate(-20, -18);
      ctx.rotate(-Math.PI / 2);
    }

    // If custom PNG sprite is dropped in assets/sprites/, draw it!
    const customImg = loadedSprites[this.data.id];
    if (customImg) {
      const bob = this.state === "WALK" ? Math.sin(this.animTime * 14) * 5 : Math.sin(this.animTime * 4) * 2;
      const lunge = this.state === "HEAVY" ? 22 : this.state === "LIGHT" ? 12 : 0;
      const drawH = 175;
      const drawW = (customImg.naturalWidth / customImg.naturalHeight) * drawH;
      ctx.drawImage(customImg, -drawW / 2 + lunge, -drawH + bob, drawW, drawH);
    } else {
      this.drawProceduralRobot(ctx);
    }

    // Attack Strike Energy Arc
    if (this.state === "LIGHT" || this.state === "HEAVY") {
      const isHeavy = this.state === "HEAVY";
      ctx.strokeStyle = isHeavy ? "#ffd43b" : this.data.visorColor;
      ctx.lineWidth = isHeavy ? 8 : 5;
      ctx.beginPath();
      ctx.arc(46, -92, isHeavy ? 42 : 28, -0.9, 0.9);
      ctx.stroke();
    }

    // Block Energy Shield
    if (this.isBlocking || this.state === "BLOCKSTUN") {
      ctx.strokeStyle = "#00d2d3";
      ctx.fillStyle = "rgba(0, 210, 211, 0.22)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(28, -80, 56, -1.1, 1.1);
      ctx.stroke();
      ctx.fill();
    }

    ctx.restore();
  }

  drawProceduralRobot(ctx) {
    const bob = this.state === "WALK" ? Math.sin(this.animTime * 15) * 6 : Math.sin(this.animTime * 4) * 2.5;
    const legSwing = this.state === "WALK" ? Math.sin(this.animTime * 15) * 16 : 0;
    const hurtTilt = this.state === "HITSTUN" ? -0.16 : 0;

    ctx.rotate(hurtTilt);

    const bodyCol = this.flashTimer > 0 ? "#ffffff" : this.data.primaryColor;
    const trimCol = this.flashTimer > 0 ? "#ffffff" : this.data.accentColor;

    // Legs
    ctx.fillStyle = trimCol;
    ctx.fillRect(-20 - legSwing * 0.5, -52, 16, 52);
    ctx.fillRect(6 + legSwing * 0.5, -52, 16, 52);

    // Metallic Boots
    ctx.fillStyle = "#1e272e";
    ctx.fillRect(-22 - legSwing * 0.5, -14, 22, 14);
    ctx.fillRect(4 + legSwing * 0.5, -14, 24, 14);

    // Torso Armor
    ctx.fillStyle = bodyCol;
    ctx.fillRect(-28, -116 + bob, 56, 66);
    ctx.strokeStyle = "#0a0c14";
    ctx.lineWidth = 3;
    ctx.strokeRect(-28, -116 + bob, 56, 66);

    // Glowing Chest Core (H.A.R.T / Arc / Matrix)
    ctx.fillStyle = this.data.visorColor;
    ctx.shadowColor = this.data.visorColor;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(4, -86 + bob, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Head / Helmet
    ctx.fillStyle = trimCol;
    ctx.fillRect(-18, -152 + bob, 36, 34);
    ctx.strokeRect(-18, -152 + bob, 36, 34);

    // Glowing Visor / Sunglasses
    ctx.fillStyle = this.data.visorColor;
    ctx.fillRect(-2, -142 + bob, 20, 8);

    // Attacking Punch Arm
    let armExtend = 0;
    if (this.state === "LIGHT") armExtend = 38;
    if (this.state === "HEAVY") armExtend = 54;
    if (this.isBlocking) armExtend = 10;

    ctx.fillStyle = bodyCol;
    ctx.fillRect(8, -106 + bob, 26 + armExtend, 16);
    ctx.strokeRect(8, -106 + bob, 26 + armExtend, 16);

    // Fist
    ctx.fillStyle = trimCol;
    ctx.fillRect(32 + armExtend, -109 + bob, 16, 22);
    ctx.strokeRect(32 + armExtend, -109 + bob, 16, 22);
  }
}

// ============================================================
// 5. GAME STATE, VISUAL FX & COMBAT RESOLUTION
// ============================================================
const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");

let gameMode = "2p"; // "2p" or "cpu"
let p1Choice = 0;
let p2Choice = 2;

let p1, p2;
let p1Wins = 0;
let p2Wins = 0;
let roundNum = 1;
let roundTimer = 99;
let roundState = "SELECT"; // SELECT, INTRO, FIGHTING, SPECIAL, ROUND_OVER, MATCH_OVER

let hitstopTimer = 0;
let shakeTimer = 0;
let shakeIntensity = 0;

const particles = [];
const popups = [];

const keysDown = {};
const keysJustPressed = {};

window.addEventListener("keydown", e => {
  if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space"].includes(e.code)) {
    e.preventDefault();
  }
  if (!keysDown[e.code]) {
    keysJustPressed[e.code] = true;
  }
  keysDown[e.code] = true;
});

window.addEventListener("keyup", e => {
  keysDown[e.code] = false;
});

function spawnSparks(x, y, color, count = 14) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 90 + Math.random() * 260;
    particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 60,
      size: 3 + Math.random() * 5,
      color,
      life: 0.25 + Math.random() * 0.25
    });
  }
}

function spawnPopup(x, y, text, color = "#ffd43b") {
  popups.push({ x, y, text, color, life: 0.75 });
}

function resolveHit(attacker, defender, isHeavy) {
  const blocked = defender.isBlocking;
  const baseDmg = isHeavy ? attacker.data.heavyDmg : attacker.data.lightDmg;
  const dmg = blocked ? Math.max(2, Math.round(baseDmg * 0.2)) : baseDmg;

  defender.hp = Math.max(0, defender.hp - dmg);
  attacker.meter = Math.min(100, attacker.meter + (isHeavy ? 22 : 13));
  defender.meter = Math.min(100, defender.meter + 10);

  if (blocked) {
    defender.state = "BLOCKSTUN";
    defender.stateTimer = isHeavy ? 0.22 : 0.14;
    defender.vx = attacker.facing * (isHeavy ? 180 : 100);
    sound.play("assets/sfx/block.mp3", "block");
    spawnSparks(defender.x - defender.facing * 20, FLOOR_Y - 95, "#00d2d3", 10);
    spawnPopup(defender.x, FLOOR_Y - 165, "BLOCKED!", "#00d2d3");
  } else {
    defender.state = "HITSTUN";
    defender.stateTimer = isHeavy ? 0.36 : 0.2;
    defender.flashTimer = 0.12;
    defender.vx = attacker.facing * (isHeavy ? 340 : 165);
    hitstopTimer = isHeavy ? 0.095 : 0.045;
    shakeTimer = isHeavy ? 0.2 : 0.09;
    shakeIntensity = isHeavy ? 10 : 4;

    sound.play(isHeavy ? "assets/sfx/heavy.mp3" : "assets/sfx/hit.mp3", isHeavy ? "heavy" : "light");
    spawnSparks(defender.x, FLOOR_Y - 95, isHeavy ? "#ff4757" : "#ffd43b", isHeavy ? 24 : 12);

    const words = attacker.data.hitPopups;
    const label = isHeavy ? words[Math.floor(Math.random() * words.length)] : `${dmg}!`;
    spawnPopup(defender.x, FLOOR_Y - 170, label, isHeavy ? "#ff4757" : "#ffd43b");
  }

  checkKO();
}

function triggerMemeSpecial(attacker, defender) {
  attacker.meter = 0;
  roundState = "SPECIAL";

  // Populate Meme Cut-In Overlay
  const overlay = document.getElementById("meme-overlay");
  const gifEl = document.getElementById("meme-gif");
  const fallbackEl = document.getElementById("meme-fallback-art");

  document.getElementById("meme-top-text").textContent = attacker.data.memeTop;
  document.getElementById("meme-bottom-text").textContent = attacker.data.memeBottom;
  document.getElementById("meme-emoji").textContent = attacker.data.memeEmoji;
  document.getElementById("meme-sub-tag").textContent = `${attacker.data.name} RAGE ART`;

  if (loadedMemeGifs[attacker.data.id]) {
    gifEl.src = loadedMemeGifs[attacker.data.id];
    gifEl.classList.remove("hidden");
    fallbackEl.classList.add("hidden");
  } else {
    gifEl.classList.add("hidden");
    fallbackEl.classList.remove("hidden");
  }

  overlay.classList.remove("hidden");
  sound.play(attacker.data.sfxSpecial, attacker.data.synthSpecial);

  // Resume after 1.75s with massive explosion & damage
  setTimeout(() => {
    overlay.classList.add("hidden");
    if (roundState !== "SPECIAL") return;
    roundState = "FIGHTING";

    const dmg = defender.isBlocking ? Math.round(attacker.data.specialDmg * 0.55) : attacker.data.specialDmg;
    defender.hp = Math.max(0, defender.hp - dmg);
    defender.state = "HITSTUN";
    defender.stateTimer = 0.55;
    defender.flashTimer = 0.25;
    defender.vx = attacker.facing * 520;

    hitstopTimer = 0.14;
    shakeTimer = 0.42;
    shakeIntensity = 18;

    sound.play("assets/sfx/heavy.mp3", "vineBoom");
    spawnSparks(defender.x, FLOOR_Y - 95, "#ffd43b", 40);
    spawnSparks(defender.x, FLOOR_Y - 95, "#ff3838", 30);
    spawnPopup(defender.x, FLOOR_Y - 185, `MEME CRIT -${dmg}!`, "#ff3838");

    checkKO();
  }, 1750);
}

// ============================================================
// 6. ROUND FLOW & SIMPLE CPU AI
// ============================================================
function showBanner(text, durationMs = 1100, callback = null) {
  const banner = document.getElementById("round-banner");
  banner.textContent = text;
  banner.classList.remove("hidden");
  setTimeout(() => {
    banner.classList.add("hidden");
    if (callback) callback();
  }, durationMs);
}

function startMatch() {
  sound.init();
  p1Wins = 0;
  p2Wins = 0;
  roundNum = 1;

  p1 = new Fighter(ROSTER[p1Choice], 240, 1, true);
  p2 = new Fighter(ROSTER[p2Choice], STAGE_W - 240, -1, false);

  document.getElementById("p1-name").textContent = p1.data.name;
  document.getElementById("p2-name").textContent = gameMode === "cpu" ? `${p2.data.name} (CPU)` : p2.data.name;
  document.getElementById("victory-overlay").classList.add("hidden");

  document.getElementById("select-screen").classList.remove("active");
  document.getElementById("fight-screen").classList.add("active");

  updateRoundOrbs();
  startRound();
}

function startRound() {
  roundState = "INTRO";
  roundTimer = 99;
  p1.reset(240, 1);
  p2.reset(STAGE_W - 240, -1);
  particles.length = 0;
  popups.length = 0;

  document.getElementById("round-label").textContent = `ROUND ${roundNum}`;
  sound.play(null, "round");

  showBanner(`ROUND ${roundNum}`, 900, () => {
    sound.play(null, "round");
    showBanner("FIGHT!", 650, () => {
      roundState = "FIGHTING";
    });
  });
}

function checkKO() {
  if (roundState !== "FIGHTING") return;
  if (p1.hp <= 0 || p2.hp <= 0) {
    finishRound(p1.hp > p2.hp ? 1 : p2.hp > p1.hp ? 2 : 0);
  }
}

function finishRound(winner) {
  roundState = "ROUND_OVER";
  sound.play("assets/sfx/ko.mp3", "ko");

  if (winner === 1) {
    p2.state = "KO";
    p1Wins++;
  } else if (winner === 2) {
    p1.state = "KO";
    p2Wins++;
  } else {
    p1.state = "KO";
    p2.state = "KO";
  }

  updateRoundOrbs();
  const isPerfect = (winner === 1 && p1.hp === 100) || (winner === 2 && p2.hp === 100);
  showBanner(isPerfect ? "PERFECT K.O.!" : "K.O.!", 1600, () => {
    if (p1Wins >= 2 || p2Wins >= 2) {
      roundState = "MATCH_OVER";
      const champ = p1Wins >= 2 ? p1 : p2;
      document.getElementById("victory-title").textContent = `${champ.data.name} WINS!`;
      document.getElementById("victory-quote").textContent = `"${champ.data.winQuote}"`;
      document.getElementById("victory-overlay").classList.remove("hidden");
    } else {
      roundNum++;
      startRound();
    }
  });
}

function updateRoundOrbs() {
  const p1Orbs = document.querySelectorAll("#p1-rounds .orb");
  const p2Orbs = document.querySelectorAll("#p2-rounds .orb");
  p1Orbs.forEach((o, i) => o.classList.toggle("won", i < p1Wins));
  p2Orbs.forEach((o, i) => o.classList.toggle("won", i < p2Wins));
}

function getCpuInput(ai, target) {
  const input = { left: false, right: false, light: false, heavy: false, special: false };
  const dist = Math.abs(ai.x - target.x);
  const towardLeft = target.x < ai.x;

  if (ai.meter >= 100 && Math.random() < 0.03) {
    input.special = true;
    return input;
  }

  // Block occasionally if opponent attacks nearby
  if ((target.state === "LIGHT" || target.state === "HEAVY") && dist < 130 && Math.random() < 0.55) {
    if (towardLeft) input.right = true;
    else input.left = true;
    return input;
  }

  if (dist > 102) {
    if (towardLeft) input.left = true;
    else input.right = true;
  } else {
    const r = Math.random();
    if (r < 0.038) input.light = true;
    else if (r < 0.056) input.heavy = true;
  }
  return input;
}

// ============================================================
// 7. RENDER STAGE + MAIN 60 FPS LOOP
// ============================================================
function drawStage() {
  // Cyberpunk Mumbai-Meets-Hollywood Skyline
  const sky = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
  sky.addColorStop(0, "#0b1026");
  sky.addColorStop(0.65, "#231942");
  sky.addColorStop(1, "#5e2b59");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, STAGE_W, FLOOR_Y);

  // Giant Neon Moon
  ctx.fillStyle = "rgba(255, 212, 59, 0.16)";
  ctx.beginPath();
  ctx.arc(STAGE_W / 2, 165, 95, 0, Math.PI * 2);
  ctx.fill();

  // Silhouette City Buildings
  ctx.fillStyle = "#11162b";
  const heights = [120, 175, 95, 210, 150, 130, 225, 165, 110, 185, 140, 160];
  heights.forEach((h, i) => {
    ctx.fillRect(i * 84, FLOOR_Y - h, 72, h);
  });

  // Arena Floor + Perspective Grid
  const floorGrad = ctx.createLinearGradient(0, FLOOR_Y, 0, STAGE_H);
  floorGrad.addColorStop(0, "#1c223d");
  floorGrad.addColorStop(1, "#0b0e1a");
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, FLOOR_Y, STAGE_W, STAGE_H - FLOOR_Y);

  ctx.strokeStyle = "#ff4757";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, FLOOR_Y);
  ctx.lineTo(STAGE_W, FLOOR_Y);
  ctx.stroke();

  ctx.strokeStyle = "rgba(116, 185, 255, 0.22)";
  ctx.lineWidth = 1.5;
  for (let i = -6; i <= 6; i++) {
    ctx.beginPath();
    ctx.moveTo(STAGE_W / 2 + i * 75, FLOOR_Y);
    ctx.lineTo(STAGE_W / 2 + i * 165, STAGE_H);
    ctx.stroke();
  }
}

function updateHud() {
  document.getElementById("p1-hp-fill").style.width = `${p1.hp}%`;
  document.getElementById("p1-hp-trail").style.width = `${p1.displayHp}%`;
  document.getElementById("p2-hp-fill").style.width = `${p2.hp}%`;
  document.getElementById("p2-hp-trail").style.width = `${p2.displayHp}%`;

  const p1m = document.getElementById("p1-meter-fill");
  const p2m = document.getElementById("p2-meter-fill");
  p1m.style.width = `${p1.meter}%`;
  p2m.style.width = `${p2.meter}%`;
  p1m.classList.toggle("ready", p1.meter >= 100);
  p2m.classList.toggle("ready", p2.meter >= 100);

  document.getElementById("p1-ready-badge").classList.toggle("hidden", p1.meter < 100);
  document.getElementById("p2-ready-badge").classList.toggle("hidden", p2.meter < 100 || gameMode === "cpu");
  document.getElementById("timer-display").textContent = String(Math.ceil(roundTimer)).padStart(2, "0");
}

let lastTime = performance.now();

function gameLoop(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;

  if (roundState !== "SELECT") {
    if (hitstopTimer > 0) {
      hitstopTimer -= dt;
    } else if (roundState === "FIGHTING") {
      // Countdown Timer
      roundTimer -= dt;
      if (roundTimer <= 0) {
        roundTimer = 0;
        finishRound(p1.hp > p2.hp ? 1 : p2.hp > p1.hp ? 2 : 0);
      }

      // Player 1: A/D move, W light, S heavy, E special
      const p1Input = {
        left: !!keysDown["KeyA"],
        right: !!keysDown["KeyD"],
        light: !!keysJustPressed["KeyW"],
        heavy: !!keysJustPressed["KeyS"],
        special: !!keysJustPressed["KeyE"]
      };

      // Player 2: Arrow Left/Right move, Up light, Down heavy, Enter/RShift/Slash special
      const p2Input = gameMode === "cpu"
        ? getCpuInput(p2, p1)
        : {
            left: !!keysDown["ArrowLeft"],
            right: !!keysDown["ArrowRight"],
            light: !!keysJustPressed["ArrowUp"],
            heavy: !!keysJustPressed["ArrowDown"],
            special: !!(keysJustPressed["Enter"] || keysJustPressed["ShiftRight"] || keysJustPressed["Slash"])
          };

      p1.update(dt, p2, p1Input);
      p2.update(dt, p1, p2Input);
    } else if (roundState === "ROUND_OVER" || roundState === "MATCH_OVER") {
      p1.update(dt, p2, {});
      p2.update(dt, p1, {});
    }

    // Update FX
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 600 * dt;
      pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }

    for (let i = popups.length - 1; i >= 0; i--) {
      popups[i].y -= 55 * dt;
      popups[i].life -= dt;
      if (popups[i].life <= 0) popups.splice(i, 1);
    }

    // Render Frame
    ctx.save();
    if (shakeTimer > 0) {
      shakeTimer -= dt;
      const sx = (Math.random() - 0.5) * shakeIntensity * 2;
      const sy = (Math.random() - 0.5) * shakeIntensity * 2;
      ctx.translate(sx, sy);
    }

    drawStage();
    p1.draw(ctx);
    p2.draw(ctx);

    // Draw Sparks
    particles.forEach(pt => {
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x, pt.y, pt.size, pt.size);
    });

    // Draw Comic/Meme Hit Popups
    popups.forEach(pop => {
      ctx.font = "900 22px Impact, sans-serif";
      ctx.textAlign = "center";
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#000";
      ctx.strokeText(pop.text, pop.x, pop.y);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
    });

    ctx.restore();
    updateHud();
  }

  // Clear one-frame key presses
  for (const k in keysJustPressed) delete keysJustPressed[k];

  requestAnimationFrame(gameLoop);
}

// ============================================================
// 8. CHARACTER SELECT UI WIRING
// ============================================================
function renderSelectCards() {
  const p1Wrap = document.getElementById("p1-cards");
  const p2Wrap = document.getElementById("p2-cards");
  p1Wrap.innerHTML = "";
  p2Wrap.innerHTML = "";

  ROSTER.forEach((char, idx) => {
    const c1 = document.createElement("div");
    c1.className = `roster-card ${idx === p1Choice ? "selected-p1" : ""}`;
    c1.innerHTML = `<div class="card-name">${char.name}</div><div class="card-movie">${char.movie}</div><div class="card-style">${char.style}</div>`;
    c1.onclick = () => { p1Choice = idx; renderSelectCards(); };
    p1Wrap.appendChild(c1);

    const c2 = document.createElement("div");
    c2.className = `roster-card ${idx === p2Choice ? "selected-p2" : ""}`;
    c2.innerHTML = `<div class="card-name">${char.name}</div><div class="card-movie">${char.movie}</div><div class="card-style">${char.style}</div>`;
    c2.onclick = () => { p2Choice = idx; renderSelectCards(); };
    p2Wrap.appendChild(c2);
  });
}

document.getElementById("btn-mode-2p").onclick = () => {
  gameMode = "2p";
  document.getElementById("btn-mode-2p").classList.add("active");
  document.getElementById("btn-mode-cpu").classList.remove("active");
  document.getElementById("p2-header").textContent = "PLAYER 2";
  document.getElementById("p2-controls-hint").style.opacity = "1";
};

document.getElementById("btn-mode-cpu").onclick = () => {
  gameMode = "cpu";
  document.getElementById("btn-mode-cpu").classList.add("active");
  document.getElementById("btn-mode-2p").classList.remove("active");
  document.getElementById("p2-header").textContent = "CPU OPPONENT";
  document.getElementById("p2-controls-hint").style.opacity = "0.4";
};

document.getElementById("btn-start-fight").onclick = startMatch;
document.getElementById("btn-rematch").onclick = startMatch;
document.getElementById("btn-roster").onclick = () => {
  roundState = "SELECT";
  document.getElementById("fight-screen").classList.remove("active");
  document.getElementById("select-screen").classList.add("active");
};

renderSelectCards();
requestAnimationFrame(gameLoop);
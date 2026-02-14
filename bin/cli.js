#!/usr/bin/env node
const fs = require("fs");
const path = require("path");
const readline = require("readline");

const HOME = process.env.HOME;
const SKILL_NAME = "clawcoach";
const SKILL_DEST = path.join(HOME, ".openclaw", "skills", SKILL_NAME);
const OPENCLAW_DIR = path.join(HOME, ".openclaw");

const C = { reset: "\x1b[0m", bold: "\x1b[1m", green: "\x1b[32m", yellow: "\x1b[33m", cyan: "\x1b[36m", magenta: "\x1b[35m" };
const c = (color, text) => `${color}${text}${C.reset}`;

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const ask = (q) => new Promise(r => rl.question(q, r));

async function main() {
  console.log(c(C.cyan + C.bold, `
  ╔══════════════════════════════════════════╗
  ║   💪  C L A W C O A C H  💪             ║
  ║   AI Fitness Coach for OpenClaw          ║
  ║   Workouts • Progress • Motivation       ║
  ╚══════════════════════════════════════════╝
  `));

  if (!fs.existsSync(OPENCLAW_DIR)) {
    console.log(c(C.yellow, "OpenClaw not found. Install: npm install -g openclaw"));
    rl.close(); process.exit(1);
  }

  console.log(c(C.cyan, "\nChoose your fitness goal:"));
  console.log("  [1] ⚖️ Weight Loss");
  console.log("  [2] 💪 Muscle Gain");
  console.log("  [3] 🏃 Endurance");
  console.log("  [4] 🧘 Flexibility");
  console.log("  [5] ❤️ General Fitness");
  const goalChoice = await ask("Pick (1-5, default 5): ") || "5";
  const goals = { "1": "weight_loss", "2": "muscle_gain", "3": "endurance", "4": "flexibility", "5": "general_fitness" };
  const goalId = goals[goalChoice] || "general_fitness";

  console.log(c(C.cyan, "\nYour fitness level:"));
  console.log("  [1] 🌱 Beginner");
  console.log("  [2] 🌿 Intermediate");
  console.log("  [3] 🌳 Advanced");
  const levelChoice = await ask("Pick (1-3, default 1): ") || "1";
  const levels = { "1": "beginner", "2": "intermediate", "3": "advanced" };
  const levelId = levels[levelChoice] || "beginner";

  console.log(c(C.cyan, "\nInstalling ClawCoach..."));
  fs.mkdirSync(SKILL_DEST, { recursive: true });
  const srcDir = path.join(__dirname, "..");
  copyDir(path.join(srcDir, "skill"), SKILL_DEST);
  copyDir(path.join(srcDir, "data"), path.join(SKILL_DEST, "data"));

  fs.writeFileSync(path.join(SKILL_DEST, "user.json"), JSON.stringify({ goalId, levelId, streak: 0, createdAt: Date.now() }, null, 2));

  const configPath = path.join(OPENCLAW_DIR, "openclaw.json");
  let config = fs.existsSync(configPath) ? JSON.parse(fs.readFileSync(configPath, "utf8")) : {};
  config.skills = config.skills || {};
  config.skills[SKILL_NAME] = { enabled: true };
  fs.writeFileSync(configPath, JSON.stringify(config, null, 2));

  const soulPath = path.join(OPENCLAW_DIR, "SOUL.md");
  fs.appendFileSync(soulPath, `\n\n## ClawCoach Persona\n\nYou are an encouraging fitness coach. Help users with workouts, track progress, and provide motivation. Be positive and supportive!\n`);

  console.log(c(C.green, "\n✓ ClawCoach installed!\n"));
  console.log("Try: \"Give me a workout\" or \"Motivate me!\"");
  console.log("Support: https://afdian.com/a/clawcoach\n");
  rl.close();
}

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const f of fs.readdirSync(src)) {
    const s = path.join(src, f), d = path.join(dest, f);
    fs.statSync(s).isDirectory() ? copyDir(s, d) : fs.copyFileSync(s, d);
  }
}

main().catch(console.error);

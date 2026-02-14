#!/usr/bin/env bash
set -euo pipefail
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
DATA_DIR="$(dirname "$SCRIPT_DIR")/data"
ACTION="${1:-workout}"

node -e "
const engine = require('${DATA_DIR}/coach-engine.js');
const action = '${ACTION}';
let output = {};

switch (action) {
  case 'workout':
    const w = engine.generateWorkout('general_fitness', 'beginner', 20);
    output = {
      type: 'workout',
      text: formatWorkout(w),
      workout: w
    };
    break;
  case 'motivate':
    output = { type: 'motivation', text: '💪 ' + engine.getMotivation() };
    break;
  case 'quick':
    const q = engine.generateWorkout('general_fitness', 'beginner', 5);
    output = { type: 'workout', text: '⚡ Quick 5-min Workout:\\n' + formatWorkout(q), workout: q };
    break;
  default:
    output = { type: 'error', text: 'Unknown action' };
}
console.log(JSON.stringify(output));

function formatWorkout(w) {
  let t = w.goalEmoji + ' ' + w.goal + ' | ' + w.level + ' | ' + w.duration + ' min\\n\\n';
  t += '🔥 Warm-up:\\n';
  w.warmup.forEach(e => t += '  ' + e.emoji + ' ' + e.name + ' - ' + e.duration + '\\n');
  t += '\\n💪 Exercises:\\n';
  w.exercises.forEach(e => t += '  ' + e.emoji + ' ' + e.name + ' - ' + e.sets + 'x' + e.reps + ' (rest ' + e.rest + 's)\\n');
  t += '\\n🧘 Cool-down:\\n';
  w.cooldown.forEach(e => t += '  ' + e.emoji + ' ' + e.name + ' - ' + e.duration + '\\n');
  return t;
}
"

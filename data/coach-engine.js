const fs = require("fs");
const path = require("path");
const fitnessData = require("./fitness-data.json");

// Generate workout plan
function generateWorkout(goalId, levelId, durationMin = 30) {
  const goal = fitnessData.goals[goalId] || fitnessData.goals.general_fitness;
  const level = fitnessData.levels[levelId] || fitnessData.levels.beginner;

  const exercises = [];
  const focusTypes = goal.focus;

  focusTypes.forEach(type => {
    const typeExercises = fitnessData.exercises[type] || [];
    const numExercises = Math.ceil(durationMin / 5);
    for (let i = 0; i < Math.min(numExercises, typeExercises.length); i++) {
      const ex = typeExercises[i];
      exercises.push({
        ...ex,
        sets: levelId === "beginner" ? 2 : levelId === "intermediate" ? 3 : 4,
        reps: ex.difficulty === 1 ? 15 : ex.difficulty === 2 ? 12 : 8,
        rest: levelId === "beginner" ? 60 : levelId === "intermediate" ? 45 : 30
      });
    }
  });

  return {
    goal: goal.name,
    goalEmoji: goal.emoji,
    level: level.name,
    duration: durationMin,
    warmup: generateWarmup(),
    exercises: exercises.slice(0, Math.floor(durationMin / 3)),
    cooldown: generateCooldown(),
    tips: [
      "Stay hydrated throughout your workout",
      "Focus on form over speed",
      "Breathe steadily - exhale on exertion"
    ]
  };
}

function generateWarmup() {
  return [
    { name: "Light Jog", duration: "2 min", emoji: "🏃" },
    { name: "Arm Circles", duration: "30 sec", emoji: "🙆" },
    { name: "Leg Swings", duration: "30 sec each", emoji: "🦵" }
  ];
}

function generateCooldown() {
  return [
    { name: "Walking", duration: "2 min", emoji: "🚶" },
    { name: "Deep Breathing", duration: "1 min", emoji: "😤" },
    { name: "Full Body Stretch", duration: "2 min", emoji: "🧘" }
  ];
}

// Get random motivation
function getMotivation() {
  const quotes = fitnessData.motivation;
  return quotes[Math.floor(Math.random() * quotes.length)];
}

// Check in user
function checkIn(streak, lastWorkout) {
  const daysSinceLastWorkout = Math.floor((Date.now() - new Date(lastWorkout)) / (1000 * 60 * 60 * 24));
  return {
    streak,
    daysSinceLastWorkout,
    message: daysSinceLastWorkout > 2
      ? `It's been ${daysSinceLastWorkout} days since your last workout. Time to get moving!`
      : `Great job! You're on a ${streak} day streak! Keep it up!`,
    motivation: getMotivation()
  };
}

module.exports = {
  generateWorkout,
  getMotivation,
  checkIn,
  fitnessData
};

/**
 * "Find Your Blend" quiz: questions, answers and the recommendation logic.
 * Pure functions, no imports, so they can be unit tested with `npm test`.
 *
 * The old site counted goal votes across all three answers and recommended whichever goal won
 * (so "Lose fat" could end with Revive+). Rules now:
 *  - Q1 (primary goal) picks the main blend.
 *  - Q3 (biggest challenge) adds a second blend when it maps to a different blend.
 *  - Q2 "Very active" or "Athlete" adds Revive+, or AquaFuel if Revive+ is already chosen.
 */

export type Goal = "fat-loss" | "weight-gain" | "energy" | "recovery" | "hydration" | "wellness";
export type Activity = "sedentary" | "light" | "active" | "very-active" | "athlete";

/** The blend sold for each goal (products.slug). */
export const GOAL_BLEND_SLUG: Record<Goal, string> = {
  "fat-loss": "slim-rush",
  "weight-gain": "mass-up",
  energy: "voltactive",
  recovery: "revive-plus",
  hydration: "aquafuel",
  wellness: "vivaskin",
};

export const REVIVE_SLUG = GOAL_BLEND_SLUG.recovery;
export const AQUAFUEL_SLUG = GOAL_BLEND_SLUG.hydration;

export type QuizAnswers = {
  /** Q1: primary fitness goal */
  goal: Goal;
  /** Q2: how active */
  activity: Activity;
  /** Q3: biggest challenge, expressed as the goal that solves it */
  challenge: Goal;
};

/** Returns 1 to 3 distinct blend slugs, main blend first. */
export function recommendSlugs({ goal, activity, challenge }: QuizAnswers): string[] {
  const slugs = [GOAL_BLEND_SLUG[goal]];

  const second = GOAL_BLEND_SLUG[challenge];
  if (!slugs.includes(second)) slugs.push(second);

  if (activity === "very-active" || activity === "athlete") {
    const extra = slugs.includes(REVIVE_SLUG) ? AQUAFUEL_SLUG : REVIVE_SLUG;
    if (!slugs.includes(extra)) slugs.push(extra);
  }

  return slugs;
}

export type QuizOption<V extends string> = { label: string; value: V };

export const QUESTIONS = [
  {
    question: "What's your primary fitness goal?",
    options: [
      { label: "Lose fat & get lean", value: "fat-loss" },
      { label: "Gain weight & build muscle", value: "weight-gain" },
      { label: "Boost energy & performance", value: "energy" },
      { label: "Recover faster from workouts", value: "recovery" },
      { label: "Stay hydrated all day", value: "hydration" },
      { label: "Improve overall wellness & glow", value: "wellness" },
    ] satisfies QuizOption<Goal>[],
  },
  {
    question: "How active is your lifestyle?",
    options: [
      { label: "Sedentary — I work at a desk", value: "sedentary" },
      { label: "Lightly active — I walk & move", value: "light" },
      { label: "Active — I train 3-4x/week", value: "active" },
      { label: "Very active — I train daily", value: "very-active" },
      { label: "Athlete — I train 2x/day", value: "athlete" },
    ] satisfies QuizOption<Activity>[],
  },
  {
    question: "What's your biggest challenge?",
    options: [
      { label: "Low energy & fatigue", value: "energy" },
      { label: "Slow metabolism", value: "fat-loss" },
      { label: "Hard to gain weight", value: "weight-gain" },
      { label: "Muscle soreness", value: "recovery" },
      { label: "Dehydration", value: "hydration" },
      { label: "Dull skin & low vitality", value: "wellness" },
    ] satisfies QuizOption<Goal>[],
  },
] as const;

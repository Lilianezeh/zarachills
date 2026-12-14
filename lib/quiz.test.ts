import assert from "node:assert/strict";
import { test } from "node:test";
import { type Activity, type Goal, QUESTIONS, recommendSlugs } from "./quiz.ts";

const run = (goal: Goal, activity: Activity, challenge: Goal) =>
  recommendSlugs({ goal, activity, challenge });

test("Q1 picks the main blend; 'Lose fat' no longer recommends Revive+", () => {
  assert.deepEqual(run("fat-loss", "sedentary", "fat-loss"), ["slim-rush"]);
  assert.equal(run("fat-loss", "light", "fat-loss").includes("revive-plus"), false);
});

test("every Q1 goal maps to its own blend first", () => {
  const expected: Record<Goal, string> = {
    "fat-loss": "slim-rush",
    "weight-gain": "mass-up",
    energy: "voltactive",
    recovery: "revive-plus",
    hydration: "aquafuel",
    wellness: "vivaskin",
  };
  for (const [goal, slug] of Object.entries(expected)) {
    assert.equal(run(goal as Goal, "active", goal as Goal)[0], slug);
  }
});

test("Q3 adds a second blend only when it differs from Q1", () => {
  assert.deepEqual(run("fat-loss", "active", "energy"), ["slim-rush", "voltactive"]);
  assert.deepEqual(run("energy", "active", "energy"), ["voltactive"]);
});

test("'Very active' and 'Athlete' add Revive+", () => {
  assert.deepEqual(run("fat-loss", "very-active", "fat-loss"), ["slim-rush", "revive-plus"]);
  assert.deepEqual(run("weight-gain", "athlete", "energy"), ["mass-up", "voltactive", "revive-plus"]);
});

test("Revive+ already chosen -> AquaFuel is added instead", () => {
  assert.deepEqual(run("recovery", "athlete", "recovery"), ["revive-plus", "aquafuel"]);
  assert.deepEqual(run("fat-loss", "very-active", "recovery"), ["slim-rush", "revive-plus", "aquafuel"]);
});

test("no duplicates and never more than 3 blends, for every combination", () => {
  const goals = QUESTIONS[0].options.map((o) => o.value);
  const activities = QUESTIONS[1].options.map((o) => o.value);
  const challenges = QUESTIONS[2].options.map((o) => o.value);
  for (const g of goals)
    for (const a of activities)
      for (const c of challenges) {
        const slugs = run(g, a, c);
        assert.equal(new Set(slugs).size, slugs.length);
        assert.ok(slugs.length >= 1 && slugs.length <= 3, `${g}/${a}/${c} -> ${slugs}`);
        assert.equal(slugs[0], run(g, "sedentary", g)[0], "main blend always follows Q1");
      }
});

test("lower activity levels never add Revive+", () => {
  for (const a of ["sedentary", "light", "active"] as const) {
    assert.deepEqual(run("hydration", a, "hydration"), ["aquafuel"]);
  }
});

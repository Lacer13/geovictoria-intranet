import { test } from "node:test";
import assert from "node:assert/strict";
import { createAssignmentPlan } from "../src/lib/secretSanta.js";
import {
  prepareAdditionalRoster,
  sameAdditionalRoster,
  santaGroupPath,
} from "../src/lib/secretSantaAdditions.js";
const id = (n) => n.toString(16).padStart(32, "0");
const original = {
  status: "drawn",
  participantIds: [id(1), id(2)],
  people: {
    [id(1)]: { name: "Persona inicial A", email: "original-a@example.test" },
    [id(2)]: { name: "Persona inicial B", email: "original-b@example.test" },
  },
  assignments: {
    [id(1)]: { recipientId: id(2), cardId: "a".repeat(64) },
    [id(2)]: { recipientId: id(1), cardId: "b".repeat(64) },
  },
};
const rows = () =>
  [3, 4, 5].map((n) => ({
    id: id(n),
    name: `Persona nueva ${n}`,
    email: `nueva${n}@example.test`,
  }));
test("three late participants form their own cycle while all original names, pairs and links remain unchanged", () => {
  const before = JSON.stringify(original),
    newcomers = prepareAdditionalRoster(original, [], rows());
  for (let i = 0; i < 30; i++) {
    const plan = createAssignmentPlan(newcomers.participantIds);
    assert.deepEqual(
      new Set(Object.values(plan).map((pair) => pair.recipientId)),
      new Set(newcomers.participantIds),
    );
    for (const [giver, pair] of Object.entries(plan)) {
      assert.notEqual(giver, pair.recipientId);
      assert.ok(!original.participantIds.includes(pair.recipientId));
    }
  }
  assert.equal(JSON.stringify(original), before);
});
test("late rosters reject original participants, previous additions, stale states and groups of one", () => {
  assert.throws(
    () => prepareAdditionalRoster(original, [], rows().slice(0, 1)),
    /dos/,
  );
  assert.throws(
    () =>
      prepareAdditionalRoster({ ...original, status: "archived" }, [], rows()),
    /activo/,
  );
  assert.throws(
    () =>
      prepareAdditionalRoster(
        original,
        [],
        [
          { ...rows()[0], email: " ORIGINAL-A@example.test " },
          ...rows().slice(1),
        ],
      ),
    /ya participa/,
  );
  const extra = {
    participantIds: [id(9)],
    people: { [id(9)]: { name: "Otra", email: "nueva3@example.test" } },
  };
  assert.throws(
    () => prepareAdditionalRoster(original, [extra], rows()),
    /ya participa/,
  );
  assert.throws(
    () =>
      prepareAdditionalRoster(
        original,
        [],
        [{ ...rows()[0], id: id(1) }, ...rows().slice(1)],
      ),
    /identificador/,
  );
});
test("a retried operation identifies the exact saved group and delivery paths stay separate", () => {
  const roster = prepareAdditionalRoster(original, [], rows());
  assert.equal(
    sameAdditionalRoster({ ...roster, createdBy: "admin" }, roster, "admin"),
    true,
  );
  assert.equal(
    sameAdditionalRoster({ ...roster, createdBy: "other" }, roster, "admin"),
    false,
  );
  assert.equal(
    sameAdditionalRoster(
      {
        ...roster,
        participantIds: [...roster.participantIds].reverse(),
        createdBy: "admin",
      },
      roster,
      "admin",
    ),
    false,
  );
  assert.deepEqual(santaGroupPath("event"), ["secretSantaEvents", "event"]);
  assert.deepEqual(santaGroupPath("event", id(10)), [
    "secretSantaEvents",
    "event",
    "additionalGroups",
    id(10),
  ]);
  assert.throws(() => santaGroupPath("event", "../event"), /válido/);
});

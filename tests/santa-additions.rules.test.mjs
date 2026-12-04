import { before, after, test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
} from "@firebase/rules-unit-testing";
import { initializeApp, deleteApp } from "firebase/app";
import {
  collection,
  connectFirestoreEmulator,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from "firebase/firestore";
import { addSantaParticipants } from "../src/lib/secretSantaAdditionsStore.js";
import { normalizeRoster, createAssignmentPlan } from "../src/lib/secretSanta.js";
let env, db, viewer, visitor, mailer;
const apps = [];
const hex = (value, length = 32) =>
  createHash("sha256").update(value).digest("hex").slice(0, length);
const rows = (prefix, count = 3) =>
  Array.from({ length: count }, (_, i) => ({
    id: hex(`${prefix}-${i}`),
    name: `${prefix} ${i + 1}`,
    email: `${prefix}-${i}@example.test`,
  }));
before(async () => {
  if (!/^127\.0\.0\.1:\d+$/.test(process.env.FIRESTORE_EMULATOR_HOST || ""))
    throw Error("Only local Firestore is allowed");
  env = await initializeTestEnvironment({
    projectId: "demo-geovictoria",
    firestore: { rules: readFileSync("firestore.rules", "utf8") },
  });
  await env.clearFirestore();
  const [host, port] = process.env.FIRESTORE_EMULATOR_HOST.split(":");
  const connect = (name, permissions, claim = false) => {
    const app = initializeApp(
      { projectId: "demo-geovictoria", apiKey: "fake-api-key" },
      `additions-${name}`,
    );
    apps.push(app);
    const connection = getFirestore(app);
    connectFirestoreEmulator(
      connection,
      host,
      Number(port),
      name === "visitor"
        ? {}
        : {
            mockUserToken: {
              sub: name,
              email: `${name}@example.test`,
              email_verified: true,
              admin: claim,
            },
          },
    );
    return connection;
  };
  db = connect("root", [], true);
  viewer = connect("viewer");
  visitor = connect("visitor");
  mailer = connect("mailer");
  for (const [name, permissions] of [
    ["viewer", ["santa.view"]],
    ["mailer", ["santa.view", "santa.mail"]],
  ]) {
    await setDoc(doc(db, "accessProfiles", name), {
      name,
      description: "Local",
      permissions,
      active: true,
      revision: 0,
      createdBy: "root",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await setDoc(doc(db, "administrators", `${name}@example.test`), {
      email: `${name}@example.test`,
      role: "admin",
      active: true,
      profileId: name,
      createdBy: "root",
      createdAt: serverTimestamp(),
    });
  }
});
after(async () => {
  await Promise.all(apps.map(deleteApp));
  await env?.cleanup();
});
async function fixture(id) {
  const peopleRows = rows(`base-${id}`);
  const people = Object.fromEntries(
    peopleRows.map(({ id, ...person }) => [id, person]),
  );
  const ids = peopleRows.map((person) => person.id);
  const ref = doc(db, "secretSantaEvents", id);
  const event = {
    title: "Nombre original conservado",
    exchangeDate: "2026-12-20",
    budget: "S/ 50",
    notes: "Indicaciones originales",
    participantIds: ids,
    people,
    assignments: {},
    status: "draft",
    revision: 0,
    createdBy: "root",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  await setDoc(ref, event);
  const assignments = Object.fromEntries(
    ids.map((giver, index) => [
      giver,
      {
        recipientId: ids[(index + 1) % ids.length],
        cardId: hex(`${id}-card-${index}`, 64),
      },
    ]),
  );
  const batch = writeBatch(db);
  batch.update(ref, {
    status: "drawn",
    revision: 1,
    assignments,
    drawnAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  for (const giver of ids) {
    const pair = assignments[giver];
    batch.set(doc(db, "secretSantaCards", pair.cardId), {
      eventId: id,
      giverId: giver,
      giverName: people[giver].name,
      recipientId: pair.recipientId,
      recipientName: people[pair.recipientId].name,
      title: event.title,
      exchangeDate: event.exchangeDate,
      budget: event.budget,
      notes: event.notes,
      createdAt: serverTimestamp(),
    });
  }
  await batch.commit();
  return { ref, event: (await getDoc(ref)).data() };
}
const append = (eventId, people, extra = {}) =>
  addSantaParticipants({
    db,
    eventId,
    rows: people,
    expectedRevision: 1,
    createdBy: "root",
    ...extra,
  });
test("three additions create only their own pairs and leave the original event, cards and delivery history byte-for-byte equal", async () => {
  const { ref, event } = await fixture("preserved");
  const originalCards = await Promise.all(
    event.participantIds.map((id) =>
      getDoc(doc(db, "secretSantaCards", event.assignments[id].cardId)),
    ),
  );
  const historyRef = doc(ref, "deliveries", event.participantIds[0]);
  await setDoc(historyRef, {
    state: "sending",
    attemptId: "a".repeat(32),
    attempts: 1,
    startedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    provider: "demo",
    lastError: "",
  });
  await updateDoc(historyRef, {
    state: "accepted",
    updatedAt: serverTimestamp(),
  });
  const history = (await getDoc(historyRef)).data(),
    newcomers = rows("new-preserved");
  const groupId = await append(ref.id, newcomers);
  const group = (await getDoc(doc(ref, "additionalGroups", groupId))).data();
  assert.deepEqual((await getDoc(ref)).data(), event);
  assert.deepEqual((await getDoc(historyRef)).data(), history);
  assert.deepEqual(
    group.participantIds,
    newcomers.map((person) => person.id),
  );
  assert.deepEqual(
    new Set(Object.values(group.assignments).map((pair) => pair.recipientId)),
    new Set(group.participantIds),
  );
  for (const index of event.participantIds.keys())
    assert.deepEqual(
      (await getDoc(originalCards[index].ref)).data(),
      originalCards[index].data(),
    );
  for (const giver of group.participantIds) {
    const pair = group.assignments[giver];
    assert.notEqual(giver, pair.recipientId);
    const card = (
      await assertSucceeds(
        getDoc(doc(visitor, "secretSantaCards", pair.cardId)),
      )
    ).data();
    assert.equal(card.additionalGroupId, groupId);
    assert.ok(group.participantIds.includes(card.recipientId));
    assert.ok(!event.participantIds.includes(card.recipientId));
  }
  const retried = await append(ref.id, newcomers, { groupId });
  assert.equal(retried, groupId);
  assert.equal((await getDocs(collection(ref, "additionalGroups"))).size, 1);
  assert.deepEqual((await getDoc(ref)).data(), event);
});
test("duplicates, a single newcomer and stale revision cannot create partial additions", async () => {
  const { ref, event } = await fixture("invalid");
  await assert.rejects(append(ref.id, rows("single").slice(0, 1)), /dos/);
  const duplicate = rows("duplicate");
  duplicate[0].email = event.people[event.participantIds[0]].email;
  await assert.rejects(append(ref.id, duplicate), /ya participa/);
  await assert.rejects(
    append(ref.id, rows("stale"), { expectedRevision: 0 }),
    /cambió/,
  );
  assert.equal((await getDocs(collection(ref, "additionalGroups"))).size, 0);
  assert.deepEqual((await getDoc(ref)).data(), event);
});
test("concurrent additions sharing an email reserve it once without changing the original draw", async () => {
  const { ref, event } = await fixture("concurrent");
  const a = rows("race-a"),
    b = rows("race-b");
  b[0].email = a[0].email;
  const results = await Promise.allSettled([
    append(ref.id, a),
    append(ref.id, b),
  ]);
  assert.equal(
    results.filter((result) => result.status === "fulfilled").length,
    1,
  );
  assert.equal((await getDocs(collection(ref, "additionalGroups"))).size, 1);
  assert.deepEqual((await getDoc(ref)).data(), event);
});
test("additional groups are private and immutable and cannot rename or delete original participants", async () => {
  const { ref, event } = await fixture("private");
  const newcomers = rows("private-new");
  await assert.rejects(
    addSantaParticipants({
      db: viewer,
      eventId: ref.id,
      rows: newcomers,
      expectedRevision: 1,
      createdBy: "viewer",
    }),
  );
  const groupId = await append(ref.id, newcomers);
  const groupRef = doc(ref, "additionalGroups", groupId);
  await assertSucceeds(
    getDoc(
      doc(viewer, "secretSantaEvents", ref.id, "additionalGroups", groupId),
    ),
  );
  await assertFails(
    getDoc(
      doc(visitor, "secretSantaEvents", ref.id, "additionalGroups", groupId),
    ),
  );
  await assertFails(updateDoc(groupRef, { title: "Renombrado" }));
  await assertFails(deleteDoc(groupRef));
  await assertFails(
    updateDoc(ref, {
      people: {},
      participantIds: [],
      revision: 2,
      updatedAt: serverTimestamp(),
    }),
  );
  await assertFails(
    updateDoc(ref, {
      title: "Otro nombre",
      revision: 2,
      updatedAt: serverTimestamp(),
    }),
  );
  await assertFails(deleteDoc(ref));
  assert.deepEqual((await getDoc(ref)).data(), event);
});
test("archiving blocks all additional invitations and new additions; restoring keeps every original pairing", async () => {
  const { ref, event } = await fixture("archive");
  const groupId = await append(ref.id, rows("archive-new"));
  const group = (await getDoc(doc(ref, "additionalGroups", groupId))).data();
  const card = Object.values(group.assignments)[0].cardId;
  await updateDoc(ref, {
    status: "archived",
    revision: 2,
    updatedAt: serverTimestamp(),
  });
  await assertFails(getDoc(doc(visitor, "secretSantaCards", card)));
  await assert.rejects(
    append(ref.id, rows("blocked"), { expectedRevision: 2 }),
    /activo/,
  );
  await updateDoc(ref, {
    status: "drawn",
    revision: 3,
    updatedAt: serverTimestamp(),
  });
  await assertSucceeds(getDoc(doc(visitor, "secretSantaCards", card)));
  assert.deepEqual((await getDoc(ref)).data().assignments, event.assignments);
});
test("mail receipts for an additional group use separate history and can finish after archiving", async () => {
  const { ref } = await fixture("mail");
  const groupId = await append(ref.id, rows("mail-new"));
  const group = (await getDoc(doc(ref, "additionalGroups", groupId))).data();
  const giver = group.participantIds[0];
  const delivery = doc(
    mailer,
    "secretSantaEvents",
    ref.id,
    "additionalGroups",
    groupId,
    "deliveries",
    giver,
  );
  await assertSucceeds(
    setDoc(delivery, {
      state: "sending",
      attemptId: "c".repeat(32),
      attempts: 1,
      startedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      provider: "demo",
      lastError: "",
    }),
  );
  assert.equal((await getDocs(collection(ref, "deliveries"))).size, 0);
  await updateDoc(ref, {
    status: "archived",
    revision: 2,
    updatedAt: serverTimestamp(),
  });
  await assertSucceeds(
    updateDoc(delivery, { state: "accepted", updatedAt: serverTimestamp() }),
  );
  await assertFails(
    setDoc(
      doc(
        mailer,
        "secretSantaEvents",
        ref.id,
        "additionalGroups",
        groupId,
        "deliveries",
        group.participantIds[1],
      ),
      {
        state: "sending",
        attemptId: "d".repeat(32),
        attempts: 1,
        startedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        provider: "demo",
        lastError: "",
      },
    ),
  );
});
test("a full additional group of one hundred participants commits atomically within Firestore limits", async () => {
  const { ref, event } = await fixture("large");
  const groupId = await append(ref.id, rows("large-new", 100));
  assert.equal(
    (await getDoc(doc(ref, "additionalGroups", groupId))).data().participantIds
      .length,
    100,
  );
  assert.deepEqual((await getDoc(ref)).data(), event);
});

test("server rejects changed original metadata, reused original identities and a card crossing into the original draw", async () => {
  const { ref, event } = await fixture("forged");
  const roster = normalizeRoster(rows("forged-new"), true);
  const assignments = createAssignmentPlan(roster.participantIds);
  const group = {
    ...roster, assignments, title: event.title, exchangeDate: event.exchangeDate,
    budget: event.budget, notes: event.notes, status: "drawn", revision: 0,
    createdBy: "root", createdAt: serverTimestamp(), drawnAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  await assertFails(setDoc(doc(ref, "additionalGroups", hex("bad-title")), { ...group, title: "Changed" }));
  await assertFails(setDoc(doc(ref, "additionalGroups", hex("old-id")), {
    ...group, participantIds: [event.participantIds[0], ...roster.participantIds.slice(1)],
  }));
  const groupId = hex("crossed-group"), giverId = roster.participantIds[0];
  const recipientId = event.participantIds[0];
  const pair = { ...assignments[giverId], recipientId };
  const batch = writeBatch(db);
  batch.set(doc(ref, "additionalGroups", groupId), { ...group, assignments: { ...assignments, [giverId]: pair } });
  batch.set(doc(db, "secretSantaCards", pair.cardId), {
    eventId: ref.id, additionalGroupId: groupId, giverId, giverName: roster.people[giverId].name,
    recipientId, recipientName: event.people[recipientId].name,
    title: event.title, exchangeDate: event.exchangeDate, budget: event.budget,
    notes: event.notes, createdAt: serverTimestamp(),
  });
  await assertFails(batch.commit());
  assert.equal((await getDocs(collection(ref, "additionalGroups"))).size, 0);
  assert.deepEqual((await getDoc(ref)).data(), event);
});

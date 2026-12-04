import {
  collection,
  doc,
  getDocFromServer,
  getDocsFromServer,
  runTransaction,
  serverTimestamp,
} from "firebase/firestore";
import {
  createAssignmentPlan,
  normalizeRoster,
  randomHex,
} from "./secretSanta.js";
import {
  prepareAdditionalRoster,
  sameAdditionalRoster,
} from "./secretSantaAdditions.js";

export async function addSantaParticipants({
  db,
  eventId,
  rows,
  expectedRevision,
  createdBy,
  groupId = randomHex(16),
}) {
  if (!/^[a-f0-9]{32}$/.test(groupId))
    throw Error("La incorporación no es válida.");
  const roster = normalizeRoster(rows, true);
  const eventRef = doc(db, "secretSantaEvents", eventId);
  const groupRef = doc(eventRef, "additionalGroups", groupId);
  const existing = await getDocFromServer(groupRef);
  if (existing.exists()) {
    if (sameAdditionalRoster(existing.data(), roster, createdBy))
      return groupId;
    throw Error(
      "Esta incorporación ya se guardó. Revisa el grupo antes de volver a intentarlo.",
    );
  }
  const knownGroups = await getDocsFromServer(
    collection(eventRef, "additionalGroups"),
  );
  const groups = knownGroups.docs.map((item) => item.data());
  const assignments = createAssignmentPlan(roster.participantIds);
  const claimRefs = roster.participantIds.map((id) =>
    doc(eventRef, "additionalParticipantEmails", roster.people[id].email),
  );
  await runTransaction(db, async (transaction) => {
    const [snapshot, previous, ...claims] = await Promise.all([
      transaction.get(eventRef),
      transaction.get(groupRef),
      ...claimRefs.map((ref) => transaction.get(ref)),
    ]);
    if (previous.exists()) {
      if (sameAdditionalRoster(previous.data(), roster, createdBy)) return;
      throw Error(
        "Esta incorporación ya existe. No se modificaron sus participantes.",
      );
    }
    if (!snapshot.exists())
      throw Error("El intercambio ya no está disponible.");
    const original = snapshot.data();
    if (original.revision !== expectedRevision)
      throw Error(
        "El intercambio cambió en otra sesión. Cierra y vuelve a abrir el formulario para revisar su estado.",
      );
    prepareAdditionalRoster(original, groups, rows);
    for (const [index, claim] of claims.entries())
      if (claim.exists())
        throw Error(
          `${roster.people[roster.participantIds[index]].email} ya fue incorporado por otra sesión. No se guardaron participantes duplicados.`,
        );
    transaction.set(groupRef, {
      ...roster,
      assignments,
      title: original.title,
      exchangeDate: original.exchangeDate,
      budget: original.budget,
      notes: original.notes,
      status: "drawn",
      revision: 0,
      createdBy,
      createdAt: serverTimestamp(),
      drawnAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    for (const [index, id] of roster.participantIds.entries()) {
      const person = roster.people[id],
        pair = assignments[id];
      transaction.set(claimRefs[index], {
        groupId,
        giverId: id,
        createdAt: serverTimestamp(),
      });
      transaction.set(doc(db, "secretSantaCards", pair.cardId), {
        eventId,
        additionalGroupId: groupId,
        giverId: id,
        giverName: person.name,
        recipientId: pair.recipientId,
        recipientName: roster.people[pair.recipientId].name,
        title: original.title,
        exchangeDate: original.exchangeDate,
        budget: original.budget,
        notes: original.notes,
        createdAt: serverTimestamp(),
      });
    }
  });
  return groupId;
}

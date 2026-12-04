import { normalizeRoster } from "./secretSanta.js";

// An additional draw owns its roster and assignments. It never rewrites the
// original event, its participants, or its invitation cards.
export function prepareAdditionalRoster(original, groups, rows) {
  if (original.status !== "drawn")
    throw Error(
      "Solo puedes incorporar personas a un intercambio activo y ya sorteado.",
    );
  const roster = normalizeRoster(rows, true);
  const existingEmails = new Set();
  const existingIds = new Set();
  for (const group of [original, ...groups])
    for (const id of group.participantIds) {
      existingIds.add(id);
      existingEmails.add(group.people[id].email.trim().toLowerCase());
    }
  for (const id of roster.participantIds) {
    const person = roster.people[id];
    if (existingIds.has(id))
      throw Error(
        "Hay un identificador repetido. Cierra y vuelve a abrir el formulario.",
      );
    if (existingEmails.has(person.email))
      throw Error(
        `${person.email} ya participa en este intercambio. Añade únicamente personas nuevas.`,
      );
  }
  return roster;
}

export function sameAdditionalRoster(group, roster, userId) {
  return (
    group.createdBy === userId &&
    group.participantIds.length === roster.participantIds.length &&
    group.participantIds.every(
      (id, index) =>
        id === roster.participantIds[index] &&
        group.people[id]?.name === roster.people[id]?.name &&
        group.people[id]?.email === roster.people[id]?.email,
    )
  );
}

export function santaGroupPath(eventId, groupId = "") {
  if (!groupId) return ["secretSantaEvents", eventId];
  if (!/^[a-f0-9]{32}$/.test(groupId))
    throw Error("El grupo adicional no es válido.");
  return ["secretSantaEvents", eventId, "additionalGroups", groupId];
}

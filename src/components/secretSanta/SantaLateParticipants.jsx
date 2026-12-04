import { useCallback, useEffect, useRef, useState } from "react";
import { LoaderCircle, Plus, ShieldCheck, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import Modal from "../Modal";
import { auth } from "../../auth";
import { db } from "../../firebase";
import {
  emptyPerson,
  MAX_PARTICIPANTS,
  parseParticipantLines,
  randomHex,
} from "../../lib/secretSanta";
import { prepareAdditionalRoster } from "../../lib/secretSantaAdditions";
import { addSantaParticipants } from "../../lib/secretSantaAdditionsStore";

export default function SantaLateParticipants({
  event,
  groups,
  onAdded,
  onClose,
}) {
  const [rows, setRows] = useState(() => [
    emptyPerson(),
    emptyPerson(),
    emptyPerson(),
  ]);
  const [bulk, setBulk] = useState("");
  const [review, setReview] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [discard, setDiscard] = useState(false);
  const [groupId] = useState(() => randomHex(16));
  const [expectedRevision] = useState(event.revision);
  const dirty = useRef(false),
    lock = useRef(false);
  const close = useCallback(() => {
    if (lock.current) return;
    if (dirty.current) setDiscard(true);
    else onClose();
  }, [onClose]);
  useEffect(() => {
    const warn = (e) => {
      if (dirty.current) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);
  const changeRows = (next) => {
    dirty.current = true;
    setDiscard(false);
    setReview(null);
    setError("");
    setRows(next);
  };
  const change = (id, key, value) =>
    changeRows(
      rows.map((row) => (row.id === id ? { ...row, [key]: value } : row)),
    );
  const importList = () => {
    try {
      const parsed = parseParticipantLines(bulk);
      if (!parsed.length) throw Error("Pega al menos un nombre y correo.");
      const next = [
        ...rows.filter((row) => row.name.trim() || row.email.trim()),
        ...parsed,
      ];
      if (next.length > MAX_PARTICIPANTS)
        throw Error(
          `Cada grupo adicional admite hasta ${MAX_PARTICIPANTS} personas.`,
        );
      changeRows(next);
      setBulk("");
    } catch (err) {
      setError(err.message);
    }
  };
  const submit = async (e) => {
    e.preventDefault();
    if (lock.current) return;
    try {
      if (bulk.trim())
        throw Error(
          "Primero pulsa Añadir lista para incorporar los nombres pegados.",
        );
      const roster = prepareAdditionalRoster(event, groups, rows);
      if (!review) {
        setReview(roster);
        setError("");
        return;
      }
      if (!auth.currentUser)
        throw Error("Vuelve a iniciar sesión antes de incorporar personas.");
      lock.current = true;
      setBusy(true);
      setError("");
      await addSantaParticipants({
        db,
        eventId: event.id,
        rows,
        expectedRevision,
        createdBy: auth.currentUser.uid,
        groupId,
      });
      dirty.current = false;
      toast.success(
        `Se incorporaron ${roster.participantIds.length} personas. Sus parejas se sortearon únicamente dentro del grupo nuevo.`,
      );
      onAdded(groupId);
    } catch (err) {
      setError(
        err.code
          ? "No pudimos confirmar la incorporación. Reintenta con los mismos datos o revisa los grupos cuando vuelva la conexión."
          : err.message,
      );
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };
  return (
    <Modal
      title="Agregar participantes después del sorteo"
      className="santa-additions-modal"
      onClose={close}
    >
      <div className="santa-additions-promise">
        <ShieldCheck size={21} />
        <p>
          <strong>El sorteo inicial queda intacto.</strong> Estas personas
          tendrán un grupo adicional y se sortearán solo entre ellas. Se
          conservan los nombres, parejas y enlaces ya entregados.
        </p>
      </div>
      <form onSubmit={submit}>
        {!review && <fieldset disabled={busy}>
          <p className="field-caption">
            Añade entre 2 y {MAX_PARTICIPANTS} personas nuevas. Con una sola
            persona no se puede hacer un intercambio independiente.
          </p>
          <div className="santa-additions-rows">
            {rows.map((row, index) => (
              <div className="santa-addition-row" key={row.id}>
                <span aria-hidden="true">{index + 1}</span>
                <label className="input-group">
                  <span>Nombre de persona nueva {index + 1}</span>
                  <input
                    data-autofocus={index === 0 || undefined}
                    className="input-field"
                    maxLength={80}
                    autoComplete="off"
                    value={row.name}
                    onChange={(e) => change(row.id, "name", e.target.value)}
                  />
                </label>
                <label className="input-group">
                  <span>Correo de persona nueva {index + 1}</span>
                  <input
                    className="input-field"
                    type="email"
                    maxLength={254}
                    autoComplete="off"
                    value={row.email}
                    onChange={(e) => change(row.id, "email", e.target.value)}
                  />
                </label>
                <button
                  type="button"
                  className="icon-button"
                  aria-label={`Quitar persona nueva ${index + 1}`}
                  disabled={rows.length <= 2}
                  onClick={() =>
                    changeRows(rows.filter((item) => item.id !== row.id))
                  }
                >
                  <Trash2 size={17} />
                </button>
              </div>
            ))}
          </div>
          <button
            className="btn btn-secondary"
            type="button"
            disabled={rows.length >= MAX_PARTICIPANTS}
            onClick={() => changeRows([...rows, emptyPerson()])}
          >
            <Plus size={16} /> Otra persona nueva
          </button>
          <details className="santa-additions-import">
            <summary>Pegar una lista de personas nuevas</summary>
            <label className="input-group">
              <span>Un nombre y correo por línea</span>
              <textarea
                className="input-field"
                rows={3}
                placeholder={
                  "Ana Pérez; ana@ejemplo.com\nLuis Torres; luis@ejemplo.com"
                }
                value={bulk}
                onChange={(e) => {
                  dirty.current = true;
                  setBulk(e.target.value);
                  setError("");
                }}
              />
            </label>
            <button
              className="btn btn-secondary"
              type="button"
              onClick={importList}
            >
              Añadir lista
            </button>
          </details>
        </fieldset>}
        {review && (
          <div className="santa-additions-review" role="status">
            <h3>
              Se sorteará solo entre estas {review.participantIds.length}{" "}
              personas
            </h3>
            <ul>
              {review.participantIds.map((id) => (
                <li key={id}>
                  <strong>{review.people[id].name}</strong>
                  <span>{review.people[id].email}</span>
                </li>
              ))}
            </ul>
            <p>
              Se crearán sus enlaces personales. Esta acción no envía correos.
            </p>
            <button
              type="button"
              className="text-link"
              disabled={busy}
              onClick={() => setReview(null)}
            >
              Volver a editar
            </button>
          </div>
        )}
        {discard && (
          <div className="inline-notice" role="alert">
            <strong>Tienes nombres sin guardar.</strong>
            <p>
              Puedes continuar o descartar solo este formulario. No se elimina
              ningún sorteo.
            </p>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setDiscard(false)}
            >
              Seguir agregando
            </button>
            <button type="button" className="text-link" onClick={onClose}>
              Descartar formulario
            </button>
          </div>
        )}
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <div className="modal-actions">
          <button
            type="button"
            className="btn btn-secondary"
            disabled={busy}
            onClick={close}
          >
            Cancelar
          </button>
          <button className="btn btn-forest" disabled={busy}>
            {busy ? (
              <>
                <LoaderCircle size={16} className="animate-spin" /> Guardando
                grupo…
              </>
            ) : review ? (
              `Agregar y sortear a ${review.participantIds.length} personas`
            ) : (
              "Revisar incorporaciones"
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}

import { useCallback, useEffect, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { Plus, ShieldCheck } from "lucide-react";
import { db } from "../../firebase";
import SantaResults from "./SantaResults";
import SantaLateParticipants from "./SantaLateParticipants";
import "../../santa-additions.css";

export default function SantaDrawnGroups({
  event,
  settings,
  configure,
  canManage = false,
  canMail = false,
}) {
  const [groups, setGroups] = useState([]);
  const [status, setStatus] = useState("loading");
  const [retry, setRetry] = useState(0);
  const [selectedId, setSelectedId] = useState("");
  const [adding, setAdding] = useState(false);
  const close = useCallback(() => setAdding(false), []);
  useEffect(() => {
    setStatus("loading");
    let alive = true;
    const timer = setTimeout(() => {
      if (alive) setStatus("error");
    }, 12000);
    const stop = onSnapshot(
      collection(db, "secretSantaEvents", event.id, "additionalGroups"),
      (snapshot) => {
        clearTimeout(timer);
        if (!alive) return;
        setGroups(
          snapshot.docs
            .map((item) => ({ ...item.data(), id: item.id }))
            .sort(
              (a, b) =>
                (a.createdAt?.toMillis?.() || 0) -
                  (b.createdAt?.toMillis?.() || 0) || a.id.localeCompare(b.id),
            ),
        );
        setStatus("ready");
      },
      () => {
        clearTimeout(timer);
        if (alive) setStatus("error");
      },
    );
    return () => {
      alive = false;
      clearTimeout(timer);
      stop();
    };
  }, [event.id, retry]);
  const selected = groups.find((group) => group.id === selectedId);
  const view = selected
    ? {
        ...selected,
        id: event.id,
        additionalGroupId: selected.id,
        status: event.status,
      }
    : event;
  const addedCount = groups.reduce(
    (sum, group) => sum + group.participantIds.length,
    0,
  );
  return (
    <>
      <section
        className="panel santa-additions-panel"
        aria-label="Participantes y grupos del intercambio"
      >
        <div className="santa-additions-heading">
          <div>
            <h3>
              <ShieldCheck size={19} /> Sorteos por grupo
            </h3>
            <p>
              {event.participantIds.length} personas en el sorteo inicial
              {status === "ready" && ` · ${addedCount} incorporadas después`}
            </p>
          </div>
          {canManage && event.status === "drawn" && (
            <button
              className="btn btn-forest"
              disabled={status !== "ready"}
              onClick={() => setAdding(true)}
            >
              <Plus size={17} /> Agregar participantes
            </button>
          )}
        </div>
        {status === "ready" && groups.length > 0 && (
          <>
            <label className="input-group">
              <span>Grupo que quieres consultar</span>
              <select
                className="input-field"
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
              >
                <option value="">
                  Sorteo inicial · {event.participantIds.length} personas
                </option>
                {groups.map((group, index) => (
                  <option key={group.id} value={group.id}>
                    Grupo adicional {index + 1} · {group.participantIds.length}{" "}
                    personas
                  </option>
                ))}
              </select>
            </label>
            <p className="field-caption">
              Cada grupo tiene sus propias parejas y enlaces. Archivar el
              intercambio desactiva los enlaces de todos los grupos.
            </p>
          </>
        )}
        {status === "ready" && !groups.length && (
          <p className="field-caption">
            ¿Se sumó alguien después? Crea un grupo adicional de al menos dos
            personas. El sorteo inicial se conserva tal como está.
          </p>
        )}
        {status === "loading" && (
          <p role="status">Consultando incorporaciones…</p>
        )}
        {status === "error" && (
          <p className="form-error" role="alert">
            No pudimos consultar los grupos adicionales. El sorteo inicial sigue
            disponible.{" "}
            <button
              className="text-link"
              onClick={() => setRetry((value) => value + 1)}
            >
              Reintentar
            </button>
          </p>
        )}
      </section>
      {selectedId && !selected ? (
        <div className="panel empty-state" role="status">
          Abriendo el grupo adicional…{" "}
          <button className="text-link" onClick={() => setSelectedId("")}>
            Volver al sorteo inicial
          </button>
        </div>
      ) : (
        <SantaResults
          key={selectedId || "original"}
          event={view}
          settings={settings}
          configure={configure}
          canManage={canManage && !selectedId}
          canMail={canMail}
        />
      )}
      {adding && (
        <SantaLateParticipants
          event={event}
          groups={groups}
          onClose={close}
          onAdded={(id) => {
            setSelectedId(id);
            setAdding(false);
          }}
        />
      )}
    </>
  );
}

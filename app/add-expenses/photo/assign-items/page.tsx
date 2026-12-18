"use client";

import { usePhotoStore } from "@/app/stores/photo-upload";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { IconCheck, IconX, IconTrash, IconUserPlus } from "@tabler/icons-react";
import { useUserStore } from "@/app/stores/user-store";
import {
  computeItemShares,
  formatMoney,
  getInitials,
  uniqueInitials,
} from "@/app/lib/split";
import { personTone, toneFor } from "@/app/lib/person-tone";

export default function AssignItemsPage() {
  const router = useRouter();

  const tax = usePhotoStore((state) => state.tax);
  const tip = usePhotoStore((state) => state.tip);
  const items = usePhotoStore((state) => state.items);
  const subtotal = usePhotoStore((state) => state.subtotal);
  const participants = usePhotoStore((state) => state.participants);
  const hasHydrated = usePhotoStore((state) => state.hasHydrated);
  const toggleItemAssignment = usePhotoStore(
    (state) => state.toggleItemAssignment,
  );
  const addParticipant = usePhotoStore((state) => state.addParticipant);
  const removeParticipant = usePhotoStore((state) => state.removeParticipant);
  const setItemAssignees = usePhotoStore((state) => state.setItemAssignees);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isAddingParticipant, setIsAddingParticipant] = useState(false);
  const [newName, setNewName] = useState("");
  const [nameError, setNameError] = useState<string | null>(null);
  const [pendingRemovalKey, setPendingRemovalKey] = useState<string | null>(
    null,
  );

  const handleContinue = () => {
    router.push("/add-expenses/photo/summary");
  };

  function toggleParticipantSelected(localId: string) {
    setSelectedIds((prev) =>
      prev.includes(localId)
        ? prev.filter((id) => id !== localId)
        : [...prev, localId],
    );
  }

  function handleItemTap(itemId: string) {
    setPendingRemovalKey(null);
    if (selectedIds.length === 0) return;
    const item = items.find((i) => i.id === itemId);
    if (!item) return;
    // With several people selected, toggling each one separately could
    // turn "A" into "B" instead of "A + B". Instead: if everyone selected
    // is already on the item, take them all off; otherwise add them all.
    const allOn = selectedIds.every((id) => item.assignedUserIds.includes(id));
    setItemAssignees(
      itemId,
      allOn
        ? item.assignedUserIds.filter((id) => !selectedIds.includes(id))
        : [...new Set([...item.assignedUserIds, ...selectedIds])],
    );
  }

  function handleChipTap(itemId: string, localId: string) {
    const key = `${itemId}:${localId}`;
    if (pendingRemovalKey === key) {
      toggleItemAssignment(itemId, localId);
      setPendingRemovalKey(null);
    } else {
      setPendingRemovalKey(key);
    }
  }

  function handleAddParticipant() {
    const trimmed = newName.trim();
    if (!trimmed) return;
    if (
      participants.some((p) => p.name.toLowerCase() === trimmed.toLowerCase())
    ) {
      setNameError(`${trimmed} is already in this split`);
      return;
    }
    setNameError(null);
    addParticipant(
      trimmed,
      uniqueInitials(trimmed, participants.map((p) => p.initials)),
    );
    setNewName("");
    setIsAddingParticipant(false);
  }

  const name = useUserStore((state) => state.name);
  const ensureSelfParticipant = usePhotoStore(
    (state) => state.ensureSelfParticipant,
  );

  useEffect(() => {
    if (hasHydrated && name) {
      ensureSelfParticipant(name, getInitials(name));
    }
  }, [hasHydrated, name, ensureSelfParticipant]);

  if (!hasHydrated) {
    return null;
  }

  const total = subtotal + tip + tax;
  const { unassignedTotal, unassignedCount } = computeItemShares(
    items,
    participants,
    tax,
    tip,
  );
  const allAssigned = items.length > 0 && unassignedCount === 0;

  // Gives every leftover item to the whole table.
  function splitRestEvenly() {
    const everyone = participants.map((p) => p.localId);
    items
      .filter((item) => !item.assignedUserIds.some((id) => everyone.includes(id)))
      .forEach((item) => setItemAssignees(item.id, everyone));
  }

  return (
    <div
      className="flex h-full flex-col bg-background"
      onClick={() => {
        setSelectedIds([]);
        setPendingRemovalKey(null);
      }}
    >
      <div className="shrink-0 px-5 pt-2">
        <div className="flex items-baseline justify-between">
          <h1 className="text-[32px] leading-9">Assign items</h1>
          {/* <button
            onClick={(e) => {
              e.stopPropagation();
              router.push("/add-expenses/photo/people");
            }}
            className="flex items-center gap-1 text-sm font-semibold text-primary"
          >
            <IconUserPlus size={16} stroke={1.75} />
            Edit people
          </button> */}
        </div>
        <p
          className={`mt-2 rounded-control px-3 py-2.5 text-base font-semibold transition ${
            selectedIds.length === 0
              ? "bg-card text-foreground"
              : "bg-primary-soft text-accent-foreground"
          }`}
        >
          {selectedIds.length === 0
            ? "Tap a name below, then tap their items"
            : `Now tap everything ${participants
                .filter((p) => selectedIds.includes(p.localId))
                .map((p) => (p.isSelf ? "you" : p.name))
                .join(" + ")} had`}
        </p>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-5 pt-6">
        <div className="flex flex-col gap-2">
          {items.map((item) => {
            const assignedPeople = participants.filter((p) =>
              (item.assignedUserIds ?? []).includes(p.localId),
            );
            // Shows which items the picked people already have
            const isPicked =
              selectedIds.length > 0 &&
              selectedIds.every((id) =>
                (item.assignedUserIds ?? []).includes(id),
              );

            return (
              <div
                key={item.id}
                role="button"
                tabIndex={0}
                onClick={(e) => {
                  e.stopPropagation();
                  handleItemTap(item.id);
                }}
                className={`flex items-center justify-between rounded-card bg-card p-3.5 text-left transition ${
                  selectedIds.length === 0
                    ? "cursor-default"
                    : "cursor-pointer hover:brightness-[0.98]"
                } ${isPicked ? "ring-2 ring-primary" : ""}`}
              >
                <div className="min-w-0 flex-1">
                  <span className="block text-base text-foreground">
                    {item.name}
                  </span>
                  {assignedPeople.length === 0 ? (
                    <span className="mt-2 inline-flex h-7 items-center rounded-full border-[1.5px] border-dashed border-warning px-2.5 text-xs font-semibold text-warning-foreground">
                      Nobody yet
                    </span>
                  ) : (
                    <span className="mt-2 flex flex-wrap gap-1.5">
                      {assignedPeople.map((p) => {
                        const key = `${item.id}:${p.localId}`;
                        const isArmed = pendingRemovalKey === key;
                        return (
                          <button
                            key={p.localId}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleChipTap(item.id, p.localId);
                            }}
                            aria-label={
                              isArmed
                                ? `Tap again to remove ${p.name}`
                                : `${p.name}, tap to remove`
                            }
                            className={`flex h-11 min-w-11 items-center justify-center rounded-full px-2 text-sm font-semibold transition ${
                              isArmed
                                ? "bg-destructive text-destructive-foreground"
                                : ""
                            }`}
                            style={
                              isArmed
                                ? undefined
                                : {
                                    backgroundColor: toneFor(participants, p.localId).bg,
                                    color: toneFor(participants, p.localId).fg,
                                  }
                            }
                          >
                            {isArmed ? (
                              <IconX size={18} stroke={2.25} />
                            ) : (
                              p.initials
                            )}
                          </button>
                        );
                      })}
                    </span>
                  )}
                </div>
                <span className="tabular-amount ml-3 shrink-0 self-start pt-0.5 text-base text-foreground">
                  ${item.price.toFixed(2)}
                </span>
              </div>
            );
          })}

          <div className="mt-2 rounded-card bg-card p-4">
            <div className="flex items-center justify-between py-1.5">
              <span className="text-sm text-muted-foreground">Subtotal</span>
              <span className="tabular-amount text-sm text-foreground">
                ${subtotal.toFixed(2)}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-border py-1.5">
              <span className="text-sm text-muted-foreground">Tax</span>
              <span className="tabular-amount text-sm text-foreground">
                ${tax.toFixed(2)}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-border py-1.5">
              <span className="text-sm text-muted-foreground">Tip</span>
              <span className="tabular-amount text-sm text-foreground">
                ${tip.toFixed(2)}
              </span>
            </div>
          </div>

          <div className="mb-4 rounded-card bg-ink px-5 py-4">
            <div className="flex items-center justify-between">
              <span className="text-base font-medium text-ink-muted">
                Total
              </span>
              <span className="tabular-amount font-display text-[32px] font-extrabold text-ink-foreground">
                ${total.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom panel */}
      <div className="shrink-0 rounded-t-[28px] bg-card shadow-[0_-6px_24px_rgba(28,32,38,0.08)]">
        <div className="px-5 pb-2 pt-5">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
              Split with
            </span>
            <span className="text-sm text-muted-foreground">
              {participants.length}{" "}
              {participants.length === 1 ? "person" : "people"}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {participants.map((person, i) => {
              const isSelected = selectedIds.includes(person.localId);
              const tone = personTone(i);
              return (
                <button
                  key={person.localId}
                  aria-pressed={isSelected}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleParticipantSelected(person.localId);
                  }}
                  className={`relative flex h-11 items-center gap-2 rounded-full pl-1.5 pr-3.5 text-sm font-semibold transition ${
                    isSelected
                      ? "bg-primary text-primary-foreground ring-2 ring-primary ring-offset-2 ring-offset-card"
                      : ""
                  }`}
                  style={
                    isSelected
                      ? undefined
                      : { backgroundColor: tone.bg, color: tone.fg }
                  }
                >
                  <span
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-card text-xs"
                    style={{ color: isSelected ? undefined : tone.fg }}
                  >
                    {isSelected ? (
                      <IconCheck size={14} stroke={3} className="text-primary" />
                    ) : (
                      person.initials
                    )}
                  </span>
                  {person.isSelf ? "You" : person.name}
                </button>
              );
            })}

            <button
              aria-label="Add person"
              onClick={(e) => {
                e.stopPropagation();
                setIsAddingParticipant(true);
              }}
              className="flex h-11 w-11 items-center justify-center rounded-full border-[1.5px] border-dashed border-input text-lg text-muted-foreground transition hover:border-foreground hover:text-foreground"
            >
              +
            </button>

            {selectedIds.length === 1 &&
              (() => {
                const selectedPerson = participants.find(
                  (p) => p.localId === selectedIds[0],
                );
                // Removing someone sends their items back to "unassigned",
                // which the counter above Continue then flags.
                const canDelete = selectedPerson && !selectedPerson.isSelf;

                if (!canDelete) return null;

                return (
                  <button
                    aria-label={`Remove ${selectedPerson.name}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      removeParticipant(selectedIds[0]);
                      setSelectedIds([]);
                    }}
                    className="flex h-11 w-11 items-center justify-center rounded-full bg-destructive text-destructive-foreground"
                  >
                    <IconTrash size={18} stroke={1.75} />
                  </button>
                );
              })()}
          </div>
        </div>

        <div className="px-5 pb-8 pt-2">
          {!allAssigned && items.length > 0 && (
            <div className="mb-2 flex items-center justify-between gap-3">
              <p className="text-sm text-warning-foreground">
                <span className="tabular-amount font-semibold">
                  {formatMoney(unassignedTotal)}
                </span>{" "}
                still unassigned ({unassignedCount}{" "}
                {unassignedCount === 1 ? "item" : "items"})
              </p>
              {participants.length > 1 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    splitRestEvenly();
                  }}
                  className="shrink-0 text-sm font-semibold text-primary"
                >
                  Split rest evenly
                </button>
              )}
            </div>
          )}
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleContinue();
            }}
            disabled={!allAssigned}
            className="w-full rounded-control bg-primary py-4 text-base font-semibold text-primary-foreground transition hover:brightness-110 active:scale-[0.99] disabled:bg-muted disabled:text-muted-foreground disabled:active:scale-100"
          >
            Continue
          </button>
        </div>
      </div>

      {isAddingParticipant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/45 px-6">
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-[28px] bg-card p-7"
          >
            <h2 className="text-2xl text-foreground">Add someone</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              They'll be added to this split
            </p>

            <input
              type="text"
              value={newName}
              onChange={(e) => {
                setNewName(e.target.value);
                setNameError(null);
              }}
              placeholder="Their name"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === "Enter") handleAddParticipant();
              }}
              className="mt-4 w-full rounded-control border-[1.5px] border-input bg-background px-4 py-3.5 text-base text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary"
            />

            {nameError && (
              <p role="alert" className="mt-2 text-sm text-destructive">
                {nameError}
              </p>
            )}

            <div className="mt-4 flex gap-2">
              <button
                onClick={() => {
                  setIsAddingParticipant(false);
                  setNameError(null);
                  setNewName("");
                }}
                className="flex-1 rounded-control bg-muted py-3.5 text-base font-semibold text-foreground"
              >
                Cancel
              </button>
              <button
                onClick={handleAddParticipant}
                className="flex-1 rounded-control bg-primary py-3.5 text-base font-semibold text-primary-foreground"
              >
                Add
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
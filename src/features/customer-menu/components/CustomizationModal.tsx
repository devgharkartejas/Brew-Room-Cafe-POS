import { useEffect, useMemo, useState } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import type { MenuItem } from '@/shared/types/pos';
import { formatINR } from '@/shared/utils/currency';

interface CustomizationModalProps {
  item: MenuItem | null;
  onClose: () => void;
  onConfirm: (
    item: MenuItem,
    selectedModifierIds: string[],
    modifierSummary: string,
    unitPricePaise: number,
    quantity: number,
    notes?: string
  ) => void;
}

const MAX_NOTES_LENGTH = 140;

export function CustomizationModal({
  item,
  onClose,
  onConfirm,
}: CustomizationModalProps) {
  const [selectedByGroup, setSelectedByGroup] = useState<Record<string, string[]>>({});
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');

  // Initialize required free defaults only (never preselect paid extras)
  useEffect(() => {
    if (!item) return;
    const initial: Record<string, string[]> = {};
    for (const group of item.modifiers) {
      if (group.required && group.minChoices > 0) {
        const freeOption = group.options.find(
          (opt) => opt.isAvailable && opt.priceDeltaPaise === 0
        );
        initial[group.id] = freeOption ? [freeOption.id] : [];
      } else {
        initial[group.id] = [];
      }
    }
    setSelectedByGroup(initial);
    setQuantity(1);
    setNotes('');
  }, [item]);

  useEffect(() => {
    if (!item) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [item, onClose]);

  const { selectedIds, modifierSummary, unitPricePaise, isValid } = useMemo(() => {
    if (!item) {
      return { selectedIds: [], modifierSummary: '', unitPricePaise: 0, isValid: false };
    }

    const ids: string[] = [];
    const names: string[] = [];
    let deltaPaise = 0;
    let valid = true;

    for (const group of item.modifiers) {
      const chosen = selectedByGroup[group.id] ?? [];
      if (group.required && chosen.length < group.minChoices) {
        valid = false;
      }
      for (const optId of chosen) {
        const opt = group.options.find((o) => o.id === optId);
        if (opt) {
          ids.push(opt.id);
          names.push(opt.name);
          deltaPaise += opt.priceDeltaPaise;
        }
      }
    }

    return {
      selectedIds: ids,
      modifierSummary: names.join(' • '),
      unitPricePaise: item.pricePaise + deltaPaise,
      isValid: valid,
    };
  }, [item, selectedByGroup]);

  if (!item) return null;

  const toggleOption = (groupId: string, optionId: string, maxChoices: number) => {
    setSelectedByGroup((prev) => {
      const current = prev[groupId] ?? [];
      if (maxChoices === 1) {
        return { ...prev, [groupId]: [optionId] };
      }
      if (current.includes(optionId)) {
        return { ...prev, [groupId]: current.filter((id) => id !== optionId) };
      }
      if (current.length >= maxChoices) {
        return { ...prev, [groupId]: [...current.slice(1), optionId] };
      }
      return { ...prev, [groupId]: [...current, optionId] };
    });
  };

  const totalPaise = unitPricePaise * quantity;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="customize-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-[var(--color-scrim)] backdrop-blur-[2px]"
      />

      <div className="relative z-10 flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-panel border border-border-subtle bg-surface shadow-drawer">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-border-subtle p-5">
          <div className="flex items-center gap-3.5">
            <img
              src={item.imageUrl}
              alt={item.name}
              className="h-16 w-16 shrink-0 rounded-control object-cover"
            />
            <div>
              <h2
                id="customize-modal-title"
                className="font-display text-xl font-bold text-espresso"
              >
                {item.name}
              </h2>
              <p className="mt-0.5 text-xs leading-relaxed text-ink-secondary">
                {item.description}
              </p>
              <p className="mt-1 text-[11px] font-semibold text-matcha-hover">
                Dietary:{' '}
                {item.dietTag === 'contains_nuts'
                  ? 'Contains Nuts'
                  : item.dietTag === 'vegan'
                    ? 'Vegan'
                    : 'Vegetarian'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close customization modal"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border-subtle text-ink-secondary hover:bg-surface-subtle hover:text-espresso"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        {/* Modifier groups */}
        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {item.modifiers.map((group) => {
            const chosen = selectedByGroup[group.id] ?? [];
            return (
              <fieldset key={group.id} className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <legend className="text-sm font-semibold text-espresso">
                    {group.name}
                  </legend>
                  <span className="text-xs font-medium text-ink-muted">
                    {group.required
                      ? 'Required'
                      : `Optional (up to ${group.maxChoices})`}
                  </span>
                </div>

                <div className="space-y-2">
                  {group.options.map((opt) => {
                    const isChecked = chosen.includes(opt.id);
                    return (
                      <label
                        key={opt.id}
                        className={`flex cursor-pointer items-center justify-between rounded-control border px-3.5 py-2.5 text-sm transition-colors ${
                          isChecked
                            ? 'border-primary bg-primary-soft/50 text-espresso'
                            : 'border-border-subtle bg-surface hover:bg-surface-subtle'
                        } ${!opt.isAvailable ? 'cursor-not-allowed opacity-50' : ''}`}
                      >
                        <span className="flex items-center gap-2.5">
                          <input
                            type={group.maxChoices === 1 ? 'radio' : 'checkbox'}
                            name={`group-${group.id}`}
                            checked={isChecked}
                            disabled={!opt.isAvailable}
                            onChange={() =>
                              toggleOption(group.id, opt.id, group.maxChoices)
                            }
                            className="h-4 w-4 accent-primary"
                          />
                          <span className="font-medium">{opt.name}</span>
                        </span>
                        <span className="price text-xs text-ink-secondary">
                          {opt.priceDeltaPaise > 0
                            ? `+${formatINR(opt.priceDeltaPaise)}`
                            : 'Included'}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            );
          })}

          {/* Kitchen note */}
          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="item-kitchen-note"
                className="text-sm font-semibold text-espresso"
              >
                Kitchen Note (Optional)
              </label>
              <span className="text-xs text-ink-muted">
                {notes.length}/{MAX_NOTES_LENGTH}
              </span>
            </div>
            <input
              id="item-kitchen-note"
              type="text"
              maxLength={MAX_NOTES_LENGTH}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Less sugar, extra hot"
              className="mt-1.5 h-10 w-full rounded-control border border-control-border/70 bg-surface px-3 text-sm text-ink-primary placeholder:text-ink-muted"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-4 border-t border-border-subtle bg-surface-subtle/50 p-4">
          <div className="inline-flex items-center rounded-full border border-border-default bg-surface p-1">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-espresso hover:bg-surface-subtle"
            >
              <Minus className="h-3.5 w-3.5" strokeWidth={2} />
            </button>
            <span className="price w-8 text-center text-sm text-espresso">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(20, q + 1))}
              aria-label="Increase quantity"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-espresso hover:bg-surface-subtle"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={2} />
            </button>
          </div>

          <button
            type="button"
            disabled={!isValid}
            onClick={() => {
              onConfirm(
                item,
                selectedIds,
                modifierSummary,
                unitPricePaise,
                quantity,
                notes
              );
              onClose();
            }}
            className="cafe-primary flex-1 rounded-full text-sm"
          >
            <span>Add to Order</span>
            <span className="price">— {formatINR(totalPaise)}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

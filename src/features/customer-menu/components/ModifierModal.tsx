import { useEffect, useState } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import type { SelectedModifier } from '@/features/ordering';
import type { MenuItem, ModifierGroup, ModifierOption } from '@/shared/types/pos';
import { formatINR } from '@/shared/utils/currency';

interface ModifierModalProps {
  item: MenuItem | null;
  onClose: () => void;
  onConfirm: (
    item: MenuItem,
    modifiers: SelectedModifier[],
    quantity: number,
    note: string
  ) => void;
}

function getDefaultSelections(item: MenuItem): Record<string, string[]> {
  const initial: Record<string, string[]> = {};
  for (const group of item.modifiers) {
    if (group.required && group.options.length > 0) {
      const firstAvailable = group.options.find((opt) => opt.isAvailable) ?? group.options[0];
      if (firstAvailable) {
        initial[group.id] = [firstAvailable.id];
      }
    } else {
      initial[group.id] = [];
    }
  }
  return initial;
}

export function ModifierModal({ item, onClose, onConfirm }: ModifierModalProps) {
  const [selections, setSelections] = useState<Record<string, string[]>>({});
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (item) {
      setSelections(getDefaultSelections(item));
      setQuantity(1);
      setNote('');
    }
  }, [item]);

  if (!item) return null;

  const toggleOption = (group: ModifierGroup, option: ModifierOption) => {
    if (!option.isAvailable) return;

    setSelections((prev) => {
      const current = prev[group.id] ?? [];
      if (group.maxSelect === 1) {
        return { ...prev, [group.id]: [option.id] };
      }
      if (current.includes(option.id)) {
        return { ...prev, [group.id]: current.filter((id) => id !== option.id) };
      }
      if (current.length >= group.maxSelect) {
        return prev;
      }
      return { ...prev, [group.id]: [...current, option.id] };
    });
  };

  const selectedModifiers: SelectedModifier[] = item.modifiers.flatMap((group) => {
    const chosenIds = selections[group.id] ?? [];
    return group.options
      .filter((opt) => chosenIds.includes(opt.id))
      .map((opt) => ({
        groupId: group.id,
        groupName: group.name,
        optionId: opt.id,
        optionLabel: opt.label,
        priceDeltaPaise: opt.priceDeltaPaise,
      }));
  });

  const deltaPaise = selectedModifiers.reduce((sum, mod) => sum + mod.priceDeltaPaise, 0);
  const lineTotalPaise = (item.pricePaise + deltaPaise) * quantity;

  const handleConfirm = () => {
    onConfirm(item, selectedModifiers, quantity, note);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4"
      style={{ backgroundColor: 'var(--color-scrim)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modifier-modal-title"
    >
      <div className="cafe-card flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-t-[20px] rounded-b-none sm:rounded-panel">
        <div className="flex items-start justify-between gap-4 border-b border-border-subtle px-6 py-4">
          <div>
            <h2 id="modifier-modal-title" className="text-xl font-bold text-espresso">
              {item.name}
            </h2>
            <p className="mt-0.5 text-xs text-ink-secondary">{item.description}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close customization modal"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-control border border-border-subtle text-ink-secondary hover:bg-surface-subtle"
          >
            <X className="h-5 w-5" strokeWidth={1.75} />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          {item.modifiers.map((group) => {
            const chosenIds = selections[group.id] ?? [];
            return (
              <fieldset key={group.id} className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <legend className="text-sm font-bold text-espresso">{group.name}</legend>
                  <span className="text-xs font-medium text-ink-muted">
                    {group.required ? 'Required' : `Optional · up to ${group.maxSelect}`}
                  </span>
                </div>

                <div className="space-y-2">
                  {group.options.map((option) => {
                    const isSelected = chosenIds.includes(option.id);
                    return (
                      <button
                        key={option.id}
                        type="button"
                        disabled={!option.isAvailable}
                        onClick={() => toggleOption(group, option)}
                        className={`flex min-h-11 w-full items-center justify-between rounded-control border px-3.5 py-2 text-left text-sm transition-colors ${
                          isSelected
                            ? 'border-primary-border bg-primary-soft font-semibold text-primary'
                            : 'border-border-subtle bg-surface text-ink-primary hover:bg-surface-subtle'
                        }`}
                      >
                        <span>{option.label}</span>
                        <span className="price text-xs">
                          {option.priceDeltaPaise > 0
                            ? `+${formatINR(option.priceDeltaPaise)}`
                            : 'Included'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            );
          })}

          <div>
            <label htmlFor="item-note" className="block text-sm font-bold text-espresso">
              Kitchen / Barista Note (optional)
            </label>
            <input
              id="item-note"
              type="text"
              maxLength={140}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Extra hot, less ice, no cinnamon"
              className="mt-1.5 min-h-11 w-full rounded-control border border-control-border bg-surface px-3.5 text-sm text-ink-primary placeholder:text-ink-muted"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle bg-surface-subtle px-6 py-4">
          <div className="inline-flex items-center gap-1 rounded-control border border-border-default bg-surface p-0.5">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Decrease item quantity"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-ink-primary hover:bg-surface-subtle"
            >
              <Minus className="h-4 w-4" strokeWidth={1.75} />
            </button>
            <span className="price min-w-8 text-center text-sm text-espresso">{quantity}</span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(20, q + 1))}
              aria-label="Increase item quantity"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-ink-primary hover:bg-surface-subtle"
            >
              <Plus className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>

          <button type="button" onClick={handleConfirm} className="cafe-primary flex-1">
            Add · {formatINR(lineTotalPaise)}
          </button>
        </div>
      </div>
    </div>
  );
}

export interface SplitShare {
  id: string;
  label: string;
  amountPaise: number;
}

export interface SplitBillLineItem {
  id: string;
  name: string;
  lineSubtotalPaise: number;
}

export interface CustomSplitValidation {
  isValid: boolean;
  allocatedPaise: number;
  remainingPaise: number;
  error: string | null;
}

/**
 * Splits an integer-paise total equally across `peopleCount` shares.
 * Allocates any 1-paise remainder deterministically to the first `remainder` people
 * so the sum of all shares always equals `totalPaise`.
 */
export function splitEqually(
  totalPaise: number,
  peopleCount: number,
  labels?: string[]
): SplitShare[] {
  const safeTotal = Math.max(0, Math.round(totalPaise));
  const safeCount = Math.max(1, Math.min(12, Math.floor(peopleCount)));
  const basePaise = Math.floor(safeTotal / safeCount);
  const remainder = safeTotal % safeCount;

  return Array.from({ length: safeCount }, (_, index) => ({
    id: `share-${index + 1}`,
    label: labels?.[index]?.trim() || `Guest ${index + 1}`,
    amountPaise: basePaise + (index < remainder ? 1 : 0),
  }));
}

/**
 * Splits a bill by assigning each line item to a guest index, then distributing
 * total tax proportionally with deterministic 1-paise remainder allocation.
 */
export function splitByItems(
  items: SplitBillLineItem[],
  assignments: Record<string, number>,
  totalPaise: number,
  labels: string[]
): SplitShare[] {
  const safeTotal = Math.max(0, Math.round(totalPaise));
  const safeLabels = labels.length > 0 ? labels : ['Guest 1', 'Guest 2'];
  const personSubtotals = safeLabels.map(() => 0);

  for (const item of items) {
    const rawIndex = assignments[item.id] ?? 0;
    const personIndex = rawIndex >= 0 && rawIndex < safeLabels.length ? rawIndex : 0;
    personSubtotals[personIndex] += Math.max(0, Math.round(item.lineSubtotalPaise));
  }

  const subtotalSum = personSubtotals.reduce((sum, val) => sum + val, 0);
  if (subtotalSum <= 0) {
    return splitEqually(safeTotal, safeLabels.length, safeLabels);
  }

  const rawShares = personSubtotals.map((sub) => Math.floor((safeTotal * sub) / subtotalSum));
  let allocated = rawShares.reduce((sum, val) => sum + val, 0);
  let remainder = safeTotal - allocated;

  let cursor = 0;
  while (remainder > 0 && rawShares.length > 0) {
    if (personSubtotals[cursor] > 0 || allocated === 0) {
      rawShares[cursor] += 1;
      remainder -= 1;
      allocated += 1;
    }
    cursor = (cursor + 1) % rawShares.length;
  }

  return safeLabels.map((label, index) => ({
    id: `share-${index + 1}`,
    label: label.trim() || `Guest ${index + 1}`,
    amountPaise: rawShares[index] ?? 0,
  }));
}

/**
 * Validates custom-entered paise shares against the bill's grand total.
 */
export function validateCustomSplit(
  totalPaise: number,
  shares: Array<{ label: string; amountPaise: number }>
): CustomSplitValidation {
  const safeTotal = Math.max(0, Math.round(totalPaise));
  const hasNegative = shares.some((share) => !Number.isFinite(share.amountPaise) || share.amountPaise < 0);

  if (hasNegative) {
    return {
      isValid: false,
      allocatedPaise: 0,
      remainingPaise: safeTotal,
      error: 'Amounts must be zero or positive.',
    };
  }

  const allocatedPaise = shares.reduce((sum, share) => sum + Math.round(share.amountPaise), 0);
  const remainingPaise = safeTotal - allocatedPaise;

  if (remainingPaise !== 0) {
    return {
      isValid: false,
      allocatedPaise,
      remainingPaise,
      error:
        remainingPaise > 0
          ? 'Allocated shares are less than the grand total.'
          : 'Allocated shares exceed the grand total.',
    };
  }

  return {
    isValid: true,
    allocatedPaise,
    remainingPaise: 0,
    error: null,
  };
}

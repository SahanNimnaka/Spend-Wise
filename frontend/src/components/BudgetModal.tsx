import { useRef, useState } from "react";
import { Plus } from "lucide-react";

import { getApiErrorMessage } from "../api/client";
import { createBudget, updateBudget } from "../services/budgets";
import type { Budget, Period } from "../types/api";
import { formatPeriodLabel, normalizeAmountInput } from "../utils/format";

type BudgetModalProps = {
  budget: Budget | null;
  initialCategory: string;
  categoryOptions: string[];
  period: Period;
  onClose: () => void;
  onSaved: (message: string) => void;
};

export function BudgetModal({
  budget,
  initialCategory,
  categoryOptions,
  period,
  onClose,
  onSaved,
}: BudgetModalProps) {
  const [category, setCategory] = useState(initialCategory);
  const [limit, setLimit] = useState(budget?.limit ?? "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const submittingRef = useRef(false);

  const isEditing = budget !== null;
  const periodLabel = formatPeriodLabel(period);

  function handleClose(): void {
    if (!submittingRef.current) {
      onClose();
    }
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault();

    if (submittingRef.current) {
      return;
    }

    const normalizedLimit = normalizeAmountInput(limit);

    if (normalizedLimit === null) {
      setFormError(
        "Enter a valid limit greater than zero with up to 2 decimal places.",
      );
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    setFormError(null);

    try {
      if (budget !== null) {
        await updateBudget(budget.id, { category, limit: normalizedLimit });
      } else {
        await createBudget({
          category,
          limit: normalizedLimit,
          month: period.month,
          year: period.year,
        });
      }

      onSaved(isEditing ? "Budget updated." : "Budget added.");
    } catch (error) {
      setFormError(getApiErrorMessage(error));
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={handleClose}>
      <section
        className="transaction-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="budget-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <h2 id="budget-modal-title">
              {isEditing ? "Edit budget" : "Add budget"}
            </h2>
            <p>Set a spending limit for {periodLabel}.</p>
          </div>
          <button
            type="button"
            className="icon-button"
            aria-label="Close"
            onClick={handleClose}
            disabled={isSubmitting}
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} aria-busy={isSubmitting}>
          <label className="form-label" htmlFor="budget-category">
            Category
          </label>
          <select
            id="budget-category"
            className="form-input"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            disabled={isSubmitting}
          >
            {categoryOptions.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>

          <label className="form-label" htmlFor="budget-limit">
            Monthly limit (Rs.)
          </label>
          <input
            id="budget-limit"
            className="form-input"
            type="number"
            min="0.01"
            step="0.01"
            placeholder="0.00"
            value={limit}
            onChange={(event) => setLimit(event.target.value)}
            required
            disabled={isSubmitting}
          />

          {formError !== null && (
            <p className="form-error" role="alert">
              {formError}
            </p>
          )}

          <button
            className="primary-button submit-button"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              "Saving…"
            ) : (
              <>
                {!isEditing && <Plus size={18} />}
                {isEditing ? "Save changes" : "Save budget"}
              </>
            )}
          </button>
        </form>
      </section>
    </div>
  );
}

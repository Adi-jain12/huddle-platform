"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { MapPin, X } from "lucide-react";
import type { ActivityCategory } from "@/types/activity";
import {
  emptyActivityFilters,
  type ActivityFilters,
} from "@/hooks/use-explore-activities";
import ExploreDatePicker from "@/components/explore/explore-date-picker";

interface FiltersDialogProps {
  initialFilters: ActivityFilters;
  categories: ActivityCategory[];
  onApply: (filters: ActivityFilters) => void;
  onClose: () => void;
}

export default function FiltersDialog({
  initialFilters,
  categories,
  onApply,
  onClose,
}: FiltersDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState<ActivityFilters>(() => ({
    ...initialFilters,
    categories: [...initialFilters.categories],
  }));

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  function toggleCategory(categorySlug: string) {
    setDraft((current) => ({
      ...current,
      categories: current.categories.includes(categorySlug)
        ? current.categories.filter((selected) => selected !== categorySlug)
        : [...current.categories, categorySlug],
    }));
  }

  function submitFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onApply(draft);
    onClose();
  }

  function resetFilters() {
    const reset = {
      ...emptyActivityFilters,
      location: initialFilters.location,
    };
    setDraft(reset);
    onApply(reset);
  }

  return (
    <dialog
      aria-labelledby="filters-title"
      className="filters-dialog ui-modal"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      ref={dialogRef}
    >
      <form className="filters-form" onSubmit={submitFilters}>
        <header className="filters-dialog-header">
          <div>
            <h2 className="type-display" id="filters-title">Filters</h2>
          </div>
          <button
            aria-label="Close filters"
            className="icon-button"
            onClick={onClose}
            type="button"
          >
            <X aria-hidden="true" size={20} strokeWidth={1.7} />
          </button>
        </header>

        <div className="filters-body">
          <section className="filter-section">
            <h3>Location</h3>
            <label className="filter-location-field">
              <span className="sr-only">City or destination</span>
              <MapPin aria-hidden="true" size={20} strokeWidth={1.5} />
              <input
                className="ui-input"
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    location: event.target.value,
                  }))
                }
                placeholder="City or destination"
                value={draft.location}
              />
            </label>
          </section>

          <fieldset className="filter-section">
            <legend>Activity category</legend>
            <div className="category-options">
              {categories.map((category) => (
                <label className="filter-check" key={category.slug}>
                  <input
                    checked={draft.categories.includes(category.slug)}
                    onChange={() => toggleCategory(category.slug)}
                    type="checkbox"
                  />
                  <span>{category.name}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="filter-section">
            <legend>Date</legend>
            <ExploreDatePicker
              className="filter-date-trigger"
              onChange={(date) =>
                setDraft((current) => ({ ...current, date }))
              }
              value={draft.date}
            />
          </fieldset>

          <fieldset className="filter-section">
            <legend>Group size</legend>
            <div className="filter-choice-grid">
              {[
                ["any", "Any group"],
                ["small", "Small group"],
                ["medium", "Medium group"],
                ["large", "Large group"],
              ].map(([value, label]) => (
                <label className="filter-radio" key={value}>
                  <input
                    checked={draft.groupSize === value}
                    name="filter-group-size"
                    onChange={() =>
                      setDraft((current) => ({
                        ...current,
                        groupSize: value as ActivityFilters["groupSize"],
                      }))
                    }
                    type="radio"
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <section className="filter-section availability-section">
            <h3>Availability</h3>
            <label className="filter-check">
              <input
                checked={draft.onlyAvailable}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    onlyAvailable: event.target.checked,
                  }))
                }
                type="checkbox"
              />
              <span>Activities with available spots</span>
            </label>
          </section>

        </div>

        <footer className="filters-dialog-footer">
          <button
            className="filters-reset ui-button ui-button-secondary"
            onClick={resetFilters}
            type="button"
          >
            Reset
          </button>
          <button
            className="filters-apply ui-button ui-button-primary ui-button-standard"
            type="submit"
          >
            Apply filters
          </button>
        </footer>
      </form>
    </dialog>
  );
}

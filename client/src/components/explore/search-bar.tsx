"use client";

import { CalendarDays, MapPin, Search, UsersRound } from "lucide-react";
import type { SearchCriteria, SearchDate } from "@/hooks/use-explore-activities";
import type { ActivityCategory } from "@/types/activity";

interface SearchBarProps {
  value: SearchCriteria;
  categories: ActivityCategory[];
  onChange: (value: SearchCriteria) => void;
  onSearch: () => void;
}

export default function SearchBar({
  value,
  categories,
  onChange,
  onSearch,
}: SearchBarProps) {
  function update<K extends keyof SearchCriteria>(
    key: K,
    nextValue: SearchCriteria[K],
  ) {
    onChange({ ...value, [key]: nextValue });
  }

  return (
    <form
      className="explore-search"
      onSubmit={(event) => {
        event.preventDefault();
        onSearch();
      }}
    >
      <label className="search-field search-location">
        <MapPin aria-hidden="true" size={20} strokeWidth={1.5} />
        <span className="search-field-copy">
          <span className="search-field-label">Location</span>
          <input
            className="ui-input"
            aria-label="Search by location"
            list="huddle-destinations"
            onChange={(event) => update("location", event.target.value)}
            placeholder="City"
            value={value.location}
          />
        </span>
      </label>

      <label className="search-field">
        <CalendarDays aria-hidden="true" size={20} strokeWidth={1.5} />
        <span className="search-field-copy">
          <span className="search-field-label">Date</span>
          <select
            className="ui-select"
            aria-label="Filter by date"
            onChange={(event) =>
              update("date", event.target.value as SearchDate)
            }
            value={value.date}
          >
            <option value="any">Any date</option>
            <option value="today">Today</option>
            <option value="weekend">This weekend</option>
            {value.date === "custom" && (
              <option disabled value="custom">
                Custom date range
              </option>
            )}
          </select>
        </span>
      </label>

      <label className="search-field search-category">
        <UsersRound aria-hidden="true" size={20} strokeWidth={1.5} />
        <span className="search-field-copy">
          <span className="search-field-label">Activity</span>
          <select
            className="ui-select"
            aria-label="Filter by activity category"
            onChange={(event) => update("category", event.target.value)}
            value={value.category}
          >
            <option value="all">All activities</option>
            {value.category === "multiple" && (
              <option disabled value="multiple">
                Multiple categories selected
              </option>
            )}
            {categories.map((category) => (
              <option key={category.slug} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>
        </span>
      </label>

      <button className="search-submit ui-button ui-button-primary" type="submit">
        <Search aria-hidden="true" size={20} strokeWidth={1.7} />
        <span>Search</span>
      </button>
    </form>
  );
}

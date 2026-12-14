"use client";

import { Search } from "lucide-react";
import Select from "react-select";
import type { SearchCriteria } from "@/hooks/use-explore-activities";
import type { ActivityCategory } from "@/types/activity";
import ExploreDatePicker from "@/components/explore/explore-date-picker";

interface CategoryOption {
  value: string;
  label: string;
  isDisabled?: boolean;
}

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

  const categoryOptions: CategoryOption[] = [
    { value: "all", label: "All activities" },
    ...categories.map((category) => ({
      value: category.slug,
      label: category.name,
    })),
    ...(value.category === "multiple"
      ? [
          {
            value: "multiple",
            label: "Multiple categories selected",
            isDisabled: true,
          },
        ]
      : []),
  ];
  const selectedCategory =
    categoryOptions.find((option) => option.value === value.category) ??
    categoryOptions[0];

  return (
    <form
      className="explore-search"
      onSubmit={(event) => {
        event.preventDefault();
        onSearch();
      }}
    >
      <div className="search-field search-activity">
        <span className="search-field-copy">
          <label className="search-field-label" htmlFor="explore-activity">
            What&apos;s your vibe?
          </label>
          <Select<CategoryOption, false>
            aria-label="Filter by activity category"
            className="explore-select"
            classNamePrefix="explore-select"
            inputId="explore-activity"
            instanceId="explore-activity"
            isClearable={false}
            isMulti={false}
            isSearchable={false}
            onChange={(option) =>
              update("category", option?.value ?? "all")
            }
            options={categoryOptions}
            value={selectedCategory}
          />
        </span>
      </div>

      <label className="search-field search-location">
        <span className="search-field-copy">
          <span className="search-field-label">Where to?</span>
          <input
            aria-label="Search by location"
            onChange={(event) => update("location", event.target.value)}
            placeholder="Enter a city or location"
            value={value.location}
          />
        </span>
      </label>

      <div className="search-field search-date">
        <span className="search-field-copy">
          <span className="search-field-label">When works?</span>
          <ExploreDatePicker
            className="search-date-trigger"
            onChange={(date) => update("date", date)}
            value={value.date}
          />
        </span>
      </div>

      <button
        className="search-submit"
        type="submit"
      >
        <Search aria-hidden="true" size={20} strokeWidth={2} />
        <span>Search</span>
      </button>
    </form>
  );
}

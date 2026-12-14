"use client";

import { useState } from "react";
import * as Popover from "@radix-ui/react-popover";
import { DayPicker } from "react-day-picker";

interface ExploreDatePickerProps {
  value: string;
  placeholder?: string;
  className: string;
  onChange: (value: string) => void;
}

function parseDate(value: string) {
  if (!value) return undefined;
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function formatDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDateLabel(value: string) {
  const date = parseDate(value);
  if (!date) return "";
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export default function ExploreDatePicker({
  value,
  placeholder = "Select a date",
  className,
  onChange,
}: ExploreDatePickerProps) {
  const [open, setOpen] = useState(false);

  function selectDate(date: Date | undefined) {
    onChange(date ? formatDateKey(date) : "");
    setOpen(false);
  }

  return (
    <Popover.Root onOpenChange={setOpen} open={open}>
      <Popover.Trigger asChild>
        <button
          aria-label={value ? `Selected date: ${formatDateLabel(value)}` : placeholder}
          className={className}
          type="button"
        >
          <span>{value ? formatDateLabel(value) : placeholder}</span>
        </button>
      </Popover.Trigger>
      <Popover.Content
        align="start"
        aria-label="Choose a date"
        className="explore-date-popover"
        collisionPadding={12}
        side="bottom"
        sideOffset={8}
      >
        <Popover.Title className="sr-only">Choose a date</Popover.Title>
        <DayPicker
          autoFocus
          defaultMonth={parseDate(value)}
          mode="single"
          onSelect={selectDate}
          selected={parseDate(value)}
          disabled={{ before: new Date() }}
        />
      </Popover.Content>
    </Popover.Root>
  );
}

"use client";

// components/blog/FilterChip.tsx
//
// Dropdown filter chip with multi-select ("Caso de Utilização",
// "Área de Interesse", "Autor"). Built on Radix Popover for focus handling
// and keyboard support.

import * as Popover from "@radix-ui/react-popover";
import { Check, ChevronDown } from "lucide-react";

interface FilterChipProps {
  label: string;
  options: string[];
  selected: string[];
  onChange: (values: string[]) => void;
}

export default function FilterChip({ label, options, selected, onChange }: FilterChipProps) {
  const active = selected.length > 0;

  function toggle(option: string) {
    onChange(
      selected.includes(option) ? selected.filter((v) => v !== option) : [...selected, option]
    );
  }

  return (
    <Popover.Root>
      <Popover.Trigger
        className={`inline-flex h-9 items-center gap-1.5 rounded-[10px] border px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-dark ${
          active
            ? "border-alos-brown bg-alos-yellow text-alos-brown"
            : "border-primary-dark text-primary-dark hover:bg-cream"
        }`}
      >
        {label}
        {active && <span>({selected.length})</span>}
        <ChevronDown aria-hidden="true" className="size-4" />
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={8}
          className="z-50 min-w-56 rounded-xl border border-border bg-cream-light p-1.5 shadow-lg"
        >
          <ul role="listbox" aria-label={label} aria-multiselectable="true">
            {options.map((option) => {
              const checked = selected.includes(option);
              return (
                <li key={option}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={checked}
                    onClick={() => toggle(option)}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm text-primary-dark hover:bg-cream focus-visible:bg-cream focus-visible:outline-none"
                  >
                    <span
                      aria-hidden="true"
                      className={`flex size-4 shrink-0 items-center justify-center rounded border ${
                        checked ? "border-alos-brown bg-alos-brown text-white" : "border-primary-dark/40"
                      }`}
                    >
                      {checked && <Check className="size-3" />}
                    </span>
                    {option}
                  </button>
                </li>
              );
            })}
          </ul>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

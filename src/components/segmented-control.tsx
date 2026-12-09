import { useId } from "react";

export type SegmentedOption<Value extends string | number> = {
  value: Value;
  label: string;
};

type SegmentedControlProps<Value extends string | number> = {
  labelledBy: string;
  options: readonly SegmentedOption<Value>[];
  value: Value;
  onChange: (value: Value) => void;
};

export function SegmentedControl<Value extends string | number>({
  labelledBy,
  options,
  value,
  onChange,
}: SegmentedControlProps<Value>) {
  const groupName = useId();

  return (
    <div
      role="radiogroup"
      aria-labelledby={labelledBy}
      className="flex flex-none rounded-segment bg-ink/5 p-0.75"
    >
      {options.map((option) => (
        <label key={option.value} className="cursor-pointer">
          <input
            type="radio"
            name={groupName}
            value={option.value}
            checked={option.value === value}
            onChange={() => onChange(option.value)}
            className="peer sr-only"
          />
          <span className="block rounded-segment-item px-2.75 py-1.25 text-small font-medium whitespace-nowrap text-ink-2 peer-checked:bg-surface peer-checked:text-ink peer-checked:shadow-sm peer-focus-visible:outline-2 peer-focus-visible:outline-accent">
            {option.label}
          </span>
        </label>
      ))}
    </div>
  );
}

import * as Toggle from "@radix-ui/react-toggle-group";
import { clsx } from "clsx";

export type Option = {
  value: string;
  label: string;
  hint?: string;
  color?: string;
};
type Props = {
  label: string;
  options: Option[];
  value: string;
  onChange: (value: string) => void;
  grid?: boolean;
};
export function Choice({ label, options, value, onChange, grid }: Props) {
  return (
    <Toggle.Root
      type="single"
      className={grid ? "character-grid" : "filter-row"}
      aria-label={label}
      value={value}
      onValueChange={(next) => {
        if (next) onChange(next);
      }}
    >
      {options.map((o) => (
        <Toggle.Item
          key={o.value}
          value={o.value}
          className={clsx(
            grid ? "character-button" : "toggle-chip",
            value === o.value && "is-active",
          )}
        >
          {o.color && (
            <i className="chip-swatch" style={{ background: o.color }} />
          )}
          {o.label}
          {o.hint && <small>{o.hint}</small>}
        </Toggle.Item>
      ))}
    </Toggle.Root>
  );
}

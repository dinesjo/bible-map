import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

const styles = cva("button", {
  variants: {
    variant: {
      primary: "button-primary",
      outline: "button-outline",
      ghost: "button-ghost",
      link: "button-link",
      passage: "button-passage",
    },
    size: { default: null, compact: "button-compact", icon: "button-icon" },
  },
  defaultVariants: { variant: "primary", size: "default" },
});
type ButtonProps = ComponentProps<"button"> &
  VariantProps<typeof styles> & { asChild?: boolean };
export function Button({
  asChild,
  variant,
  size,
  className,
  type,
  ...props
}: ButtonProps) {
  const Element = asChild ? Slot : "button";
  return (
    <Element
      type={asChild ? undefined : (type ?? "button")}
      className={styles({ variant, size, className })}
      {...props}
    />
  );
}

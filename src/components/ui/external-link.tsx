import { useLocale } from "../mount";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "./button";

export function External({
  href,
  children,
  inline = false,
}: {
  href: string;
  children: ReactNode;
  inline?: boolean;
}) {
  const { t } = useLocale();
  const link = (
    <a
      className={inline ? "external-inline" : undefined}
      href={href}
      target="_blank"
      rel="noreferrer"
    >
      {children}
      <ArrowUpRight size={14} aria-hidden="true" />
      <span className="sr-only">
        {" "}
        {t("(opens in a new tab)", "(öppnas i en ny flik)")}
      </span>
    </a>
  );
  return inline ? (
    link
  ) : (
    <Button asChild variant="outline" size="compact">
      {link}
    </Button>
  );
}

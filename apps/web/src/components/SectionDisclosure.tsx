"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

export function SectionDisclosure({
  title,
  children,
  defaultOpen = false,
  className = "",
  onOpen,
  mountOnOpen = false,
}: {
  readonly title: string;
  readonly children: ReactNode;
  readonly defaultOpen?: boolean;
  readonly className?: string;
  readonly onOpen?: () => void;
  readonly mountOnOpen?: boolean;
}) {
  const [hasOpened, setHasOpened] = useState(defaultOpen);
  return (
    <details
      className={`section-disclosure ${className}`}
      open={defaultOpen || undefined}
      onToggle={(event) => {
        if (event.currentTarget.open) {
          if (mountOnOpen) setHasOpened(true);
          onOpen?.();
        }
      }}
    >
      <summary role="button">
        <span>{title}</span>
        <ChevronDown aria-hidden="true" size={18} />
      </summary>
      {!mountOnOpen || hasOpened ? <div className="disclosure-content">{children}</div> : null}
    </details>
  );
}

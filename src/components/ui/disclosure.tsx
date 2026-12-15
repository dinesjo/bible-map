import { ChevronDown } from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";

type SavedDisclosure = { group: string; open: boolean };
const Memory = createContext<Map<string, SavedDisclosure> | null>(null);

// The reader keys this scope by place. Radix can unmount inactive tab panels
// without keeping hundreds of hidden passage links in the document.
export function DisclosureScope({ children }: { children: ReactNode }) {
  const [memory] = useState(() => new Map<string, SavedDisclosure>());
  return <Memory.Provider value={memory}>{children}</Memory.Provider>;
}

type DetailsProps = Omit<ComponentProps<"details">, "open" | "ref"> & {
  memoryKey: string;
  group?: string;
  initiallyOpen?: boolean;
};

export function Details({
  memoryKey,
  group = "",
  initiallyOpen = false,
  ...props
}: DetailsProps) {
  const memory = useContext(Memory);
  // Restore before the controller measures scroll height. Native toggles need
  // no rerender. React calls the ref cleanup when this group leaves the tab.
  const restore = useCallback(
    (node: HTMLDetailsElement | null) => {
      if (!node) return;
      const saved = memory?.get(memoryKey);
      node.open = saved?.group === group ? saved.open : initiallyOpen;
      return () => {
        memory?.set(memoryKey, { group, open: node.open });
      };
    },
    [memory, memoryKey, group, initiallyOpen],
  );
  return <details {...props} ref={restore} />;
}

export function Disclosure({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <Details memoryKey={title} className="detail-section source-disclosure">
      <summary>
        {title}
        <ChevronDown size={18} className="disclosure-icon" />
      </summary>
      {children}
    </Details>
  );
}

import { cn } from "@/lib/cn";

export function SectionTitle({
  as: Tag = "h1",
  className,
  children,
}: {
  as?: "h1" | "h2";
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Tag className={cn("flex items-center gap-3 font-display font-bold text-wine-800", className)}>
      <span className="h-6 w-1 shrink-0 rounded-full bg-wine-700" aria-hidden="true" />
      {children}
    </Tag>
  );
}

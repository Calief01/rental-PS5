import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

const STATUS_STYLES: Record<string, string> = {
  available: "bg-emerald-500/15 text-emerald-400",
  rented: "bg-primary/15 text-primary",
  maintenance: "bg-amber-500/15 text-amber-400",
  active: "bg-primary/15 text-primary",
  returned: "bg-muted text-muted-foreground",
  overdue: "bg-destructive/15 text-destructive",
  excellent: "bg-emerald-500/15 text-emerald-400",
  good: "bg-sky-500/15 text-sky-400",
  fair: "bg-amber-500/15 text-amber-400",
  poor: "bg-destructive/15 text-destructive",
}

export function StatusBadge({ value }: { value: string }) {
  return (
    <Badge
      variant="ghost"
      className={cn("capitalize", STATUS_STYLES[value] ?? "bg-muted")}
    >
      {value}
    </Badge>
  )
}

import { Card } from "@/components/ui/card"
import type { Console } from "@/lib/db/schema"
import type { RentalWithConsole } from "@/app/actions/rentals"
import { Gamepad2, CalendarCheck, Wrench, DollarSign } from "lucide-react"

export function StatsCards({
  consoles,
  rentals,
}: {
  consoles: Console[]
  rentals: RentalWithConsole[]
}) {
  const available = consoles.filter((c) => c.status === "available").length
  const activeRentals = rentals.filter(
    (r) => r.rental.status === "active" || r.rental.status === "overdue",
  ).length
  const maintenance = consoles.filter((c) => c.status === "maintenance").length
  const revenue = rentals.reduce(
    (sum, r) => sum + Number(r.rental.totalPrice),
    0,
  )

  const stats = [
    {
      label: "Available Consoles",
      value: `${available} / ${consoles.length}`,
      icon: Gamepad2,
      tint: "text-emerald-400",
    },
    {
      label: "Active Rentals",
      value: activeRentals,
      icon: CalendarCheck,
      tint: "text-primary",
    },
    {
      label: "In Maintenance",
      value: maintenance,
      icon: Wrench,
      tint: "text-amber-400",
    },
    {
      label: "Total Revenue",
      value: `$${revenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      icon: DollarSign,
      tint: "text-sky-400",
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((s) => (
        <Card key={s.label} className="flex flex-row items-center gap-4 p-5">
          <div className="flex size-11 items-center justify-center rounded-lg bg-muted">
            <s.icon className={`size-5 ${s.tint}`} aria-hidden="true" />
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-2xl font-semibold leading-none tabular-nums">
              {s.value}
            </span>
            <span className="text-sm text-muted-foreground">{s.label}</span>
          </div>
        </Card>
      ))}
    </div>
  )
}

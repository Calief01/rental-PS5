import { Gamepad2 } from "lucide-react"

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import { StatsCards } from "@/components/stats-cards"
import { ConsolesTable } from "@/components/consoles-table"
import { RentalsTable } from "@/components/rentals-table"
import { getConsoles } from "@/app/actions/consoles"
import { getRentals } from "@/app/actions/rentals"

export const dynamic = "force-dynamic"

export default async function Page() {
  const [consoles, rentals] = await Promise.all([getConsoles(), getRentals()])

  return (
    <main className="mx-auto min-h-screen w-full max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
      <header className="mb-8 flex items-center gap-3">
        <div className="flex size-11 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <Gamepad2 className="size-6" aria-hidden="true" />
        </div>
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight text-balance">
            PlayStation Rental Manager
          </h1>
          <p className="text-sm text-muted-foreground">
            Track your PS5 inventory and rental bookings in one place.
          </p>
        </div>
      </header>

      <div className="mb-8">
        <StatsCards consoles={consoles} rentals={rentals} />
      </div>

      <Tabs defaultValue="rentals">
        <TabsList>
          <TabsTrigger value="rentals">Rentals</TabsTrigger>
          <TabsTrigger value="consoles">Consoles</TabsTrigger>
        </TabsList>
        <TabsContent value="rentals" className="mt-4">
          <RentalsTable rentals={rentals} consoles={consoles} />
        </TabsContent>
        <TabsContent value="consoles" className="mt-4">
          <ConsolesTable consoles={consoles} />
        </TabsContent>
      </Tabs>
    </main>
  )
}

"use client"

import { Pencil, Plus, Trash2, CalendarClock } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { StatusBadge } from "@/components/status-badge"
import { RentalFormDialog } from "@/components/rental-form-dialog"
import { DeleteDialog } from "@/components/delete-dialog"
import { deleteRental, type RentalWithConsole } from "@/app/actions/rentals"
import type { Console } from "@/lib/db/schema"

function formatDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

export function RentalsTable({
  rentals,
  consoles,
}: {
  rentals: RentalWithConsole[]
  consoles: Console[]
}) {
  return (
    <Card className="p-0">
      <div className="flex items-center justify-between gap-4 p-4">
        <div>
          <h2 className="font-heading text-base font-medium">Rentals</h2>
          <p className="text-sm text-muted-foreground">
            {rentals.length} {rentals.length === 1 ? "booking" : "bookings"}
          </p>
        </div>
        <RentalFormDialog
          consoles={consoles}
          trigger={
            <Button disabled={consoles.length === 0}>
              <Plus />
              New rental
            </Button>
          }
        />
      </div>

      {rentals.length === 0 ? (
        <EmptyState hasConsoles={consoles.length > 0} />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Customer</TableHead>
              <TableHead>Console</TableHead>
              <TableHead>Period</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Total</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rentals.map(({ rental, console: c }) => (
              <TableRow key={rental.id}>
                <TableCell>
                  <div className="font-medium">{rental.customerName}</div>
                  {rental.customerPhone && (
                    <div className="text-xs text-muted-foreground">
                      {rental.customerPhone}
                    </div>
                  )}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {c?.name ?? "—"}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {formatDate(rental.startDate)} – {formatDate(rental.endDate)}
                </TableCell>
                <TableCell>
                  <StatusBadge value={rental.status} />
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  ${Number(rental.totalPrice).toFixed(2)}
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-1">
                    <RentalFormDialog
                      rental={rental}
                      consoles={consoles}
                      trigger={
                        <Button variant="ghost" size="icon-sm">
                          <Pencil />
                          <span className="sr-only">Edit</span>
                        </Button>
                      }
                    />
                    <DeleteDialog
                      title="Delete rental?"
                      description={`This removes the rental for ${rental.customerName}.`}
                      onConfirm={() => deleteRental(rental.id)}
                      trigger={
                        <Button variant="ghost" size="icon-sm">
                          <Trash2 className="text-destructive" />
                          <span className="sr-only">Delete</span>
                        </Button>
                      }
                    />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </Card>
  )
}

function EmptyState({ hasConsoles }: { hasConsoles: boolean }) {
  return (
    <div className="flex flex-col items-center gap-3 px-4 py-14 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-muted">
        <CalendarClock
          className="size-6 text-muted-foreground"
          aria-hidden="true"
        />
      </div>
      <div>
        <p className="font-medium">No rentals yet</p>
        <p className="text-sm text-muted-foreground">
          {hasConsoles
            ? "Create a rental to book a console out."
            : "Add a console first, then create a rental."}
        </p>
      </div>
    </div>
  )
}

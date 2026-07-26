"use client"

import { Pencil, Plus, Trash2, Gamepad2 } from "lucide-react"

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
import { ConsoleFormDialog } from "@/components/console-form-dialog"
import { DeleteDialog } from "@/components/delete-dialog"
import { deleteConsole } from "@/app/actions/consoles"
import type { Console } from "@/lib/db/schema"

export function ConsolesTable({ consoles }: { consoles: Console[] }) {
  return (
    <Card className="p-0">
      <div className="flex items-center justify-between gap-4 p-4">
        <div>
          <h2 className="font-heading text-base font-medium">PS5 Inventory</h2>
          <p className="text-sm text-muted-foreground">
            {consoles.length} {consoles.length === 1 ? "unit" : "units"} tracked
          </p>
        </div>
        <ConsoleFormDialog
          trigger={
            <Button>
              <Plus />
              Add console
            </Button>
          }
        />
      </div>

      {consoles.length === 0 ? (
        <EmptyState />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Unit</TableHead>
              <TableHead>Model</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Condition</TableHead>
              <TableHead className="text-right">Daily rate</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {consoles.map((c) => (
              <TableRow key={c.id}>
                <TableCell>
                  <div className="font-medium">{c.name}</div>
                  {c.serialNumber && (
                    <div className="text-xs text-muted-foreground">
                      {c.serialNumber}
                    </div>
                  )}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {c.model}
                </TableCell>
                <TableCell>
                  <StatusBadge value={c.status} />
                </TableCell>
                <TableCell>
                  <StatusBadge value={c.condition} />
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  ${Number(c.dailyRate).toFixed(2)}
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-1">
                    <ConsoleFormDialog
                      console={c}
                      trigger={
                        <Button variant="ghost" size="icon-sm">
                          <Pencil />
                          <span className="sr-only">Edit</span>
                        </Button>
                      }
                    />
                    <DeleteDialog
                      title="Delete console?"
                      description={`This permanently removes "${c.name}" from your inventory.`}
                      onConfirm={() => deleteConsole(c.id)}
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

function EmptyState() {
  return (
    <div className="flex flex-col items-center gap-3 px-4 py-14 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-muted">
        <Gamepad2 className="size-6 text-muted-foreground" aria-hidden="true" />
      </div>
      <div>
        <p className="font-medium">No consoles yet</p>
        <p className="text-sm text-muted-foreground">
          Add your first PS5 unit to start renting.
        </p>
      </div>
    </div>
  )
}

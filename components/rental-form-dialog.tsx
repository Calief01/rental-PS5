"use client"

import * as React from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { createRental, updateRental } from "@/app/actions/rentals"
import type { Console, Rental } from "@/lib/db/schema"

const STATUSES = ["active", "returned", "overdue"]

function daysBetween(start: string, end: string) {
  if (!start || !end) return 0
  const ms = new Date(end).getTime() - new Date(start).getTime()
  return Math.max(0, Math.round(ms / 86_400_000))
}

export function RentalFormDialog({
  rental,
  consoles,
  trigger,
}: {
  rental?: Rental
  consoles: Console[]
  trigger: React.ReactNode
}) {
  const isEdit = Boolean(rental)
  const [open, setOpen] = React.useState(false)
  const [isPending, startTransition] = React.useTransition()

  const [consoleId, setConsoleId] = React.useState(
    rental ? String(rental.consoleId) : "",
  )
  const [customerName, setCustomerName] = React.useState(
    rental?.customerName ?? "",
  )
  const [customerPhone, setCustomerPhone] = React.useState(
    rental?.customerPhone ?? "",
  )
  const [startDate, setStartDate] = React.useState(rental?.startDate ?? "")
  const [endDate, setEndDate] = React.useState(rental?.endDate ?? "")
  const [status, setStatus] = React.useState(rental?.status ?? "active")
  const [totalPrice, setTotalPrice] = React.useState(rental?.totalPrice ?? "0")
  const [deposit, setDeposit] = React.useState(rental?.deposit ?? "0")
  const [notes, setNotes] = React.useState(rental?.notes ?? "")

  const consoleName = React.useCallback(
    (id: string) => consoles.find((c) => String(c.id) === id)?.name ?? "",
    [consoles],
  )

  // Suggest a total price from the selected console's daily rate and duration
  function recalc(id: string, start: string, end: string) {
    const c = consoles.find((x) => String(x.id) === id)
    if (!c) return
    const days = daysBetween(start, end)
    if (days > 0) setTotalPrice((Number(c.dailyRate) * days).toFixed(2))
  }

  function reset() {
    if (isEdit) return
    setConsoleId("")
    setCustomerName("")
    setCustomerPhone("")
    setStartDate("")
    setEndDate("")
    setStatus("active")
    setTotalPrice("0")
    setDeposit("0")
    setNotes("")
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const fd = new FormData()
    fd.set("consoleId", consoleId)
    fd.set("customerName", customerName)
    fd.set("customerPhone", customerPhone)
    fd.set("startDate", startDate)
    fd.set("endDate", endDate)
    fd.set("status", status)
    fd.set("totalPrice", totalPrice)
    fd.set("deposit", deposit)
    fd.set("notes", notes)

    startTransition(async () => {
      try {
        if (isEdit && rental) await updateRental(rental.id, fd)
        else await createRental(fd)
        toast.success(isEdit ? "Rental updated" : "Rental created")
        setOpen(false)
        reset()
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Something went wrong")
      }
    })
  }

  const days = daysBetween(startDate, endDate)

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o)
        if (!o) reset()
      }}
    >
      <DialogTrigger render={trigger as React.ReactElement} />
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit rental" : "New rental"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update this rental booking."
              : "Book a PS5 unit out to a customer."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="grid gap-4">
          <div className="grid gap-2">
            <Label>Console</Label>
            <Select
              value={consoleId}
              onValueChange={(v) => {
                const id = v as string
                setConsoleId(id)
                recalc(id, startDate, endDate)
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select a console">
                  {(value: string) => consoleName(value) || "Select a console"}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {consoles.map((c) => (
                  <SelectItem key={c.id} value={String(c.id)}>
                    {c.name} — ${Number(c.dailyRate).toFixed(2)}/day
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="customer">Customer name</Label>
              <Input
                id="customer"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Jane Doe"
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="(555) 123-4567"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="start">Start date</Label>
              <Input
                id="start"
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value)
                  recalc(consoleId, e.target.value, endDate)
                }}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="end">End date</Label>
              <Input
                id="end"
                type="date"
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value)
                  recalc(consoleId, startDate, e.target.value)
                }}
                required
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="grid gap-2">
              <Label htmlFor="total">Total ($)</Label>
              <Input
                id="total"
                type="number"
                min="0"
                step="0.01"
                value={totalPrice}
                onChange={(e) => setTotalPrice(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="deposit">Deposit ($)</Label>
              <Input
                id="deposit"
                type="number"
                min="0"
                step="0.01"
                value={deposit}
                onChange={(e) => setDeposit(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label>Status</Label>
              <Select
                value={status}
                onValueChange={(v) => setStatus(v as string)}
              >
                <SelectTrigger className="w-full capitalize">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUSES.map((s) => (
                    <SelectItem key={s} value={s} className="capitalize">
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {days > 0 && (
            <p className="text-sm text-muted-foreground">
              Duration: {days} {days === 1 ? "day" : "days"}
            </p>
          )}

          <div className="grid gap-2">
            <Label htmlFor="rnotes">Notes</Label>
            <Textarea
              id="rnotes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending
                ? "Saving..."
                : isEdit
                  ? "Save changes"
                  : "Create rental"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

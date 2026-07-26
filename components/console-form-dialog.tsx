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
import { createConsole, updateConsole } from "@/app/actions/consoles"
import type { Console } from "@/lib/db/schema"

const MODELS = [
  "PS5 Standard",
  "PS5 Disc Edition",
  "PS5 Digital Edition",
  "PS5 Slim",
  "PS5 Pro",
]
const STATUSES = ["available", "rented", "maintenance"]
const CONDITIONS = ["excellent", "good", "fair", "poor"]

export function ConsoleFormDialog({
  console: c,
  trigger,
}: {
  console?: Console
  trigger: React.ReactNode
}) {
  const isEdit = Boolean(c)
  const [open, setOpen] = React.useState(false)
  const [isPending, startTransition] = React.useTransition()

  const [name, setName] = React.useState(c?.name ?? "")
  const [model, setModel] = React.useState(c?.model ?? "PS5 Standard")
  const [serialNumber, setSerialNumber] = React.useState(c?.serialNumber ?? "")
  const [status, setStatus] = React.useState(c?.status ?? "available")
  const [condition, setCondition] = React.useState(c?.condition ?? "good")
  const [dailyRate, setDailyRate] = React.useState(c?.dailyRate ?? "0")
  const [notes, setNotes] = React.useState(c?.notes ?? "")

  function reset() {
    if (isEdit) return
    setName("")
    setModel("PS5 Standard")
    setSerialNumber("")
    setStatus("available")
    setCondition("good")
    setDailyRate("0")
    setNotes("")
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const fd = new FormData()
    fd.set("name", name)
    fd.set("model", model)
    fd.set("serialNumber", serialNumber)
    fd.set("status", status)
    fd.set("condition", condition)
    fd.set("dailyRate", dailyRate)
    fd.set("notes", notes)

    startTransition(async () => {
      try {
        if (isEdit && c) await updateConsole(c.id, fd)
        else await createConsole(fd)
        toast.success(isEdit ? "Console updated" : "Console added")
        setOpen(false)
        reset()
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Something went wrong")
      }
    })
  }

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
          <DialogTitle>{isEdit ? "Edit console" : "Add console"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update the details for this PS5 unit."
              : "Add a new PS5 unit to your rental inventory."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Unit name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="PS5 Unit A"
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label>Model</Label>
              <Select value={model} onValueChange={(v) => setModel(v as string)}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MODELS.map((m) => (
                    <SelectItem key={m} value={m}>
                      {m}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="serial">Serial number</Label>
              <Input
                id="serial"
                value={serialNumber}
                onChange={(e) => setSerialNumber(e.target.value)}
                placeholder="CFI-1015A-001"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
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
            <div className="grid gap-2">
              <Label>Condition</Label>
              <Select
                value={condition}
                onValueChange={(v) => setCondition(v as string)}
              >
                <SelectTrigger className="w-full capitalize">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CONDITIONS.map((s) => (
                    <SelectItem key={s} value={s} className="capitalize">
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="rate">Daily rate ($)</Label>
              <Input
                id="rate"
                type="number"
                min="0"
                step="0.01"
                value={dailyRate}
                onChange={(e) => setDailyRate(e.target.value)}
              />
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Accessories, controllers, condition details..."
              rows={3}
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
              {isPending ? "Saving..." : isEdit ? "Save changes" : "Add console"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

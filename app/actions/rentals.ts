"use server"

import { db } from "@/lib/db"
import { consoles, rentals } from "@/lib/db/schema"
import { desc, eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"

export type RentalWithConsole = {
  rental: typeof rentals.$inferSelect
  console: typeof consoles.$inferSelect | null
}

export async function getRentals(): Promise<RentalWithConsole[]> {
  const rows = await db
    .select()
    .from(rentals)
    .leftJoin(consoles, eq(rentals.consoleId, consoles.id))
    .orderBy(desc(rentals.createdAt))

  return rows.map((r) => ({ rental: r.rentals, console: r.consoles }))
}

// Keep a console's status in sync with its rentals
async function syncConsoleStatus(consoleId: number) {
  // Don't flip a console that's in maintenance back to available automatically
  const [target] = await db
    .select()
    .from(consoles)
    .where(eq(consoles.id, consoleId))
  if (!target || target.status === "maintenance") return

  const consoleRentals = await db
    .select()
    .from(rentals)
    .where(eq(rentals.consoleId, consoleId))
  const hasActive = consoleRentals.some(
    (r) => r.status === "active" || r.status === "overdue",
  )

  await db
    .update(consoles)
    .set({ status: hasActive ? "rented" : "available" })
    .where(eq(consoles.id, consoleId))
}

export async function createRental(formData: FormData) {
  const consoleId = Number(formData.get("consoleId"))
  const customerName = String(formData.get("customerName") ?? "").trim()
  const startDate = String(formData.get("startDate") ?? "")
  const endDate = String(formData.get("endDate") ?? "")

  if (!consoleId) throw new Error("Please select a console")
  if (!customerName) throw new Error("Customer name is required")
  if (!startDate || !endDate) throw new Error("Start and end dates are required")

  await db.insert(rentals).values({
    consoleId,
    customerName,
    customerPhone: String(formData.get("customerPhone") ?? "") || null,
    startDate,
    endDate,
    status: String(formData.get("status") ?? "active"),
    totalPrice: String(formData.get("totalPrice") ?? "0"),
    deposit: String(formData.get("deposit") ?? "0"),
    notes: String(formData.get("notes") ?? "") || null,
  })

  await syncConsoleStatus(consoleId)
  revalidatePath("/")
}

export async function updateRental(id: number, formData: FormData) {
  const consoleId = Number(formData.get("consoleId"))
  const customerName = String(formData.get("customerName") ?? "").trim()
  const startDate = String(formData.get("startDate") ?? "")
  const endDate = String(formData.get("endDate") ?? "")

  if (!consoleId) throw new Error("Please select a console")
  if (!customerName) throw new Error("Customer name is required")
  if (!startDate || !endDate) throw new Error("Start and end dates are required")

  const [existing] = await db.select().from(rentals).where(eq(rentals.id, id))

  await db
    .update(rentals)
    .set({
      consoleId,
      customerName,
      customerPhone: String(formData.get("customerPhone") ?? "") || null,
      startDate,
      endDate,
      status: String(formData.get("status") ?? "active"),
      totalPrice: String(formData.get("totalPrice") ?? "0"),
      deposit: String(formData.get("deposit") ?? "0"),
      notes: String(formData.get("notes") ?? "") || null,
    })
    .where(eq(rentals.id, id))

  await syncConsoleStatus(consoleId)
  if (existing && existing.consoleId !== consoleId) {
    await syncConsoleStatus(existing.consoleId)
  }
  revalidatePath("/")
}

export async function deleteRental(id: number) {
  const [existing] = await db.select().from(rentals).where(eq(rentals.id, id))
  await db.delete(rentals).where(eq(rentals.id, id))
  if (existing) await syncConsoleStatus(existing.consoleId)
  revalidatePath("/")
}

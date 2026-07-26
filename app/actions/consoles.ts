"use server"

import { db } from "@/lib/db"
import { consoles, rentals } from "@/lib/db/schema"
import { and, desc, eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"

export async function getConsoles() {
  return db.select().from(consoles).orderBy(desc(consoles.createdAt))
}

export async function createConsole(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim()
  if (!name) throw new Error("Name is required")

  await db.insert(consoles).values({
    name,
    model: String(formData.get("model") ?? "PS5 Standard"),
    serialNumber: String(formData.get("serialNumber") ?? "") || null,
    status: String(formData.get("status") ?? "available"),
    condition: String(formData.get("condition") ?? "good"),
    dailyRate: String(formData.get("dailyRate") ?? "0"),
    notes: String(formData.get("notes") ?? "") || null,
  })

  revalidatePath("/")
}

export async function updateConsole(id: number, formData: FormData) {
  const name = String(formData.get("name") ?? "").trim()
  if (!name) throw new Error("Name is required")

  await db
    .update(consoles)
    .set({
      name,
      model: String(formData.get("model") ?? "PS5 Standard"),
      serialNumber: String(formData.get("serialNumber") ?? "") || null,
      status: String(formData.get("status") ?? "available"),
      condition: String(formData.get("condition") ?? "good"),
      dailyRate: String(formData.get("dailyRate") ?? "0"),
      notes: String(formData.get("notes") ?? "") || null,
    })
    .where(eq(consoles.id, id))

  revalidatePath("/")
}

export async function deleteConsole(id: number) {
  // Block delete if there is an active rental on this console
  const active = await db
    .select({ id: rentals.id })
    .from(rentals)
    .where(and(eq(rentals.consoleId, id), eq(rentals.status, "active")))

  if (active.length > 0) {
    throw new Error("Cannot delete a console with an active rental")
  }

  await db.delete(consoles).where(eq(consoles.id, id))
  revalidatePath("/")
}


import { NextResponse } from "next/server";
import { db } from "../../../lib/firebase-admin";
export const runtime = "nodejs";

const allowedProducts = [
  "Rosa",
  "Tulipano",
  "Girasole",
  "Viola",
  "Stella alpina",
];

const allowedColors = ["Nera", "Bianca"];
const allowedSizes = ["S", "M", "L"];

export async function POST(request: Request) {
  try {
    const contentLength = Number(
      request.headers.get("content-length") || 0
    );

    if (contentLength > 20_000) {
      return NextResponse.json(
        { error: "Richiesta troppo grande." },
        { status: 413 }
      );
    }

    const body = await request.json();

    // Campo esca anti-bot: deve rimanere vuoto.
    if (
      typeof body.website === "string" &&
      body.website.trim() !== ""
    ) {
      return NextResponse.json(
        { success: true },
        { status: 200 }
      );
    }

    const { name, surname, email, phone, preferences } = body;

    if (
      typeof name !== "string" ||
      typeof surname !== "string" ||
      typeof email !== "string" ||
      typeof phone !== "string" ||
      !Array.isArray(preferences)
    ) {
      return NextResponse.json(
        { error: "Dati non validi." },
        { status: 400 }
      );
    }

    if (
      name.trim().length < 1 ||
      name.length > 80 ||
      surname.trim().length < 1 ||
      surname.length > 80 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      email.length > 254 ||
      phone.length > 30
    ) {
      return NextResponse.json(
        { error: "Controlla i dati inseriti." },
        { status: 400 }
      );
    }

    if (preferences.length < 1 || preferences.length > 50) {
      return NextResponse.json(
        { error: "Numero di preferenze non valido." },
        { status: 400 }
      );
    }

    const cleanPreferences = preferences.map((item: any) => {
      if (
        !allowedProducts.includes(item.name) ||
        !allowedColors.includes(item.color) ||
        !allowedSizes.includes(item.size) ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1 ||
        item.quantity > 50
      ) {
        throw new Error("Preferenza non valida.");
      }

      return {
        name: item.name,
        color: item.color,
        size: item.size,
        quantity: item.quantity,
      };
    });

    await db.collection("preferences").add({
      name: name.trim(),
      surname: surname.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      preferences: cleanPreferences,
      createdAt: new Date(),
      source: "website",
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Errore salvataggio preferenza:", error);

    return NextResponse.json(
      { error: "Impossibile salvare le preferenze." },
      { status: 500 }
    );
  }
}

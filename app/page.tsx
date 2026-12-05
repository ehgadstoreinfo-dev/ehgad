
"use client";

import { useState, type FormEvent } from "react";

type Product = {
  name: string;
  slug: string;
};

type CartItem = {
  name: string;
  color: string;
  size: string;
  quantity: number;
};

const products: Product[] = [
  { name: "Rosa", slug: "rosa" },
  { name: "Tulipano", slug: "tulipano" },
  { name: "Girasole", slug: "girasole" },
  { name: "Viola", slug: "viola" },
  { name: "Stella alpina", slug: "salpina" },
];

function ProductCard({
  product,
  color,
  onAdd,
}: {
  product: Product;
  color: string;
  onAdd: (name: string, color: string, size: string, quantity: number) => void;
}) {
  const [size, setSize] = useState("M");
  const [quantity, setQuantity] = useState(1);

  const isBlack = color === "Nera";
  const folder = isBlack ? "nere" : "bianche";
  const suffix = isBlack ? "N" : "B";

  const backImage = `/images/${folder}/${product.slug}${suffix}m.jpg`;
  const frontImage = `/images/${folder}/${product.slug}${suffix}mf.jpg`;

  return (
    <article className="border border-neutral-800 bg-neutral-950">
      <div className="grid grid-cols-2 gap-1 bg-neutral-900">
        <img
          src={backImage}
          alt={`${product.name} - retro`}
          className="aspect-[3/4] w-full object-contain"
        />
        <img
          src={frontImage}
          alt={`${product.name} - fronte`}
          className="aspect-[3/4] w-full object-contain"
        />
      </div>

      <div className="space-y-5 p-5">
        <h3 className="text-lg tracking-widest">{product.name}</h3>

        <div>
          <p className="mb-3 text-xs tracking-widest text-gray-400">
            TAGLIA
          </p>
          <div className="flex gap-2">
            {["S", "M", "L"].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setSize(item)}
                aria-pressed={size === item}
                className={`h-10 w-10 border text-sm ${
                  size === item
                    ? "border-white bg-white text-black"
                    : "border-neutral-700"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-3 text-xs tracking-widest text-gray-400">
            QUANTITÀ
          </p>
          <input
            type="number"
            min="1"
            max="50"
            value={quantity}
            onChange={(e) =>
              setQuantity(
                Math.max(1, Math.min(50, Number(e.target.value) || 1))
              )
            }
            className="w-20 border border-neutral-700 bg-black px-3 py-2"
          />
        </div>

        <button
          type="button"
          onClick={() => onAdd(product.name, color, size, quantity)}
          className="w-full bg-white px-4 py-3 text-xs font-semibold tracking-widest text-black hover:bg-gray-300"
        >
          AGGIUNGI ALLE PREFERENZE
        </button>
      </div>
    </article>
  );
}

export default function Home() {
  const [section, setSection] = useState<"home" | "Nera" | "Bianca">("home");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [checkout, setCheckout] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const [name, setName] = useState("");
  const [surname, setSurname] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [privacyAccepted, setPrivacyAccepted] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const total = cart.reduce((sum, item) => sum + item.quantity, 0);

  function addToCart(
    name: string,
    color: string,
    size: string,
    quantity: number
  ) {
    setCart((current) => {
      const existing = current.find(
        (item) =>
          item.name === name &&
          item.color === color &&
          item.size === size
      );

      if (existing) {
        return current.map((item) =>
          item === existing
            ? {
                ...item,
                quantity: Math.min(50, item.quantity + quantity),
              }
            : item
        );
      }

      return [...current, { name, color, size, quantity }];
    });
  }

  function updateQuantity(index: number, quantity: number) {
    setCart((current) =>
      current.map((item, i) =>
        i === index ? { ...item, quantity } : item
      )
    );
  }

  async function submitPreferences(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (cart.length === 0) {
      setError("Aggiungi almeno una maglietta alle preferenze.");
      return;
    }

    if (!privacyAccepted) {
      setError("Devi confermare di aver letto l'informativa privacy.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/preferences", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          surname,
          email,
          phone,
          preferences: cart,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Non è stato possibile inviare le preferenze."
        );
      }

      setSubmitted(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Si è verificato un errore. Riprova."
      );
    } finally {
      setLoading(false);
    }
  }

  const instagramLink = "https://ig.me/m/_ehgad_";

  return (
    <main className="min-h-screen bg-black text-white">
      <header className="flex flex-col items-center border-b border-white/15 px-6 py-8">
        <img
          src="/images/logo.png"
          alt="EHGAD"
          className="h-24 w-auto object-contain"
        />
        <h1 className="mt-4 text-xl tracking-[0.35em]">
          PRICKLY FLOWERS
        </h1>
      </header>

      {submitted ? (
        <section className="mx-auto max-w-2xl px-5 py-20 text-center">
          <p className="text-xs tracking-[0.3em] text-gray-400">
            EHGAD · PRICKLY FLOWERS
          </p>

          <h2 className="mt-6 text-2xl tracking-[0.2em]">
            GRAZIE!
          </h2>

          <p className="mt-6 text-sm leading-7 text-gray-400">
            Le tue preferenze sono state registrate.
            Il tuo contributo ci aiuterà a capire quali modelli,
            colori e taglie portare nella collezione.
          </p>

          <p className="mt-8 text-sm leading-7">
            Ti va di dirci anche su Instagram se saresti
            interessato ad acquistare in futuro?
          </p>

          <a
            href={instagramLink}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 block w-full bg-white px-5 py-4 text-sm font-semibold tracking-widest text-black hover:bg-gray-300"
          >
            CONTINUA SU INSTAGRAM
          </a>

          <p className="mt-5 text-xs text-gray-500">
            Seguici su @_ehgad_
          </p>
        </section>
      ) : checkout ? (
        <section className="mx-auto max-w-3xl px-5 py-10">
          <div className="mb-10 flex items-center justify-between border-b border-neutral-800 pb-5">
            <button
              type="button"
              onClick={() => setCheckout(false)}
              className="text-xs tracking-widest text-gray-400 hover:text-white"
            >
              ← INDIETRO
            </button>

            <h2 className="text-lg tracking-[0.2em]">
              LE TUE PREFERENZE
            </h2>

            <span />
          </div>

          <div className="space-y-5">
            {cart.map((item, index) => (
              <div
                key={`${item.name}-${item.color}-${item.size}`}
                className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-800 pb-5"
              >
                <div>
                  <p className="tracking-wider">{item.name}</p>
                  <p className="mt-1 text-xs text-gray-500">
                    {item.color === "Nera" ? "Nera" : "Bianca"} · Taglia {item.size}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      updateQuantity(index, Math.max(1, item.quantity - 1))
                    }
                    className="h-9 w-9 border border-neutral-700"
                  >
                    −
                  </button>

                  <span>{item.quantity}</span>

                  <button
                    type="button"
                    onClick={() =>
                      updateQuantity(index, Math.min(50, item.quantity + 1))
                    }
                    className="h-9 w-9 border border-neutral-700"
                  >
                    +
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setCart((current) =>
                        current.filter((_, i) => i !== index)
                      )
                    }
                    className="ml-2 text-xs text-gray-500 hover:text-white"
                  >
                    RIMUOVI
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 flex justify-between border-b border-neutral-800 pb-6 text-sm">
            <span className="text-gray-400">Totale magliette selezionate</span>
            <span>{total}</span>
          </div>

          <form onSubmit={submitPreferences} className="mt-10 space-y-5">
            <h3 className="text-lg tracking-widest">
              I TUOI DATI
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <input
                required
                type="text"
                placeholder="Nome"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full border border-neutral-700 bg-black px-4 py-3 text-sm"
              />

              <input
                required
                type="text"
                placeholder="Cognome"
                value={surname}
                onChange={(e) => setSurname(e.target.value)}
                className="w-full border border-neutral-700 bg-black px-4 py-3 text-sm"
              />
            </div>

            <input
              required
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-neutral-700 bg-black px-4 py-3 text-sm"
            />

            <input
              required
              type="tel"
              placeholder="Telefono"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full border border-neutral-700 bg-black px-4 py-3 text-sm"
            />

            <label className="flex items-start gap-3 text-xs leading-6 text-gray-400">
              <input
                type="checkbox"
                checked={privacyAccepted}
                onChange={(e) => setPrivacyAccepted(e.target.checked)}
                className="mt-1"
              />
              <span>
                Confermo di aver letto l'informativa sul trattamento
                dei dati personali.
              </span>
            </label>

            {error && (
              <p className="text-sm text-red-400">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-white px-5 py-4 text-sm font-semibold tracking-widest text-black hover:bg-gray-300 disabled:opacity-50"
            >
              {loading ? "INVIO IN CORSO..." : "INVIA LE MIE PREFERENZE"}
            </button>

            <p className="text-center text-xs leading-6 text-gray-500">
              Questa registrazione serve esclusivamente a raccogliere
              interesse per la collezione. Non è un ordine e non comporta
              alcun obbligo di acquisto.
            </p>
          </form>
        </section>
      ) : section === "home" ? (
        <>
          <section className="w-full overflow-hidden bg-black">
            <video
              className="block h-auto max-h-[75vh] w-full object-contain"
              src="/images/copertina.mp4"
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
            />
          </section>

          <section className="mx-auto max-w-6xl px-5 py-12">
            <div className="mb-8 text-center">
              <p className="text-xs tracking-[0.3em] text-gray-400">
                PRICKLY FLOWERS
              </p>
              <h2 className="mt-3 text-2xl tracking-[0.2em]">
                SCOPRI LA COLLEZIONE
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <button
                type="button"
                onClick={() => setSection("Nera")}
                className="group relative overflow-hidden bg-neutral-900"
              >
                <img
                  src="/images/nere/nere.JPG"
                  alt="Collezione nera"
                  className="aspect-[4/5] w-full object-contain transition duration-500 group-hover:scale-105"
                />
                <span className="absolute inset-x-0 bottom-0 bg-black/60 py-6 text-center text-xl tracking-[0.3em]">
                  NERE
                </span>
              </button>

              <button
                type="button"
                onClick={() => setSection("Bianca")}
                className="group relative overflow-hidden bg-white"
              >
                <img
                  src="/images/bianche/bianche.JPG"
                  alt="Collezione bianca"
                  className="aspect-[4/5] w-full object-contain transition duration-500 group-hover:scale-105"
                />
                <span className="absolute inset-x-0 bottom-0 bg-black py-6 text-center text-xl tracking-[0.3em] text-white">
                  BIANCHE
                </span>
              </button>
            </div>

            <div className="mt-16 border-y border-white/15 py-10 text-center">
              <h2 className="text-lg tracking-[0.25em]">
                PRICKLY FLOWERS
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-gray-400">
                Cinque fiori, cinque identità. Una collezione che
                unisce forme, dettagli e contrasti in un linguaggio essenziale.
              </p>
            </div>
          </section>
        </>
      ) : (
        <section className="mx-auto max-w-6xl px-5 py-10">
          <div className="mb-10 flex items-center justify-between border-b border-neutral-800 pb-5">
            <button
              type="button"
              onClick={() => setSection("home")}
              className="text-xs tracking-widest text-gray-400 hover:text-white"
            >
              ← INDIETRO
            </button>

            <h2 className="text-xl tracking-[0.3em]">
              {section === "Nera" ? "NERE" : "BIANCHE"}
            </h2>

            <button
              type="button"
              onClick={() => setCheckout(true)}
              className="text-xs tracking-widest hover:text-gray-400"
            >
              PREFERENZE {total > 0 ? `(${total})` : ""}
            </button>
          </div>

          <div className="mb-8">
            <p className="text-xs tracking-[0.25em] text-gray-500">
              PRICKLY FLOWERS
            </p>
            <p className="mt-2 text-sm text-gray-400">
              Seleziona modello, taglia e quantità.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard
                key={product.slug}
                product={product}
                color={section}
                onAdd={addToCart}
              />
            ))}
          </div>

          {total > 0 && (
            <button
              type="button"
              onClick={() => setCheckout(true)}
              className="mt-10 w-full bg-white py-4 text-sm font-semibold tracking-widest text-black hover:bg-gray-300"
            >
              RIEPILOGO PREFERENZE
            </button>
          )}
        </section>
      )}

      <footer className="mt-12 border-t border-white/15 px-5 py-8 text-center text-xs tracking-widest text-gray-500">
        <p>EHGAD</p>
        <p className="mt-3 text-[10px] tracking-normal text-gray-600">
          PRICKLY FLOWERS
        </p>
      </footer>
    </main>
  );
}

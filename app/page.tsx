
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
  onAdd: (name: string, size: string, quantity: number) => void;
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
          onClick={() => onAdd(product.name, size, quantity)}
          className="w-full bg-white px-4 py-3 text-xs font-semibold tracking-widest text-black hover:bg-gray-300"
        >
          AGGIUNGI AL CARRELLO
        </button>
      </div>
    </article>
  );
}

export default function Home() {
  const [section, setSection] = useState<"home" | "Nera" | "Bianca">("home");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [checkout, setCheckout] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [delivery, setDelivery] = useState<
    "Spedizione" | "Ritiro presso la sede"
  >("Spedizione");

  const [customer, setCustomer] = useState({
    nome: "",
    cognome: "",
    email: "",
    telefono: "",
    indirizzo: "",
    cap: "",
    citta: "",
    note: "",
  });

  function addToCart(name: string, size: string, quantity: number) {
    const color = section === "Nera" ? "Nera" : "Bianca";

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
            ? { ...item, quantity: item.quantity + quantity }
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

  const total = cart.reduce((sum, item) => sum + item.quantity, 0);

 
async function handleOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...customer, delivery, cart }),
      });

      const responseText = await response.text();
      let result: { error?: string; success?: boolean; customerEmailSent?: boolean } = {};
      try {
        result = responseText ? JSON.parse(responseText) : {};
      } catch {
        result = {};
      }

      if (!response.ok || !result.success) {
        alert(
          result.error ||
            `Non è stato possibile completare l'invio (errore ${response.status}). Controlla il terminale e riprova.`
        );
        return;
      }

      alert(
        result.customerEmailSent
          ? "Ordine ricevuto! Ti abbiamo inviato un'email di conferma."
          : "Ordine ricevuto da EHGAD. La conferma email al cliente non è stata inviata: EHGAD ti ricontatterà."
      );
      setCart([]);
      setCheckout(false);
    } catch (error) {
      console.error("Errore invio ordine:", error);
      alert("Impossibile contattare il server. Verifica che il sito sia avviato e riprova.");
    } finally {
      setIsSubmitting(false);
    }
  }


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

      {checkout ? (
        <section className="mx-auto max-w-6xl px-5 py-10">
          <div className="mx-auto max-w-2xl space-y-12">
            <div className="mb-10 flex items-center justify-between border-b border-neutral-800 pb-5">
              <button
                type="button"
                onClick={() => setCheckout(false)}
                className="text-xs tracking-widest text-gray-400 hover:text-white"
              >
                ← INDIETRO
              </button>

              <h2 className="text-xl tracking-[0.3em]">
                CARRELLO
              </h2>

              <span />
            </div>

            <div>
              <h2 className="mb-6 text-xl tracking-widest">
                IL TUO CARRELLO
              </h2>

              {cart.length === 0 ? (
                <p className="text-sm text-gray-500">
                  Il carrello è vuoto.
                </p>
              ) : (
                <div className="space-y-5">
                  {cart.map((item, index) => (
                    <div
                      key={`${item.name}-${item.color}-${item.size}`}
                      className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-800 pb-5"
                    >
                      <div>
                        <p>
                          {item.name} · {item.color}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          Taglia {item.size}
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              index,
                              Math.max(1, item.quantity - 1)
                            )
                          }
                          className="h-9 w-9 border border-neutral-700"
                        >
                          −
                        </button>

                        <span>{item.quantity}</span>

                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              index,
                              Math.min(50, item.quantity + 1)
                            )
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

                  <p className="pt-3 text-sm tracking-widest">
                    TOTALE MAGLIETTE: {total}
                  </p>
                </div>
              )}
            </div>

            {cart.length > 0 && (
              <form onSubmit={handleOrder} className="space-y-7">
                <div>
                  <h2 className="mb-6 text-xl tracking-widest">
                    DATI CLIENTE
                  </h2>

                  <div className="grid gap-4 sm:grid-cols-2">
                    {[
                      { key: "nome", label: "Nome" },
                      { key: "cognome", label: "Cognome" },
                      { key: "email", label: "Email" },
                      { key: "telefono", label: "Telefono" },
                    ].map((field) => (
                      <label key={field.key} className="space-y-2">
                        <span className="text-xs tracking-widest text-gray-400">
                          {field.label.toUpperCase()}
                        </span>

                        <input
                          required
                          type={
                            field.key === "email" ? "email" : "text"
                          }
                          value={
                            customer[field.key as keyof typeof customer]
                          }
                          onChange={(e) =>
                            setCustomer({
                              ...customer,
                              [field.key]: e.target.value,
                            })
                          }
                          className="w-full border border-neutral-700 bg-neutral-950 px-4 py-3 text-white"
                        />
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <h2 className="mb-6 text-xl tracking-widest">
                    CONSEGNA
                  </h2>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {(
                      ["Spedizione", "Ritiro presso la sede"] as const
                    ).map((option) => (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setDelivery(option)}
                        className={`border p-4 text-sm ${
                          delivery === option
                            ? "border-white bg-white text-black"
                            : "border-neutral-700"
                        }`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>

                  {delivery === "Spedizione" ? (
                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                      <label className="space-y-2 sm:col-span-2">
                        <span className="text-xs tracking-widest text-gray-400">
                          INDIRIZZO
                        </span>

                        <input
                          required
                          value={customer.indirizzo}
                          onChange={(e) =>
                            setCustomer({
                              ...customer,
                              indirizzo: e.target.value,
                            })
                          }
                          className="w-full border border-neutral-700 bg-neutral-950 px-4 py-3"
                        />
                      </label>

                      <label className="space-y-2">
                        <span className="text-xs tracking-widest text-gray-400">
                          CAP
                        </span>

                        <input
                          required
                          value={customer.cap}
                          onChange={(e) =>
                            setCustomer({
                              ...customer,
                              cap: e.target.value,
                            })
                          }
                          className="w-full border border-neutral-700 bg-neutral-950 px-4 py-3"
                        />
                      </label>

                      <label className="space-y-2">
                        <span className="text-xs tracking-widest text-gray-400">
                          CITTÀ
                        </span>

                        <input
                          required
                          value={customer.citta}
                          onChange={(e) =>
                            setCustomer({
                              ...customer,
                              citta: e.target.value,
                            })
                          }
                          className="w-full border border-neutral-700 bg-neutral-950 px-4 py-3"
                        />
                      </label>
                    </div>
                  ) : (
                    <div className="mt-5 border border-neutral-700 p-5">
                      <p className="text-xs tracking-widest text-gray-400">
                        RITIRO PRESSO LA SEDE EHGAD
                      </p>

                      <p className="mt-3 text-sm">
                        Via F. L. Magnani 11, Crema (CR)
                      </p>
                    </div>
                  )}
                </div>

                <div>
                  <label className="space-y-2">
                    <span className="text-xs tracking-widest text-gray-400">
                      NOTE (FACOLTATIVE)
                    </span>

                    <textarea
                      value={customer.note}
                      onChange={(e) =>
                        setCustomer({
                          ...customer,
                          note: e.target.value,
                        })
                      }
                      rows={3}
                      className="w-full border border-neutral-700 bg-neutral-950 px-4 py-3"
                    />
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-white py-4 text-sm font-semibold tracking-widest text-black hover:bg-gray-300 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSubmitting ? "INVIO IN CORSO..." : "INVIA ORDINE"}
                </button>

                <p className="text-center text-xs text-gray-500">
                  L'invio registra la richiesta d'ordine. EHGAD ti contatterà per i dettagli.
                </p>
              </form>
            )}

            <button
              type="button"
              onClick={() => setCheckout(false)}
              className="text-xs tracking-widest text-gray-400 hover:text-white"
            >
              ← TORNA AL CATALOGO
            </button>
          </div>
        </section>
      ) : section === "home" ? (
        <>
          {/* VIDEO DI COPERTINA */}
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

          {/* COPERTINE DELLE COLLEZIONI */}
          <section className="mx-auto max-w-6xl px-5 py-12">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <button
                type="button"
                onClick={() => setSection("Nera")}
                className="group relative overflow-hidden bg-neutral-900"
              >
                <img
                  src="/images/nere/nere.jpg"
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
                  src="/images/bianche/bianche.jpg"
                  alt="Collezione bianca"
                  className="aspect-[4/5] w-full object-contain transition duration-500 group-hover:scale-105"
                />

                <span className="absolute inset-x-0 bottom-0 bg-black py-6 text-center text-xl tracking-[0.3em] text-white">
                  BIANCHE
                </span>
              </button>
            </div>

            {total > 0 && (
              <button
                type="button"
                onClick={() => setCheckout(true)}
                className="mt-8 w-full border border-white py-4 text-sm tracking-widest"
              >
                VAI AL CARRELLO
              </button>
            )}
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
              CARRELLO
            </button>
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
              VAI AL CARRELLO
            </button>
          )}
        </section>
      )}

      <footer className="mt-12 border-t border-white/15 py-8 text-center text-xs tracking-widest text-gray-500">
        EHGAD
      </footer>
    </main>
  );
}
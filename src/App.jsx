import React, { useMemo, useState } from "react";

/* ---------- Images ---------- */
const FALLBACK_IMG =
  "https://images.unsplash.com/photo-1503023345310-bd7c1de61c7d?q=80&w=1200&auto=format&fit=crop";

/* ---------- Demo Products (gift codes only) ---------- */
const PRODUCTS = [
  {
    id: "netflix-gift-500",
    title: "Netflix Gift Card — ₹500",
    desc: "Instant digital code. India region. Redeem on netflix.com/redeem.",
    price: 500,
    category: "OTT Gift Cards",
    badge: "Bestseller",
    img: "https://images.unsplash.com/photo-1589402902200-1520d05f0b5a?q=80&w=1200&auto=format&fit=crop",
  },
  {
    id: "yt-premium-3mo",
    title: "YouTube Premium — 3 Months Voucher",
    desc: "Prepaid code for new/eligible accounts. See T&Cs.",
    price: 799,
    category: "Music/Video",
    badge: "Limited",
    img: "https://images.unsplash.com/photo-1611162618071-b39a2ec9c7b7?q=80&w=1200&auto=format&fit=crop",
  },
  {
    id: "hotstar-12mo",
    title: "Disney+ Hotstar 12-Month Coupon",
    desc: "Annual voucher code. Works on India region accounts.",
    price: 1499,
    category: "OTT Gift Cards",
    badge: "New",
    img: "https://images.unsplash.com/photo-1517602302552-471fe67acf66?q=80&w=1200&auto=format&fit=crop",
  },
  {
    id: "spotify-6mo",
    title: "Spotify Premium — 6 Months Gift Code",
    desc: "Prepaid code. Family plans not included.",
    price: 1199,
    category: "Music/Video",
    badge: "Popular",
    img: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=1200&auto=format&fit=crop",
  },
  {
    id: "sony-psn-1000",
    title: "PlayStation Store Wallet ₹1000",
    desc: "Digital top-up code. India PSN.",
    price: 1000,
    category: "Gaming Wallets",
    badge: "Trending",
    img: "https://images.unsplash.com/photo-1580237072617-33aa1cae1e31?q=80&w=1200&auto=format&fit=crop",
  },
  {
    id: "google-play-500",
    title: "Google Play Gift Code — ₹500",
    desc: "Instant delivery to email/SMS. India region.",
    price: 500,
    category: "App Stores",
    badge: "Fast-delivery",
    img: "https://images.unsplash.com/photo-1518779578993-ec3579fee39f?q=80&w=1200&auto=format&fit=crop",
  },
];

const CATEGORIES = ["All", ...Array.from(new Set(PRODUCTS.map((p) => p.category)))];

const currency = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(n);

// countdown helper (also used in tiny tests at bottom)
function formatCountdown(ms) {
  const clamped = Math.max(0, ms | 0);
  const m = String(Math.floor(clamped / 60000)).padStart(2, "0");
  const s = String(Math.floor((clamped % 60000) / 1000)).padStart(2, "0");
  return `${m}:${s}`;
}

export default function App() {
  /* ---------- Search / Filter ---------- */
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("All");

  /* ---------- Cart ---------- */
  const [cart, setCart] = useState([]); // [{id, qty}]
  const [showCart, setShowCart] = useState(false);
  const cartItems = useMemo(
    () => cart.map((c) => ({ ...PRODUCTS.find((p) => p.id === c.id), qty: c.qty })),
    [cart]
  );
  const cartTotal = useMemo(
    () => cartItems.reduce((s, x) => s + x.price * x.qty, 0),
    [cartItems]
  );
  const addToCart = (id) =>
    setCart((prev) => {
      const f = prev.find((x) => x.id === id);
      if (f) return prev.map((x) => (x.id === id ? { ...x, qty: x.qty + 1 } : x));
      return [...prev, { id, qty: 1 }];
    });
  const updateQty = (id, d) =>
    setCart((prev) =>
      prev
        .map((x) => (x.id === id ? { ...x, qty: Math.max(1, x.qty + d) } : x))
        .filter((x) => x.qty > 0)
    );
  const removeItem = (id) => setCart((prev) => prev.filter((x) => x.id !== id));

  /* ---------- Demo Login (email + OTP) ---------- */
  const [showLogin, setShowLogin] = useState(false);
  const [authEmail, setAuthEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [sentOtp, setSentOtp] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  function sendOtp() {
    if (!/.+@.+\..+/.test(authEmail)) {
      alert("Enter a valid email");
      return;
    }
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setSentOtp(code);
    alert("Demo OTP: " + code);
  }
  function verifyOtp() {
    if (otp === sentOtp && otp) {
      setIsLoggedIn(true);
      setShowLogin(false);
    } else alert("Wrong OTP");
  }
  function logout() {
    setIsLoggedIn(false);
    setAuthEmail("");
    setOtp("");
    setSentOtp("");
  }

  /* ---------- Payment / Order (10-minute window) ---------- */
  const [agree, setAgree] = useState(false);
  const [orderId, setOrderId] = useState(null);
  const [orderStatus, setOrderStatus] = useState("idle"); // idle | created | paying | success | cancelled | expired
  const [deadline, setDeadline] = useState(null);
  const [now, setNow] = useState(Date.now());
  React.useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const timeLeft = deadline ? Math.max(0, deadline - now) : 0;
  const countdown = formatCountdown(timeLeft);
  React.useEffect(() => {
    if (orderStatus === "created" && timeLeft === 0) setOrderStatus("expired");
  }, [orderStatus, timeLeft]);
  function createOrderDemo() {
    const id = "demo_" + Math.random().toString(36).slice(2, 8);
    setOrderId(id);
    setOrderStatus("created");
    setDeadline(Date.now() + 10 * 60 * 1000);
  }
  const simulateOpenRazorpay = () => setOrderStatus("paying");
  const simulatePaymentSuccess = () => setOrderStatus("success");
  const cancelOrder = () => setOrderStatus("cancelled");

  /* ---------- Filtered products ---------- */
  const filtered = useMemo(
    () =>
      PRODUCTS.filter(
        (p) =>
          (cat === "All" || p.category === cat) &&
          (p.title.toLowerCase().includes(query.toLowerCase()) ||
            p.desc.toLowerCase().includes(query.toLowerCase()))
      ),
    [query, cat]
  );

  return (
    <div className="min-h-screen text-[15px] md:text-base">
      {/* HEADER */}
      <header className="sticky top-0 z-20 backdrop-blur border-b border-white/10 bg-neutral-950/70">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-4 flex items-center gap-3">
          <div className="text-2xl font-extrabold tracking-tight">DEVIL OTT STORE</div>

          <div className="ml-auto flex items-center gap-2">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search vouchers..."
              className="w-44 sm:w-64 md:w-96 px-3 py-2 rounded-xl bg-white/5 border border-white/10 outline-none focus:ring-2 focus:ring-white/20"
            />
            <select
              value={cat}
              onChange={(e) => setCat(e.target.value)}
              className="px-3 py-2 rounded-xl bg-white/5 border border-white/10"
            >
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>

            {!isLoggedIn ? (
              <button
                onClick={() => setShowLogin(true)}
                className="px-4 py-2 rounded-xl bg-white/10 border border-white/10"
              >
                Login
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xs text-white/70 hidden sm:inline">{authEmail}</span>
                <button
                  onClick={logout}
                  className="px-3 py-2 rounded-xl bg-white/10 border border-white/10 text-xs"
                >
                  Logout
                </button>
              </div>
            )}

            <button
              onClick={() => setShowCart(true)}
              className="relative px-4 py-2 rounded-xl bg-white text-black font-semibold"
            >
              Cart
              {cart.length > 0 && (
                <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-black text-white">
                  {cart.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* PRODUCTS */}
      <section className="max-w-7xl mx-auto px-4 md:px-6 pb-24">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filtered.map((p) => (
            <article
              key={p.id}
              className="rounded-2xl overflow-hidden border border-white/10 bg-white/5"
            >
              <img
                src={p.img}
                alt={p.title}
                loading="lazy"
                className="h-44 w-full object-cover"
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_IMG;
                }}
              />

              <div className="p-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-lg">{p.title}</h3>
                  {p.badge && (
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-white text-black">
                      {p.badge}
                    </span>
                  )}
                </div>
                <p className="text-sm text-white/70 mt-1">{p.desc}</p>

                <div className="mt-4 flex items-center justify-between">
                  <div className="text-xl font-extrabold">{currency(p.price)}</div>
                  <button
                    onClick={() => addToCart(p.id)}
                    className="px-4 py-2 rounded-xl bg-white text-black font-semibold hover:opacity-90"
                  >
                    Add
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Compliance note */}
        <div className="mt-12 text-xs text-white/60 leading-relaxed">
          <p className="font-semibold mb-1">Compliance Notice</p>
          <p>
            Demo is for <span className="underline">authorized prepaid vouchers/gift codes</span>{" "}
            only. Do not resell accounts/credentials. In production, add KYC/AML checks,
            webhooks, and GST invoicing.
          </p>
        </div>
      </section>

      {/* CART DRAWER */}
      {showCart && (
        <div className="fixed inset-0 z-30">
          <div className="absolute inset-0 bg-black/60" onClick={() => setShowCart(false)} />
          <div className="absolute right-0 top-0 h-full w-full sm:w-[420px] bg-neutral-900 border-l border-white/10 p-5 overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">Your Cart</h2>
              <button onClick={() => setShowCart(false)} className="text-white/70">
                Close
              </button>
            </div>

            <div className="mt-4 space-y-4">
              {cartItems.length === 0 && <p className="text-white/60">Your cart is empty.</p>}
              {cartItems.map((item) => (
                <div key={item.id} className="flex gap-3 items-center">
                  <img
                    src={item.img}
                    alt={item.title}
                    className="w-14 h-14 rounded-lg object-cover border border-white/10"
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_IMG;
                    }}
                  />
                  <div className="flex-1">
                    <div className="font-semibold text-sm">{item.title}</div>
                    <div className="text-xs text-white/60">{currency(item.price)} each</div>
                    <div className="mt-2 flex items-center gap-2">
                      <button
                        onClick={() => updateQty(item.id, -1)}
                        className="px-2 py-1 rounded-lg bg-white/10"
                      >
                        −
                      </button>
                      <span className="min-w-[2ch] text-center">{item.qty}</span>
                      <button
                        onClick={() => updateQty(item.id, 1)}
                        className="px-2 py-1 rounded-lg bg-white/10"
                      >
                        +
                      </button>
                      <button
                        onClick={() => removeItem(item.id)}
                        className="ml-4 text-xs text-red-400"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                  <div className="font-semibold">{currency(item.price * item.qty)}</div>
                </div>
              ))}
            </div>

            {/* Checkout */}
            {cartItems.length > 0 && (
              <div className="mt-6 border-t border-white/10 pt-4">
                <div className="flex items-center justify-between text-sm text-white/70">
                  <span>Subtotal</span>
                  <span>{currency(cartTotal)}</span>
                </div>

                <div className="flex items-start gap-2 mt-4 text-xs text-white/70">
                  <input
                    id="agree"
                    type="checkbox"
                    checked={agree}
                    onChange={(e) => setAgree(e.target.checked)}
                  />
                  <label htmlFor="agree">
                    No COD. Pay with Razorpay within <strong>10 minutes</strong> or auto-cancel.
                  </label>
                </div>

                {/* idle -> create order */}
                {orderStatus === "idle" && (
                  <div>
                    {!isLoggedIn && (
                      <p className="text-xs text-amber-300 mt-2">
                        Please{" "}
                        <button className="underline" onClick={() => setShowLogin(true)}>
                          login
                        </button>{" "}
                        to place an order.
                      </p>
                    )}
                    <button
                      disabled={!agree || !isLoggedIn}
                      className={`mt-2 w-full px-4 py-3 rounded-xl font-semibold ${
                        agree && isLoggedIn
                          ? "bg-white text-black"
                          : "bg-white/20 text-white/50 cursor-not-allowed"
                      }`}
                      onClick={createOrderDemo}
                    >
                      Create Order
                    </button>
                  </div>
                )}

                {/* created */}
                {orderStatus === "created" && (
                  <div className="mt-4 p-4 rounded-xl bg-white/5 border border-white/10">
                    <div className="text-sm">
                      Order <span className="font-mono">{orderId}</span> created. Pay within{" "}
                      <span className="font-semibold">{countdown}</span>.
                    </div>
                    <div className="flex gap-2 mt-3">
                      <button
                        onClick={simulateOpenRazorpay}
                        className="px-4 py-2 rounded-xl bg-white text-black font-semibold"
                      >
                        Pay with Razorpay (demo)
                      </button>
                      <button
                        onClick={cancelOrder}
                        className="px-4 py-2 rounded-xl bg-white/10"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                {/* paying */}
                {orderStatus === "paying" && (
                  <div className="mt-4 p-4 rounded-xl bg-white/5 border border-white/10">
                    <div className="text-sm">
                      Razorpay checkout open… time left{" "}
                      <span className="font-semibold">{countdown}</span>
                    </div>
                    <div className="flex gap-2 mt-3">
                      <button
                        onClick={simulatePaymentSuccess}
                        className="px-4 py-2 rounded-xl bg-white text-black font-semibold"
                      >
                        Simulate Payment Success
                      </button>
                      <button
                        onClick={cancelOrder}
                        className="px-4 py-2 rounded-xl bg-white/10"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                {/* success */}
                {orderStatus === "success" && (
                  <div className="mt-4 p-4 rounded-xl bg-emerald-600/20 border border-emerald-500/30">
                    <div className="text-sm font-semibold text-emerald-300">
                      Payment successful!
                    </div>
                    <p className="text-xs mt-1 text-white/80">
                      Order <span className="font-mono">{orderId}</span> marked as{" "}
                      <strong>Paid</strong> (demo). You will receive a verification email. Admin
                      will deliver via WhatsApp or Email.
                    </p>
                  </div>
                )}

                {/* expired */}
                {orderStatus === "expired" && (
                  <div className="mt-4 p-4 rounded-xl bg-red-600/20 border border-red-500/30">
                    <div className="text-sm font-semibold text-red-300">
                      Order expired (10-minute timeout).
                    </div>
                  </div>
                )}

                {/* cancelled */}
                {orderStatus === "cancelled" && (
                  <div className="mt-4 p-4 rounded-xl bg-red-600/20 border border-red-500/30">
                    <div className="text-sm font-semibold text-red-300">Order cancelled.</div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* LOGIN MODAL */}
      {showLogin && (
        <div className="fixed inset-0 z-40">
          <div className="absolute inset-0 bg-black/70" onClick={() => setShowLogin(false)} />
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[92%] max-w-md bg-neutral-900 border border-white/10 rounded-2xl p-5">
            <h3 className="text-lg font-bold">Login</h3>
            <p className="text-xs text-white/60 mt-1">Demo email + OTP login.</p>
            <div className="mt-4 space-y-3">
              <input
                type="email"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10"
              />
              <div className="flex gap-2">
                <button
                  onClick={sendOtp}
                  className="px-4 py-2 rounded-xl bg-white text-black font-semibold"
                >
                  Send OTP
                </button>
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="Enter OTP"
                  className="flex-1 px-3 py-2 rounded-xl bg-white/5 border border-white/10"
                />
              </div>
              <button
                onClick={verifyOtp}
                className="w-full px-4 py-2 rounded-xl bg-white/10 border border-white/10"
              >
                Verify & Login
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="border-t border-white/10 p-4 text-xs text-white/60">
        © {new Date().getFullYear()} DEVIL OTT STORE
      </footer>

      {/* Tiny console tests */}
      <script
        dangerouslySetInnerHTML={{
          __html: `
          (function(){try{
            const f=${formatCountdown.toString()};
            console.assert(f(61000)==='01:01','countdown 61s fail');
            console.assert(f(0)==='00:00','countdown 0s fail');
            var s=(new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'})).format(500);
            console.assert(/₹/.test(s)&&/500/.test(s),'currency fail');
            console.assert(/.+@.+\\..+/.test('demo@example.com'),'email regex fail');
          }catch(e){console.warn('tests skipped',e)}})();
        `,
        }}
      />
    </div>
  );
}

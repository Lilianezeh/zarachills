"use client";

import SiteImage from "@/components/SiteImage";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { addAddress, deleteAddress, setDefaultAddress, updateProfile } from "@/app/actions/account";
import AuthForm from "@/components/account/AuthForm";
import { HeartIcon, MapPinIcon, PackageIcon, TruckIcon, UserIcon } from "@/components/icons";
import type { ActionResult } from "@/lib/admin/result";
import { useCart } from "@/lib/cart";
import { formatNaira } from "@/lib/format";
import { createClient } from "@/lib/supabase/client";

export type AccountOrder = {
  id: string;
  order_number: string;
  status: string;
  delivery_type: string;
  total: number;
  created_at: string;
  link: string;
  items: { id: string; name: string; quantity: number; image_url: string | null }[];
};
type Address = { id: string; label: string | null; address: string; state: string | null; is_default: boolean };
type Tab = "orders" | "profile" | "addresses";

const TABS = [
  { id: "orders", icon: PackageIcon, label: "My Orders" },
  { id: "profile", icon: UserIcon, label: "Profile" },
  { id: "addresses", icon: MapPinIcon, label: "Addresses" },
] as const;

const STATUS_LABEL: Record<string, string> = { pending: "Pending", processing: "Preparing", delivered: "Delivered", cancelled: "Cancelled" };
const STATUS_CLASS: Record<string, string> = {
  pending: "bg-secondary-100 text-secondary-700",
  processing: "bg-blue-100 text-blue-700",
  delivered: "bg-primary-100 text-primary-700",
};

export default function AccountView({
  user,
  orders,
  profile,
  addresses,
  states,
  resetMode = false,
  authError = false,
}: {
  user: { id: string; email: string } | null;
  orders: AccountOrder[];
  profile: { full_name: string | null; phone: string | null } | null;
  addresses: Address[];
  states: string[];
  resetMode?: boolean;
  authError?: boolean;
}) {
  const { wishlist } = useCart();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>(resetMode ? "profile" : "orders");
  const [showAuth, setShowAuth] = useState(false);

  const signOut = async () => {
    await createClient().auth.signOut();
    router.refresh();
  };

  return (
    <div className="pt-20 min-h-screen bg-gradient-to-b from-primary-50/20 to-white dark:from-dark-600 dark:to-dark-700">
      <div className="container-x py-12">
        <div className="grid lg:grid-cols-4 gap-8">
          <div className="lg:col-span-1">
            <div className="card p-6 mb-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shrink-0">
                  <UserIcon className="h-7 w-7 text-white" />
                </div>
                <div className="min-w-0">
                  <p className="font-heading font-semibold text-dark-600 dark:text-dark-100 truncate">
                    {user ? profile?.full_name || "My Account" : "Guest User"}
                  </p>
                  <p className="text-sm text-dark-200 truncate">{user ? user.email : "Not signed in"}</p>
                </div>
              </div>
              {user ? (
                <button onClick={signOut} className="btn-outline w-full text-sm">
                  Sign Out
                </button>
              ) : (
                <button onClick={() => setShowAuth(true)} className="btn-outline w-full text-sm">
                  Sign In / Create Account
                </button>
              )}
            </div>

            <nav className="card p-4" aria-label="Account sections">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  aria-current={tab === t.id ? "page" : undefined}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                    tab === t.id ? "bg-primary-50 text-primary-600" : "text-dark-600 dark:text-dark-100 hover:bg-gray-50 dark:hover:bg-dark-500"
                  }`}
                >
                  <t.icon className="h-4 w-4" />
                  {t.label}
                </button>
              ))}
              <Link
                href="/wishlist"
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-dark-600 dark:text-dark-100 hover:bg-gray-50 dark:hover:bg-dark-500 transition-colors"
              >
                <HeartIcon className="h-4 w-4" />
                Wishlist ({wishlist.length})
              </Link>
            </nav>
          </div>

          <div className="lg:col-span-3">
            {!user ? (
              <AuthCard show={showAuth} authError={authError} onShow={() => setShowAuth(true)} />
            ) : resetMode && tab === "profile" ? (
              <ResetPassword />
            ) : (
              <>
                {tab === "orders" && <Orders orders={orders} />}
                {tab === "profile" && <Profile email={user.email} profile={profile} />}
                {tab === "addresses" && <Addresses addresses={addresses} states={states} />}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function AuthCard({ show, authError, onShow }: { show: boolean; authError: boolean; onShow: () => void }) {
  if (show || authError) return <AuthForm authError={authError} />;
  return (
    <div className="card p-8 text-center">
      <UserIcon className="h-12 w-12 text-dark-200 mx-auto mb-4" />
      <h3 className="font-heading text-lg font-semibold text-dark-600 dark:text-dark-100 mb-2">Sign In to Manage Your Account</h3>
      <p className="text-dark-200 mb-6">Create an account to save your details, track orders, and keep your delivery addresses.</p>
      <button onClick={onShow} className="btn-primary">
        Sign In / Create Account
      </button>
    </div>
  );
}

function ResetPassword() {
  return (
    <div>
      <AuthForm initialMode="reset" />
    </div>
  );
}

function Orders({ orders }: { orders: AccountOrder[] }) {
  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-dark-600 dark:text-dark-100 mb-6">My Orders</h1>
      {orders.length === 0 ? (
        <div className="card p-12 text-center">
          <PackageIcon className="h-12 w-12 text-dark-200 mx-auto mb-4" />
          <h3 className="font-heading text-lg font-semibold text-dark-600 dark:text-dark-100 mb-2">No Orders Yet</h3>
          <p className="text-dark-200 mb-6">When you place an order, it will appear here.</p>
          <Link href="/shop" className="btn-primary">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <div key={o.id} className="card p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="font-mono font-bold text-primary-600">{o.order_number}</p>
                  <p className="text-sm text-dark-200">
                    {new Date(o.created_at).toLocaleDateString("en-NG", { month: "long", day: "numeric", year: "numeric" })}
                  </p>
                </div>
                <span className={`badge ${STATUS_CLASS[o.status] ?? "bg-gray-100 text-dark-200"}`}>{STATUS_LABEL[o.status] ?? o.status}</span>
              </div>
              <div className="flex gap-2 mb-4 overflow-x-auto scrollbar-hide">
                {o.items.map((i) => (
                  <div key={i.id} className="relative w-12 h-12 rounded-xl overflow-hidden bg-primary-50 shrink-0">
                    {i.image_url && (
                      <SiteImage src={i.image_url} alt={i.name} fill sizes="64px" className="object-cover" />
                    )}
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-dark-200">
                  <TruckIcon className="h-4 w-4" />
                  <span className="capitalize">{o.delivery_type}</span>
                  <span>·</span>
                  <span>{o.items.length} items</span>
                  <span>·</span>
                  {/* A full load on purpose: the link holds a secret token that analytics must never see. */}
                  <a href={o.link} className="text-primary-600 hover:text-primary-700 font-medium">
                    Details
                  </a>
                </div>
                <span className="font-heading font-bold text-primary-600">{formatNaira(o.total)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Profile({ email, profile }: { email: string; profile: { full_name: string | null; phone: string | null } | null }) {
  const router = useRouter();
  const [name, setName] = useState(profile?.full_name ?? "");
  const [phone, setPhone] = useState(profile?.phone ?? "");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [pw, setPw] = useState("");
  const [pwMsg, setPwMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const res = await updateProfile({ full_name: name, phone });
    setBusy(false);
    setMsg(res.ok ? { ok: true, text: "Profile saved." } : { ok: false, text: res.message });
    if (res.ok) router.refresh();
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pw.length < 8) return setPwMsg({ ok: false, text: "Password must be at least 8 characters." });
    const { error } = await createClient().auth.updateUser({ password: pw });
    setPwMsg(error ? { ok: false, text: error.message } : { ok: true, text: "Password updated." });
    if (!error) setPw("");
  };

  const label = "block text-sm font-medium text-dark-600 dark:text-dark-100 mb-1";
  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-dark-600 dark:text-dark-100 mb-6">Profile Settings</h1>
      <form onSubmit={save} className="card p-8 space-y-4 max-w-xl mb-6">
        <div>
          <label htmlFor="p-email" className={label}>Email</label>
          <input id="p-email" className="input-field opacity-70" value={email} readOnly />
        </div>
        <div>
          <label htmlFor="p-name" className={label}>Full name</label>
          <input id="p-name" className="input-field" value={name} onChange={(e) => setName(e.target.value)} maxLength={120} autoComplete="name" />
        </div>
        <div>
          <label htmlFor="p-phone" className={label}>Phone</label>
          <input id="p-phone" className="input-field" value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={25} autoComplete="tel" inputMode="tel" />
        </div>
        {msg && (
          <p role={msg.ok ? "status" : "alert"} className={`text-sm rounded-xl px-4 py-3 ${msg.ok ? "text-primary-700 bg-primary-50" : "text-red-600 bg-red-50"}`}>
            {msg.text}
          </p>
        )}
        <button disabled={busy} className="btn-primary disabled:opacity-60">
          {busy ? "Saving..." : "Save Changes"}
        </button>
      </form>

      <form onSubmit={changePassword} className="card p-8 space-y-4 max-w-xl">
        <h2 className="font-heading text-lg font-semibold text-dark-600 dark:text-dark-100">Change Password</h2>
        <div>
          <label htmlFor="p-pw" className={label}>New password</label>
          <input id="p-pw" type="password" className="input-field" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" minLength={8} />
        </div>
        {pwMsg && (
          <p role={pwMsg.ok ? "status" : "alert"} className={`text-sm rounded-xl px-4 py-3 ${pwMsg.ok ? "text-primary-700 bg-primary-50" : "text-red-600 bg-red-50"}`}>
            {pwMsg.text}
          </p>
        )}
        <button className="btn-outline">Update Password</button>
      </form>
    </div>
  );
}

function Addresses({ addresses, states }: { addresses: Address[]; states: string[] }) {
  const router = useRouter();
  const [adding, setAdding] = useState(false);
  const [label, setLabel] = useState("");
  const [address, setAddress] = useState("");
  const [state, setState] = useState("");
  const [isDefault, setIsDefault] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const act = async (fn: () => Promise<ActionResult>) => {
    setBusy(true);
    setError(null);
    const res = await fn();
    setBusy(false);
    if (!res.ok) return setError(res.message);
    router.refresh();
    return res;
  };

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await act(() => addAddress({ label, address, state, is_default: isDefault }));
    if (res) {
      setAdding(false);
      setLabel("");
      setAddress("");
      setState("");
      setIsDefault(false);
    }
  };

  const lbl = "block text-sm font-medium text-dark-600 dark:text-dark-100 mb-1";
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-heading text-2xl font-bold text-dark-600 dark:text-dark-100">Saved Addresses</h1>
        {!adding && addresses.length > 0 && (
          <button onClick={() => setAdding(true)} className="btn-primary !py-2 !px-4 text-sm">
            Add Address
          </button>
        )}
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-600 bg-red-50 rounded-xl px-4 py-3 mb-4">
          {error}
        </p>
      )}

      {adding && (
        <form onSubmit={add} className="card p-8 space-y-4 max-w-xl mb-6">
          <div>
            <label htmlFor="a-label" className={lbl}>Label (optional)</label>
            <input id="a-label" className="input-field" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Home, Office..." maxLength={40} />
          </div>
          <div>
            <label htmlFor="a-address" className={lbl}>Address</label>
            <textarea id="a-address" className="input-field" rows={3} required value={address} onChange={(e) => setAddress(e.target.value)} maxLength={300} autoComplete="street-address" />
          </div>
          <div>
            <label htmlFor="a-state" className={lbl}>State</label>
            {states.length > 0 ? (
              <select id="a-state" className="input-field" value={state} onChange={(e) => setState(e.target.value)}>
                <option value="">Select state</option>
                {states.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            ) : (
              <input id="a-state" className="input-field" value={state} onChange={(e) => setState(e.target.value)} maxLength={60} />
            )}
          </div>
          <label className="flex items-center gap-2 text-sm text-dark-600 dark:text-dark-100">
            <input type="checkbox" checked={isDefault} onChange={(e) => setIsDefault(e.target.checked)} className="accent-primary-500" /> Make this my default address
          </label>
          <div className="flex gap-3">
            <button disabled={busy} className="btn-primary disabled:opacity-60">
              {busy ? "Saving..." : "Save Address"}
            </button>
            <button type="button" onClick={() => setAdding(false)} className="btn-outline">
              Cancel
            </button>
          </div>
        </form>
      )}

      {addresses.length === 0 && !adding ? (
        <div className="card p-8 text-center">
          <MapPinIcon className="h-12 w-12 text-dark-200 mx-auto mb-4" />
          <h3 className="font-heading text-lg font-semibold text-dark-600 dark:text-dark-100 mb-2">No Saved Addresses</h3>
          <p className="text-dark-200 mb-6">Save a delivery address here to find it quickly.</p>
          <button onClick={() => setAdding(true)} className="btn-primary">
            Add Address
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {addresses.map((a) => (
            <div key={a.id} className="card p-6 flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="font-heading font-semibold text-dark-600 dark:text-dark-100">
                  {a.label || "Address"} {a.is_default && <span className="badge bg-primary-100 text-primary-700 ml-2">Default</span>}
                </p>
                <p className="text-sm text-dark-200 mt-1 whitespace-pre-wrap break-words">{a.address}</p>
                {a.state && <p className="text-sm text-dark-200">{a.state}</p>}
              </div>
              <div className="flex gap-3 text-sm">
                {!a.is_default && (
                  <button disabled={busy} onClick={() => act(() => setDefaultAddress(a.id))} className="text-primary-600 hover:text-primary-700 font-medium">
                    Make default
                  </button>
                )}
                <button disabled={busy} onClick={() => act(() => deleteAddress(a.id))} className="text-red-500 hover:text-red-600 font-medium">
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

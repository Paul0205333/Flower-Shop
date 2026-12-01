import { useEffect, useState } from "react";
import { apiRequest } from "../lib/api";

const emptyAddress = { street: "", city: "", province: "", postalCode: "" };

function Profile({ token, user, onBack, onUserUpdated }) {
  const [form, setForm] = useState({
    firstName: "", lastName: "", email: "", phone: "", address: emptyAddress,
    role: "customer", createdAt: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest("/users/me", { token }).then(({ user: profile }) => {
      if (!active) return;
      setForm({
        firstName: profile.firstName || "",
        lastName: profile.lastName || "",
        email: profile.email || "",
        phone: profile.phone || "",
        address: { ...emptyAddress, ...(profile.address || {}) },
        role: profile.role || "customer",
        createdAt: profile.createdAt || "",
      });
      onUserUpdated?.(profile);
    }).catch((err) => setError(err.message)).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [token]);

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const updateAddress = (key, value) => setForm((current) => ({
    ...current, address: { ...current.address, [key]: value },
  }));

  const save = async (event) => {
    event.preventDefault();
    setSaving(true); setError(""); setMessage("");
    try {
      const result = await apiRequest("/users/me", {
        token, method: "PATCH",
        body: JSON.stringify({
          firstName: form.firstName,
          lastName: form.lastName,
          phone: form.phone,
          address: form.address,
        }),
      });
      setForm((current) => ({ ...current, ...result.user, address: { ...emptyAddress, ...(result.user.address || {}) } }));
      onUserUpdated?.(result.user);
      setMessage("Your profile has been updated.");
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };

  const inputClass = "mt-1 w-full rounded-xl border border-[#c9bbc1] bg-white px-4 py-3 text-sm outline-none focus:border-[#a83f5b] focus:ring-2 focus:ring-[#f6d3df]";
  const field = (label, value, onChange, props = {}) => (
    <label className="block text-sm font-semibold text-[#51464c]">{label}
      <input className={inputClass} value={value} onChange={(event) => onChange(event.target.value)} {...props} />
    </label>
  );

  if (loading) return <main className="min-h-screen bg-[#ffe8f1] px-5 py-16 text-center text-[#796d73]">Loading profile...</main>;

  return (
    <main className="min-h-[calc(100vh-68px)] bg-[#ffe8f1] px-4 py-8 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-4xl">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-[26px] border-2 border-[#9b8b92] bg-white p-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#a83f5b]">Mayumi account</p>
            <h1 className="mt-1 font-serif text-4xl font-bold italic text-[#393438]">My Profile</h1>
            <p className="mt-2 text-sm text-[#796d73]">View and manage your personal information.</p>
          </div>
          <button onClick={onBack} className="rounded-xl border border-[#a83f5b] px-5 py-2.5 text-sm font-semibold text-[#a83f5b]">Back</button>
        </header>

        <form onSubmit={save} className="space-y-6 rounded-[26px] border-2 border-[#9b8b92] bg-white p-5 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eadde2] pb-5">
            <div><h2 className="font-serif text-2xl font-bold italic">Personal information</h2><p className="mt-1 text-xs text-[#796d73]">Your email address and account role are managed by the system.</p></div>
            <span className="rounded-full bg-[#fff0f3] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#a83f5b]">{form.role}</span>
          </div>
          {error && <p className="rounded-xl bg-[#fff0f3] p-3 text-sm text-red-700">{error}</p>}
          {message && <p className="rounded-xl bg-[#fff0f3] p-3 text-sm text-[#a83f5b]">{message}</p>}
          <div className="grid gap-4 sm:grid-cols-2">
            {field("First name", form.firstName, (v) => update("firstName", v), { required: true })}
            {field("Last name", form.lastName, (v) => update("lastName", v), { required: true })}
            {field("Email address", form.email, () => {}, { type: "email", disabled: true })}
            {field("Phone number", form.phone, (v) => update("phone", v), { type: "tel", placeholder: "Your contact number" })}
          </div>
          <div className="border-t border-[#eadde2] pt-5">
            <h2 className="mb-4 font-serif text-2xl font-bold italic">Saved address</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">{field("Street / House number / Barangay", form.address.street, (v) => updateAddress("street", v))}</div>
              {field("City", form.address.city, (v) => updateAddress("city", v))}
              {field("Province", form.address.province, (v) => updateAddress("province", v))}
              {field("Postal code", form.address.postalCode, (v) => updateAddress("postalCode", v))}
            </div>
          </div>
          <div className="border-t border-[#eadde2] pt-5">
            <p className="text-xs text-[#796d73]">Account created: {form.createdAt ? new Date(form.createdAt).toLocaleString() : "Not available"}</p>
          </div>
          <button disabled={saving} className="w-full rounded-xl bg-[#a83f5b] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#87334a] disabled:opacity-50">{saving ? "Saving..." : "Save changes"}</button>
        </form>
      </div>
    </main>
  );
}
export default Profile;

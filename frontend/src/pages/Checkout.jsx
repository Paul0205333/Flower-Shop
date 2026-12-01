import { useEffect, useState } from "react";
import { apiRequest } from "../lib/api";

function Checkout({ items, total, formatPrice, onBack, onPlaceOrder, orderPlaced, user }) {
  const savedAddress = user?.address || {};
  const [anotherRecipient, setAnotherRecipient] = useState(false);
  const [recipientName, setRecipientName] = useState(`${user?.firstName || ""} ${user?.lastName || ""}`.trim());
  const [contact, setContact] = useState(user?.phone || "");
  const [street, setStreet] = useState(savedAddress.street || "");
  const [city, setCity] = useState(savedAddress.city || "");
  const [province, setProvince] = useState(savedAddress.province || "");
  const [postalCode, setPostalCode] = useState(savedAddress.postalCode || "");
  const [paymentMethod, setPaymentMethod] = useState("cash_on_delivery");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  useEffect(() => {
    let active = true;
    apiRequest("/users/me", { token: localStorage.getItem("mayumiToken") || "" })
      .then(({ user: profile }) => {
        if (!active) return;
        setRecipientName(`${profile.firstName || ""} ${profile.lastName || ""}`.trim());
        setContact(profile.phone || "");
        setStreet(profile.address?.street || "");
        setCity(profile.address?.city || "");
        setProvince(profile.address?.province || "");
        setPostalCode(profile.address?.postalCode || "");
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);


  const handleRecipientToggle = (checked) => {
    setAnotherRecipient(checked);
    if (checked) {
      setRecipientName("");
      setContact("");
    } else {
      setRecipientName(`${user?.firstName || ""} ${user?.lastName || ""}`.trim());
      setContact(user?.phone || "");
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!recipientName.trim() || !contact.trim() || !street.trim() || !city.trim() || !province.trim() || !postalCode.trim() || items.length === 0) return;
    setSubmitting(true);
    setSubmitError("");
    Promise.resolve(onPlaceOrder({
      deliveryAddress: {
        recipientName: recipientName.trim(),
        phone: contact.trim(),
        street: street.trim(),
        city: city.trim(),
        province: province.trim(),
        postalCode: postalCode.trim(),
      },
      paymentMethod,
    }))
      .catch((error) => setSubmitError(error.message || "Unable to place order."))
      .finally(() => setSubmitting(false));
  };

  const inputClass = "w-full rounded-lg border border-[#b9aab1] px-4 py-3 text-sm outline-none focus:border-[#a83f5b] focus:ring-2 focus:ring-[#f6d3df]";
  const field = (label, value, setter, props = {}) => (
    <label className="block text-sm font-semibold text-[#51464c]">
      <span className="mb-2 block">{label}</span>
      <input className={inputClass} value={value} onChange={(event) => setter(event.target.value)} {...props} />
    </label>
  );

  if (orderPlaced) {
    return (
      <main className="min-h-[calc(100vh-68px)] bg-[#ffe8f1] px-4 py-12 sm:px-8">
        <section className="mx-auto max-w-3xl rounded-[28px] border-2 border-[#9b8b92] bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#fbe1e9] text-3xl text-[#a83f5b]">✓</div>
          <h1 className="mt-5 font-serif text-4xl font-bold italic">Thank you for your order!</h1>
          <p className="mt-3 text-sm text-[#796d73]">Your order has been placed successfully. You can track its status through your account.</p>
          <button onClick={() => window.location.assign("/")} className="mt-7 rounded-xl bg-[#a83f5b] px-8 py-3 text-sm font-semibold text-white hover:bg-[#87334a]">Continue Shopping</button>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-[calc(100vh-68px)] bg-[#ffe8f1] px-4 pb-32 pt-8 sm:px-8 lg:px-12 lg:pt-12">
      <div className="mx-auto max-w-[1440px]">
        <div className="mb-8 flex items-center justify-between rounded-[28px] border-2 border-[#9b8b92] bg-white px-6 py-7 sm:px-8">
          <h1 className="font-serif text-4xl font-bold italic text-[#393438] sm:text-5xl">Checkout</h1>
          <button onClick={onBack} className="text-sm font-medium text-[#a83f5b] hover:underline">Back to cart</button>
        </div>

        <form onSubmit={handleSubmit}>
          <section className="rounded-[26px] border-2 border-[#9b8b92] bg-white px-5 py-7 sm:px-8 sm:py-9">
            <div className="flex items-start gap-4">
              <svg viewBox="0 0 24 24" className="mt-1 h-7 w-7 shrink-0 text-[#393438]" fill="currentColor">
                <path d="M12 2a7 7 0 0 0-7 7c0 5.1 7 13 7 13s7-7.9 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5Z" />
              </svg>
              <div className="min-w-0 flex-1">
                <h2 className="mb-4 font-serif text-2xl font-bold italic">Delivery information</h2>
                <label className="mb-5 flex cursor-pointer items-center gap-3 text-sm text-[#51464c]">
                  <input type="checkbox" checked={anotherRecipient} onChange={(event) => handleRecipientToggle(event.target.checked)} className="h-4 w-4 accent-[#a83f5b]" />
                  Deliver to another person
                </label>
                <div className="grid gap-4 sm:grid-cols-2">
                  {field("Recipient name", recipientName, setRecipientName, { required: true, placeholder: "Full name" })}
                  {field("Contact number", contact, setContact, { required: true, type: "tel", placeholder: "09XX XXX XXXX" })}
                  <div className="sm:col-span-2">{field("Street / House number / Barangay", street, setStreet, { required: true, placeholder: "House number, street, barangay" })}</div>
                  {field("City", city, setCity, { required: true })}
                  {field("Province", province, setProvince, { required: true })}
                  {field("Postal code", postalCode, setPostalCode, { required: true })}
                </div>
                <p className="mt-3 text-xs text-[#8c7d84]">{anotherRecipient ? "Enter the recipient's name and contact number. You can also change the delivery address." : "These details were filled using your saved profile. You can edit them for this order without changing your profile."}</p>
              </div>
            </div>

            <div className="my-8 border-t border-[#c9bbc1]" />
            <div className="space-y-5">
              {items.length === 0 ? (
                <p className="py-6 text-center text-sm text-[#796d73]">No items selected. Return to your cart and select the flowers you want to order.</p>
              ) : items.map((item) => (
                <div key={item.id} className="flex items-center gap-4 sm:gap-7">
                  <img src={item.image} alt={item.name} className="h-24 w-24 shrink-0 object-contain sm:h-32 sm:w-32" />
                  <div className="min-w-0 flex-1">
                    <h2 className="font-serif text-xl font-bold italic text-[#393438] sm:text-3xl">{item.name}</h2>
                    <p className="mt-1 font-serif font-bold text-[#a83f5b]">{formatPrice(item.price * item.quantity)}</p>
                  </div>
                  <span className="shrink-0 text-sm text-[#51464c]">x{item.quantity}</span>
                </div>
              ))}
            </div>

            <div className="my-8 border-t border-[#c9bbc1]" />
            <div>
              <h2 className="font-sans text-2xl font-bold text-[#393438] sm:text-3xl">Payment Method</h2>
              <label className="mt-4 block max-w-sm text-sm font-semibold text-[#51464c]">
                Choose payment method
                <select value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value)} className="mt-2 w-full rounded-lg border border-[#b9aab1] bg-white px-4 py-3 font-normal outline-none focus:border-[#a83f5b]">
                  <option value="cash_on_delivery">Cash on Delivery</option>
                  <option value="gcash">GCash</option>
                  <option value="maya">Maya</option>
                  <option value="credit_card">Credit Card</option>
                  <option value="debit_card">Debit Card</option>
                </select>
              </label>
              <p className="mt-2 text-xs text-[#8c7d84]">This creates a pending payment record. Online payment processing is not connected yet.</p>
              {submitError && <p className="mt-4 rounded-lg bg-[#fff0f3] p-3 text-sm text-[#a83f5b]">{submitError}</p>}
            </div>
          </section>

          <div className="fixed bottom-0 left-0 right-0 z-30 border-t-2 border-[#9b8b92] bg-white px-4 py-4 sm:px-8">
            <div className="mx-auto flex max-w-[1440px] items-center justify-end gap-4 sm:gap-6">
              <div className="text-right">
                <p className="text-[10px] uppercase tracking-wider text-[#8c7d84]">Order total</p>
                <p className="font-serif text-lg font-bold text-[#a83f5b] sm:text-xl">{formatPrice(total)}</p>
              </div>
              <button type="submit" disabled={items.length === 0 || submitting} className="rounded-xl bg-[#a83f5b] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#87334a] disabled:cursor-not-allowed disabled:opacity-40 sm:px-9">
                {submitting ? "Placing order..." : "Place Order"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </main>
  );
}
export default Checkout;

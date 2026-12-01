import { useEffect, useState } from "react";
import { apiRequest, getImage } from "../lib/api";

const emptyProduct = { name: "", description: "", category: "", price: "", stock: 0, images: "", flowerType: "", occasion: "", colors: "", isAvailable: true };
const emptyCategory = { name: "", description: "", image: "" };
const statuses = ["pending", "confirmed", "preparing", "out_for_delivery", "delivered", "cancelled"];

function Admin({ token, onBack, onProductsChanged }) {
  const [tab, setTab] = useState("products");
  const [products, setProducts] = useState([]);
  const [archivedProducts, setArchivedProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [productImage, setProductImage] = useState(null);
  const [productImagePreview, setProductImagePreview] = useState("");
  const [productForm, setProductForm] = useState(emptyProduct);
  const [categoryForm, setCategoryForm] = useState(emptyCategory);
  const [editingProduct, setEditingProduct] = useState(null);
  const [editingCategory, setEditingCategory] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadData = async () => {
    try {
      const [p, c, o, u, archived] = await Promise.all([
        apiRequest("/products?limit=100"),
        apiRequest("/categories"),
        apiRequest("/orders?limit=100", { token }),
        apiRequest("/users", { token }),
        apiRequest("/products/admin/archived?limit=100", { token }),
      ]);
      setProducts(p.products || []);
      setArchivedProducts(archived.products || []);
      setCategories(c.categories || []);
      setOrders(o.orders || []);
      setUsers(u.users || []);
    } catch (err) { setError(err.message); }
  };

  useEffect(() => {
    let ignore = false;
    const fetchInitialData = async () => {
      try {
        const [p, c, o, u, archived] = await Promise.all([
          apiRequest("/products?limit=100"),
          apiRequest("/categories"),
          apiRequest("/orders?limit=100", { token }),
          apiRequest("/users", { token }),
          apiRequest("/products/admin/archived?limit=100", { token }),
        ]);
        if (!ignore) {
          setProducts(p.products || []);
          setArchivedProducts(archived.products || []);
          setCategories(c.categories || []);
          setOrders(o.orders || []);
          setUsers(u.users || []);
        }
      } catch (err) {
        if (!ignore) setError(err.message);
      }
    };
    fetchInitialData();
    return () => { ignore = true; };
  }, [token]);

  const saveProduct = async (event) => {
    event.preventDefault(); setError(""); setMessage("");
    const payload = new FormData();
    payload.append("name", productForm.name);
    payload.append("description", productForm.description);
    payload.append("category", productForm.category);
    payload.append("price", String(Number(productForm.price)));
    payload.append("stock", String(Number(productForm.stock)));
    payload.append("flowerType", productForm.flowerType);
    payload.append("occasion", JSON.stringify(productForm.occasion.split(",").map((x) => x.trim()).filter(Boolean)));
    payload.append("colors", JSON.stringify(productForm.colors.split(",").map((x) => x.trim()).filter(Boolean)));
    payload.append("isAvailable", String(productForm.isAvailable));
    if (productImage) payload.append("image", productImage);
    try {
      await apiRequest(editingProduct ? `/products/${editingProduct}` : "/products", { token, method: editingProduct ? "PATCH" : "POST", body: payload });
      setProductForm(emptyProduct); setProductImage(null); setProductImagePreview(""); setEditingProduct(null); setMessage("Product saved."); await loadData(); await onProductsChanged?.();
    } catch (err) { setError(err.message); }
  };
  const editProduct = (p) => {
    setEditingProduct(p._id);
    setProductForm({ name: p.name || "", description: p.description || "", category: p.category?._id || p.category || "", price: p.price ?? "", stock: p.stock ?? 0, images: "", flowerType: p.flowerType || "", occasion: (p.occasion || []).join(", "), colors: (p.colors || []).join(", "), isAvailable: p.isAvailable !== false });
    setProductImage(null); setProductImagePreview(""); setTab("products"); window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const archiveProduct = async (id) => {
    if (!window.confirm("Archive this product? It will be hidden from the storefront.")) return;
    try { await apiRequest(`/products/${id}`, { token, method: "DELETE" }); setMessage("Product archived."); await loadData(); await onProductsChanged?.(); } catch (err) { setError(err.message); }
  };
  const restoreProduct = async (id) => {
    try {
      await apiRequest(`/products/${id}/restore`, { token, method: "PATCH" });
      setMessage("Product restored and added back to the storefront.");
      await loadData();
      await onProductsChanged?.();
    } catch (err) { setError(err.message); }
  };

  const permanentlyDeleteProduct = async (product) => {
    if (!window.confirm(`Permanently delete ${product.name}? This will remove it from MongoDB and cannot be undone.`)) return;
    try {
      await apiRequest(`/products/${product._id}/permanent`, { token, method: "DELETE" });
      setMessage("Product permanently deleted.");
      await loadData();
    } catch (err) { setError(err.message); }
  };

  const saveCategory = async (event) => {
    event.preventDefault(); setError(""); setMessage("");
    try {
      await apiRequest(editingCategory ? `/categories/${editingCategory}` : "/categories", { token, method: editingCategory ? "PATCH" : "POST", body: JSON.stringify(categoryForm) });
      setCategoryForm(emptyCategory); setEditingCategory(null); setMessage("Category saved."); await loadData();
    } catch (err) { setError(err.message); }
  };
  const deleteCategory = async (id) => {
    if (!window.confirm("Delete this category? Categories assigned to products cannot be deleted.")) return;
    try { await apiRequest(`/categories/${id}`, { token, method: "DELETE" }); setMessage("Category deleted."); await loadData(); } catch (err) { setError(err.message); }
  };
  const deleteUser = async (user) => {
    if (!window.confirm(`Delete the account for ${user.firstName} ${user.lastName} (${user.email})? This cannot be undone.`)) return;
    try {
      await apiRequest(`/users/${user._id}`, { token, method: "DELETE" });
      setMessage("User deleted successfully."); await loadData();
    } catch (err) { setError(err.message); }
  };
  const changeStatus = async (id, orderStatus) => {
    try { await apiRequest(`/orders/${id}/status`, { token, method: "PATCH", body: JSON.stringify({ orderStatus }) }); setMessage("Order status updated."); await loadData(); } catch (err) { setError(err.message); }
  };
  const field = (label, value, onChange, props = {}) => <label className="block text-sm font-semibold text-[#51464c]">{label}<input value={value} onChange={onChange} {...props} className="mt-1 w-full rounded-lg border border-[#c9bbc1] px-3 py-2.5 font-normal outline-none focus:border-[#a83f5b]" /></label>;

  return (
    <main className="min-h-screen bg-[#ffe8f1] px-4 py-8 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[1440px]">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4 rounded-[26px] border-2 border-[#9b8b92] bg-white p-6">
          <div><p className="text-xs font-bold uppercase tracking-[0.25em] text-[#a83f5b]">Mayumi management</p><h1 className="mt-1 font-serif text-4xl font-bold italic">Admin dashboard</h1></div>
          <button onClick={onBack} className="rounded-xl border border-[#a83f5b] px-5 py-2.5 text-sm font-semibold text-[#a83f5b]">Back to shop</button>
        </div>
        {error && <p className="mb-4 rounded-xl bg-white p-4 text-sm text-red-700">{error}</p>}
        {message && <p className="mb-4 rounded-xl bg-white p-4 text-sm text-[#a83f5b]">{message}</p>}
        <div className="mb-6 flex flex-wrap gap-2">
          {["products", "archived", "categories", "orders", "users"].map((name) => <button key={name} onClick={() => setTab(name)} className={`rounded-full border-2 px-5 py-2 text-sm font-semibold capitalize ${tab === name ? "border-[#a83f5b] bg-[#a83f5b] text-white" : "border-[#a83f5b] text-[#a83f5b]"}`}>{name}</button>)}
        </div>

        {tab === "products" && <div className="grid gap-6 lg:grid-cols-[390px_1fr]">
          <form onSubmit={saveProduct} className="h-fit space-y-3 rounded-2xl border-2 border-[#9b8b92] bg-white p-5">
            <h2 className="font-serif text-2xl font-bold italic">{editingProduct ? "Edit product" : "Add product"}</h2>
            {field("Product name", productForm.name, e => setProductForm({ ...productForm, name: e.target.value }), { required: true })}
            <label className="block text-sm font-semibold text-[#51464c]">Description<textarea value={productForm.description} onChange={e => setProductForm({ ...productForm, description: e.target.value })} required rows="3" className="mt-1 w-full rounded-lg border border-[#c9bbc1] px-3 py-2.5 font-normal" /></label>
            <label className="block text-sm font-semibold text-[#51464c]">Category<select value={productForm.category} onChange={e => setProductForm({ ...productForm, category: e.target.value })} required className="mt-1 w-full rounded-lg border border-[#c9bbc1] px-3 py-2.5 font-normal"><option value="">Choose category</option>{categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}</select></label>
            <div className="grid grid-cols-2 gap-3">{field("Price (₱)", productForm.price, e => setProductForm({ ...productForm, price: e.target.value }), { type: "number", min: "0", step: "0.01", required: true })}{field("Stock", productForm.stock, e => setProductForm({ ...productForm, stock: e.target.value }), { type: "number", min: "0" })}</div>
            <label className="block text-sm font-semibold text-[#51464c]">Product image (JPG, PNG, WEBP · max 5 MB)
              <input type="file" accept="image/*" onChange={(e) => { const file = e.target.files?.[0] || null; setProductImage(file); setProductImagePreview(file ? URL.createObjectURL(file) : ""); }} className="mt-1 w-full rounded-lg border border-[#c9bbc1] px-3 py-2.5 text-sm font-normal file:mr-3 file:rounded-lg file:border-0 file:bg-[#fff0f3] file:px-3 file:py-2 file:font-semibold file:text-[#a83f5b]" />
              {productImagePreview && <img src={productImagePreview} alt="Selected product preview" className="mt-3 h-32 w-32 rounded-xl border object-cover" />}
              {editingProduct && !productImage && <p className="mt-1 text-xs font-normal text-[#796d73]">Leave empty to keep the current product image.</p>}
            </label>
            {field("Flower type", productForm.flowerType, e => setProductForm({ ...productForm, flowerType: e.target.value }))}
            {field("Occasions (comma separated)", productForm.occasion, e => setProductForm({ ...productForm, occasion: e.target.value }))}
            {field("Colors (comma separated)", productForm.colors, e => setProductForm({ ...productForm, colors: e.target.value }))}
            <div className="flex gap-2"><button className="flex-1 rounded-xl bg-[#a83f5b] py-3 text-sm font-bold text-white">{editingProduct ? "Save changes" : "Create product"}</button>{editingProduct && <button type="button" onClick={() => { setEditingProduct(null); setProductForm(emptyProduct); setProductImage(null); setProductImagePreview(""); }} className="rounded-xl border px-4">Cancel</button>}</div>
          </form>
          <section className="rounded-2xl border-2 border-[#9b8b92] bg-white p-5"><h2 className="mb-4 font-serif text-2xl font-bold italic">Products ({products.length})</h2><div className="space-y-3">{products.map(p => <article key={p._id} className="flex flex-wrap items-center gap-4 border-b border-[#eadde2] pb-3"><img src={getImage(p)} alt={p.name} className="h-16 w-16 rounded-lg object-cover" /><div className="min-w-0 flex-1"><h3 className="font-semibold">{p.name}</h3><p className="text-xs text-[#796d73]">{p.category?.name || "Uncategorized"} · ₱{Number(p.price).toLocaleString("en-PH")} · Stock {p.stock}</p></div><button onClick={() => editProduct(p)} className="text-sm font-semibold text-[#a83f5b]">Edit</button><button onClick={() => archiveProduct(p._id)} className="text-sm font-semibold text-red-600">Archive</button></article>)}</div></section>
        </div>}

        {tab === "archived" && <section className="rounded-2xl border-2 border-[#9b8b92] bg-white p-5">
          <div className="mb-4"><h2 className="font-serif text-2xl font-bold italic">Archived products ({archivedProducts.length})</h2><p className="mt-1 text-sm text-[#796d73]">These flowers are hidden from customers but remain saved in MongoDB.</p></div>
          {archivedProducts.length === 0 ? <p className="text-sm text-[#796d73]">No archived flowers.</p> : <div className="space-y-3">{archivedProducts.map(p => <article key={p._id} className="flex flex-wrap items-center gap-4 border-b border-[#eadde2] pb-3"><img src={getImage(p)} alt={p.name} className="h-16 w-16 rounded-lg object-cover" /><div className="min-w-0 flex-1"><h3 className="font-semibold">{p.name}</h3><p className="text-xs text-[#796d73]">{p.category?.name || "Uncategorized"} · ₱{Number(p.price).toLocaleString("en-PH")} · Stock {p.stock}</p><p className="mt-1 text-xs text-amber-700">Archived</p></div><button onClick={() => restoreProduct(p._id)} className="text-sm font-semibold text-[#a83f5b]">Restore</button><button onClick={() => permanentlyDeleteProduct(p)} className="text-sm font-semibold text-red-600">Delete permanently</button></article>)}</div>}
        </section>}

        {tab === "categories" && <div className="grid gap-6 lg:grid-cols-[390px_1fr]">
          <form onSubmit={saveCategory} className="h-fit space-y-3 rounded-2xl border-2 border-[#9b8b92] bg-white p-5"><h2 className="font-serif text-2xl font-bold italic">{editingCategory ? "Edit category" : "Add category"}</h2>{field("Name", categoryForm.name, e => setCategoryForm({ ...categoryForm, name: e.target.value }), { required: true })}<label className="block text-sm font-semibold text-[#51464c]">Description<textarea value={categoryForm.description} onChange={e => setCategoryForm({ ...categoryForm, description: e.target.value })} rows="3" className="mt-1 w-full rounded-lg border border-[#c9bbc1] px-3 py-2.5 font-normal" /></label>{field("Image URL", categoryForm.image, e => setCategoryForm({ ...categoryForm, image: e.target.value }))}<div className="flex gap-2"><button className="flex-1 rounded-xl bg-[#a83f5b] py-3 text-sm font-bold text-white">{editingCategory ? "Save changes" : "Create category"}</button>{editingCategory && <button type="button" onClick={() => { setEditingCategory(null); setCategoryForm(emptyCategory); }} className="rounded-xl border px-4">Cancel</button>}</div></form>
          <section className="rounded-2xl border-2 border-[#9b8b92] bg-white p-5"><h2 className="mb-4 font-serif text-2xl font-bold italic">Categories ({categories.length})</h2>{categories.map(c => <article key={c._id} className="flex items-center gap-3 border-b border-[#eadde2] py-3"><div className="min-w-0 flex-1"><h3 className="font-semibold">{c.name}</h3><p className="text-xs text-[#796d73]">{c.description}</p></div><button onClick={() => { setEditingCategory(c._id); setCategoryForm({ name: c.name, description: c.description || "", image: c.image || "" }); }} className="text-sm font-semibold text-[#a83f5b]">Edit</button><button onClick={() => deleteCategory(c._id)} className="text-sm font-semibold text-red-600">Delete</button></article>)}</section>
        </div>}

        {tab === "users" && <section className="rounded-2xl border-2 border-[#9b8b92] bg-white p-5">
          <h2 className="mb-4 font-serif text-2xl font-bold italic">Registered users ({users.length})</h2>
          {users.length === 0 ? <p className="text-sm text-[#796d73]">No user accounts found.</p> : <div className="space-y-3">{users.map((u) => <article key={u._id} className="flex flex-wrap items-center gap-4 border-b border-[#eadde2] pb-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#fff0f3] font-serif text-lg font-bold text-[#a83f5b]">{(u.firstName?.[0] || "U").toUpperCase()}</div>
            <div className="min-w-0 flex-1"><h3 className="font-semibold">{u.firstName} {u.lastName}</h3><p className="text-xs text-[#796d73]">{u.email} · {u.phone || "No phone number"}</p><p className="mt-1 text-xs capitalize text-[#a83f5b]">{u.role} · Joined {new Date(u.createdAt).toLocaleDateString()}</p></div>
            <button onClick={() => deleteUser(u)} disabled={u._id === JSON.parse(localStorage.getItem("mayumiUser") || "{}")._id || u._id === JSON.parse(localStorage.getItem("mayumiUser") || "{}").id} className="text-sm font-semibold text-red-600 disabled:cursor-not-allowed disabled:opacity-30">Delete</button>
          </article>)}</div>}
        </section>}

        {tab === "orders" && <section className="rounded-2xl border-2 border-[#9b8b92] bg-white p-5"><h2 className="mb-4 font-serif text-2xl font-bold italic">Customer orders ({orders.length})</h2>{orders.length === 0 ? <p className="text-sm text-[#796d73]">No orders yet.</p> : <div className="space-y-4">{orders.map(o => <article key={o._id} className="rounded-xl border border-[#eadde2] p-4"><div className="flex flex-wrap justify-between gap-3"><div><h3 className="font-semibold">{o.deliveryAddress?.recipientName || "Customer"} · ₱{Number(o.totalAmount).toLocaleString("en-PH")}</h3><p className="text-xs text-[#796d73]">{o.user?.email} · {new Date(o.createdAt).toLocaleString()}</p><p className="mt-1 text-xs text-[#796d73]">{o.items?.map(i => `${i.name} × ${i.quantity}`).join(", ")}</p></div><select value={o.orderStatus} onChange={e => changeStatus(o._id, e.target.value)} className="h-fit rounded-lg border border-[#c9bbc1] px-3 py-2 text-sm">{statuses.map(s => <option key={s} value={s}>{s.replaceAll("_", " ")}</option>)}</select></div></article>)}</div>}</section>}
      </div>
    </main>
  );
}
export default Admin;

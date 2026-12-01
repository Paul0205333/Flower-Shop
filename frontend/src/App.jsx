import { useCallback, useEffect, useMemo, useState } from "react";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Profile from "./pages/Profile";
import Header from "./components/Header";
import Login from "./components/Login";
import Register from "./components/Register";
import Admin from "./components/Admin";
import Product from "./components/Product";
import heroImage from "./assets/Hero image.webp";
import { apiRequest, getImage } from "./lib/api";

function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("mayumiUser") || "null"));
  const [token, setToken] = useState(() => localStorage.getItem("mayumiToken") || "");
  const [page, setPage] = useState(() => {
    const path = window.location.pathname;
    if (path === "/register") return "register";
    if (/^\/product\/[^/]+$/.test(path)) return "product";
    if (path === "/profile") return "profile";
    if (path === "/cart") return "cart";
    if (path === "/checkout") return "checkout";
    if (path === "/admin") return "admin";
    return localStorage.getItem("mayumiToken") ? "home" : "login";
  });
  const [products, setProducts] = useState([]);
  const [selectedProductId, setSelectedProductId] = useState(() => window.location.pathname.match(/^\/product\/([^/]+)$/)?.[1] || "");
  const [categories, setCategories] = useState([]);
  const [cart, setCart] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [notice, setNotice] = useState("");
  const [orderPlaced, setOrderPlaced] = useState(false);

  const navigate = useCallback((nextPage) => {
    const path = nextPage === "home" ? "/" : `/${nextPage}`;
    window.history.pushState({ page: nextPage }, "", path);
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const navigateToProduct = useCallback((productId) => {
    setSelectedProductId(productId);
    window.history.pushState({ page: "product", productId }, "", `/product/${productId}`);
    setPage("product");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const loadStore = useCallback(async () => {
    try {
      const [productData, categoryData] = await Promise.all([
        apiRequest("/products?limit=100"),
        apiRequest("/categories"),
      ]);
      setProducts(productData.products || []);
      setCategories(categoryData.categories || []);
    } catch (error) { setNotice(error.message); }
  }, []);

  const loadCart = useCallback(async (authToken = token) => {
    if (!authToken) { setCart([]); return; }
    try {
      const data = await apiRequest("/cart", { token: authToken });
      setCart((data.cart?.items || []).filter(item => item.product).map(item => ({
        id: item._id,
        productId: item.product._id,
        name: item.product.name,
        price: item.product.price,
        image: getImage(item.product),
        stock: item.product.stock,
        quantity: item.quantity,
        selected: true,
      })));
    } catch (error) { setNotice(error.message); }
  }, [token]);

  useEffect(() => { loadStore(); }, [loadStore]);
  useEffect(() => { if (token) loadCart(token); }, [token, loadCart]);
  useEffect(() => {
    if (!token) return;
    apiRequest("/users/me", { token }).then(({ user: freshUser }) => {
      setUser(freshUser);
      localStorage.setItem("mayumiUser", JSON.stringify(freshUser));
    }).catch(() => {});
  }, [token]);

  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      const productMatch = path.match(/^\/product\/([^/]+)$/);
      if (productMatch) { setSelectedProductId(productMatch[1]); setPage("product"); }
      else if (path === "/register") setPage("register");
      else if (path === "/profile") setPage("profile");
      else if (path === "/cart") setPage("cart");
      else if (path === "/checkout") setPage("checkout");
      else if (path === "/admin") setPage(user?.role === "admin" ? "admin" : "home");
      else setPage(user ? "home" : "login");
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [user]);

  const saveSession = (data) => {
    localStorage.setItem("mayumiToken", data.token);
    localStorage.setItem("mayumiUser", JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    setAuthError("");
    navigate(data.user.role === "admin" ? "admin" : "home");
  };

  const handleLogin = async (credentials) => {
    setAuthLoading(true); setAuthError("");
    try { saveSession(await apiRequest("/users/login", { method: "POST", body: JSON.stringify(credentials) })); }
    catch (error) { setAuthError(error.message); }
    finally { setAuthLoading(false); }
  };

  const handleRegister = async (details) => {
    if (details.passwordMismatch) { setAuthError("Passwords do not match."); return; }
    setAuthLoading(true); setAuthError("");
    try { saveSession(await apiRequest("/users/register", { method: "POST", body: JSON.stringify(details) })); }
    catch (error) { setAuthError(error.message); }
    finally { setAuthLoading(false); }
  };

  const logout = () => {
    localStorage.removeItem("mayumiToken");
    localStorage.removeItem("mayumiUser");
    setToken(""); setUser(null); setCart([]); setPage("login"); navigate("login");
  };

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const selectedItems = cart.filter(item => item.selected);
  const selectedTotal = selectedItems.reduce((total, item) => total + item.price * item.quantity, 0);
  const formatPrice = (price) => `₱ ${Number(price).toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const addToCart = async (product) => {
    if (!user) { navigate("login"); return; }
    try {
      await apiRequest("/cart/items", { token, method: "POST", body: JSON.stringify({ productId: product._id, quantity: 1 }) });
      await loadCart(token); setNotice(`${product.name} added to your cart.`);
    } catch (error) { setNotice(error.message); }
  };

  const updateQuantity = async (id, amount) => {
    const item = cart.find(entry => entry.id === id);
    if (!item) return;
    const quantity = Math.max(1, item.quantity + amount);
    try { await apiRequest(`/cart/items/${id}`, { token, method: "PATCH", body: JSON.stringify({ quantity }) }); await loadCart(token); }
    catch (error) { setNotice(error.message); }
  };
  const toggleItem = (id) => setCart(current => current.map(item => item.id === id ? { ...item, selected: !item.selected } : item));
  const toggleAll = (selected) => setCart(current => current.map(item => ({ ...item, selected })));
  const removeItem = async (id) => {
    try { await apiRequest(`/cart/items/${id}`, { token, method: "DELETE" }); await loadCart(token); }
    catch (error) { setNotice(error.message); }
  };

  const filteredProducts = useMemo(() => products.filter(product => {
    const categoryName = product.category?.name || "";
    const matchesCategory = activeCategory === "All" || categoryName === activeCategory;
    const matchesSearch = `${product.name} ${product.description || ""}`.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  }), [products, activeCategory, searchTerm]);

  const proceedToCheckout = async () => {
    try {
      // The backend checks out the entire cart, so remove unchecked items first.
      const unselected = cart.filter(item => !item.selected);
      for (const item of unselected) await apiRequest(`/cart/items/${item.id}`, { token, method: "DELETE" });
      await loadCart(token);
      navigate("checkout");
    } catch (error) { setNotice(error.message); }
  };

  const placeOrder = async ({ deliveryAddress, paymentMethod }) => {
    try {
      const orderData = await apiRequest("/orders", {
        token, method: "POST",
        body: JSON.stringify({ deliveryAddress, deliveryInstructions: "" }),
      });
      await apiRequest("/payments", {
        token, method: "POST",
        body: JSON.stringify({ orderId: orderData.order._id, paymentMethod }),
      });
      setOrderPlaced(true); setCart([]); setNotice("Your order has been placed successfully.");
    } catch (error) { setNotice(error.message); throw error; }
  };

  if (page === "login" || (!user && !["register", "product"].includes(page))) {
    return <Login onLogin={handleLogin} onShowRegister={() => navigate("register")} error={authError} loading={authLoading} />;
  }
  if (page === "register") {
    return <Register onRegister={handleRegister} onShowLogin={() => navigate("login")} error={authError} loading={authLoading} />;
  }

  return (
    <div className="min-h-screen bg-[#ffe8f1] text-[#393438]">
      <Header cartCount={cartCount} user={user} onNavigate={navigate} onLogout={logout} searchTerm={searchTerm} onSearch={setSearchTerm} />
      {notice && <div className="mx-auto mt-3 flex max-w-[1440px] items-center justify-between rounded-xl bg-white px-5 py-3 text-sm text-[#a83f5b] shadow-sm"><span>{notice}</span><button onClick={() => setNotice("")} aria-label="Dismiss">×</button></div>}

      {page === "admin" && user?.role === "admin" && <Admin token={token} onBack={() => navigate("home")} onProductsChanged={loadStore} />}
      {page === "profile" && <Profile token={token} user={user} onBack={() => navigate(user?.role === "admin" ? "admin" : "home")} onUserUpdated={(updatedUser) => {
        setUser(updatedUser);
        localStorage.setItem("mayumiUser", JSON.stringify(updatedUser));
      }} />}
      {page === "product" && <Product productId={selectedProductId} token={token} user={user} onBack={() => navigate("home")} onAddToCart={addToCart} />}

      {page === "home" && (
        <>
          <main className="mx-auto max-w-[1440px] px-5 pb-16 pt-10 sm:px-8 lg:px-12 lg:pt-16">
            <section className="relative isolate flex items-center overflow-visible rounded-[28px] border-2 border-[#9b8b92] bg-white px-7 py-8 sm:px-12 lg:px-16">
              <div className="relative z-10 max-w-[590px]">
                <p className="mb-2 text-sm font-semibold uppercase tracking-[0.28em] text-[#a83f5b]">Fresh flowers, heartfelt moments</p>
                <h1 className="font-serif text-7xl font-black italic leading-[0.95] tracking-[-0.06em] text-[#393438] sm:text-8xl lg:text-[112px]">mayumi</h1>
                <h2 className="mt-6 font-sans text-xl font-bold text-[#a83f5b] sm:text-2xl">Where Every Bloom Tells a Story.</h2>
                <p className="mt-5 max-w-[510px] font-[Arial] text-[13.5px] leading-[1.5] text-[#5d5559]">Discover the beauty of fresh flowers with Mayumi, your trusted online flower shop in the Philippines. With flowers sourced from Dangwa, Manila, and other local growers, we offer a wide variety of fresh blooms and beautifully arranged bouquets for every occasion. From simple gestures to special celebrations, Mayumi makes every flower order special, easy, and meaningful.</p>
                <a href="#shop" className="mt-8 inline-flex rounded-full border-2 border-[#9b8b92] bg-[#ffe8f1] px-8 py-3 text-sm font-semibold text-[#51464c] transition hover:bg-[#a83f5b] hover:text-white">ORDER NOW!</a>
              </div>
              <div className="pointer-events-none absolute -right-8 bottom-0 top-0 hidden w-[49%] items-end justify-center lg:flex"><img src={heroImage} alt="A fresh arrangement of pink flowers" className="h-[471px] w-[450px] object-contain object-bottom" /><span className="absolute right-[12%] top-[18%] -rotate-12 font-serif text-7xl text-[#f5a9c0]">♡</span></div>
              <div className="pointer-events-none absolute -right-20 bottom-0 top-0 w-[55%] opacity-10 lg:hidden"><img src="https://images.unsplash.com/photo-1520763185298-1b434c919102?w=700&auto=format&fit=crop" alt="" className="h-full w-full object-cover" /></div>
            </section>

            <section id="shop" className="scroll-mt-24 pt-16 sm:pt-20">
              <div className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><p className="mb-1 text-xs font-semibold uppercase tracking-[0.25em] text-[#a83f5b]">Find your perfect bloom</p><h2 className="font-serif text-4xl font-bold italic sm:text-5xl">Our Products</h2></div><p className="text-sm text-[#796d73]">{filteredProducts.length} flowers and arrangements</p></div>
              <div className="mb-8 flex gap-2 overflow-x-auto pb-2">
                {["All", ...categories.map(category => category.name)].map(category => <button key={category} onClick={() => setActiveCategory(category)} className={`shrink-0 rounded-full border-2 px-4 py-2 font-serif text-sm italic transition ${activeCategory === category ? "border-[#a83f5b] bg-[#a83f5b] text-white" : "border-[#a83f5b] bg-transparent text-[#a83f5b] hover:bg-white"}`}>{category}</button>)}
              </div>
              {filteredProducts.length ? <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                {filteredProducts.map(product => <article key={product._id} className="flex min-h-[455px] flex-col rounded-xl border-2 border-[#9b8b92] bg-white p-3 transition duration-300 hover:-translate-y-1 hover:shadow-lg">
                  <div className="relative flex h-56 items-center justify-center overflow-hidden rounded-lg bg-white p-3"><span className="absolute left-2 top-2 z-10 rounded-full bg-[#a83f5b] px-3 py-1.5 font-serif text-xs italic text-white">{product.category?.name || "Flowers"}</span><img src={getImage(product)} alt={product.name} className="h-full w-full object-contain" /></div>
                  <div className="flex flex-1 flex-col items-center px-2 pb-2 pt-3 text-center"><h3 className="mt-2 min-h-[58px] font-serif text-2xl font-bold italic leading-tight text-[#393438]">{product.name}</h3><p className="mt-3 font-serif text-lg font-bold text-[#a83f5b]">{formatPrice(product.price)}</p><p className="mb-3 text-xs text-[#796d73]">{product.stock > 0 ? `${product.stock} available` : "Out of stock"}</p><button onClick={() => navigateToProduct(product._id)} className="mb-2 mt-auto flex w-full items-center justify-center rounded-xl border-2 border-[#a83f5b] px-4 py-3 text-xs font-semibold uppercase tracking-wide text-[#a83f5b] transition hover:bg-[#fff0f3]">View Details & Reviews</button><button disabled={!product.stock} onClick={() => addToCart(product)} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#a83f5b] px-4 py-3 text-xs font-semibold uppercase tracking-wide text-white transition hover:bg-[#87334a] disabled:cursor-not-allowed disabled:opacity-40">Add to Cart</button></div>
                </article>)}
              </div> : <p className="rounded-2xl border-2 border-[#9b8b92] bg-white py-16 text-center text-[#796d73]">No flowers found. Try another search or category.</p>}
            </section>
            <section id="about" className="mt-16 rounded-2xl border-2 border-[#9b8b92] bg-white px-6 py-8 text-center sm:px-12"><h2 className="font-serif text-3xl font-bold italic">A little joy, delivered.</h2><p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-[#6d6268]">Thoughtfully selected blooms for birthdays, celebrations, anniversaries, and everyday moments.</p></section>
          </main>
          <footer className="border-t-2 border-[#9b8b92] bg-white px-6 py-6 text-center text-sm text-[#796d73]">© {new Date().getFullYear()} Mayumi Flowers. Where every bloom tells a story.</footer>
        </>
      )}

      {page === "cart" && <Cart cart={cart} onQuantityChange={updateQuantity} onToggleItem={toggleItem} onToggleAll={toggleAll} onRemove={removeItem} onContinueShopping={() => navigate("home")} onCheckout={proceedToCheckout} selectedTotal={selectedTotal} selectedCount={selectedItems.reduce((total, item) => total + item.quantity, 0)} formatPrice={formatPrice} />}
      {page === "checkout" && <Checkout items={cart} total={cart.reduce((sum, item) => sum + item.price * item.quantity, 0)} formatPrice={formatPrice} onBack={() => navigate("cart")} onPlaceOrder={placeOrder} orderPlaced={orderPlaced} user={user} />}
    </div>
  );
}

export default App;

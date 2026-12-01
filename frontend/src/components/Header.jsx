function Header({ cartCount = 0, user, onNavigate, onLogout, searchTerm, onSearch }) {
  return (
    <header className="sticky top-0 z-40 border-b-2 border-[#9b8b92] bg-white">
      <div className="mx-auto flex min-h-[68px] max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
        <button onClick={() => onNavigate("home")} className="font-serif text-3xl font-black italic tracking-tight text-[#393438]" aria-label="Mayumi home">mayumi</button>
        <nav className="hidden items-center gap-8 text-sm font-medium text-[#62575d] md:flex">
          <button onClick={() => onNavigate("home")} className="transition hover:text-[#a83f5b]">Home</button>
          <a href="/#shop" className="transition hover:text-[#a83f5b]">Our Products</a>
          <a href="/#about" className="transition hover:text-[#a83f5b]">About</a>
          {user?.role === "admin" && <button onClick={() => onNavigate("admin")} className="font-bold text-[#a83f5b]">Admin</button>}
        </nav>
        <div className="flex items-center gap-3">
          <label className="hidden w-48 items-center rounded-full border border-[#d9cbd1] bg-[#fff8fb] px-3 py-2 sm:flex lg:w-64">
            <svg viewBox="0 0 24 24" className="mr-2 h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="11" cy="11" r="7" /><path d="m16 16 4 4" /></svg>
            <input value={searchTerm} onChange={(e) => onSearch(e.target.value)} placeholder="Search flowers..." className="w-full bg-transparent text-sm outline-none placeholder:text-[#9b8b92]" />
          </label>
          {user ? <><button onClick={() => onNavigate("profile")} className="hidden text-sm font-semibold text-[#a83f5b] hover:underline sm:inline">My Profile</button><span className="hidden text-sm text-[#62575d] sm:inline">Hi, {user.firstName}</span><button onClick={onLogout} className="rounded-full border border-[#a83f5b] px-4 py-2 text-xs font-semibold text-[#a83f5b] hover:bg-[#fff0f3]">Logout</button></> : <button onClick={() => onNavigate("login")} className="rounded-full border border-[#a83f5b] px-4 py-2 text-xs font-semibold text-[#a83f5b] hover:bg-[#fff0f3]">Sign in</button>}
          <button onClick={() => onNavigate("cart")} aria-label={`Shopping cart, ${cartCount} items`} className="relative rounded-full p-2 text-[#51464c] transition hover:bg-[#ffe8f1] hover:text-[#a83f5b]">
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3h2l2.4 11.5a2 2 0 0 0 2 1.5h8.8a2 2 0 0 0 1.9-1.4L22 7H6" /><circle cx="10" cy="20" r="1" /><circle cx="18" cy="20" r="1" /></svg>
            <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#a83f5b] px-1 text-[10px] font-bold text-white">{cartCount}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
export default Header;

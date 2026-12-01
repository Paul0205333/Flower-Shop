import heroImage from "../assets/Hero image.webp";
function Login({ onLogin, onShowRegister, error, loading }) {
  const handleSubmit = (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    onLogin({ email: form.get("email"), password: form.get("password") });
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#ffe8f1] px-5 py-12">
      <section className="grid w-full max-w-5xl overflow-hidden rounded-[30px] border-2 border-[#9b8b92] bg-white shadow-xl md:grid-cols-2">
        <div className="relative hidden min-h-[600px] items-end overflow-hidden bg-[#f8dce6] p-12 md:flex">
          <img src={heroImage} alt="Mayumi flower arrangement" className="absolute inset-0 h-full w-full object-cover opacity-75" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#542b3b]/75 via-transparent to-transparent" />
          <div className="relative text-white">
            <p className="text-xs font-semibold uppercase tracking-[0.3em]">Fresh flowers, heartfelt moments</p>
            <h1 className="mt-3 font-serif text-6xl font-black italic">mayumi</h1>
            <p className="mt-3 max-w-sm text-sm leading-6">Where every bloom tells a story. Sign in to find the perfect flowers for every occasion.</p>
          </div>
        </div>
        <div className="flex items-center px-7 py-12 sm:px-12">
          <form onSubmit={handleSubmit} className="mx-auto w-full max-w-md">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#a83f5b]">Welcome back</p>
            <h2 className="mt-2 font-serif text-4xl font-bold italic text-[#393438]">Sign in</h2>
            <p className="mt-2 text-sm text-[#796d73]">Enter your account details to continue.</p>
            {error && <p className="mt-5 rounded-xl bg-[#fff0f3] px-4 py-3 text-sm text-[#a83f5b]">{error}</p>}
            <label className="mt-7 block text-sm font-semibold text-[#51464c]">Email address
              <input name="email" type="email" required autoComplete="email" placeholder="you@example.com" className="mt-2 w-full rounded-xl border border-[#c9bbc1] px-4 py-3 outline-none focus:border-[#a83f5b] focus:ring-2 focus:ring-[#f6d3df]" />
            </label>
            <label className="mt-5 block text-sm font-semibold text-[#51464c]">Password
              <input name="password" type="password" required autoComplete="current-password" placeholder="Enter your password" className="mt-2 w-full rounded-xl border border-[#c9bbc1] px-4 py-3 outline-none focus:border-[#a83f5b] focus:ring-2 focus:ring-[#f6d3df]" />
            </label>
            <button disabled={loading} className="mt-7 w-full rounded-xl bg-[#a83f5b] py-3.5 text-sm font-bold text-white transition hover:bg-[#87334a] disabled:opacity-60">{loading ? "Signing in..." : "Sign In"}</button>
            <p className="mt-6 text-center text-sm text-[#796d73]">Don't have an account? <button type="button" onClick={onShowRegister} className="font-bold text-[#a83f5b] hover:underline">Create one</button></p>
          </form>
        </div>
      </section>
    </main>
  );
}
export default Login;

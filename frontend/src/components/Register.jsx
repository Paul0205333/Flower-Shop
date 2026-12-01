import heroImage from "../assets/Hero image.webp";
function Register({ onRegister, onShowLogin, error, loading }) {
  const handleSubmit = (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = form.get("password");
    if (password !== form.get("confirmPassword")) return onRegister({ passwordMismatch: true });
    onRegister({
      firstName: form.get("firstName"),
      lastName: form.get("lastName"),
      email: form.get("email"),
      phone: form.get("phone"),
      password,
    });
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#ffe8f1] px-5 py-12">
      <section className="grid w-full max-w-5xl overflow-hidden rounded-[30px] border-2 border-[#9b8b92] bg-white shadow-xl md:grid-cols-2">
        <div className="relative hidden min-h-[650px] items-end overflow-hidden bg-[#f8dce6] p-12 md:flex">
          <img src={heroImage} alt="Mayumi flowers" className="absolute inset-0 h-full w-full object-cover opacity-75" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#542b3b]/75 via-transparent to-transparent" />
          <div className="relative text-white"><p className="text-xs font-semibold uppercase tracking-[0.3em]">A little joy, delivered</p><h1 className="mt-3 font-serif text-6xl font-black italic">mayumi</h1><p className="mt-3 max-w-sm text-sm leading-6">Create an account and make every moment more meaningful with flowers.</p></div>
        </div>
        <div className="flex items-center px-7 py-10 sm:px-12">
          <form onSubmit={handleSubmit} className="mx-auto w-full max-w-md">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#a83f5b]">Join Mayumi</p>
            <h2 className="mt-2 font-serif text-4xl font-bold italic text-[#393438]">Create account</h2>
            <p className="mt-2 text-sm text-[#796d73]">Register as a customer to start shopping.</p>
            {error && <p className="mt-4 rounded-xl bg-[#fff0f3] px-4 py-3 text-sm text-[#a83f5b]">{error}</p>}
            <div className="mt-6 grid grid-cols-2 gap-3">
              <label className="text-sm font-semibold text-[#51464c]">First name<input name="firstName" required className="mt-2 w-full rounded-xl border border-[#c9bbc1] px-3 py-3 font-normal outline-none focus:border-[#a83f5b]" /></label>
              <label className="text-sm font-semibold text-[#51464c]">Last name<input name="lastName" required className="mt-2 w-full rounded-xl border border-[#c9bbc1] px-3 py-3 font-normal outline-none focus:border-[#a83f5b]" /></label>
            </div>
            <label className="mt-4 block text-sm font-semibold text-[#51464c]">Email address<input name="email" type="email" required autoComplete="email" className="mt-2 w-full rounded-xl border border-[#c9bbc1] px-4 py-3 font-normal outline-none focus:border-[#a83f5b]" /></label>
            <label className="mt-4 block text-sm font-semibold text-[#51464c]">Phone number<input name="phone" type="tel" className="mt-2 w-full rounded-xl border border-[#c9bbc1] px-4 py-3 font-normal outline-none focus:border-[#a83f5b]" /></label>
            <label className="mt-4 block text-sm font-semibold text-[#51464c]">Password<input name="password" type="password" minLength="8" required autoComplete="new-password" className="mt-2 w-full rounded-xl border border-[#c9bbc1] px-4 py-3 font-normal outline-none focus:border-[#a83f5b]" /></label>
            <label className="mt-4 block text-sm font-semibold text-[#51464c]">Confirm password<input name="confirmPassword" type="password" minLength="8" required autoComplete="new-password" className="mt-2 w-full rounded-xl border border-[#c9bbc1] px-4 py-3 font-normal outline-none focus:border-[#a83f5b]" /></label>
            <button disabled={loading} className="mt-6 w-full rounded-xl bg-[#a83f5b] py-3.5 text-sm font-bold text-white transition hover:bg-[#87334a] disabled:opacity-60">{loading ? "Creating account..." : "Create Account"}</button>
            <p className="mt-5 text-center text-sm text-[#796d73]">Already registered? <button type="button" onClick={onShowLogin} className="font-bold text-[#a83f5b] hover:underline">Sign in</button></p>
          </form>
        </div>
      </section>
    </main>
  );
}
export default Register;

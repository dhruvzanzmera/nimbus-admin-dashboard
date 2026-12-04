import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from "../auth";
import { Icon, icons } from "../components/Icon";

const AUTH_COPY = {
  login: {
    eyebrow: "Welcome back",
    title: "Sign in to your workspace",
    description: "Your store, team, and performance — all in one place.",
  },
  register: {
    eyebrow: "Get started",
    title: "Create your account",
    description: "Set up your Nimbus workspace in just a few moments.",
  },
  forgot: {
    eyebrow: "Account recovery",
    title: "Forgot your password?",
    description: "Enter the email linked to your workspace to continue.",
  },
  reset: {
    eyebrow: "Choose a new password",
    title: "Reset your password",
    description: "Create a strong password you haven’t used before.",
  },
  change: {
    eyebrow: "Account security",
    title: "Change your password",
    description: "Keep your workspace protected with a fresh password.",
  },
};

function BrandMark({ light = false }) {
  return (
    <div className="flex items-center gap-3">
      <div className={`flex h-10 w-10 items-center justify-center rounded-2xl ${light ? "bg-white text-slate-950" : "bg-slate-950 text-white"} shadow-lg`}>
        <span className="font-display text-lg font-extrabold">N</span>
      </div>
      <div>
        <p className={`font-display text-lg font-bold tracking-tight ${light ? "text-white" : "text-slate-900"}`}>Nimbus</p>
        <p className={`text-[10px] font-semibold uppercase tracking-[0.2em] ${light ? "text-slate-400" : "text-slate-500"}`}>Commerce suite</p>
      </div>
    </div>
  );
}

function AuthBackdrop() {
  return (
    <aside className="auth-showcase relative hidden min-h-screen overflow-hidden bg-[#101b2c] px-8 py-8 text-white md:flex md:flex-col md:justify-between xl:px-16">
      <div className="auth-grid absolute inset-0 opacity-30" />
      <div className="absolute -left-32 top-1/4 h-96 w-96 rounded-full bg-[#41678f]/25 blur-3xl" />
      <div className="absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-[#2563eb]/15 blur-3xl" />
      <div className="relative z-10"><BrandMark light /></div>

      <div className="relative z-10 max-w-xl py-12">
        <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9fc3f4]">
          <Icon path={icons.sparkles} className="h-3.5 w-3.5" />
          Commerce, considered
        </span>
        <h1 className="font-display text-4xl font-semibold leading-[1.12] tracking-[-0.045em] xl:text-6xl">
          Your business,
          <br />
          <span className="text-[#9fc3f4]">beautifully</span> in balance.
        </h1>
        <p className="mt-6 max-w-md text-sm leading-7 text-slate-300">
          A calm, powerful command center for the people building what comes next.
        </p>

        <div className="mt-12 grid max-w-lg grid-cols-2 gap-3">
          <div className="rounded-2xl border border-white/10 bg-white/[0.055] p-4 backdrop-blur">
            <p className="text-[10px] font-medium uppercase tracking-[0.15em] text-slate-400">Store performance</p>
            <p className="mt-2 font-display text-2xl font-semibold">$284,391</p>
            <p className="mt-1 text-[11px] text-emerald-300">↗ 12.4% this month</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.055] p-4 backdrop-blur">
            <p className="text-[10px] font-medium uppercase tracking-[0.15em] text-slate-400">Built for your team</p>
            <p className="mt-2 font-display text-2xl font-semibold">One clear view</p>
            <p className="mt-1 text-[11px] text-[#9fc3f4]">Thoughtful role access</p>
          </div>
        </div>
      </div>

      <p className="relative z-10 text-[11px] text-slate-500">© 2026 Nimbus Commerce. Made for better decisions.</p>
    </aside>
  );
}

function Field({ label, type = "text", value, onChange, placeholder, autoComplete, required = true }) {
  return (
    <label className="block">
      <span className="mb-2 block text-[12px] font-semibold text-slate-700">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required={required}
        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-[13px] text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-[#2563eb] focus:ring-4 focus:ring-[#2563eb]/10"
      />
    </label>
  );
}

export default function Auth({ mode, user, onLogin, onDemoLogin, onRegister, onForgot, onReset, onChangePassword }) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState(searchParams.get("email") || user?.email || "");
  const [password, setPassword] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const copy = AUTH_COPY[mode];

  useEffect(() => {
    document.title = `${copy?.title || "Account security"} | Nimbus`;
  }, [copy]);

  const run = async (action) => {
    setError("");
    setBusy(true);
    try {
      await action();
    } catch (actionError) {
      setError(actionError.message || "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const validatePassword = () => {
    if (password.length < 8) throw new Error("Use at least 8 characters for your password.");
    if (password !== confirmation) throw new Error("The passwords don’t match.");
  };

  const submit = (event) => {
    event.preventDefault();
    if (mode === "login") {
      return run(async () => {
        const signedInUser = await onLogin(email, password);
        navigate(signedInUser.role === "Staff" ? "/orders" : "/", { replace: true });
      });
    }
    if (mode === "register") {
      return run(async () => {
        validatePassword();
        const newUser = await onRegister(name, email, password);
        navigate("/orders", { replace: true, state: { welcome: newUser.name } });
      });
    }
    if (mode === "forgot") {
      return run(async () => {
        await onForgot(email);
        navigate(`/reset-password?email=${encodeURIComponent(email.trim())}`);
      });
    }
    if (mode === "reset") {
      return run(async () => {
        validatePassword();
        await onReset(email, password);
        navigate("/login", { replace: true, state: { passwordReset: true } });
      });
    }
    return run(async () => {
      validatePassword();
      await onChangePassword(currentPassword, password);
      setPassword("");
      setCurrentPassword("");
      setConfirmation("");
      navigate("/", { replace: true });
    });
  };

  const title = copy?.title || AUTH_COPY.login.title;
  const footerLink = mode === "login"
    ? <p className="mt-6 text-center text-[12px] text-slate-500">New to Nimbus? <Link to="/register" className="font-semibold text-[#2563eb] hover:underline">Create an account</Link></p>
    : mode === "register"
      ? <p className="mt-6 text-center text-[12px] text-slate-500">Already have an account? <Link to="/login" className="font-semibold text-[#2563eb] hover:underline">Sign in</Link></p>
      : mode === "change"
        ? null
        : <p className="mt-6 text-center text-[12px] text-slate-500"><Link to="/login" className="inline-flex items-center gap-1 font-semibold text-[#2563eb] hover:underline"><Icon path={icons.chevronLeft} className="h-3.5 w-3.5" /> Back to sign in</Link></p>;

  const handleDemoLogin = (demoUser) => run(async () => {
    const signedInUser = await onDemoLogin(demoUser);
    navigate(signedInUser.role === "Staff" ? "/orders" : "/", { replace: true });
  });

  return (
    <div className="min-h-screen bg-[#f4f6f9] md:grid md:grid-cols-[1.04fr_.96fr]">
      <AuthBackdrop />
      <main className="flex min-h-screen flex-col px-5 py-6 sm:px-10 md:px-8 xl:px-16">
        <div className="flex items-center md:hidden">
          <BrandMark />
        </div>

        <div className="mx-auto flex w-full max-w-[430px] flex-1 flex-col justify-center py-10 md:py-12">
          <div className="mb-7">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#2563eb]">{copy?.eyebrow || "Account security"}</p>
            <h2 className="font-display text-[28px] font-semibold tracking-[-0.04em] text-slate-900 sm:text-[32px]">{title}</h2>
            <p className="mt-2 text-[13px] leading-6 text-slate-500">{copy?.description}</p>
          </div>

          <form onSubmit={submit} className="space-y-4">
            {mode === "register" && <Field label="Full name" value={name} onChange={setName} placeholder="Your name" autoComplete="name" />}
            {mode === "change" && <Field label="Current password" type="password" value={currentPassword} onChange={setCurrentPassword} placeholder="Enter your current password" autoComplete="current-password" />}
            <Field label="Work email" type="email" value={email} onChange={setEmail} placeholder="you@company.com" autoComplete="email" />
            {["login", "register", "reset", "change"].includes(mode) && (
              <Field
                label={mode === "login" ? "Password" : "New password"}
                type="password"
                value={password}
                onChange={setPassword}
                placeholder={mode === "login" ? "Enter your password" : "At least 8 characters"}
                autoComplete={mode === "login" ? "current-password" : "new-password"}
              />
            )}
            {["register", "reset", "change"].includes(mode) && (
              <Field label="Confirm password" type="password" value={confirmation} onChange={setConfirmation} placeholder="Re-enter your password" autoComplete="new-password" />
            )}

            {mode === "login" && (
              <div className="flex justify-end">
                <Link to="/forgot-password" className="text-[11px] font-semibold text-[#2563eb] hover:underline">Forgot password?</Link>
              </div>
            )}

            {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12px] text-red-700">{error}</p>}

            <button type="submit" disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#15243a] px-4 py-3 text-[13px] font-semibold text-white shadow-[0_8px_18px_-8px_rgba(21,36,58,.6)] transition hover:bg-[#203653] disabled:cursor-wait disabled:opacity-60">
              {busy ? "Please wait…" : mode === "login" ? "Sign in to Nimbus" : mode === "register" ? "Create account" : mode === "forgot" ? "Continue to reset" : mode === "reset" ? "Save new password" : "Update password"}
              {!busy && <Icon path={icons.arrowRight} className="h-4 w-4" />}
            </button>
          </form>

          {mode === "login" && (
            <div className="mt-8">
              <div className="relative mb-4 text-center">
                <span className="relative z-10 bg-[#f4f6f9] px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">Or explore with a demo role</span>
                <span className="absolute left-0 right-0 top-1/2 h-px bg-slate-200" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                {DEMO_ACCOUNTS.map((demoUser) => (
                  <button
                    type="button"
                    key={demoUser.role}
                    onClick={() => handleDemoLogin(demoUser)}
                    disabled={busy}
                    className="group flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-left transition hover:border-[#c5d2df] hover:bg-[#fdfdfc] hover:shadow-sm disabled:opacity-50"
                  >
                    <span>
                      <span className="block text-[11px] font-semibold text-slate-800">{demoUser.role}</span>
                      <span className="mt-0.5 block text-[9px] text-slate-400">{demoUser.email}</span>
                    </span>
                    <Icon path={icons.arrowRight} className="h-3.5 w-3.5 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-[#2563eb]" />
                  </button>
                ))}
              </div>
              <p className="mt-3 text-center text-[10px] text-slate-400">Demo password for all roles: <span className="font-mono text-slate-500">{DEMO_PASSWORD}</span></p>
            </div>
          )}

          {mode === "forgot" && <p className="mt-5 rounded-xl border border-[#dbe7f6] bg-[#eff5fd] px-3.5 py-3 text-[11px] leading-5 text-slate-600">Demo mode: there’s no email service connected. After confirming your address, you’ll continue directly to the reset form.</p>}
          {mode === "register" && <p className="mt-4 text-center text-[10px] leading-5 text-slate-400">New demo accounts receive the Staff role.</p>}
          {footerLink}
          <p className="mt-8 text-center text-[10px] text-slate-400">Demo mode · Browser-only access · Nimbus Commerce</p>
        </div>
      </main>
    </div>
  );
}

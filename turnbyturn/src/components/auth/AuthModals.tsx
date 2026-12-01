"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ArrowLeft, ChatCircleDots } from "@phosphor-icons/react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Field, FormError, Input, PasswordInput, PhoneInput, Select } from "@/components/ui/Field";
import { Logo } from "@/components/brand/Logo";
import { REF_KEY, useUi } from "@/components/providers/Providers";
import { ageOn, ApiError, DEMO_LOGIN, login, register, requestOtp, resetPassword, validatePassword } from "@/lib/demo/api";
import { fmtPhone, isoDay, normalisePhone } from "@/lib/format";
import { NIGERIAN_STATES } from "@/lib/ng";

function message(e: unknown) {
  return e instanceof ApiError ? e.message : "Something went wrong. Please try again.";
}

export function AuthModals() {
  const { authView, openAuth, closeAuth } = useUi();
  return (
    <>
      <Modal open={authView === "login"} onClose={closeAuth} title="Log in" size="sm" hideTitle>
        {authView === "login" && <LoginForm onDone={closeAuth} onRegister={() => openAuth("register")} onForgot={() => openAuth("forgot")} />}
      </Modal>
      <Modal open={authView === "register"} onClose={closeAuth} title="Create your account" size="md" hideTitle>
        {authView === "register" && <RegisterForm onDone={closeAuth} onLogin={() => openAuth("login")} />}
      </Modal>
      <Modal open={authView === "forgot"} onClose={closeAuth} title="Reset your password" size="sm" hideTitle>
        {authView === "forgot" && <ForgotForm onLogin={() => openAuth("login")} />}
      </Modal>
    </>
  );
}

function ModalHeader({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="mb-6">
      <Logo version="primary" width={260} className="h-auto w-[260px]" />
      <p className="mt-6 font-display text-2xl font-bold" aria-hidden>
        {title}
      </p>
      {sub && <p className="mt-1 text-ink-600">{sub}</p>}
    </div>
  );
}

function DemoHint({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex gap-3 rounded-xl border border-green-core/40 bg-green-wash/30 p-3 text-sm text-ink-900">
      <ChatCircleDots weight="fill" className="mt-0.5 size-5 shrink-0 text-green-deep" aria-hidden />
      <div>{children}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function LoginForm({ onDone, onRegister, onForgot }: { onDone: () => void; onRegister: () => void; onForgot: () => void }) {
  const { toast } = useUi();
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ phone?: string; password?: string; form?: string }>({});
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const next: typeof errors = {};
    if (!normalisePhone(phone)) next.phone = "Enter a valid Nigerian mobile number, e.g. 801 234 5678.";
    if (!password) next.password = "Enter your password.";
    setErrors(next);
    if (next.phone || next.password) return;
    setBusy(true);
    try {
      await login(phone, password);
      toast({ tone: "success", title: "Welcome back", body: "You're logged in." });
      onDone();
    } catch (err) {
      setErrors({ form: message(err) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <ModalHeader title="Log in" sub="Good to see you. Na your turn." />
      <DemoHint>
        <p>
          <strong>Demo account:</strong> mobile <span className="font-mono">{DEMO_LOGIN.phone}</span>, password <span className="font-mono">{DEMO_LOGIN.password}</span>
        </p>
        <button
          type="button"
          className="mt-1 font-semibold text-green-deep underline underline-offset-2"
          onClick={() => {
            setPhone(DEMO_LOGIN.phone);
            setPassword(DEMO_LOGIN.password);
          }}
        >
          Fill in demo details
        </button>
      </DemoHint>
      <FormError>{errors.form}</FormError>
      <Field label="Mobile number" error={errors.phone}>
        {(p) => <PhoneInput {...p} name="phone" value={phone} onChange={(e) => setPhone(e.target.value)} autoFocus />}
      </Field>
      <Field label="Password" error={errors.password}>
        {(p) => <PasswordInput {...p} name="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />}
      </Field>
      <div className="flex items-center justify-between text-sm">
        <label className="flex min-h-11 items-center gap-2">
          <input type="checkbox" className="size-4 accent-green-deep" defaultChecked />
          Keep me logged in
        </label>
        <button type="button" onClick={onForgot} className="min-h-11 font-semibold text-green-deep underline-offset-2 hover:underline">
          Forgot password?
        </button>
      </div>
      <Button type="submit" size="lg" className="w-full" loading={busy}>
        Log in
      </Button>
      <p className="text-center text-sm text-ink-600">
        New to Turn By Turn?{" "}
        <button type="button" onClick={onRegister} className="font-semibold text-green-deep underline underline-offset-2">
          Create an account
        </button>
      </p>
    </form>
  );
}

/* ------------------------------------------------------------------ */

function readStoredRef(): string {
  try {
    return window.sessionStorage.getItem(REF_KEY) ?? "";
  } catch {
    return "";
  }
}

/** Latest date of birth that is 18 today, for the date picker's max. */
function latestAdultDob(): string {
  const now = new Date();
  return isoDay(new Date(now.getFullYear() - 18, now.getMonth(), now.getDate()).getTime());
}

const emptyReg = { firstName: "", lastName: "", phone: "", email: "", dob: "", state: "", password: "", confirm: "", referralCode: "", accept: false };
type RegErrors = Partial<Record<keyof typeof emptyReg | "form" | "otp", string>>;

function RegisterForm({ onDone, onLogin }: { onDone: () => void; onLogin: () => void }) {
  const { toast } = useUi();
  // This form only renders after a click on the client, so reading browser APIs here is safe.
  const [v, setV] = useState(() => ({ ...emptyReg, referralCode: readStoredRef() }));
  const [errors, setErrors] = useState<RegErrors>({});
  const [step, setStep] = useState<"details" | "otp">("details");
  const [code, setCode] = useState<string | null>(null);
  const [otp, setOtp] = useState("");
  const [busy, setBusy] = useState(false);
  const [maxDob] = useState(latestAdultDob);

  const set = (k: keyof typeof emptyReg) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setV((s) => ({ ...s, [k]: e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value }));

  function validate(fields = v): RegErrors {
    const e: RegErrors = {};
    if (!fields.firstName.trim()) e.firstName = "Enter your first name.";
    if (!fields.lastName.trim()) e.lastName = "Enter your last name.";
    if (!normalisePhone(fields.phone)) e.phone = "Enter a valid Nigerian mobile number.";
    if (fields.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) e.email = "Enter a valid email address.";
    if (!fields.dob) e.dob = "Enter your date of birth.";
    else if (ageOn(fields.dob, Date.now()) < 18) e.dob = "You must be 18 or older to play.";
    if (!fields.state) e.state = "Choose your state.";
    const pw = validatePassword(fields.password);
    if (pw) e.password = pw;
    if (fields.confirm !== fields.password) e.confirm = "Passwords don't match.";
    if (!fields.accept) e.accept = "Please confirm you're 18+ and accept the terms.";
    return e;
  }

  function blur(k: keyof typeof emptyReg) {
    const all = validate();
    setErrors((s) => ({ ...s, [k]: all[k] }));
  }

  async function sendCode(e?: FormEvent) {
    e?.preventDefault();
    const all = validate();
    setErrors(all);
    if (Object.keys(all).length) return;
    setBusy(true);
    try {
      const c = await requestOtp(v.phone, "register");
      setCode(c);
      setStep("otp");
    } catch (err) {
      setErrors({ form: message(err) });
    } finally {
      setBusy(false);
    }
  }

  async function finish(e: FormEvent) {
    e.preventDefault();
    if (!/^\d{6}$/.test(otp.trim())) {
      setErrors({ otp: "Enter the 6-digit code." });
      return;
    }
    setBusy(true);
    try {
      await register({ ...v, otp });
      toast({ tone: "success", title: `Welcome, ${v.firstName.trim()}`, body: "Your account is ready. Make a first deposit to claim your welcome bonus." });
      onDone();
    } catch (err) {
      setErrors({ otp: message(err) });
    } finally {
      setBusy(false);
    }
  }

  if (step === "otp") {
    return (
      <form onSubmit={finish} noValidate className="space-y-4">
        <button type="button" onClick={() => setStep("details")} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-green-deep">
          <ArrowLeft className="size-4" aria-hidden /> Back
        </button>
        <ModalHeader title="Verify your number" sub={`We sent a 6-digit code to ${fmtPhone(normalisePhone(v.phone) ?? "")}.`} />
        <DemoHint>
          <p>
            <strong>Demo:</strong> no SMS is sent. Your code is <span className="font-mono text-base font-semibold">{code}</span>
          </p>
        </DemoHint>
        <Field label="Verification code" error={errors.otp}>
          {(p) => (
            <Input
              {...p}
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              className="text-center font-mono text-2xl tracking-[0.5em]"
              autoFocus
            />
          )}
        </Field>
        <Button type="submit" size="lg" className="w-full" loading={busy}>
          Create account
        </Button>
        <p className="text-center text-sm text-ink-600">
          Didn&apos;t get it?{" "}
          <button type="button" onClick={() => sendCode()} className="font-semibold text-green-deep underline underline-offset-2">
            Send a new code
          </button>
        </p>
      </form>
    );
  }

  return (
    <form onSubmit={sendCode} noValidate className="space-y-4">
      <ModalHeader title="Create your account" sub="It takes a minute. Same odds for everybody." />
      <FormError>{errors.form}</FormError>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="First name" error={errors.firstName}>
          {(p) => <Input {...p} autoComplete="given-name" value={v.firstName} onChange={set("firstName")} onBlur={() => blur("firstName")} />}
        </Field>
        <Field label="Last name" error={errors.lastName}>
          {(p) => <Input {...p} autoComplete="family-name" value={v.lastName} onChange={set("lastName")} onBlur={() => blur("lastName")} />}
        </Field>
      </div>
      <Field label="Mobile number" error={errors.phone} hint="We'll text you a code to confirm it.">
        {(p) => <PhoneInput {...p} value={v.phone} onChange={set("phone")} onBlur={() => blur("phone")} />}
      </Field>
      <Field label="Email" error={errors.email} optional>
        {(p) => <Input {...p} type="email" autoComplete="email" value={v.email} onChange={set("email")} onBlur={() => blur("email")} />}
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Date of birth" error={errors.dob}>
          {(p) => <Input {...p} type="date" autoComplete="bday" max={maxDob} value={v.dob} onChange={set("dob")} onBlur={() => blur("dob")} />}
        </Field>
        <Field label="State" error={errors.state}>
          {(p) => (
            <Select {...p} value={v.state} onChange={set("state")} onBlur={() => blur("state")}>
              <option value="">Choose…</option>
              {NIGERIAN_STATES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </Select>
          )}
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Password" error={errors.password} hint="8–16 characters, letters and numbers.">
          {(p) => <PasswordInput {...p} autoComplete="new-password" value={v.password} onChange={set("password")} onBlur={() => blur("password")} />}
        </Field>
        <Field label="Confirm password" error={errors.confirm}>
          {(p) => <PasswordInput {...p} autoComplete="new-password" value={v.confirm} onChange={set("confirm")} onBlur={() => blur("confirm")} />}
        </Field>
      </div>
      <Field label="Referral code" error={errors.referralCode} optional>
        {(p) => <Input {...p} value={v.referralCode} onChange={set("referralCode")} className="uppercase" />}
      </Field>
      <div>
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" checked={v.accept} onChange={set("accept")} className="mt-0.5 size-5 shrink-0 accent-green-deep" aria-invalid={!!errors.accept} />
          <span>
            I&apos;m 18 or older and I accept the{" "}
            <Link href="/terms" target="_blank" className="font-semibold text-green-deep underline underline-offset-2">
              Terms &amp; Conditions
            </Link>{" "}
            and{" "}
            <Link href="/privacy" target="_blank" className="font-semibold text-green-deep underline underline-offset-2">
              Privacy Policy
            </Link>
            .
          </span>
        </label>
        {errors.accept && <p className="mt-1 text-sm font-medium text-void">{errors.accept}</p>}
      </div>
      <Button type="submit" size="lg" className="w-full" loading={busy}>
        Continue
      </Button>
      <p className="text-center text-sm text-ink-600">
        Already have an account?{" "}
        <button type="button" onClick={onLogin} className="font-semibold text-green-deep underline underline-offset-2">
          Log in
        </button>
      </p>
    </form>
  );
}

/* ------------------------------------------------------------------ */

function ForgotForm({ onLogin }: { onLogin: () => void }) {
  const { toast } = useUi();
  const [step, setStep] = useState<"phone" | "reset" | "done">("phone");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState<string | null>(null);
  const [otp, setOtp] = useState("");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [busy, setBusy] = useState(false);

  async function send(e?: FormEvent) {
    e?.preventDefault();
    if (!normalisePhone(phone)) return setErrors({ phone: "Enter a valid Nigerian mobile number." });
    setBusy(true);
    try {
      setCode(await requestOtp(phone, "reset"));
      setErrors({});
      setStep("reset");
    } catch (err) {
      setErrors({ phone: message(err) });
    } finally {
      setBusy(false);
    }
  }

  async function reset(e: FormEvent) {
    e.preventDefault();
    const next: Record<string, string | undefined> = {};
    if (!/^\d{6}$/.test(otp)) next.otp = "Enter the 6-digit code.";
    const pwErr = validatePassword(pw);
    if (pwErr) next.pw = pwErr;
    if (pw2 !== pw) next.pw2 = "Passwords don't match.";
    setErrors(next);
    if (Object.values(next).some(Boolean)) return;
    setBusy(true);
    try {
      await resetPassword(phone, otp, pw);
      toast({ tone: "success", title: "Password updated", body: "Log in with your new password." });
      setStep("done");
    } catch (err) {
      setErrors({ form: message(err) });
    } finally {
      setBusy(false);
    }
  }

  if (step === "done") {
    return (
      <div className="space-y-4">
        <ModalHeader title="All set" sub="Your password has been changed." />
        <Button size="lg" className="w-full" onClick={onLogin}>
          Log in
        </Button>
      </div>
    );
  }

  if (step === "reset") {
    return (
      <form onSubmit={reset} noValidate className="space-y-4">
        <ModalHeader title="Choose a new password" sub={`Enter the code we sent to ${fmtPhone(normalisePhone(phone) ?? "")}.`} />
        <DemoHint>
          <p>
            <strong>Demo:</strong> no SMS is sent. Your code is <span className="font-mono text-base font-semibold">{code}</span>
          </p>
        </DemoHint>
        <FormError>{errors.form}</FormError>
        <Field label="Verification code" error={errors.otp}>
          {(p) => <Input {...p} inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))} className="font-mono tracking-[0.3em]" />}
        </Field>
        <Field label="New password" error={errors.pw} hint="8–16 characters, letters and numbers.">
          {(p) => <PasswordInput {...p} autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} />}
        </Field>
        <Field label="Confirm new password" error={errors.pw2}>
          {(p) => <PasswordInput {...p} autoComplete="new-password" value={pw2} onChange={(e) => setPw2(e.target.value)} />}
        </Field>
        <Button type="submit" size="lg" className="w-full" loading={busy}>
          Update password
        </Button>
      </form>
    );
  }

  return (
    <form onSubmit={send} noValidate className="space-y-4">
      <ModalHeader title="Forgot your password?" sub="Enter your mobile number and we'll send you a code." />
      <Field label="Mobile number" error={errors.phone}>
        {(p) => <PhoneInput {...p} value={phone} onChange={(e) => setPhone(e.target.value)} autoFocus />}
      </Field>
      <Button type="submit" size="lg" className="w-full" loading={busy}>
        Send code
      </Button>
      <p className="text-center text-sm text-ink-600">
        Remembered it?{" "}
        <button type="button" onClick={onLogin} className="font-semibold text-green-deep underline underline-offset-2">
          Log in
        </button>
      </p>
    </form>
  );
}

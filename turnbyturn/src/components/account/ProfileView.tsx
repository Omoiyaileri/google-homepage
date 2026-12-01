"use client";

import { useState, type FormEvent } from "react";
import { CalendarBlank, EnvelopeSimple, MapPin, Phone, SealCheck } from "@phosphor-icons/react";
import { AccountHeader, Card, useAccountUser } from "./AccountShell";
import { Button } from "@/components/ui/Button";
import { Field, FormError, Input, PasswordInput, Select } from "@/components/ui/Field";
import { useUi } from "@/components/providers/Providers";
import { ApiError, changePassword, updateProfile, validatePassword } from "@/lib/demo/api";
import { fmtDate, fmtPhone, initials, lagosDayStart } from "@/lib/format";
import { NIGERIAN_STATES } from "@/lib/ng";

export function ProfileView() {
  const user = useAccountUser();
  const { toast } = useUi();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ firstName: user.firstName, lastName: user.lastName, email: user.email, state: user.state });
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [busy, setBusy] = useState(false);

  async function save(e: FormEvent) {
    e.preventDefault();
    const next: Record<string, string | undefined> = {};
    if (!form.firstName.trim()) next.firstName = "Enter your first name.";
    if (!form.lastName.trim()) next.lastName = "Enter your last name.";
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = "Enter a valid email address.";
    setErrors(next);
    if (Object.values(next).some(Boolean)) return;
    setBusy(true);
    try {
      await updateProfile(form);
      toast({ tone: "success", title: "Details updated" });
      setEditing(false);
    } catch (err) {
      setErrors({ form: err instanceof ApiError ? err.message : "Couldn't save your details." });
    } finally {
      setBusy(false);
    }
  }

  const rows = [
    { Icon: Phone, label: "Mobile", value: fmtPhone(user.phone), verified: true },
    { Icon: EnvelopeSimple, label: "Email", value: user.email || "Not added" },
    { Icon: CalendarBlank, label: "Date of birth", value: fmtDate(lagosDayStart(user.dob) + 12 * 3_600_000) },
    { Icon: MapPin, label: "State", value: user.state || "Not set" },
  ];

  return (
    <>
      <AccountHeader title="My profile" sub={`Member since ${fmtDate(user.createdAt)}`} />
      <div className="space-y-6">
        <Card className="flex flex-wrap items-center gap-5">
          <span className="grid size-20 place-items-center rounded-full bg-willow font-display text-3xl font-bold text-white">{initials(user.firstName, user.lastName)}</span>
          <div>
            <p className="font-display text-2xl font-bold">
              {user.firstName} {user.lastName}
            </p>
            <p className="text-ink-700">Player ID {user.playerId}</p>
            <p className="font-mono text-ink-700">{fmtPhone(user.phone)}</p>
          </div>
        </Card>

        <Card>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl">Personal details</h2>
            {!editing && (
              <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
                Edit details
              </Button>
            )}
          </div>
          {editing ? (
            <form onSubmit={save} noValidate className="mt-5 space-y-4">
              <FormError>{errors.form}</FormError>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="First name" error={errors.firstName}>
                  {(p) => <Input {...p} value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />}
                </Field>
                <Field label="Last name" error={errors.lastName}>
                  {(p) => <Input {...p} value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />}
                </Field>
                <Field label="Email" error={errors.email} optional>
                  {(p) => <Input {...p} type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />}
                </Field>
                <Field label="State">
                  {(p) => (
                    <Select {...p} value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })}>
                      {NIGERIAN_STATES.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </Select>
                  )}
                </Field>
              </div>
              <p className="text-sm text-ink-600">To change your mobile number or date of birth, contact support. We&apos;ll need to verify your identity.</p>
              <div className="flex gap-2">
                <Button type="submit" loading={busy}>
                  Save changes
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => {
                    setEditing(false);
                    setErrors({});
                    setForm({ firstName: user.firstName, lastName: user.lastName, email: user.email, state: user.state });
                  }}
                >
                  Cancel
                </Button>
              </div>
            </form>
          ) : (
            <dl className="mt-4 divide-y divide-ink-300/60">
              {rows.map(({ Icon, label, value, verified }) => (
                <div key={label} className="flex flex-wrap items-center gap-3 py-3">
                  <Icon weight="fill" className="size-5 text-green-deep" aria-hidden />
                  <dt className="w-32 text-ink-600">{label}</dt>
                  <dd className="flex items-center gap-2 font-medium">
                    {value}
                    {verified && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-green-wash/60 px-2 py-0.5 text-xs font-bold text-willow">
                        <SealCheck weight="fill" className="size-3.5" aria-hidden /> Verified
                      </span>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </Card>

        <ChangePassword />
      </div>
    </>
  );
}

function ChangePassword() {
  const { toast } = useUi();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const errs: Record<string, string | undefined> = {};
    if (!current) errs.current = "Enter your current password.";
    const pw = validatePassword(next);
    if (pw) errs.next = pw;
    if (confirm !== next) errs.confirm = "Passwords don't match.";
    setErrors(errs);
    if (Object.values(errs).some(Boolean)) return;
    setBusy(true);
    try {
      await changePassword(current, next);
      toast({ tone: "success", title: "Password changed" });
      setCurrent("");
      setNext("");
      setConfirm("");
    } catch (err) {
      setErrors({ current: err instanceof ApiError ? err.message : "Couldn't change your password." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <h2 className="text-xl">Change password</h2>
      <form onSubmit={submit} noValidate className="mt-4 grid gap-4 sm:grid-cols-3">
        <Field label="Current password" error={errors.current}>
          {(p) => <PasswordInput {...p} autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} />}
        </Field>
        <Field label="New password" error={errors.next}>
          {(p) => <PasswordInput {...p} autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} />}
        </Field>
        <Field label="Confirm new password" error={errors.confirm}>
          {(p) => <PasswordInput {...p} autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />}
        </Field>
        <div className="sm:col-span-3">
          <Button type="submit" loading={busy}>
            Update password
          </Button>
        </div>
      </form>
    </Card>
  );
}

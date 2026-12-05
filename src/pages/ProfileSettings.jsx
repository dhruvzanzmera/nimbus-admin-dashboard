import { useState } from "react";
import { Avatar, Button, PageHeader, Toast, useToast } from "../components/UI";
import { Card } from "../components/Card";
import { Icon, icons } from "../components/Icon";

export default function ProfileSettings({ user, onChangePassword }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const { toasts, show } = useToast();

  const handlePasswordChange = async (event) => {
    event.preventDefault();
    setError("");

    if (newPassword.length < 8) {
      setError("Use at least 8 characters for your new password.");
      return;
    }
    if (newPassword !== confirmation) {
      setError("The new passwords don’t match.");
      return;
    }

    setSaving(true);
    try {
      await onChangePassword(currentPassword, newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmation("");
      show("Password updated successfully.", "success");
    } catch (changeError) {
      setError(changeError.message || "Unable to update your password. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <Toast toasts={toasts} />
      <PageHeader
        eyebrow="Your Account"
        title="Profile Settings"
        subtitle="Manage your Nimbus profile and account security."
      />

      <Card title="Account Profile" subtitle="Your signed-in account details" icon={icons.users} padding="md">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <Avatar name={user.name} size="xl" />
          <div className="min-w-0">
            <p className="text-[16px] font-bold text-text-main">{user.name}</p>
            <p className="text-[12px] text-text-sub mt-0.5">{user.email}</p>
            <span className="inline-flex items-center gap-1.5 mt-2 text-[10px] font-semibold px-2.5 py-1 rounded-full bg-accent-light text-accent border border-accent-border">
              <Icon path={icons.shield} className="w-3 h-3" />
              {user.role}
            </span>
          </div>
        </div>
      </Card>

      <Card title="Change Password" subtitle="Confirm your current password before choosing a new one." icon={icons.lock} padding="md">
        <form onSubmit={handlePasswordChange} className="space-y-4 max-w-xl">
          <label className="block">
            <span className="block text-[12px] font-medium text-text-sub mb-1.5">Current password</span>
            <input
              type="password"
              autoComplete="current-password"
              required
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              className="w-full bg-bg-input border border-border-card rounded-xl px-4 py-2.5 text-[13px] text-text-main outline-none focus:border-border-focus"
            />
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="block text-[12px] font-medium text-text-sub mb-1.5">New password</span>
              <input
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                className="w-full bg-bg-input border border-border-card rounded-xl px-4 py-2.5 text-[13px] text-text-main outline-none focus:border-border-focus"
              />
            </label>
            <label className="block">
              <span className="block text-[12px] font-medium text-text-sub mb-1.5">Confirm new password</span>
              <input
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
                value={confirmation}
                onChange={(event) => setConfirmation(event.target.value)}
                className="w-full bg-bg-input border border-border-card rounded-xl px-4 py-2.5 text-[13px] text-text-main outline-none focus:border-border-focus"
              />
            </label>
          </div>
          {error && <p role="alert" className="text-[12px] text-danger">{error}</p>}
          <div className="flex justify-end">
            <Button type="submit" variant="primary" icon={icons.lock} disabled={saving}>
              {saving ? "Updating…" : "Update Password"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

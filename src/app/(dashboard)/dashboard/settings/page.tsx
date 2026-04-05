'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTheme } from 'next-themes';
import { User, Bell, Moon, Sun, Monitor, Lock, Building2, Save } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { updateProfileSchema, type UpdateProfileInput } from '@/lib/validations';
import { useAuthStore } from '@/store/auth.store';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Avatar } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

export default function SettingsPage() {
  const { user, setUser } = useAuthStore();
  const { theme, setTheme } = useTheme();
  const [saved, setSaved] = useState(false);
  const supabase = createClient();

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<UpdateProfileInput>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      first_name: user?.first_name ?? '',
      last_name: user?.last_name ?? '',
      phone: user?.phone ?? '',
    },
  });

  const onSaveProfile = async (data: UpdateProfileInput) => {
    if (!user) return;
    const { error } = await supabase
      .from('profiles')
      .update(data)
      .eq('id', user.id);

    if (!error) {
      setUser({ ...user, ...data });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  };

  const themeOptions = [
    { value: 'light', label: 'Light', icon: <Sun className="w-4 h-4" /> },
    { value: 'dark', label: 'Dark', icon: <Moon className="w-4 h-4" /> },
    { value: 'system', label: 'System', icon: <Monitor className="w-4 h-4" /> },
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in-up">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground text-sm mt-1">Manage your profile and preferences</p>
      </div>

      {/* Profile */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-muted-foreground" />
            <CardTitle>Profile Information</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          {user && (
            <div className="flex items-center gap-4 mb-6 pb-6 border-b border-border">
              <Avatar firstName={user.first_name} lastName={user.last_name} src={user.avatar_url} size="lg" />
              <div>
                <p className="text-sm font-semibold text-foreground">{user.first_name} {user.last_name}</p>
                <p className="text-xs text-muted-foreground">{user.email}</p>
                <span className="badge text-xs capitalize mt-1 bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                  {user.role}
                </span>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit(onSaveProfile)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input label="First name" error={errors.first_name?.message} required {...register('first_name')} />
              <Input label="Last name" error={errors.last_name?.message} required {...register('last_name')} />
            </div>
            <Input label="Phone number" type="tel" placeholder="+234..." {...register('phone')} />
            <div className="flex items-center gap-3">
              <Button type="submit" isLoading={isSubmitting} size="sm" leftIcon={<Save className="w-3.5 h-3.5" />}>
                {saved ? 'Saved!' : 'Save Changes'}
              </Button>
              {saved && <span className="text-sm text-green-600 dark:text-green-400">Changes saved successfully</span>}
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Appearance */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Sun className="w-4 h-4 text-muted-foreground" />
            <CardTitle>Appearance</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">Choose how EstateOS looks on your device.</p>
          <div className="grid grid-cols-3 gap-3">
            {themeOptions.map(opt => (
              <button
                key={opt.value}
                onClick={() => setTheme(opt.value)}
                className={cn(
                  'flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all',
                  theme === opt.value
                    ? 'border-[#2563EB] bg-blue-50 dark:bg-blue-900/20'
                    : 'border-border hover:border-[#2563EB]/50 hover:bg-muted/50'
                )}
              >
                <span className={cn('transition-colors', theme === opt.value ? 'text-[#2563EB]' : 'text-muted-foreground')}>
                  {opt.icon}
                </span>
                <span className={cn('text-xs font-medium', theme === opt.value ? 'text-[#2563EB]' : 'text-foreground')}>
                  {opt.label}
                </span>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Notifications */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-muted-foreground" />
            <CardTitle>Notifications</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[
              { label: 'Push notifications', description: 'Receive push notifications on your device', key: 'push' },
              { label: 'Email notifications', description: 'Receive updates via email', key: 'email' },
              { label: 'SMS notifications', description: 'Receive important alerts via SMS', key: 'sms' },
            ].map(notif => (
              <div key={notif.key} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                <div>
                  <p className="text-sm font-medium text-foreground">{notif.label}</p>
                  <p className="text-xs text-muted-foreground">{notif.description}</p>
                </div>
                <div className="relative">
                  <input
                    type="checkbox"
                    defaultChecked={user?.notification_settings?.[notif.key as keyof typeof user.notification_settings] ?? false}
                    className="w-4 h-4 cursor-pointer accent-[#2563EB]"
                    onChange={async (e) => {
                      if (!user) return;
                      const updated = { ...user.notification_settings, [notif.key]: e.target.checked };
                      await supabase.from('profiles').update({ notification_settings: updated }).eq('id', user.id);
                      setUser({ ...user, notification_settings: updated });
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

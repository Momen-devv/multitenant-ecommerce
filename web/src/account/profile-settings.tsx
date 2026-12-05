'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { AuthError, AuthField } from '@/auth/form-controls';
import { useAuthSubmission } from '@/auth/use-auth-submission';
import { Button } from '@/dashboard/ui/button';
import { api } from '@/lib/api/client';
import { AccountSettingsCard, AccountSettingsForm } from './settings-form';

export function ProfileSettings({
  name,
  email,
  image,
}: {
  name: string;
  email: string;
  image?: string | null;
}) {
  const router = useRouter();
  const removal = useAuthSubmission();

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <AccountSettingsCard title="Personal details">
        <AccountSettingsForm
          label="Save name"
          onSave={async (data) => {
            const name = String(data.get('name')).trim();
            await api.request('/api/v1/users/profile', 'patch', {
              body: { name },
            });
            router.refresh();
            return 'Name updated.';
          }}
        >
          <AuthField
            label="Name"
            name="name"
            autoComplete="name"
            defaultValue={name}
            minLength={3}
            maxLength={50}
          />
          <p className="break-all text-sm text-gray-600">{email}</p>
        </AccountSettingsForm>
      </AccountSettingsCard>
      <AccountSettingsCard title="Profile image">
        {image && (
          <div className="mb-4 space-y-3">
            <Image
              src={image}
              alt="Current profile image"
              width={80}
              height={80}
              unoptimized
              className="size-20 rounded-full object-cover"
            />
            <Button
              type="button"
              variant="outline"
              disabled={Boolean(removal.pending)}
              onClick={() =>
                void removal.submit('remove', async () => {
                  await api.request('/api/v1/users/profile/image', 'delete');
                  router.refresh();
                })
              }
            >
              {removal.pending ? 'Removing…' : 'Remove image'}
            </Button>
            <AuthError message={removal.error} />
          </div>
        )}
        <AccountSettingsForm
          label="Upload image"
          reset
          onSave={async (data) => {
            await api.request('/api/v1/users/profile/image', 'post', {
              body: data,
            });
            router.refresh();
            return 'Profile image updated.';
          }}
        >
          <AuthField
            label="JPEG, PNG, or WebP under 5 MB"
            name="profileImage"
            type="file"
            accept="image/jpeg,image/png,image/webp"
          />
        </AccountSettingsForm>
      </AccountSettingsCard>
    </div>
  );
}

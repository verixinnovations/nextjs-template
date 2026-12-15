'use client';

import {
  AtSign,
  BadgeCheck,
  Cake,
  Hash,
  Mail,
  Phone,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import { Avatar, Card, Chip, Skeleton } from '@heroui/react';
import { useRouter } from 'next/navigation';

import { useProfile } from '@/lib/hooks/useProfile.hook';
import { DateFunctions } from '@/lib/utils/dates.utils';
import { useLogout } from '@/lib/hooks/useLogout.hook';
import { UIButton } from '@/components/ui/Button';
import AuthGuard from '@/components/AuthGuard';
import Header from '@/components/Header';
import type { User } from '@/types/auth';

export default function ProfilePage() {
  const router = useRouter();
  const logout = useLogout();

  return (
    <AuthGuard>
      <Header />
      <main className="mx-auto flex w-full max-w-6xl flex-col items-center gap-6 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex w-full max-w-xl items-center justify-between">
          <h2 className="text-base font-semibold text-foreground">Profile</h2>
          <UIButton
            size="sm"
            variant="tertiary"
            loading={logout.isPending}
            onPress={async () => {
              await logout.mutateAsync();
              router.push('/login');
            }}
          >
            Sign out
          </UIButton>
        </div>

        <UserProfileCard />
      </main>
    </AuthGuard>
  );
}

function displayName(user: User) {
  const full = [user.firstName, user.lastName].filter(Boolean).join(' ');
  return full || user.username;
}

function initials(user: User) {
  const source = displayName(user);
  return source
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}
/** Signed-in user summary, driven by the profile query + auth store mirror. */
function UserProfileCard() {
  const { data: user, isLoading, isFetching, isError, error } = useProfile();

  if (isLoading) {
    return (
      <Card className="w-full max-w-xl p-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-16 w-16 rounded-full" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-5 w-40 rounded" />
            <Skeleton className="h-4 w-56 rounded" />
          </div>
        </div>
        <Skeleton className="mt-6 h-24 w-full rounded-xl" />
      </Card>
    );
  }

  if (isError || !user) {
    const message =
      error instanceof Error ? error.message : 'Please try again.';

    return (
      <Card className="w-full max-w-xl p-6">
        <p className="text-sm font-medium text-danger">
          Could not load your profile.
        </p>
        <p className="mt-1 text-sm text-muted">{message}</p>
      </Card>
    );
  }

  const name = displayName(user);

  return (
    <Card className="w-full max-w-xl p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <Avatar className="h-16 w-16">
            {user.image ? <Avatar.Image src={user.image} alt={name} /> : null}
            <Avatar.Fallback>{initials(user)}</Avatar.Fallback>
          </Avatar>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-semibold text-foreground">{name}</h1>
              <BadgeCheck
                className="h-4 w-4 text-primary"
                aria-label="Verified account"
              />
            </div>
            <p className="flex items-center gap-1.5 text-sm text-muted">
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              {user.email}
            </p>
            <p className="mt-0.5 flex items-center gap-1.5 text-sm text-muted">
              <AtSign className="h-3.5 w-3.5" aria-hidden="true" />
              {user.username}
            </p>
          </div>
        </div>

        {isFetching ? (
          <Chip size="sm" variant="soft">
            Refreshing
          </Chip>
        ) : null}
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-4 rounded-xl border border-border bg-background p-4 text-sm">
        <div>
          <dt className="flex items-center gap-1.5 text-xs tracking-wide text-muted uppercase">
            <Hash className="h-3.5 w-3.5" aria-hidden="true" /> User ID
          </dt>
          <dd className="mt-1 font-medium text-foreground">{user.id}</dd>
        </div>

        <div>
          <dt className="flex items-center gap-1.5 text-xs tracking-wide text-muted uppercase">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> Role
          </dt>
          <dd className="mt-1">
            <Chip size="sm" variant="soft" color="accent">
              {user.role ?? 'Member'}
            </Chip>
          </dd>
        </div>

        {user.phone ? (
          <div>
            <dt className="flex items-center gap-1.5 text-xs tracking-wide text-muted uppercase">
              <Phone className="h-3.5 w-3.5" aria-hidden="true" /> Phone
            </dt>
            <dd className="mt-1 font-medium text-foreground">{user.phone}</dd>
          </div>
        ) : null}

        {user.gender ? (
          <div>
            <dt className="flex items-center gap-1.5 text-xs tracking-wide text-muted uppercase">
              <UserIcon className="h-3.5 w-3.5" aria-hidden="true" /> Gender
            </dt>
            <dd className="mt-1 font-medium text-foreground capitalize">
              {user.gender}
            </dd>
          </div>
        ) : null}

        {user.birthDate ? (
          <div>
            <dt className="flex items-center gap-1.5 text-xs tracking-wide text-muted uppercase">
              <Cake className="h-3.5 w-3.5" aria-hidden="true" /> Birth date
            </dt>
            <dd className="mt-1 font-medium text-foreground">
              {DateFunctions.formatDate(user.birthDate)}
            </dd>
          </div>
        ) : null}
      </dl>
    </Card>
  );
}

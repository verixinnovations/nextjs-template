import Link from 'next/link';

import { APP_CONSTANTS, APP_INITIAL } from '@/constants/constant';

export default function Logo() {
  return (
    <Link
      href="/"
      className="flex shrink-0 items-center gap-2.5"
      aria-label={`${APP_CONSTANTS.APP_NAME} home`}
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-lg font-bold text-primary-foreground">
        {APP_INITIAL}
      </span>
      <span className="hidden text-lg font-semibold tracking-tight text-foreground min-[420px]:block">
        {APP_CONSTANTS.APP_NAME}
      </span>
    </Link>
  );
}

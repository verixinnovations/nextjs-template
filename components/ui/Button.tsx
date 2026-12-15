import type { ComponentProps, ReactNode } from 'react';
import { Button, Spinner } from '@heroui/react';

type UIButtonProps = Omit<ComponentProps<typeof Button>, 'children'> & {
  children?: ReactNode;
  loading?: boolean;
};

export const UIButton = ({
  children,
  loading = false,
  isDisabled,
  ...props
}: UIButtonProps) => {
  return (
    <Button isDisabled={isDisabled || loading} {...props}>
      {loading && <Spinner size="sm" color="current" />}
      {children}
    </Button>
  );
};

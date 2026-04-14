// src/components/ui/alert.jsx
// Source: https://21st.dev/r/shadcn/alert
// Adapted from 21st.dev Alert component for InsightBoard vanilla CSS

import * as React from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const alertVariants = cva(
  'warning-card',
  {
    variants: {
      variant: {
        default:           '',
        pii:               'pii',
        high_nulls:        'high_nulls',
        duplicate_header:  'duplicate_header',
        insufficient_data: 'insufficient_data',
        destructive:       'pii',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

const Alert = React.forwardRef(({ className, variant, ...props }, ref) => (
  <div
    ref={ref}
    role="alert"
    className={cn(alertVariants({ variant }), className)}
    {...props}
  />
));
Alert.displayName = 'Alert';

const AlertTitle = React.forwardRef(({ className, ...props }, ref) => (
  <h5
    ref={ref}
    className={cn('warning-col', className)}
    {...props}
  />
));
AlertTitle.displayName = 'AlertTitle';

const AlertDescription = React.forwardRef(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('warning-msg', className)}
    {...props}
  />
));
AlertDescription.displayName = 'AlertDescription';

export { Alert, AlertTitle, AlertDescription };

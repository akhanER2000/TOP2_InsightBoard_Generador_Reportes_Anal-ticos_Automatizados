// src/components/ui/badge.jsx
// Source: https://21st.dev/r/shadcn/badge
// Adapted from 21st.dev Badge component for InsightBoard vanilla CSS

import * as React from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const badgeVariants = cva(
  'type-badge',
  {
    variants: {
      variant: {
        default:   'numeric',
        secondary: 'categorical',
        datetime:  'datetime',
        text:      'text',
        boolean:   'boolean',
        warning:   'tab-badge warn',
        danger:    'tab-badge danger',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

function Badge({ className, variant, ...props }) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };

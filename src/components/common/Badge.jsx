import React from 'react';

export function Badge({ children, variant = 'default', className = '' }) {
  const base = 'inline-flex items-center font-bold rounded-chip text-xs px-2.5 py-0.5 transition-colors';

  const variants = {
    default: 'bg-cream text-ink border border-border-subtle',
    sage: 'bg-sage text-ink border border-sage-border',
    peach: 'bg-peach text-ink border border-peach-border',
    rose: 'bg-rose text-rose-text border border-rose-border',
    powder: 'bg-powder text-ink border border-powder-border',
    lilac: 'bg-lilac text-ink border border-lilac-border',
    butter: 'bg-butter text-ink border border-butter-border',
    dark: 'bg-ink text-white'
  };

  return (
    <span className={`${base} ${variants[variant] || variants.default} ${className}`}>
      {children}
    </span>
  );
}

export function StatusBadge({ status }) {
  switch (status) {
    case 'RECEIVED':
      return <Badge variant="lilac">Received</Badge>;
    case 'PREPARING':
      return <Badge variant="peach">Preparing</Badge>;
    case 'READY':
      return <Badge variant="sage">Ready</Badge>;
    case 'COLLECTED':
      return <Badge variant="default">Collected</Badge>;
    case 'CANCELLED':
      return <Badge variant="rose">Cancelled</Badge>;
    case 'EXPIRED':
      return <Badge variant="rose">Expired</Badge>;
    default:
      return <Badge variant="default">{status}</Badge>;
  }
}

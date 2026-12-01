import { cn } from '@/lib/utils';

/**
 * TG Barber Studio wordmark, set in the brand serif:
 * the "TG" monogram above (or beside) the letterspaced "BARBER STUDIO" line.
 */
export function BrandLogo({
  size = 'md',
  inline = false,
  className,
}: {
  size?: 'sm' | 'md' | 'lg';
  inline?: boolean;
  className?: string;
}) {
  return (
    <span className={cn('brand-logo', `brand-logo-${size}`, inline && 'brand-logo-inline', className)}>
      <span className="brand-logo-mark">TG</span>
      <span className="brand-logo-name">Barber Studio</span>
    </span>
  );
}

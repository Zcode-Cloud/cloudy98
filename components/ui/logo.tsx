import { CloudIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

export function Logo({ inverted = false }: { inverted?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span
        className={cn(
          'flex h-10 w-10 items-center justify-center rounded-2xl shadow-sm',
          inverted ? 'bg-white text-brand-700' : 'bg-brand-600 text-white'
        )}
      >
        <CloudIcon className="h-6 w-6" strokeWidth={1.7} />
      </span>
      <span
        className={cn(
          'logo-wordmark text-xl font-extrabold tracking-[-0.04em]',
          inverted ? 'text-white' : 'text-slate-950'
        )}
      >
        cloudy<span className={inverted ? 'text-brand-300' : 'text-brand-600'}>market</span>
      </span>
    </span>
  );
}

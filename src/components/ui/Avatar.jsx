import { getInitials, getAvatarColor } from '../../utils/helpers';
const SIZES = { xs:'w-6 h-6 text-[10px]', sm:'w-8 h-8 text-xs', md:'w-10 h-10 text-sm', lg:'w-12 h-12 text-base', xl:'w-16 h-16 text-xl' };
export default function Avatar({ name='', src=null, size='sm', className='' }) {
  const s = SIZES[size]||SIZES.sm;
  if (src) return <img src={src} alt={name} className={`${s} rounded-full object-cover shrink-0 ring-2 ring-white dark:ring-zinc-800 ${className}`} />;
  return (
    <div title={name} className={`${s} ${getAvatarColor(name)} rounded-full flex items-center justify-center text-white font-semibold shrink-0 select-none ring-2 ring-white dark:ring-zinc-800 ${className}`}>
      {getInitials(name)||'?'}
    </div>
  );
}

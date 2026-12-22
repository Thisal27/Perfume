export default function FormAlert({ tone = 'error', children }) {
  if (!children) return null;
  const styles = tone === 'error' ? 'border-red-400/40 bg-red-500/5 text-red-200' : 'border-gold/40 bg-gold/5 text-gold-light';
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={`rounded-xl border px-4 py-3 text-sm ${styles}`}>
      {children}
    </div>
  );
}

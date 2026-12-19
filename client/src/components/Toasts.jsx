import { useStore } from '../context/Store.jsx';

export default function Toasts() {
  const { toasts } = useStore();
  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast-in rounded-xl px-4 py-3 text-sm font-medium shadow-warm ${t.type === 'error' ? 'bg-red-900 text-cream' : 'bg-espresso text-cream'}`}>
          <span className={`mr-2 inline-block h-2 w-2 rounded-full ${t.type === 'error' ? 'bg-red-300' : 'bg-gold'}`} />{t.message}
        </div>
      ))}
    </div>
  );
}

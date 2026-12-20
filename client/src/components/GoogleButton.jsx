import { useEffect, useRef, useState } from 'react';

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const SRC = 'https://accounts.google.com/gsi/client';

// Google wants initialize() called only once per page load
let initialized = false;
let currentHandler = null;

function loadScript() {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts?.id) return resolve();
    const existing = document.querySelector(`script[src="${SRC}"]`);
    const s = existing || Object.assign(document.createElement('script'), { src: SRC, async: true, defer: true });
    s.addEventListener('load', () => resolve());
    s.addEventListener('error', () => reject(new Error('Could not load Google sign-in')));
    if (!existing) document.head.appendChild(s);
  });
}

// Renders the official "Continue with Google" button. onCredential receives the Google ID token.
export default function GoogleButton({ onCredential }) {
  const box = useRef(null);
  const [failed, setFailed] = useState(false);
  currentHandler = onCredential;

  useEffect(() => {
    if (!CLIENT_ID) return;
    let cancelled = false;
    loadScript()
      .then(() => {
        if (cancelled || !box.current) return;
        if (!initialized) {
          window.google.accounts.id.initialize({ client_id: CLIENT_ID, callback: (r) => currentHandler?.(r.credential) });
          initialized = true;
        }
        window.google.accounts.id.renderButton(box.current, { theme: 'outline', size: 'large', text: 'continue_with', shape: 'pill', width: 320 });
      })
      .catch(() => !cancelled && setFailed(true));
    return () => { cancelled = true; };
  }, []);

  if (!CLIENT_ID) return null;
  if (failed) return <p className="text-center text-sm text-red-800">Google sign-in could not load. Check your connection and try again.</p>;
  return <div ref={box} className="flex min-h-[44px] justify-center" />;
}
import { useState, useEffect } from 'react';
export function useDebounce(value, delay=300) {
  const [dv, setDv] = useState(value);
  useEffect(() => { const t=setTimeout(()=>setDv(value),delay); return ()=>clearTimeout(t); }, [value,delay]);
  return dv;
}
export function useLocalStorage(key, init) {
  const [val, setVal] = useState(() => { try { const i=localStorage.getItem(key); return i?JSON.parse(i):init; } catch { return init; } });
  const set = v => { const s=v instanceof Function?v(val):v; setVal(s); localStorage.setItem(key,JSON.stringify(s)); };
  return [val, set];
}

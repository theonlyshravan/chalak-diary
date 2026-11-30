/**
 * Name Entry Screen - S1
 * First launch only - asks for first name
 */

import { useState, useEffect, useRef } from 'react';

interface NameScreenProps {
  onComplete: (name: string) => void;
}

export function NameScreen({ onComplete }: NameScreenProps) {
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Focus input on mount
    inputRef.current?.focus();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Naam likho');
      return;
    }
    if (trimmed.length < 1) {
      setError('Naam bahut chhota hai');
      return;
    }
    setError('');
    onComplete(trimmed);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSubmit(e);
    }
  };

  return (
    <div className="app-container" style={{ justifyContent: 'center', paddingTop: '60px' }}>
      <div style={{ textAlign: 'center', maxWidth: '320px', width: '100%' }}>
        <svg
          width="80"
          height="80"
          viewBox="0 0 24 24"
          fill="none"
          stroke="var(--khata)"
          strokeWidth="1.5"
          style={{ marginBottom: '24px' }}
          aria-hidden="true"
        >
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <polyline points="9 22 9 12 15 12 15 22" />
        </svg>

        <h1 style={{
          fontSize: '28px',
          fontWeight: 700,
          lineHeight: '36px',
          color: 'var(--ink)',
          marginBottom: '12px',
        }}>
          Chalak Diary
        </h1>

        <p style={{
          fontSize: '18px',
          lineHeight: '26px',
          color: 'var(--muted)',
          marginBottom: '32px',
        }}>
          Apna pehla naam likho. Sirf naam, kuch aur nahi.
        </p>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <input
            ref={inputRef}
            className="input"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError('');
            }}
            onKeyDown={handleKeyDown}
            placeholder="Jaise: Ramesh"
            autoComplete="given-name"
            autoFocus
            style={{ fontSize: '22px', textAlign: 'center', textTransform: 'capitalize' }}
            aria-describedby={error ? 'name-error' : undefined}
          />

          {error && (
            <div id="name-error" style={{ color: 'var(--spend)', fontSize: '16px', minHeight: '22px' }}>
              {error}
            </div>
          )}

          <button
            className="btn btn-primary"
            type="submit"
            disabled={!name.trim()}
            style={{ height: '56px', fontSize: '18px' }}
          >
            Shuru karein
          </button>
        </form>

        <p style={{
          fontSize: '14px',
          lineHeight: '20px',
          color: 'var(--muted)',
          marginTop: '24px',
          maxWidth: '280px',
          marginLeft: 'auto',
          marginRight: 'auto',
        }}>
          Naam sirf aapko dikhega. Koi server pe nahi jata.
        </p>
      </div>
    </div>
  );
}
'use client';

import { Button } from '@ui-sdk/react/button';
import { Field, FieldLabel } from '@ui-sdk/react/field';
import { Input } from '@ui-sdk/react/input';
import { useEffect, useRef, useState, type FormEvent } from 'react';

const TRAVEL_MS = 600;
const base64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes));

/* A real clip in miniature: the cipher ClipSync uses, with the clip's readable header checked along with it. The key is
   made here and lasts until the page closes. */
async function seal(text: string) {
  const { xchacha20poly1305 } = await import('@noble/ciphers/chacha.js');
  const key = crypto.getRandomValues(new Uint8Array(32)), nonce = crypto.getRandomValues(new Uint8Array(24));
  const plain = new TextEncoder().encode(text), header = new TextEncoder().encode(`clipsync/v1|text|${plain.length}`);
  const sealed = xchacha20poly1305(key, nonce, header).encrypt(plain);
  return { sealed: base64(sealed), open: () => new TextDecoder().decode(xchacha20poly1305(key, nonce, header).decrypt(sealed)) };
}

export function SendLine() {
  const [relay, setRelay] = useState('');
  const [arrived, setArrived] = useState('');
  const [problem, setProblem] = useState('');
  const run = useRef(0);
  useEffect(() => () => { run.current = -1; }, []);

  const send = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const text = `${new FormData(e.currentTarget).get('line') ?? ''}`.trim(), mine = ++run.current;
    setArrived('');
    setRelay('');
    setProblem(text ? '' : 'Type a line to send.');
    if (!text) return;
    try {
      const clip = await seal(text);
      if (run.current !== mine) return;
      setRelay(clip.sealed);
      await new Promise((r) => setTimeout(r, TRAVEL_MS));
      if (run.current === mine) setArrived(clip.open());
    } catch { if (run.current === mine) setProblem('The demo could not load. Check your connection and try again.'); }
  };

  return (
    <div className="send" data-tile="clipsync">
      <form onSubmit={send} noValidate>
        <Field name="line">
          <FieldLabel>On laptop 1</FieldLabel>
          <Input name="line" defaultValue="Meeting moved to 4:30 pm" maxLength={90} autoComplete="off" enterKeyHint="send" />
        </Field>
        <Button type="submit">Send</Button>
      </form>
      <dl>
        <div className="send__relay"><dt>At the relay</dt><dd>{relay ? <code key={relay}>{relay}</code> : <span>Nothing yet</span>}</dd></div>
        <div className="send__there" data-on={arrived ? '' : undefined}><dt>On laptop 2</dt><dd>{arrived ? <b key={relay}>{arrived}</b> : <span>Nothing yet</span>}</dd></div>
      </dl>
      <p className="send__say" role="status">{problem || (arrived && 'Laptop 2 has the line, decrypted.')}</p>
      <p className="note">This runs in your browser with the cipher ClipSync uses and a throwaway key. Nothing is sent anywhere. A real relay also sees that the clip is text and how long it is.</p>
    </div>
  );
}

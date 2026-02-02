
import React from 'react';
import { useToast } from './Toast';

export default function CopyButton({ text, label = 'Copy', copiedLabel = 'Copied!' }:{
  text: string; label?: string; copiedLabel?: string;
}) {
  const { show } = useToast();
  async function doCopy() {
    try { await navigator.clipboard.writeText(text); show(copiedLabel, 'success'); }
    catch { show('Copy failed', 'error'); }
  }
  return <button className="secondary" onClick={doCopy} title="Copy to clipboard">{label}</button>;
}

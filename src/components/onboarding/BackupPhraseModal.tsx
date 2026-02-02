
import React from 'react';

export default function BackupPhraseModal({
  open, phrase, onConfirm, onClose,
}: { open: boolean; phrase: string; onConfirm: () => void; onClose: () => void; }) {
  if (!open) return null;
  const words = phrase.split(/\s+/);
  return (
    <div className="sm-modal-backdrop" onClick={onClose}>
      <div className="sm-modal" onClick={(e) => e.stopPropagation()}>
        <h3>Backup your recovery phrase</h3>
        <p>Write these words in order. Do <b>not</b> take screenshots.</p>
        <div className="sm-phrase-grid">
          {words.map((w, i) => (
            <div className="sm-phrase-word" key={i}><span className="idx">{i + 1}</span> {w}</div>
          ))}
        </div>
        <div className="sm-modal-actions">
          <button onClick={onClose} className="secondary">Cancel</button>
          <button onClick={onConfirm} className="primary">I have written it down</button>
        </div>
      </div>
    </div>
  );
}

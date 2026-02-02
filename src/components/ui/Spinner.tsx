
import React from 'react';
import './spinner.css';

export default function Spinner({ label }: { label?: string }) {
  return (
    <div className="sm-spinner-wrap" role="status" aria-live="polite">
      <div className="sm-spinner" />
      {label && <div className="sm-spinner-label">{label}</div>}
    </div>
  );
}

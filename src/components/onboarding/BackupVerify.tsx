
import React, { useMemo, useState } from 'react';
function pickTwoIndices(n: number){ const a=Math.floor(Math.random()*n); let b=Math.floor(Math.random()*n); while(b===a)b=Math.floor(Math.random()*n); return [Math.min(a,b),Math.max(a,b)] as const; }
export default function BackupVerify({ open, phrase, onPass, onClose }:{
  open: boolean; phrase: string; onPass: () => void; onClose: () => void;
}) {
  if (!open) return null;
  const words = useMemo(()=>phrase.trim().split(/\s+/),[phrase]);
  const [i1,i2] = useMemo(()=>pickTwoIndices(words.length),[words.length]);
  const [v1,setV1]=useState(''); const [v2,setV2]=useState('');
  const ok = words[i1]===v1.trim().toLowerCase() && words[i2]===v2.trim().toLowerCase();
  return (
    <div className="sm-modal-backdrop" onClick={onClose}>
      <div className="sm-modal" onClick={(e)=>e.stopPropagation()}>
        <h3>Verify your recovery phrase</h3>
        <p>Enter the words <b>#{i1+1}</b> and <b>#{i2+1}</b>.</p>
        <div className="sm-grid-2">
          <div><label>Word #{i1+1}</label><input value={v1} onChange={(e)=>setV1(e.target.value.toLowerCase())}/></div>
          <div><label>Word #{i2+1}</label><input value={v2} onChange={(e)=>setV2(e.target.value.toLowerCase())}/></div>
        </div>
        <div className="sm-modal-actions">
          <button className="secondary" onClick={onClose}>Cancel</button>
          <button className="primary" onClick={onPass} disabled={!ok}>Confirm</button>
        </div>
      </div>
    </div>
  );
}


import React, { useState } from 'react';
import Spinner from '../ui/Spinner';
import { importFromMnemonic, importFromPrivateKey } from '../../lib/crypto/wallet';
import { encryptPrivateKeyHex, EncryptedKeyRecord } from '../../lib/crypto/keyvault';
import { idbPut } from '../../lib/storage/idb';

export default function ImportWallet({ onImported }:{ onImported:(rec:EncryptedKeyRecord)=>void }) {
  const [mode,setMode]=useState<'phrase'|'privateKey'>('phrase');
  const [input,setInput]=useState(''); const [passcode,setPasscode]=useState(''); const [confirm,setConfirm]=useState('');
  const [loading,setLoading]=useState(false); const [error,setError]=useState<string|null>(null);

  async function handleImport(){
    setError(null);
    if(passcode.length<8) return setError('Use at least 8 characters.');
    if(passcode!==confirm) return setError('Passcodes do not match.');
    if(!input.trim()) return setError('Enter your recovery phrase or private key.');
    setLoading(true);
    try{
      const w = mode==='phrase' ? importFromMnemonic(input) : importFromPrivateKey(input);
      const rec = await encryptPrivateKeyHex(w.privateKey, passcode, w.address);
      await idbPut(rec); onImported(rec);
    }catch(e:any){ setError(e.message||'Failed to import wallet.'); }
    finally{ setLoading(false); }
  }

  return (
    <div className="sm-card">
      <h2>Import existing wallet</h2>
      <div className="sm-toggle">
        <button className={mode==='phrase'?'active':''} onClick={()=>setMode('phrase')}>Recovery phrase</button>
        <button className={mode==='privateKey'?'active':''} onClick={()=>setMode('privateKey')}>Private key</button>
      </div>
      <label>{mode==='phrase' ? 'Enter your 12/24-word phrase' : 'Enter your private key'}</label>
      {mode==='phrase'
        ? <textarea rows={3} value={input} onChange={(e)=>setInput(e.target.value)} placeholder="twelve words in order..."/>
        : <input type="text" value={input} onChange={(e)=>setInput(e.target.value)} placeholder="0x..."/>}
      <label>Set a passcode</label>
      <input type="password" value={passcode} onChange={(e)=>setPasscode(e.target.value)} placeholder="At least 8 characters"/>
      <label>Confirm passcode</label>
      <input type="password" value={confirm} onChange={(e)=>setConfirm(e.target.value)} placeholder="Re-enter passcode"/>
      {error && <div className="sm-error">{error}</div>}
      <button className="primary" onClick={handleImport} disabled={loading}>{loading? <Spinner label="Importing…"/> : 'Import Wallet'}</button>
    </div>
  );
}

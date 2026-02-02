
import React, { useState } from 'react';
import Spinner from '../ui/Spinner';
import BackupPhraseModal from './BackupPhraseModal';
import BackupVerify from './BackupVerify';
import { createWallet } from '../../lib/crypto/wallet';
import { encryptPrivateKeyHex, EncryptedKeyRecord } from '../../lib/crypto/keyvault';
import { idbPut } from '../../lib/storage/idb';

export default function CreateWallet({ onCreated }:{ onCreated:(rec:EncryptedKeyRecord)=>void }) {
  const [loading,setLoading]=useState(false);
  const [passcode,setPasscode]=useState(''); const [confirm,setConfirm]=useState('');
  const [error,setError]=useState<string|null>(null);
  const [showBackup,setShowBackup]=useState(false); const [showVerify,setShowVerify]=useState(false);
  const [phrase,setPhrase]=useState<string|null>(null);

  const handleCreate = async ()=>{
    setError(null);
    if(passcode.length<8) return setError('Use at least 8 characters.');
    if(passcode!==confirm) return setError('Passcodes do not match.');
    setLoading(true);
    try{
      const w=createWallet(); if(!w.mnemonic) throw new Error('Mnemonic not generated');
      setPhrase(w.mnemonic); (window as any).__SM_pendingWallet=w; setShowBackup(true);
    }catch(e:any){ setError(e.message||'Failed to create wallet.'); setLoading(false); }
  };

  const onConfirmBackup = ()=>{ setShowBackup(false); setShowVerify(true); };
  const onVerifyPass = async ()=>{
    try{
      const w=(window as any).__SM_pendingWallet; if(!w) throw new Error('No wallet in memory.');
      const rec=await encryptPrivateKeyHex(w.privateKey, passcode, w.address);
      await idbPut(rec); delete (window as any).__SM_pendingWallet; setPhrase(null); onCreated(rec);
    }catch(e:any){ setError(e.message||'Failed to save wallet.'); }
    finally{ setShowVerify(false); setLoading(false); }
  };

  return (
    <div className="sm-card">
      <h2>Create a new wallet</h2>
      <p>This wallet is non‑custodial. Your key is encrypted on this device.</p>
      <label>Set passcode</label>
      <input type="password" value={passcode} onChange={(e)=>setPasscode(e.target.value)} placeholder="At least 8 characters"/>
      <label>Confirm passcode</label>
      <input type="password" value={confirm} onChange={(e)=>setConfirm(e.target.value)} placeholder="Re-enter passcode"/>
      {error && <div className="sm-error">{error}</div>}
      <button className="primary" onClick={handleCreate} disabled={loading}>
        {loading? <Spinner label="Generating…"/> : 'Create Wallet'}
      </button>

      <BackupPhraseModal open={showBackup} phrase={phrase||''} onConfirm={onConfirmBackup} onClose={()=>{setShowBackup(false); setLoading(false);}}/>
      <BackupVerify open={showVerify} phrase={phrase||''} onPass={onVerifyPass} onClose={()=>{setShowVerify(false); setLoading(false);}}/>
    </div>
  );
}

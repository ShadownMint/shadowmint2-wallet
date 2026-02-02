
import React, { useState } from 'react';
import { idbGet } from '../lib/storage/idb';
import { decryptPrivateKeyHex, EncryptedKeyRecord } from '../lib/crypto/keyvault';
import { Wallet } from 'ethers';

export default function UnlockWallet({ address, onUnlocked }:{ address:string; onUnlocked:(w:Wallet)=>void }) {
  const [passcode,setPasscode]=useState(''); const [error,setError]=useState<string|null>(null);
  async function handleUnlock(){
    setError(null);
    try{
      const rec = await idbGet<EncryptedKeyRecord>(address);
      if(!rec) throw new Error('No keystore found for this address');
      const pk = await decryptPrivateKeyHex(rec, passcode);
      onUnlocked(new Wallet(pk));
    }catch(e:any){ setError(e.message||'Failed to unlock wallet'); }
  }
  return (
    <div className="sm-card">
      <h3>Unlock Wallet</h3>
      <p>Enter your passcode to decrypt your key on this device.</p>
      <input type="password" value={passcode} onChange={(e)=>setPasscode(e.target.value)} placeholder="Passcode"/>
      {error && <div className="sm-error">{error}</div>}
      <button className="primary" onClick={handleUnlock} disabled={!passcode}>Unlock</button>
    </div>
  );
}


import React, { useState } from 'react';
import CreateWallet from './CreateWallet';
import ImportWallet from './ImportWallet';
import { EncryptedKeyRecord } from '../../lib/crypto/keyvault';

export default function WalletSetup({ onComplete }:{ onComplete:(address:string)=>void }) {
  const [tab,setTab]=useState<'create'|'import'>('create');

  const handleDone = (rec: EncryptedKeyRecord) => {
    onComplete(rec.address);
  };

  return (
    <div className="sm-card">
      <div className="sm-toggle">
        <button className={tab==='create'?'active':''} onClick={()=>setTab('create')}>Create</button>
        <button className={tab==='import'?'active':''} onClick={()=>setTab('import')}>Import</button>
      </div>
      {tab==='create'
        ? <CreateWallet onCreated={handleDone}/>
        : <ImportWallet onImported={handleDone}/>}
    </div>
  );
}

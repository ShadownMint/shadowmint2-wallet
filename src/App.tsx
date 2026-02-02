
import React, { useState } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import WalletSetup from './components/onboarding/WalletSetup';
import WalletHome from './pages/WalletHome';
import PayRequestForm from './components/pay/PayRequestForm';
import PayHandler from './pages/PayHandler';
import ScanQR from './components/scan/ScanQR';

function WalletRoot() {
  const [address, setAddress] = useState<string | null>(null);
  return (
    <div className="container">
      <h1>ShadowMint Wallet (Base Sepolia)</h1>
      <nav style={{ display:'flex', gap:12, marginBottom:16, flexWrap:'wrap' }}>
        <Link to="/" className="secondary" style={{ padding:'8px 12px', borderRadius:10 }}>Wallet</Link>
        <Link to="/merchant" className="secondary" style={{ padding:'8px 12px', borderRadius:10 }}>Merchant QR</Link>
        <Link to="/scan" className="secondary" style={{ padding:'8px 12px', borderRadius:10 }}>Scan</Link>
      </nav>
      {!address ? <WalletSetup onComplete={setAddress} /> : <WalletHome address={address} />}
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<WalletRoot />} />
      <Route path="/merchant" element={<div className="container"><h1>Merchant</h1><PayRequestForm /></div>} />
      <Route path="/pay" element={<div className="container"><h1>ShadowMint</h1><PayHandler /></div>} />
      <Route path="/scan" element={<ScanQR />} />
    </Routes>
  );
}

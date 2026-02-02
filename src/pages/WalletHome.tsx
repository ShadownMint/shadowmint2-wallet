
// src/pages/WalletHome.tsx
import React, { useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import UnlockWallet from '../components/UnlockWallet';
import Balance from '../components/wallet/Balance';
import RecentTransfers from '../components/wallet/RecentTransfers';
import SendToken from '../components/wallet/SendToken';
import { getProvider } from '../lib/chains';
import { USDC_ADDRESS_BASE_SEPOLIA } from '../lib/erc20';
import { Wallet } from 'ethers';
import CopyButton from '../components/ui/CopyButton';

export default function WalletHome({ address }: { address: string }) {
  const [signer, setSigner] = useState<Wallet | null>(null);
  const provider = useMemo(() => getProvider(), []);
  const location = useLocation() as any;
  const prefill = location?.state?.prefill as { to?: string; amount?: string } | undefined;

  return (
    <div className="sm-stack">
      {!signer ? (
        <UnlockWallet address={address} onUnlocked={setSigner} />
      ) : (
        <>
          <div className="sm-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <div>
              <div style={{ fontSize: 12, color: '#6b7280' }}>Your address</div>
              <div style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}>
                {address.slice(0, 6)}…{address.slice(-4)}
              </div>
            </div>
            <CopyButton text={address} label="Copy address" />
          </div>

          <Balance address={address} provider={provider} tokenAddress={USDC_ADDRESS_BASE_SEPOLIA} />
          <RecentTransfers address={address} provider={provider} tokenAddress={USDC_ADDRESS_BASE_SEPOLIA} />

          <SendToken
            signer={signer}
            provider={provider}
            tokenAddress={USDC_ADDRESS_BASE_SEPOLIA}
            initialTo={prefill?.to}
            initialAmount={prefill?.amount}
            lockFields={Boolean(prefill)}
          />

          <button className="secondary" onClick={() => setSigner(null)}>Lock</button>
        </>
      )}
    </div>
  );
}

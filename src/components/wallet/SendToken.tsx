
// src/components/wallet/SendToken.tsx
import React, { useEffect, useState } from 'react';
import { Wallet, parseUnits, JsonRpcProvider, Contract } from 'ethers';
import { ERC20_ABI } from '../../lib/erc20';

export default function SendToken({
  signer,
  provider,
  tokenAddress,
  decimals = 6,
  initialTo,
  initialAmount,
  lockFields = false,
}: {
  signer: Wallet;
  provider: JsonRpcProvider;
  tokenAddress: string;
  decimals?: number;
  initialTo?: string;
  initialAmount?: string; // human (e.g., "12.34")
  lockFields?: boolean;
}) {
  const [to, setTo] = useState(initialTo || '');
  const [amount, setAmount] = useState(initialAmount || '');
  const [status, setStatus] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (initialTo) setTo(initialTo);
    if (initialAmount) setAmount(initialAmount);
  }, [initialTo, initialAmount]);

  async function handleSend() {
    setStatus(null);
    setSending(true);
    try {
      const c = new Contract(tokenAddress, ERC20_ABI, provider).connect(signer);
      const tx = await c.transfer(to, parseUnits(amount, decimals));
      setStatus(`Submitted: ${tx.hash}`);
      const receipt = await tx.wait();
      setStatus(`Confirmed in block ${receipt.blockNumber}`);
    } catch (e: any) {
      setStatus(e.message || 'Send failed');
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="sm-card">
      <h3>Send</h3>
      <input
        type="text"
        placeholder="Recipient address"
        value={to}
        onChange={(e) => setTo(e.target.value)}
        disabled={lockFields}
      />
      <input
        type="number"
        step="any"
        placeholder="Amount"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        disabled={lockFields}
      />
      <button className="primary" onClick={handleSend} disabled={sending || !to || !amount}>
        Send
      </button>
      {status && <div className="sm-hint">{status}</div>}
    </div>
  );
}

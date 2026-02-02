
import React, { useMemo, useState } from 'react';
import { buildEip681Transfer, buildShadowMintWebLink } from '../../lib/paylinks';
import { USDC_ADDRESS_BASE_SEPOLIA } from '../../lib/erc20';
import { QRCodeSVG } from 'qrcode.react';
import CopyButton from '../ui/CopyButton';

export default function PayRequestForm() {
  const [to, setTo] = useState('');
  const [amount, setAmount] = useState('');
  const [memo, setMemo] = useState('');
  const [ref, setRef] = useState('');

  const origin = typeof window !== 'undefined' ? window.location.origin : '';

  const { eip681, webLink, valid } = useMemo(() => {
    const valid = /^0x[a-fA-F0-9]{40}$/.test(to) && Number(amount) > 0;
    const eip681 = valid
      ? buildEip681Transfer({
          contract: USDC_ADDRESS_BASE_SEPOLIA,
          to,
          amount,
          decimals: 6,
          chainId: 84532,
        })
      : '';
    const webLink = valid
      ? buildShadowMintWebLink(origin, {
          token: 'USDC',
          to,
          amount,
          memo: memo || undefined,
          ref: ref || undefined,
          chain: 'base-sepolia',
        })
      : '';
    return { eip681, webLink, valid };
  }, [origin, to, amount, memo, ref]);

  return (
    <div className="sm-card">
      <h2>Create Payment Request (USDC • Base Sepolia)</h2>
      <label>Recipient (your address)</label>
      <input type="text" value={to} onChange={(e) => setTo(e.target.value)} placeholder="0x..." />

      <label>Amount (USDC)</label>
      <input type="number" step="any" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="12.34" />

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
        <div>
          <label>Memo (optional)</label>
          <input type="text" value={memo} onChange={(e) => setMemo(e.target.value)} placeholder="Latte" />
        </div>
        <div>
          <label>Reference (optional)</label>
          <input type="text" value={ref} onChange={(e) => setRef(e.target.value)} placeholder="INV-1001" />
        </div>
      </div>

      {!valid && <div className="sm-hint">Enter a valid recipient address and amount &gt; 0</div>}

      {valid && (
        <>
          <div className="sm-card" style={{ marginTop: 12 }}>
            <h3>ShadowMint Web Link (pre-fills Send)</h3>
            <div style={{ display:'flex', gap:16, alignItems:'center', flexWrap:'wrap' }}>
              <QRCodeSVG value={webLink} size={160} />
              <div style={{ wordBreak:'break-all', flex:1 }}>
                <div style={{ fontSize:12, color:'#6b7280' }}>URL</div>
                <div style={{ marginBottom:8 }}>{webLink}</div>
                <CopyButton text={webLink} label="Copy web link" />
              </div>
            </div>
          </div>

          <div className="sm-card">
            <h3>EIP‑681 (ERC‑20 transfer)</h3>
            <div style={{ display:'flex', gap:16, alignItems:'center', flexWrap:'wrap' }}>
              <QRCodeSVG value={eip681} size={160} />
              <div style={{ wordBreak:'break-all', flex:1 }}>
                <div style={{ fontSize:12, color:'#6b7280' }}>String</div>
                <div style={{ marginBottom:8 }}>{eip681}</div>
                <CopyButton text={eip681} label="Copy EIP‑681" />
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

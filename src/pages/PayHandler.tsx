
import React, { useMemo } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { parseShadowMintParams } from '../lib/paylinks';

export default function PayHandler() {
  const { search } = useLocation();
  const params = useMemo(() => parseShadowMintParams(new URLSearchParams(search)), [search]);

  return (
    <div className="sm-card">
      <h2>Pay Request</h2>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
        <div>
          <div style={{ fontSize:12, color:'#6b7280' }}>Token</div>
          <div>USDC</div>
        </div>
        <div>
          <div style={{ fontSize:12, color:'#6b7280' }}>Chain</div>
          <div>{params.chain}</div>
        </div>
        <div style={{ gridColumn:'1 / -1' }}>
          <div style={{ fontSize:12, color:'#6b7280' }}>Recipient</div>
          <div style={{ fontFamily:'ui-monospace, SFMono-Regular, Menlo, monospace' }}>
            {params.to.slice(0,6)}…{params.to.slice(-4)}
          </div>
        </div>
        <div>
          <div style={{ fontSize:12, color:'#6b7280' }}>Amount</div>
          <div>{params.amount} USDC</div>
        </div>
        {params.memo && (
          <div>
            <div style={{ fontSize:12, color:'#6b7280' }}>Memo</div>
            <div>{params.memo}</div>
          </div>
        )}
        {params.ref && (
          <div>
            <div style={{ fontSize:12, color:'#6b7280' }}>Reference</div>
            <div>{params.ref}</div>
          </div>
        )}
      </div>

      <div style={{ marginTop:16 }}>
        {/* We navigate to the wallet home and tell it to prefill via query params.
            Simpler: reuse /pay in the same screen by linking back to "/" which hosts the wallet. */}
        <Link
          to={{ pathname: '/' }}
          state={{ prefill: { to: params.to, amount: params.amount } }}
          className="primary"
          style={{ padding:'10px 14px', borderRadius:10, display:'inline-block', color:'#fff', background:'#111827' }}
        >
          Open in Wallet
        </Link>
      </div>

      <div className="sm-hint" style={{ marginTop:12 }}>
        Tip: If your wallet is already unlocked, the Send form will be pre‑filled and locked to this recipient and amount.
      </div>
    </div>
  );
}
``

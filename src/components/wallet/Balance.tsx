
import React, { useEffect, useState } from 'react';
import { JsonRpcProvider, formatUnits } from 'ethers';
import { erc20 } from '../../lib/erc20';

export default function Balance({ address, provider, tokenAddress }:{
  address:string; provider: JsonRpcProvider; tokenAddress:string;
}) {
  const [balance,setBalance]=useState('0.00'); const [symbol,setSymbol]=useState('TOKEN');
  useEffect(()=>{ let live=true; (async()=>{
    const c=erc20(tokenAddress,provider);
    const [raw,decimals,sym]=await Promise.all([c.balanceOf(address), c.decimals(), c.symbol()]);
    if(!live) return; setSymbol(sym); setBalance(Number(formatUnits(raw,decimals)).toLocaleString());
  })().catch(console.error); return ()=>{ live=false; }; },[address,provider,tokenAddress]);
  return <div className="sm-card"><h3>Balance</h3><div className="sm-balance">{balance} {symbol}</div></div>;
}

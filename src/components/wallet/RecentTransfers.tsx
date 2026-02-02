
import React, { useEffect, useState } from 'react';
import { JsonRpcProvider, Contract, Log, getAddress } from 'ethers';
import { ERC20_ABI } from '../../lib/erc20';

type TxRow = { hash:string; direction:'in'|'out'; counterparty:string; value:string; blockNumber:number; };

export default function RecentTransfers({ address, provider, tokenAddress, lookbackBlocks=50_000, limit=10, decimals=6 }:{
  address:string; provider:JsonRpcProvider; tokenAddress:string; lookbackBlocks?:number; limit?:number; decimals?:number;
}) {
  const [rows,setRows]=useState<TxRow[]>([]);
  useEffect(()=>{ let live=true; (async()=>{
    const to=getAddress(address); const c=new Contract(tokenAddress, ERC20_ABI, provider);
    const current=await provider.getBlockNumber(); const fromBlock=Math.max(current-lookbackBlocks,0);
    const transferTopic=c.interface.getEvent('Transfer').topicHash;
    const topicAddr='0x'+to.slice(2).padStart(64,'0').toLowerCase();
    const [outLogs,inLogs]:[Log[],Log[]]=await Promise.all([
      provider.getLogs({ address: tokenAddress, fromBlock, toBlock: current, topics:[transferTopic, topicAddr]}),
      provider.getLogs({ address: tokenAddress, fromBlock, toBlock: current, topics:[transferTopic, null, topicAddr]}),
    ]);
    const all=[...outLogs,...inLogs].sort((a,b)=>b.blockNumber-a.blockNumber).slice(0,limit);
    const parsed:TxRow[]=all.map(log=>{
      const ev=c.interface.parseLog(log)!; const from=getAddress(ev.args.from); const to2=getAddress(ev.args.to);
      const value=ev.args.value as bigint; const dir=from===to?'out':'in'; const cp=dir==='out'?to2:from;
      const denom=10n**BigInt(decimals); const pretty=(Number(value)/Number(denom)).toString();
      return { hash:log.transactionHash, direction:dir, counterparty:cp, value:pretty, blockNumber:log.blockNumber };
    });
    if(live) setRows(parsed);
  })().catch(console.error); return ()=>{ live=false; }; },[address,provider,tokenAddress,lookbackBlocks,limit,decimals]);
  return (
    <div className="sm-card">
      <h3>Recent transfers</h3>
      <ul className="sm-tx-list">
        {rows.map(r=>(
          <li key={r.hash} className={r.direction}>
            <span className="dir">{r.direction==='in' ? '⬇︎ In' : '⬆︎ Out'}</span>
            <span className="cp">{r.counterparty.slice(0,6)}…{r.counterparty.slice(-4)}</span>
            <span className="val">{r.value}</span>
            <a href={`https://sepolia.basescan.org/tx/${r.hash}`} target="_blank" rel="noreferrer">View</a>
          </li>
        ))}
      </ul>
    </div>
  );
}

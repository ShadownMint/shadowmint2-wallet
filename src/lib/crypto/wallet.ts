
import { HDNodeWallet, Wallet } from 'ethers';

export type GeneratedWallet = {
  address: string;
  privateKey: string;
  mnemonic?: string;
};

export function createWallet(): GeneratedWallet {
  const w = HDNodeWallet.createRandom();
  return { address: w.address, privateKey: w.privateKey, mnemonic: w.mnemonic?.phrase };
}

export function importFromMnemonic(phrase: string): GeneratedWallet {
  const w = HDNodeWallet.fromPhrase(phrase.trim());
  return { address: w.address, privateKey: w.privateKey, mnemonic: phrase.trim() };
}

export function importFromPrivateKey(pk: string): GeneratedWallet {
  const normalized = pk.startsWith('0x') ? pk : `0x${pk}`;
  const w = new Wallet(normalized);
  return { address: w.address, privateKey: w.privateKey };
}

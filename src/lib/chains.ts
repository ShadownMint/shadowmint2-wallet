
import { JsonRpcProvider } from 'ethers';

export const BASE_SEPOLIA = {
  id: 84532,
  name: 'Base Sepolia',
  rpcUrl: import.meta.env.VITE_RPC_URL!,
  explorer: 'https://sepolia.basescan.org'
};

export function getProvider() {
  if (!BASE_SEPOLIA.rpcUrl) throw new Error('VITE_RPC_URL missing');
  return new JsonRpcProvider(BASE_SEPOLIA.rpcUrl);
}
export function txUrl(hash: string) {
  return `${BASE_SEPOLIA.explorer}/tx/${hash}`;
}

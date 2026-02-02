
import { Contract, JsonRpcProvider } from 'ethers';

export const ERC20_ABI = [
  'function balanceOf(address) view returns (uint256)',
  'function decimals() view returns (uint8)',
  'function symbol() view returns (string)',
  'function transfer(address to, uint256 amount) returns (bool)',
  'event Transfer(address indexed from, address indexed to, uint256 value)',
];

export const USDC_ADDRESS_BASE_SEPOLIA =
  '0x6Ac3aB54Dc5019A2e57eCcb214337FF5bbD52897'; // 6 decimals (testnet)

export function erc20(tokenAddr: string, provider: JsonRpcProvider) {
  return new Contract(tokenAddr, ERC20_ABI, provider);
}

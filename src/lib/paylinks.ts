
// src/lib/paylinks.ts

/** Convert a human string like "12.34" to base units (decimals=6 for USDC) */
export function toBaseUnits(amount: string, decimals = 6): string {
  const [intPart, frac = ''] = amount.split('.');
  const fracPadded = (frac + '0'.repeat(decimals)).slice(0, decimals);
  return `${intPart || '0'}${fracPadded}`.replace(/^0+(?=\d)/, '') || '0';
}

/** EIP-681 string for ERC-20 transfer:
 *  ethereum:<contract>/transfer?address=<to>&uint256=<amountWei>&chain_id=<id>
 *  Example chain_id for Base Sepolia = 84532
 */
export function buildEip681Transfer(opts: {
  contract: string;
  to: string;
  amount: string;        // human, e.g., "12.34"
  decimals?: number;     // default 6 (USDC)
  chainId: number;       // 84532 for Base Sepolia
}) {
  const wei = toBaseUnits(opts.amount, opts.decimals ?? 6);
  const u = new URL('ethereum:' + opts.contract + '/transfer');
  u.searchParams.set('address', opts.to);
  u.searchParams.set('uint256', wei);
  u.searchParams.set('chain_id', String(opts.chainId));
  return u.toString();
}

/** ShadowMint custom web link (works in our browser app): /pay?token=USDC&to=...&amount=...&memo=...&ref=...
 *  Use window.location.origin + this query to build a fully-qualified URL the camera app can open.
 */
export function buildShadowMintWebLink(origin: string, opts: {
  token: 'USDC';
  to: string;
  amount: string;        // human
  memo?: string;
  ref?: string;
  chain?: 'base-sepolia';
}) {
  const u = new URL('/pay', origin);
  u.searchParams.set('token', opts.token);
  u.searchParams.set('to', opts.to);
  u.searchParams.set('amount', opts.amount);
  if (opts.memo) u.searchParams.set('memo', opts.memo);
  if (opts.ref) u.searchParams.set('ref', opts.ref);
  u.searchParams.set('chain', opts.chain ?? 'base-sepolia');
  return u.toString();
}

/** Parse the /pay? query we generate */
export function parseShadowMintParams(sp: URLSearchParams) {
  const token = sp.get('token') || 'USDC';
  const to = sp.get('to') || '';
  const amount = sp.get('amount') || '';
  const memo = sp.get('memo') || '';
  const ref = sp.get('ref') || '';
  const chain = sp.get('chain') || 'base-sepolia';
  return { token, to, amount, memo, ref, chain };
}

// --- add to src/lib/paylinks.ts ---

/** Convert base units (e.g., "12345678") to human string using decimals */
export function fromBaseUnits(units: string, decimals = 6): string {
  const big = BigInt(units || '0');
  const denom = 10n ** BigInt(decimals);
  const int = big / denom;
  const frac = big % denom;
  const fracStr = frac.toString().padStart(decimals, '0').replace(/0+$/, '');
  return fracStr ? `${int.toString()}.${fracStr}` : int.toString();
}

/** Parse a minimal EIP-681 ERC-20 transfer string into { to, amount } (human) */
export function parseEip681ToPayParams(eip681: string, decimals = 6): { to: string; amount: string } {
  if (!eip681.startsWith('ethereum:')) throw new Error('Not an EIP-681 string');
  const noScheme = eip681.replace(/^ethereum:/, '');
  const [, query = ''] = noScheme.split('?'); // "<contract>/transfer?..."
  const qs = new URLSearchParams(query);
  const to = qs.get('address') || '';
  const amountWei = qs.get('uint256') || '0';
  const amount = fromBaseUnits(amountWei, decimals);
  return { to, amount };
}

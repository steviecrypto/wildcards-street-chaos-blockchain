const RPC_URL = process.env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com';
const WILD_MINT = 'AAgb59GYnUjdMnqC8Kj2NgDv9SZE1Dtjmv4FN9Rnpump';
const USDC_MINT = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';
const PUBLIC_KEY = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

function formatAtomic(amount, decimals, maxFractionDigits = 4) {
  const atomic = BigInt(String(amount || '0'));
  const divisor = 10n ** BigInt(decimals);
  const whole = atomic / divisor;
  const fraction = (atomic % divisor).toString().padStart(decimals, '0')
    .slice(0, maxFractionDigits).replace(/0+$/, '');
  return fraction ? `${whole}.${fraction}` : whole.toString();
}

function sumTokens(accounts = []) {
  let amount = 0n;
  let decimals = 0;
  for (const entry of accounts) {
    const token = entry?.account?.data?.parsed?.info?.tokenAmount;
    if (!token) continue;
    amount += BigInt(token.amount || '0');
    decimals = Number(token.decimals) || 0;
  }
  return formatAtomic(amount, decimals);
}

async function rpc(method, params) {
  const response = await fetch(RPC_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: method, method, params }),
  });
  if (!response.ok) throw new Error(`RPC HTTP ${response.status}`);
  const payload = await response.json();
  if (payload.error) throw new Error(payload.error.message || 'RPC error');
  return payload.result;
}

module.exports = async function handler(request, response) {
  const owner = Array.isArray(request.query?.owner) ? request.query.owner[0] : request.query?.owner;
  if (!PUBLIC_KEY.test(owner || '')) {
    return response.status(400).json({ ok: false, error: 'Invalid Solana owner address' });
  }
  const tokenParams = (mint) => [owner, { mint }, { encoding: 'jsonParsed', commitment: 'confirmed' }];
  try {
    const [sol, wild, usdc] = await Promise.all([
      rpc('getBalance', [owner, { commitment: 'confirmed' }]),
      rpc('getTokenAccountsByOwner', tokenParams(WILD_MINT)),
      rpc('getTokenAccountsByOwner', tokenParams(USDC_MINT)),
    ]);
    response.setHeader('Cache-Control', 'public, s-maxage=15, stale-while-revalidate=30');
    return response.status(200).json({
      ok: true,
      owner,
      network: 'mainnet-beta',
      balances: {
        sol: formatAtomic(sol?.value || 0, 9),
        wild: sumTokens(wild?.value),
        usdc: sumTokens(usdc?.value),
      },
    });
  } catch (error) {
    return response.status(503).json({ ok: false, error: error?.message || 'Balance lookup failed' });
  }
};


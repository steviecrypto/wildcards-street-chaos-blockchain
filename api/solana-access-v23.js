const RPC_URL = process.env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com';
const WILD_MINT = 'AAgb59GYnUjdMnqC8Kj2NgDv9SZE1Dtjmv4FN9Rnpump';
const PUBLIC_KEY = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

module.exports = async function handler(request, response) {
  const owner = Array.isArray(request.query?.owner) ? request.query.owner[0] : request.query?.owner;
  if (!PUBLIC_KEY.test(owner || '')) {
    return response.status(400).json({ ok: false, error: 'Invalid Solana owner address' });
  }
  try {
    const rpcResponse = await fetch(RPC_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0', id: 'wild-holder-v23', method: 'getTokenAccountsByOwner',
        params: [
          owner,
          { mint: WILD_MINT },
          { encoding: 'jsonParsed', commitment: 'confirmed' },
        ],
      }),
    });
    if (!rpcResponse.ok) throw new Error(`RPC HTTP ${rpcResponse.status}`);
    const payload = await rpcResponse.json();
    if (payload.error) throw new Error(payload.error.message || 'RPC error');
    let total = 0n;
    for (const entry of payload.result?.value || []) {
      total += BigInt(entry?.account?.data?.parsed?.info?.tokenAmount?.amount || '0');
    }
    response.setHeader('Cache-Control', 'public, s-maxage=15, stale-while-revalidate=30');
    return response.status(200).json({
      ok: true,
      owner,
      wildMint: WILD_MINT,
      wildAtomic: total.toString(),
      isHolder: total > 0n,
    });
  } catch (error) {
    return response.status(503).json({ ok: false, error: error?.message || 'Holder verification failed' });
  }
};


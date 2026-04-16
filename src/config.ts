export const BASE_URL =
  process.env.DEBRIDGE_BASE_URL ?? 'https://stats-api.dln.trade';

// Number of orders per page
export const PAGE_SIZE = Number(process.env.PAGE_SIZE ?? 25);

// Wallet config type
export interface WalletConfig {
  label:   string;
  address: string;
}

function parseWallets(): WalletConfig[] {
  const raw = process.env.DEBRIDGE_WALLETS?.trim();
  if (raw) {
    return raw.split(',').map((entry, i) => {
      const colonIdx = entry.indexOf(':');
      if (colonIdx === -1) return { address: entry.trim(), label: 'Wallet ' + (i + 1) };
      return {
        address: entry.slice(0, colonIdx).trim(),
        label:   entry.slice(colonIdx + 1).trim() || 'Wallet ' + (i + 1),
      };
    });
  }

  return [
    {
      label:   'Solana wallet (primary)',
      address: 'BUnGokFzA1wu8vb6adHfyhnNvCxaVt6QyPNmmUNWPwET',
    },
  ];
}

export const TEST_WALLETS: WalletConfig[] = parseWallets();

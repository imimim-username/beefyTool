/**
 * Beefy infrastructure address book.
 * 
 * Stores Beefy-specific infrastructure addresses per network:
 * - Vault factory (for cloning vaults)
 * - Keeper
 * - Fee configurator
 * - Fee recipient
 */

import { Network } from "../config/model.js";

/**
 * Beefy infrastructure addresses for a network.
 */
export interface BeefyAddresses {
  /** Vault factory address */
  vaultFactory: string;
  /** Keeper address */
  keeper: string;
  /** Fee configurator address */
  beefyFeeConfig: string;
  /** Fee recipient address */
  beefyFeeRecipient: string;
}

/**
 * Beefy address book: network -> addresses
 */
const ADDRESS_BOOK: Partial<Record<Network, BeefyAddresses>> = {
  mainnet: {
    vaultFactory: "0x6B70f57c781e9B9f3B2B8F97A3e8be91D7B26Ae2",
    keeper: "0x4fED5491693007f0CD49f4614FFC38Ab6A04B619",
    beefyFeeConfig: "0x2b0C9702A4724f2A1E28b08576440d1c5aB5E2b4",
    beefyFeeRecipient: "0x02Ae4716B9D5d48Db1445814b0eDE39f5c28264B",
  },
  optimism: {
    vaultFactory: "0x6B70f57c781e9B9f3B2B8F97A3e8be91D7B26Ae2",
    keeper: "0x4fED5491693007f0CD49f4614FFC38Ab6A04B619",
    beefyFeeConfig: "0x2b0C9702A4724f2A1E28b08576440d1c5aB5E2b4",
    beefyFeeRecipient: "0x02Ae4716B9D5d48Db1445814b0eDE39f5c28264B",
  },
  arbitrum: {
    vaultFactory: "0x97d9F9A00dEE0004BE8Ca0A8fa374d486Aa2f478",
    keeper: "0x4fED5491693007f0CD49f4614FFC38Ab6A04B619",
    beefyFeeConfig: "0x3d38BA27974410679afF73abD096D7Ba58870EAd",
    beefyFeeRecipient: "0x02Ae4716B9D5d48Db1445814b0eDE39f5c28264B",
  },
  base: {
    vaultFactory: "0x615E3d83B8e1403c39F98c7066faA1D9bBF9E867",
    keeper: "0x4fED5491693007f0CD49f4614FFC38Ab6A04B619",
    beefyFeeConfig: "0x3d38BA27974410679afF73abD096D7Ba58870EAd",
    beefyFeeRecipient: "0x02Ae4716B9D5d48Db1445814b0eDE39f5c28264B",
  },
};

/**
 * Gets Beefy addresses for a given network.
 * 
 * @param network - Target network
 * @returns BeefyAddresses for the network
 * @throws Error if network is not supported or addresses are missing
 */
export function getBeefyAddresses(network: Network): BeefyAddresses {
  const addresses = ADDRESS_BOOK[network];
  if (!addresses) {
    throw new Error(`Beefy addresses not found for network: ${network}`);
  }
  return addresses;
}

/**
 * Gets vault factory address for a network.
 * 
 * @param network - Target network
 * @returns Vault factory address
 */
export function getVaultFactory(network: Network): string {
  return getBeefyAddresses(network).vaultFactory;
}

/**
 * Gets keeper address for a network.
 * 
 * @param network - Target network
 * @returns Keeper address
 */
export function getKeeper(network: Network): string {
  return getBeefyAddresses(network).keeper;
}

/**
 * Gets fee configurator address for a network.
 * 
 * @param network - Target network
 * @returns Fee configurator address
 */
export function getFeeConfig(network: Network): string {
  return getBeefyAddresses(network).beefyFeeConfig;
}

/**
 * Gets fee recipient address for a network.
 * 
 * @param network - Target network
 * @returns Fee recipient address
 */
export function getFeeRecipient(network: Network): string {
  return getBeefyAddresses(network).beefyFeeRecipient;
}

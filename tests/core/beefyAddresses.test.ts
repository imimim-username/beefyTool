/**
 * Tests for Beefy address book and DEX metadata.
 */

import { describe, it, expect } from "vitest";
import {
  getBeefyAddresses,
  getVaultFactory,
  getKeeper,
  getFeeConfig,
  getFeeRecipient,
} from "../../src/core/beefy/addressBook.js";
import {
  getRouterForNetwork,
  getFactoryForNetwork,
} from "../../src/core/dex/solidlyVelodrome.js";
import { Network } from "../../src/core/config/model.js";

const SUPPORTED_NETWORKS: Network[] = ["mainnet", "optimism", "arbitrum", "base"];

describe("Beefy Address Book", () => {
  it("resolves addresses for all supported networks", () => {
    for (const network of SUPPORTED_NETWORKS) {
      const addresses = getBeefyAddresses(network);
      expect(addresses).toBeDefined();
      expect(addresses.vaultFactory).toMatch(/^0x[0-9a-fA-F]{40}$/);
      expect(addresses.keeper).toMatch(/^0x[0-9a-fA-F]{40}$/);
      expect(addresses.beefyFeeConfig).toMatch(/^0x[0-9a-fA-F]{40}$/);
      expect(addresses.beefyFeeRecipient).toMatch(/^0x[0-9a-fA-F]{40}$/);
    }
  });

  it("throws a clear error for unsupported networks", () => {
    expect(() => getBeefyAddresses("polygon" as Network)).toThrow(
      /not found for network: polygon/i
    );
  });

  it("returns correct optimism vault factory", () => {
    expect(getVaultFactory("optimism")).toBe("0x6B70f57c781e9B9f3B2B8F97A3e8be91D7B26Ae2");
  });

  it("returns correct base vault factory", () => {
    expect(getVaultFactory("base")).toBe("0x615E3d83B8e1403c39F98c7066faA1D9bBF9E867");
  });

  it("returns correct arbitrum vault factory", () => {
    expect(getVaultFactory("arbitrum")).toBe("0x97d9F9A00dEE0004BE8Ca0A8fa374d486Aa2f478");
  });

  it("returns the shared keeper address across networks", () => {
    const keeper = "0x4fED5491693007f0CD49f4614FFC38Ab6A04B619";
    for (const network of SUPPORTED_NETWORKS) {
      expect(getKeeper(network)).toBe(keeper);
    }
  });

  it("returns correct fee config for optimism", () => {
    expect(getFeeConfig("optimism")).toBe("0x2b0C9702A4724f2A1E28b08576440d1c5aB5E2b4");
  });

  it("returns correct fee config for base", () => {
    expect(getFeeConfig("base")).toBe("0x3d38BA27974410679afF73abD096D7Ba58870EAd");
  });

  it("returns the shared fee recipient across networks", () => {
    const feeRecipient = "0x02Ae4716B9D5d48Db1445814b0eDE39f5c28264B";
    for (const network of SUPPORTED_NETWORKS) {
      expect(getFeeRecipient(network)).toBe(feeRecipient);
    }
  });
});

describe("DEX Addresses", () => {
  it("resolves Velodrome router on Optimism", () => {
    const router = getRouterForNetwork("optimism", "velodrome");
    expect(router).toBe("0xa062aE8A9c5e11aaA026fc2670B0D65cCc8B2858");
  });

  it("resolves Velodrome factory on Optimism", () => {
    const factory = getFactoryForNetwork("optimism", "velodrome");
    expect(factory).toBe("0x25CbdDb98b35ab1FF77413456B31EC81A6B6B746");
  });

  it("resolves Aerodrome router on Base", () => {
    const router = getRouterForNetwork("base", "aerodrome");
    expect(router).toBe("0xcF77a3Ba9A5CA399B7c97c74d54e5b1Beb874E43");
  });

  it("resolves Aerodrome factory on Base", () => {
    const factory = getFactoryForNetwork("base", "aerodrome");
    expect(factory).toBe("0x420DD381b31aEf6683db6B902084cB0FFECe40Da");
  });

  it("throws a clear error for unsupported network/dex combination", () => {
    expect(() => getRouterForNetwork("mainnet", "velodrome")).toThrow(
      /not found for velodrome on mainnet/i
    );
    expect(() => getRouterForNetwork("arbitrum", "aerodrome")).toThrow(
      /not found for aerodrome on arbitrum/i
    );
  });
});

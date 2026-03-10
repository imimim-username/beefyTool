/**
 * Tests for the generation pipeline.
 * 
 * Milestone 3: hardhat project scaffold (folders + base files)
 * Milestone 4+: contract files
 */

import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { mkdtemp, rm, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { existsSync } from "node:fs";
import { generateHardhatProject } from "../../src/core/generators/hardhatProject.js";
import { generateStrategyProject } from "../../src/core/generators/orchestrator.js";
import { StrategyConfig } from "../../src/core/config/model.js";

/**
 * Creates a valid test StrategyConfig.
 */
function createTestConfig(): StrategyConfig {
  return {
    configVersion: 1,
    name: "Test Velodrome Strategy",
    network: "optimism",
    strategyFamily: "solidly_lp",
    dex: "velodrome",
    lpTokenAddress: "0x1234567890123456789012345678901234567890",
    gaugeAddress: "0xabcdefabcdefabcdefabcdefabcdefabcdefabcd",
    rewardToken: "0x9876543210987654321098765432109876543210",
    routes: {
      rewardToNative: {
        from: "0x9876543210987654321098765432109876543210",
        to: "0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE",
        path: [
          "0x9876543210987654321098765432109876543210",
          "0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE",
        ],
      },
      rewardToLp0: {
        from: "0x9876543210987654321098765432109876543210",
        to: "0x1111111111111111111111111111111111111111",
        path: [
          "0x9876543210987654321098765432109876543210",
          "0x1111111111111111111111111111111111111111",
        ],
      },
      rewardToLp1: {
        from: "0x9876543210987654321098765432109876543210",
        to: "0x2222222222222222222222222222222222222222",
        path: [
          "0x9876543210987654321098765432109876543210",
          "0x2222222222222222222222222222222222222222",
        ],
      },
    },
    vaultMode: "strategy-only",
    beefyCore: {
      keeper: "0x4fED5491693007f0CD49f4614FFC38Ab6A04B619",
      vaultFactory: "0x6B70f57c781e9B9f3B2B8F97A3e8be91D7B26Ae2",
      feeConfig: "0x2b0C9702A4724f2A1E28b08576440d1c5aB5E2b4",
      feeRecipient: "0x02Ae4716B9D5d48Db1445814b0eDE39f5c28264B",
    },
    complexity: "basic",
  };
}

describe("Hardhat Project Generator (Milestone 3)", () => {
  let tmpDir: string;

  beforeEach(async () => {
    tmpDir = await mkdtemp(join(tmpdir(), "beefy-test-"));
  });

  afterEach(async () => {
    await rm(tmpDir, { recursive: true, force: true });
  });

  it("creates the expected directory structure", async () => {
    const config = createTestConfig();
    await generateHardhatProject(config, tmpDir);

    expect(existsSync(join(tmpDir, "contracts"))).toBe(true);
    expect(existsSync(join(tmpDir, "scripts"))).toBe(true);
    expect(existsSync(join(tmpDir, "test"))).toBe(true);
  });

  it("creates hardhat.config.ts", async () => {
    const config = createTestConfig();
    await generateHardhatProject(config, tmpDir);

    const configPath = join(tmpDir, "hardhat.config.ts");
    expect(existsSync(configPath)).toBe(true);
    const content = await readFile(configPath, "utf-8");
    expect(content).toContain("HardhatUserConfig");
    expect(content).toContain("solidity");
    expect(content).toContain("optimism");
    expect(content).toContain("OPTIMISM_RPC_URL");
  });

  it("creates package.json that is valid JSON", async () => {
    const config = createTestConfig();
    await generateHardhatProject(config, tmpDir);

    const pkgPath = join(tmpDir, "package.json");
    expect(existsSync(pkgPath)).toBe(true);
    const content = await readFile(pkgPath, "utf-8");
    const parsed = JSON.parse(content);
    expect(parsed.scripts).toBeDefined();
    expect(parsed.scripts.compile).toBeDefined();
    expect(parsed.scripts.test).toBeDefined();
    expect(parsed.devDependencies).toBeDefined();
    expect(parsed.devDependencies["hardhat"]).toBeDefined();
  });

  it("creates .env.example", async () => {
    const config = createTestConfig();
    await generateHardhatProject(config, tmpDir);

    const envPath = join(tmpDir, ".env.example");
    expect(existsSync(envPath)).toBe(true);
    const content = await readFile(envPath, "utf-8");
    expect(content).toContain("OPTIMISM_RPC_URL");
    expect(content).toContain("DEPLOYER_PRIVATE_KEY");
  });

  it("creates README.generated.md with strategy details", async () => {
    const config = createTestConfig();
    await generateHardhatProject(config, tmpDir);

    const readmePath = join(tmpDir, "README.generated.md");
    expect(existsSync(readmePath)).toBe(true);
    const content = await readFile(readmePath, "utf-8");
    expect(content).toContain("Test Velodrome Strategy");
    expect(content).toContain("optimism");
    expect(content).toContain("SECURITY WARNING");
  });

  it("includes network chain ID in hardhat config", async () => {
    const config = createTestConfig();
    await generateHardhatProject(config, tmpDir);

    const hardhatConfig = await readFile(join(tmpDir, "hardhat.config.ts"), "utf-8");
    expect(hardhatConfig).toContain("10"); // optimism chainId
  });

  it("handles vault-and-strategy mode in README", async () => {
    const config = { ...createTestConfig(), vaultMode: "vault-and-strategy" as const };
    await generateHardhatProject(config, tmpDir);

    const readme = await readFile(join(tmpDir, "README.generated.md"), "utf-8");
    expect(readme).toContain("vault-and-strategy");
  });
});

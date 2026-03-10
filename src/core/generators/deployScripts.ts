/**
 * Deployment scripts generator.
 * 
 * Generates TypeScript deployment scripts for Hardhat:
 * - deployStrategy.ts (for strategy-only mode)
 * - deployVaultAndStrategy.ts (for vault-and-strategy mode)
 */

import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { StrategyConfig } from "../config/model.js";
import { renderTemplate } from "../utils/templating.js";
import { writeFile, validateStrategyName } from "../utils/fsUtils.js";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const TEMPLATES_DIR = resolve(__dirname, "../../../templates");

/**
 * Generates deployment scripts.
 * 
 * @param config - Strategy configuration
 * @param outputDir - Output directory for the project (scripts/ subfolder used)
 * @throws Error if generation fails
 */
export async function generateDeployScripts(
  config: StrategyConfig,
  outputDir: string
): Promise<void> {
  const strategyName = validateStrategyName(config.name);
  const context = buildDeployContext(config, strategyName);

  // Always generate deployStrategy.ts
  const deployStrategyTemplate = join(TEMPLATES_DIR, "deploy", "deployStrategy.ts.ejs");
  const deployStrategyRendered = await renderTemplate(deployStrategyTemplate, context);
  await writeFile(join(outputDir, "scripts", "deployStrategy.ts"), deployStrategyRendered);

  // Generate deployVaultAndStrategy.ts only for vault-and-strategy mode
  if (config.vaultMode === "vault-and-strategy") {
    const deployVaultTemplate = join(TEMPLATES_DIR, "deploy", "deployVaultAndStrategy.ts.ejs");
    const deployVaultRendered = await renderTemplate(deployVaultTemplate, context);
    await writeFile(
      join(outputDir, "scripts", "deployVaultAndStrategy.ts"),
      deployVaultRendered
    );
  }
}

/**
 * Builds the EJS template context for deploy scripts.
 */
export function buildDeployContext(
  config: StrategyConfig,
  strategyName: string
): Record<string, any> {
  return {
    strategyName,
    config,
    network: config.network,
    dex: config.dex,
    lpTokenAddress: config.lpTokenAddress,
    gaugeAddress: config.gaugeAddress || config.stakingAddress || "",
    rewardToken: config.rewardToken,
    routes: config.routes,
    beefyCore: config.beefyCore,
    vaultMode: config.vaultMode,
  };
}

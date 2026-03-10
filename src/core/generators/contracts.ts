/**
 * Solidity contract generator.
 * 
 * Generates Solidity strategy contracts from StrategyConfig using EJS templates.
 */

import { StrategyConfig } from "../config/model.js";
import { renderTemplate } from "../utils/templating.js";
import { writeFile, validateStrategyName } from "../utils/fsUtils.js";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
// Templates are at project root templates/
const TEMPLATES_DIR = resolve(__dirname, "../../../templates");

/**
 * Generates strategy contract files.
 * 
 * @param config - Strategy configuration
 * @param outputDir - Output directory for the project (contracts/ subfolder used)
 * @throws Error if generation fails
 */
export async function generateContracts(
  config: StrategyConfig,
  outputDir: string
): Promise<void> {
  const strategyName = validateStrategyName(config.name);
  const templatePath = join(TEMPLATES_DIR, "solidity", "StrategySolidlyLP.sol.ejs");

  const context = buildContractContext(config, strategyName);
  const rendered = await renderTemplate(templatePath, context);

  const outFile = join(outputDir, "contracts", `Strategy${strategyName}.sol`);
  await writeFile(outFile, rendered);

  // Generate VaultWrapper if vault-and-strategy mode
  if (config.vaultMode === "vault-and-strategy") {
    const vaultTemplatePath = join(TEMPLATES_DIR, "solidity", "VaultWrapper.sol.ejs");
    const vaultRendered = await renderTemplate(vaultTemplatePath, context);
    const vaultOutFile = join(outputDir, "contracts", `VaultWrapper${strategyName}.sol`);
    await writeFile(vaultOutFile, vaultRendered);
  }
}

/**
 * Builds the EJS template context from a StrategyConfig.
 */
export function buildContractContext(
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

/**
 * Test generator.
 * 
 * Generates minimal Hardhat test files for generated strategies.
 */

import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { StrategyConfig } from "../config/model.js";
import { renderTemplate } from "../utils/templating.js";
import { writeFile, validateStrategyName } from "../utils/fsUtils.js";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const TEMPLATES_DIR = resolve(__dirname, "../../../templates");

/**
 * Generates test files.
 * 
 * @param config - Strategy configuration
 * @param outputDir - Output directory for the project (test/ subfolder used)
 * @throws Error if generation fails
 */
export async function generateTests(
  config: StrategyConfig,
  outputDir: string
): Promise<void> {
  const strategyName = validateStrategyName(config.name);
  const context = buildTestContext(config, strategyName);

  const testTemplate = join(TEMPLATES_DIR, "tests", "basicStrategy.test.ts.ejs");
  const testRendered = await renderTemplate(testTemplate, context);
  await writeFile(
    join(outputDir, "test", `${strategyName}.test.ts`),
    testRendered
  );
}

/**
 * Builds the EJS template context for test files.
 */
export function buildTestContext(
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

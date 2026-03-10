/**
 * Generation orchestrator.
 * 
 * Orchestrates the full project generation process:
 * 1. Validates StrategyConfig
 * 2. Creates output directory structure
 * 3. Calls sub-generators (hardhatProject, contracts, deployScripts, tests)
 */

import { StrategyConfig } from "../config/model.js";
import { validateConfig } from "../config/validation.js";
import { createDirectory } from "../utils/fsUtils.js";
import { validateStrategyName } from "../utils/fsUtils.js";
import { GenerationError } from "../utils/errors.js";
import { generateHardhatProject } from "./hardhatProject.js";
import { generateContracts } from "./contracts.js";
import { generateDeployScripts } from "./deployScripts.js";
import { generateTests } from "./tests.js";

/**
 * Generates a complete strategy project from a StrategyConfig.
 * 
 * @param config - Strategy configuration
 * @param outDir - Output directory for the generated project
 * @throws GenerationError if generation fails
 */
export async function generateStrategyProject(
  config: StrategyConfig,
  outDir: string
): Promise<void> {
  // Step 1: Validate config
  validateConfig(config);
  
  // Step 2: Validate strategy name for filesystem use
  validateStrategyName(config.name);
  
  // Step 3: Create output directory
  try {
    await createDirectory(outDir);
  } catch (error: any) {
    throw new GenerationError(
      `Failed to create output directory ${outDir}: ${error.message}`,
      "createDirectory"
    );
  }
  
  // Step 4: Scaffold Hardhat project layout
  try {
    await generateHardhatProject(config, outDir);
  } catch (error: any) {
    throw new GenerationError(
      `Failed to generate Hardhat project: ${error.message}`,
      "hardhatProject"
    );
  }
  
  // Step 5: Generate Solidity contracts
  try {
    await generateContracts(config, outDir);
  } catch (error: any) {
    throw new GenerationError(
      `Failed to generate contracts: ${error.message}`,
      "contracts"
    );
  }
  
  // Step 6: Generate deploy scripts
  try {
    await generateDeployScripts(config, outDir);
  } catch (error: any) {
    throw new GenerationError(
      `Failed to generate deploy scripts: ${error.message}`,
      "deployScripts"
    );
  }
  
  // Step 7: Generate test files
  try {
    await generateTests(config, outDir);
  } catch (error: any) {
    throw new GenerationError(
      `Failed to generate tests: ${error.message}`,
      "tests"
    );
  }
}

/**
 * Hardhat project layout generator.
 * 
 * Generates the base Hardhat project structure:
 * - contracts/ directory
 * - scripts/ directory
 * - test/ directory
 * - hardhat.config.ts
 * - package.json
 * - README.generated.md
 * - .env.example
 */

import { join } from "node:path";
import { StrategyConfig } from "../config/model.js";
import { createDirectory, writeFile, validateStrategyName } from "../utils/fsUtils.js";
import { NETWORK_METADATA } from "../networks.js";

/**
 * Generates Hardhat project base files.
 * 
 * @param config - Strategy configuration
 * @param outputDir - Output directory for the project
 * @throws Error if generation fails
 */
export async function generateHardhatProject(
  config: StrategyConfig,
  outputDir: string
): Promise<void> {
  // Create directory structure
  await createDirectory(join(outputDir, "contracts"));
  await createDirectory(join(outputDir, "scripts"));
  await createDirectory(join(outputDir, "test"));

  const strategyName = validateStrategyName(config.name);
  const networkMeta = NETWORK_METADATA[config.network];

  // Generate hardhat.config.ts
  await writeFile(
    join(outputDir, "hardhat.config.ts"),
    generateHardhatConfig(config, strategyName)
  );

  // Generate package.json
  await writeFile(
    join(outputDir, "package.json"),
    generatePackageJson(strategyName)
  );

  // Generate .env.example
  await writeFile(
    join(outputDir, ".env.example"),
    generateEnvExample(config)
  );

  // Generate README.generated.md
  await writeFile(
    join(outputDir, "README.generated.md"),
    generateReadme(config, strategyName)
  );
}

function generateHardhatConfig(config: StrategyConfig, strategyName: string): string {
  const networkMeta = NETWORK_METADATA[config.network];
  const rpcVar = networkMeta.rpcEnvVar;

  return `import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";
import * as dotenv from "dotenv";
dotenv.config();

const config: HardhatUserConfig = {
  solidity: {
    version: "0.8.23",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  networks: {
    hardhat: {
      // Local test network - no fork needed for basic tests
    },
    ${config.network}: {
      url: process.env.${rpcVar} || "",
      accounts: process.env.DEPLOYER_PRIVATE_KEY ? [process.env.DEPLOYER_PRIVATE_KEY] : [],
      chainId: ${networkMeta.chainId},
    },
  },
  paths: {
    sources: "./contracts",
    tests: "./test",
    cache: "./cache",
    artifacts: "./artifacts",
  },
};

export default config;
`;
}

function generatePackageJson(strategyName: string): string {
  const pkg = {
    name: strategyName.toLowerCase().replace(/[^a-z0-9-]/g, "-"),
    version: "1.0.0",
    description: `Generated Beefy strategy project: ${strategyName}`,
    scripts: {
      compile: "hardhat compile",
      test: "hardhat test",
      deploy: "hardhat run scripts/deployStrategy.ts --network hardhat",
    },
    dependencies: {},
    devDependencies: {
      "@nomicfoundation/hardhat-toolbox": "^4.0.0",
      "@openzeppelin/contracts": "^4.9.0",
      "dotenv": "^16.0.0",
      "hardhat": "^2.19.0",
      "typescript": "^5.3.0",
    },
    notes: [
      "You must also install Beefy contract interfaces. Options:",
      "  Option A (npm): npm install github:beefyfinance/beefy-contracts",
      "  Option B (manual): Copy IBeefySwapper.sol, StratFeeManagerInitializable.sol,",
      "    ISolidlyRouter.sol, ISolidlyPair.sol from https://github.com/beefyfinance/beefy-contracts",
      "    into contracts/interfaces/ and contracts/strategies/Common/",
    ],
  };
  return JSON.stringify(pkg, null, 2) + "\n";
}

function generateEnvExample(config: StrategyConfig): string {
  const networkMeta = NETWORK_METADATA[config.network];
  return `# Generated .env.example for ${config.name}
# Copy to .env and fill in your values

# RPC URL for ${config.network} (chain ID: ${networkMeta.chainId})
${networkMeta.rpcEnvVar}=

# Deployer private key (without 0x prefix)
DEPLOYER_PRIVATE_KEY=

# Optional: Etherscan/block explorer API key for contract verification
ETHERSCAN_API_KEY=
`;
}

function generateReadme(config: StrategyConfig, strategyName: string): string {
  return `# ${strategyName} — Generated Beefy Strategy

> ⚠️ **SECURITY WARNING**: This is auto-generated code. It MUST be reviewed by a qualified
> Solidity developer before deployment to mainnet. Generated contracts may contain bugs,
> vulnerabilities, or incorrect logic. Do not deploy without a thorough audit.

## Strategy Details

| Field            | Value |
|------------------|-------|
| Name             | ${config.name} |
| Network          | ${config.network} |
| Strategy Family  | ${config.strategyFamily} |
| DEX              | ${config.dex} |
| LP Token         | \`${config.lpTokenAddress}\` |
| Gauge            | \`${config.gaugeAddress || config.stakingAddress || "N/A"}\` |
| Reward Token     | \`${config.rewardToken}\` |
| Vault Mode       | ${config.vaultMode} |

## Getting Started

### 1. Install Dependencies

\`\`\`bash
npm install
\`\`\`

### 2. Install Beefy Contract Interfaces

You need Beefy's contract interfaces. Choose one option:

**Option A — npm (if published):**
\`\`\`bash
npm install github:beefyfinance/beefy-contracts
\`\`\`

**Option B — Manual copy:**
Copy the following files from [beefy-contracts](https://github.com/beefyfinance/beefy-contracts) into this project:
- \`contracts/interfaces/beefy/IBeefySwapper.sol\`
- \`contracts/interfaces/common/ISolidlyRouter.sol\`
- \`contracts/interfaces/common/ISolidlyPair.sol\`
- \`contracts/strategies/Common/StratFeeManagerInitializable.sol\`

### 3. Configure Environment

\`\`\`bash
cp .env.example .env
# Edit .env with your RPC URL and deployer key
\`\`\`

### 4. Compile

\`\`\`bash
npm run compile
\`\`\`

### 5. Run Tests

\`\`\`bash
npm test
\`\`\`

### 6. Deploy

\`\`\`bash
npm run deploy -- --network ${config.network}
\`\`\`

## Security Checklist

Before deploying, review:
- [ ] All addresses are correct for the target network
- [ ] Swap routes are valid and have sufficient liquidity
- [ ] Fee parameters are within acceptable ranges
- [ ] Emergency functions (panic, retire) work as expected
- [ ] Ownership and access control is correctly configured
- [ ] Contract has been reviewed by a qualified auditor

---
*Generated by beefyTool*
`;
}

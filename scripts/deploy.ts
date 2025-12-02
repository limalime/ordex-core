import hre from 'hardhat'

import { getChainId, requireNetworkConfig } from '../utils'

const orderedTags = ['BookManager', 'ProviderFactory', 'Controller', 'BookViewer', 'Arbitrage']

const logDeployment = async (name: string) => {
  const deployment = await hre.deployments.getOrNull(name)
  if (deployment) {
    console.log(`${name}: ${deployment.address}`)
  }
}

async function main() {
  const chainId = await getChainId(hre)
  const networkConfig = requireNetworkConfig(chainId)
  console.log(`Deploying contracts to ${networkConfig.name} (chainId ${chainId})...`)

  for (const tag of orderedTags) {
    await hre.run('deploy', { tags: tag })
  }

  console.log('Deployment summary:')
  for (const name of ['BookManager', 'ProviderFactory', 'Controller', 'BookViewer', 'Arbitrage']) {
    await logDeployment(name)
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})

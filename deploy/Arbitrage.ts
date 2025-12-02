import { HardhatRuntimeEnvironment } from 'hardhat/types'
import { DeployFunction } from 'hardhat-deploy/types'

import { deployWithVerify, getChainId, requireNetworkConfig } from '../utils'

const deployFunction: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployments, getNamedAccounts } = hre
  const chainId = await getChainId(hre)
  const networkConfig = requireNetworkConfig(chainId)
  const deployer = (await getNamedAccounts()).deployer

  if (await deployments.getOrNull('Arbitrage')) {
    return
  }

  const bookManager =
    networkConfig.bookManager ?? (await deployments.getOrNull('BookManager'))?.address
  if (!bookManager) {
    throw new Error('BookManager address is required before deploying Arbitrage')
  }

  const owner = networkConfig.safeWallet ?? deployer

  await deployWithVerify(hre, 'Arbitrage', [bookManager, owner], {
    contract: 'src/Arbitrage.sol:Arbitrage',
    from: deployer,
  })
}

deployFunction.tags = ['Arbitrage']
export default deployFunction

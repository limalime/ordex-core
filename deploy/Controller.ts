import { HardhatRuntimeEnvironment } from 'hardhat/types'
import { DeployFunction } from 'hardhat-deploy/types'

import { deployWithVerify, formatSalt, getChainId, requireNetworkConfig } from '../utils'

const deployFunction: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployments, getNamedAccounts } = hre
  if (await deployments.getOrNull('Controller')) {
    return
  }

  const chainId = await getChainId(hre)
  const networkConfig = requireNetworkConfig(chainId)

  const { deployer } = await getNamedAccounts()
  const bookManager =
    networkConfig.bookManager ?? (await deployments.getOrNull('BookManager'))?.address
  if (!bookManager) {
    throw new Error('BookManager address is required before deploying Controller')
  }

  await deployWithVerify(hre, 'Controller', [bookManager], {
    contract: 'src/Controller.sol:Controller',
    deterministicDeployment: formatSalt(0xfffffn + 6n),
    from: deployer,
  })
}

deployFunction.tags = ['Controller']
export default deployFunction

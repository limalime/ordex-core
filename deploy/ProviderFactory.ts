import { HardhatRuntimeEnvironment } from 'hardhat/types'
import { DeployFunction } from 'hardhat-deploy/types'

import {
  deployWithVerify,
  encodeInitialization,
  formatSalt,
  getChainId,
  requireNetworkConfig,
} from '../utils'

const deployFunction: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployments, getNamedAccounts } = hre
  const deployer = (await getNamedAccounts()).deployer
  const chainId = await getChainId(hre)
  const networkConfig = requireNetworkConfig(chainId)

  if (await deployments.getOrNull('ProviderFactory')) {
    return
  }

  const bookManager =
    networkConfig.bookManager ?? (await deployments.getOrNull('BookManager'))?.address
  if (!bookManager) {
    throw new Error('BookManager address is required before deploying ProviderFactory')
  }

  const defaultBrokerShareRatio = networkConfig.defaultBrokerShareRatio ?? 700000n

  const owner = networkConfig.safeWallet ?? deployer
  const treasury = networkConfig.treasury ?? deployer

  const implementation = (await deployWithVerify(hre, 'ProviderFactory_Implementation', [], {
    contract: 'src/ProviderFactory.sol:ProviderFactory',
    from: deployer,
  })) as string

  const providerFactoryArtifact = await hre.artifacts.readArtifact('ProviderFactory')
  const initData = encodeInitialization(providerFactoryArtifact.abi, '__ProviderFactory_init', [
    owner,
    bookManager,
    treasury,
    defaultBrokerShareRatio,
  ])
  const providerFactory = await deployWithVerify(hre, 'ProviderFactory_Proxy', [implementation, initData], {
    contract: '@openzeppelin/contracts/proxy/ERC1967/ERC1967Proxy.sol:ERC1967Proxy',
    deterministicDeployment: formatSalt(0xfffn),
    from: deployer,
  })
  await deployments.save('ProviderFactory', {
    address: providerFactory,
    abi: providerFactoryArtifact.abi,
    implementation: implementation,
  })
}

deployFunction.tags = ['ProviderFactory']
export default deployFunction

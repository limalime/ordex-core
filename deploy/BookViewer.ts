import { HardhatRuntimeEnvironment } from 'hardhat/types'
import { DeployFunction } from 'hardhat-deploy/types'

import { deployWithVerify, encodeInitialization, formatSalt, getChainId, requireNetworkConfig } from '../utils'

const deployFunction: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployments, getNamedAccounts } = hre
  const chainId = await getChainId(hre)
  const networkConfig = requireNetworkConfig(chainId)
  const deployer = (await getNamedAccounts()).deployer

  if (await deployments.getOrNull('BookViewer_Implementation')) {
    return
  }

  const bookManager =
    networkConfig.bookManager ?? (await deployments.getOrNull('BookManager'))?.address
  if (!bookManager) {
    throw new Error('BookManager address is required before deploying BookViewer')
  }

  const owner = networkConfig.safeWallet ?? deployer

  const implementation = (await deployWithVerify(hre, 'BookViewer_Implementation', [bookManager], {
    contract: 'src/BookViewer.sol:BookViewer',
    from: deployer,
  })) as string

  const bookViewerArtifact = await hre.artifacts.readArtifact('BookViewer')
  let viewer = (await deployments.getOrNull('BookViewer'))?.address

  if (!viewer) {
    const initData = encodeInitialization(bookViewerArtifact.abi, '__BookViewer_init', [owner])
    viewer = await deployWithVerify(hre, 'BookViewer_Proxy', [implementation, initData], {
      contract: '@openzeppelin/contracts/proxy/ERC1967/ERC1967Proxy.sol:ERC1967Proxy',
      deterministicDeployment: formatSalt(0xffffn + 6n),
      from: deployer,
    })
  }

  await deployments.save('BookViewer', {
    address: viewer,
    abi: bookViewerArtifact.abi,
    implementation: implementation,
  })
}

deployFunction.tags = ['BookViewer']
export default deployFunction

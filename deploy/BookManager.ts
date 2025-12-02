import { HardhatRuntimeEnvironment } from 'hardhat/types'
import { DeployFunction } from 'hardhat-deploy/types'

import { deployWithVerify, formatSalt, getChainId, requireNetworkConfig } from '../utils'

const deployFunction: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployments, getNamedAccounts } = hre
  const deployer = (await getNamedAccounts()).deployer
  const chainId = await getChainId(hre)
  const networkConfig = requireNetworkConfig(chainId)

  if (await deployments.getOrNull('BookManager')) {
    return
  }

  let bookLibraryAddress = (await deployments.getOrNull('Book'))?.address
  if (!bookLibraryAddress) {
    bookLibraryAddress = await deployWithVerify(hre, 'Book', [], {
      contract: 'src/libraries/Book.sol:Book',
      from: deployer,
    })
  }

  const owner = networkConfig.safeWallet ?? deployer
  const defaultProvider = networkConfig.defaultProvider ?? deployer

  const entropy = 1000n
  await deployWithVerify(
    hre,
    'BookManager',
    [
      owner,
      defaultProvider,
      `https://clober.io/api/nft/chains/${chainId}/orders/`,
      `https://clober.io/api/contract/chains/${chainId}`,
      'Clober Orderbook Maker Order',
      'CLOB-ORDER',
    ],
    {
      libraries: {
        Book: bookLibraryAddress,
      },
      contract: 'src/BookManager.sol:BookManager',
      deterministicDeployment: formatSalt(entropy),
      from: deployer,
    },
  )
}

deployFunction.tags = ['BookManager']
deployFunction.dependencies = []
export default deployFunction

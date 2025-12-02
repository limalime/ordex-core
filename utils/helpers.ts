import { ethers } from 'hardhat'
import { HardhatRuntimeEnvironment } from 'hardhat/types'
import { getImplementationAddress } from '@openzeppelin/upgrades-core'

import { getHRE, liveLog } from './misc'

export type DeployWithVerifyOptions = {
  libraries?: Record<string, string>
  proxy?: boolean
  contract?: string
  from?: string
  deterministicDeployment?: boolean | string
}

export const getDeployedAddress = async (name: string): Promise<string> => {
  const hre = getHRE()
  const deployments = await hre.deployments.get(name)
  return deployments.address
}

export const encodeFeePolicy = (useQuote: boolean, rate: bigint): number => {
  if (rate > 500000n || rate < -500000n) {
    throw new Error('INVALID_RATE')
  }
  const mask = useQuote ? 1n << 23n : 0n
  return Number(mask | (rate + 500000n))
}

export const verify = async (contractAddress: string, args: unknown[]) => {
  liveLog(`Verifying Contract: ${contractAddress}`)
  try {
    await getHRE().run('verify:verify', {
      address: contractAddress,
      constructorArguments: args,
    })
  } catch (e) {
    console.log(e)
  }
}

export const deployWithVerify = async (
  hre: HardhatRuntimeEnvironment,
  name: string,
  args: unknown[],
  options?: DeployWithVerifyOptions,
): Promise<string> => {
  const deployOptions: DeployWithVerifyOptions = {
    libraries: options?.libraries,
    proxy: options?.proxy,
    contract: options?.contract,
    from: options?.from,
    deterministicDeployment: options?.deterministicDeployment,
  }

  const { deployer } = await hre.getNamedAccounts()
  const deployed = await hre.deployments.deploy(name, {
    from: deployOptions.from ?? deployer,
    args,
    log: true,
    libraries: deployOptions.libraries,
    proxy: deployOptions.proxy,
    contract: deployOptions.contract,
    deterministicDeployment: deployOptions.deterministicDeployment,
  })

  const verifyAddress = deployOptions.proxy
    ? await getImplementationAddress(hre.network.provider, deployed.address)
    : deployed.address

  try {
    const verifyArgs: { address: string; constructorArguments: unknown[]; contract?: string } = {
      address: verifyAddress,
      constructorArguments: args,
    }
    if (deployOptions.contract) {
      verifyArgs.contract = deployOptions.contract
    }
    await hre.run('verify:verify', verifyArgs)
  } catch (e) {
    console.log(e)
  }

  return deployed.address
}

export const encodeInitialization = (abi: any[], functionName: string, args: readonly unknown[]): string => {
  const iface = new ethers.Interface(abi)
  return iface.encodeFunctionData(functionName, args)
}

export const formatSalt = (salt: bigint | string): string => {
  if (typeof salt === 'string') return salt
  return ethers.zeroPadValue(ethers.toBeHex(salt), 32)
}

export const getChainId = async (hre: HardhatRuntimeEnvironment): Promise<number> => {
  const chainId = await hre.getChainId()
  return Number(chainId)
}

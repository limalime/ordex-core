export type NetworkDeploymentConfig = {
  chainId: number
  name: 'pharos' | 'atlantic'
  safeWallet?: string
  treasury?: string
  defaultProvider?: string
  bookManager?: string
  defaultBrokerShareRatio?: bigint
}

const env = (key: string): string | undefined => {
  const value = process.env[key]
  return value && value.length > 0 ? value : undefined
}

export const NETWORKS: Record<'pharos' | 'atlantic', NetworkDeploymentConfig> = {
  pharos: {
    chainId: 0,
    name: 'pharos',
    safeWallet: env('PHAROS_SAFE_WALLET'),
    treasury: env('PHAROS_TREASURY'),
    defaultProvider: env('PHAROS_DEFAULT_PROVIDER'),
    bookManager: env('PHAROS_BOOK_MANAGER'),
    defaultBrokerShareRatio: 700000n,
  },
  atlantic: {
    chainId: 688689,
    name: 'atlantic',
    safeWallet: env('ATLANTIC_SAFE_WALLET'),
    treasury: env('ATLANTIC_TREASURY'),
    defaultProvider: env('ATLANTIC_DEFAULT_PROVIDER'),
    bookManager: env('ATLANTIC_BOOK_MANAGER'),
    defaultBrokerShareRatio: 700000n,
  },
}

export const SUPPORTED_CHAIN_IDS = new Set(Object.values(NETWORKS).map((network) => network.chainId))

export const getNetworkConfig = (chainId: number): NetworkDeploymentConfig | undefined => {
  return Object.values(NETWORKS).find((network) => network.chainId === chainId)
}

export const requireNetworkConfig = (chainId: number): NetworkDeploymentConfig => {
  const config = getNetworkConfig(chainId)
  if (!config) {
    throw new Error(`Unsupported network with chainId ${chainId}. Only Pharos and Atlantic are supported.`)
  }
  return config
}

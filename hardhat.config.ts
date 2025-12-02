import "@nomicfoundation/hardhat-ethers";
import '@nomicfoundation/hardhat-foundry';
import '@nomicfoundation/hardhat-verify';
import 'hardhat-gas-reporter';
import 'hardhat-contract-sizer';
import 'hardhat-abi-exporter';
import 'hardhat-deploy';
import { HardhatConfig } from 'hardhat/types';

import path from 'path'
import fs from 'fs'
import * as dotenv from 'dotenv'
import readlineSync from 'readline-sync'

dotenv.config()

const SKIP_LOAD = process.env.SKIP_LOAD === 'true'

// Prevent to load scripts before compilation
if (!SKIP_LOAD) {
  const tasksPath = path.join(__dirname, 'task')
  fs.readdirSync(tasksPath)
    .filter((pth) => pth.includes('.ts'))
    .forEach((task) => {
      require(`${tasksPath}/${task}`)
    })
}

const config: HardhatConfig = {
  solidity: {
    compilers: [
      {
        version: '0.8.25',
        settings: {
          evmVersion: 'cancun',
          optimizer: {
            enabled: true,
            runs: 10000,
          },
        },
      },
    ],
    overrides: {},
  },
  defaultNetwork: 'hardhat',
  networks: {
    hardhat: {
      gas: 20000000,
      gasPrice: 250000000000,
      gasMultiplier: 1,
      // @ts-ignore
      // forking: {
      //   enabled: true,
      //   url: 'ARCHIVE_NODE_URL',
      // },
      mining: {
        auto: true,
        interval: 0,
        mempool: {
          order: 'fifo',
        },
      },
      accounts: {
        mnemonic: 'loop curious foster tank depart vintage regret net frozen version expire vacant there zebra world',
        initialIndex: 0,
        count: 10,
        path: "m/44'/60'/0'/0",
        accountsBalance: '10000000000000000000000000000',
        passphrase: '',
      },
      blockGasLimit: 200000000,
      // @ts-ignore
      minGasPrice: undefined,
      throwOnTransactionFailures: true,
      throwOnCallFailures: true,
      allowUnlimitedContractSize: true,
      initialDate: new Date().toISOString(),
      loggingEnabled: false,
      // @ts-ignore
      chains: undefined,
    },
    pharos: {
      url: process.env.PHAROS_RPC || '',
      chainId: 00000, //TODO
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [""],
      gasPrice: 300000000 // WEI
    },
    atlantic: {//  Pharos Atlantic Ocean Testnet
      url: process.env.PHAROS_ATLANTIC_RPC || '',
      chainId: 688689,
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [""],
      gasPrice: 6000000000 // 6 GWEI
    }
  },
  namedAccounts: {
    deployer: {
      default: 0,
    },
  },
  abiExporter: [
    // @ts-ignore
    {
      path: './abi',
      runOnCompile: false,
      clear: true,
      flat: true,
      only: [],
      except: [],
      spacing: 2,
      pretty: false,
      filter: () => true,
    },
  ],
  mocha: {
    timeout: 40000000,
  },
  // @ts-ignore
  contractSizer: {
    runOnCompile: true,
  },
  etherscan: {
    apiKey: {
      pharos: 'anyString',
      atlantic: 'anyString'
    },
    customChains: [
      {
        network: 'pharos',
        chainId: 000000, //TODO
        urls: {
          apiURL: 'https://api.socialscan.io/pharos/',
          browserURL: 'https://pharosscan.xyz/'
        },
      },
      {
        network: 'atlantic',
        chainId: 688689,
        urls: {
          apiURL: 'https://api.socialscan.io/pharos-atlantic-testnet/v1/explorer/command_api/contract/',
          browserURL: 'https://atlantic.pharosscan.xyz/',
        },
      },
    ],
    enabled: true,
  },
  sourcify: {
    enabled: false,
  },
}

export default config
import { usdc, type Receipt } from './receipt.ts'

// Public mainnet receipts, trimmed to the fields this view reads.
export const transfer: Receipt = {
  hash: '0x93a82e98cff5fa742c0dbb76d23a4186e7f021682476163eace61c6c8b00136d',
  blockNumber: 26627133,
  status: 1,
  from: '0x9bd1805fb4e14c34d942298185ac89307b4f82fe',
  to: usdc,
  fee: 92385249849240n,
  logs: [{
    address: usdc,
    topics: [
      '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef',
      '0x0000000000000000000000009bd1805fb4e14c34d942298185ac89307b4f82fe',
      '0x000000000000000000000000dedb68b4b605047eaeddc43398552e9f776fbdbb'
    ],
    data: '0x00000000000000000000000000000000000000000000000000000000030c55a0'
  }]
}

export const swap: Receipt = {
  hash: '0x7e2fa348cf8cc6d1c94b76bb31531db45471a9901277f2e55b027269b1d795ed',
  blockNumber: 26627133,
  status: 0,
  from: '0xccefba5367faad02c3fe6976dc35acab463ee96e',
  to: '0x7a250d5630b4cf539739df2c5dacb4c659f2488d',
  fee: 2223846854491n,
  logs: []
}

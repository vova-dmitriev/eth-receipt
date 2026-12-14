import { formatEther, formatUnits, Interface, isHexString } from 'ethers'

export const usdc = '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48'
const contract = new Interface([
  'event Transfer(address indexed from, address indexed to, uint256 value)'
])

type Log = { address: string; topics: readonly string[]; data: string }

export type Receipt = {
  hash: string
  blockNumber: number
  status: number | null
  fee: bigint
  from: string
  to: string | null
  logs: readonly Log[]
}

export type Result =
  | { kind: 'success' | 'reverted' | 'included'; receipt: Receipt }
  | { kind: 'pending' | 'unknown' | 'unavailable' | 'loading' }

type Reader = {
  getTransactionReceipt(hash: string): Promise<Receipt | null>
  getTransaction(hash: string): Promise<{ blockNumber: number | null } | null>
}

export function validHash(input: string) {
  return isHexString(input, 32)
}

export function classify(receipt: Receipt): Result {
  const kind = receipt.status === 1 ? 'success' : receipt.status === 0 ? 'reverted' : 'included'
  return { kind, receipt }
}

export async function inspect(reader: Reader, hash: string): Promise<Result> {
  const receipt = await reader.getTransactionReceipt(hash)
  if (receipt) {
    if (receipt.hash.toLowerCase() !== hash.toLowerCase()) throw Error('Mismatched receipt')
    return classify(receipt)
  }
  // Missing receipts can also mean an unknown hash or a node lagging behind the chain.
  const tx = await reader.getTransaction(hash)
  return { kind: tx?.blockNumber === null ? 'pending' : 'unknown' }
}

export function firstTransfer(logs: readonly Log[]) {
  for (const log of logs) {
    if (log.address.toLowerCase() !== usdc) continue
    const event = contract.parseLog(log)
    if (event?.name === 'Transfer') {
      return { amount: formatUnits(event.args.value, 6), to: String(event.args.to) }
    }
  }
}

export function feeInEth(wei: bigint) {
  return formatEther(wei)
}

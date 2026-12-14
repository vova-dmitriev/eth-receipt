import { FetchRequest, JsonRpcProvider } from 'ethers'
import { inspect, type Result } from './receipt.ts'

export async function lookup(hash: string): Promise<Result> {
  const request = new FetchRequest('https://ethereum-rpc.publicnode.com')
  request.timeout = 8000
  const provider = new JsonRpcProvider(request, 1, { staticNetwork: true })
  try {
    return await inspect(provider, hash)
  } catch {
    return { kind: 'unavailable' }
  } finally {
    provider.destroy()
  }
}

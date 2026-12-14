import { test } from 'node:test'
import assert from 'node:assert/strict'
import { inspect, validHash, firstTransfer, feeInEth, type Receipt } from '../src/receipt.ts'
import { transfer, swap } from '../src/examples.ts'

const read = (receipt: Receipt | null, transaction: { blockNumber: number | null } | null = null) => ({
  async getTransactionReceipt() { return receipt },
  async getTransaction() { return transaction }
})

test('only accepts a 32-byte hash', () => {
  assert.ok(validHash(transfer.hash))
  for (const invalid of ['', transfer.from, transfer.hash + '0', '0x' + 'x'.repeat(64)]) {
    assert.equal(validHash(invalid), false)
  }
})
test('successful transfer uses the log recipient and exact token decimals', async () => {
  assert.equal((await inspect(read(transfer), transfer.hash)).kind, 'success')
  assert.deepEqual(firstTransfer(transfer.logs), {
    to: '0xDedB68B4B605047EaeddC43398552E9F776fbDbb',
    amount: '51.14'
  })
  assert.equal(firstTransfer([{...transfer.logs[0], address: transfer.from}]), undefined)
})
test('a reverted transaction still has an execution fee', async () => {
  assert.equal((await inspect(read(swap), swap.hash)).kind, 'reverted')
  assert.equal(feeInEth(swap.fee), '0.000002223846854491')
})
test('a historical receipt with no status cannot establish success', async () => {
  assert.equal((await inspect(read({...transfer, status: null}), transfer.hash)).kind, 'included')
})
test('only a known transaction without a block can be called pending', async () => {
  assert.equal((await inspect(read(null, { blockNumber: null }), swap.hash)).kind, 'pending')
  assert.equal((await inspect(read(null, { blockNumber: 1 }), swap.hash)).kind, 'unknown')
  assert.equal((await inspect(read(null), swap.hash)).kind, 'unknown')
})
test('a different hash cannot supply the result', async () => {
  await assert.rejects(inspect(read(swap), transfer.hash), /Mismatched/)
})

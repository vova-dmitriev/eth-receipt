import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { classify, firstTransfer, feeInEth, validHash, type Receipt, type Result } from './receipt.ts'
import { transfer, swap } from './examples.ts'
import { lookup } from './network.ts'
import './style.css'

const messages = {
  success: ['Successful', 'Ethereum included this transaction in a block. Execution succeeded.'],
  reverted: ['Reverted', 'The transaction failed during execution. The sender still paid for gas.'],
  included: ['Included', 'The node returned a receipt without an execution status.'],
  pending: ['Pending', 'The node has the transaction and is waiting for block inclusion. Check again shortly.'],
  unknown: ['No receipt yet', 'The node could not verify this transaction. Check the hash and network, then try again.'],
  unavailable: ['Check interrupted', 'The node did not return a usable response. The transaction outcome is unknown. Try again.'],
  loading: ['Checking…', 'Requesting the transaction receipt from Ethereum mainnet.']
}

function Details({ receipt }: { receipt: Receipt }) {
  const event = receipt.status === 1 && firstTransfer(receipt.logs)
  return <dl>
    {event && <>
      <div><dt>First USDC transfer</dt><dd>{event.amount} USDC</dd></div>
      <div className="address"><dt>Token recipient</dt><dd>{event.to}</dd></div>
    </>}
    <div><dt>Block</dt><dd>{receipt.blockNumber.toLocaleString('en-US')}</dd></div>
    <div><dt>Execution fee</dt><dd>{feeInEth(receipt.fee)} ETH</dd></div>
    <div className="address"><dt>Sender</dt><dd>{receipt.from}</dd></div>
    {!event && <div className="address"><dt>Destination</dt><dd>{receipt.to ?? 'Contract creation'}</dd></div>}
  </dl>
}

type Request = { hash: string; sample?: Receipt }

function Ticket({ request }: { request: Request }) {
  const [result, setResult] = useState<Result>(() =>
    request.sample ? classify(request.sample) : { kind: 'loading' }
  )

  useEffect(() => {
    if (request.sample) return
    let active = true
    lookup(request.hash).then(value => { if (active) setResult(value) })
    return () => { active = false }
  }, [request])

  const [title, note] = messages[result.kind]
  return <article aria-label="Transaction receipt">
    <div className="ticket-head"><span>Ethereum</span><span>{request.sample ? 'Saved example' : 'Mainnet lookup'}</span></div>
    <div className="status" data-state={result.kind}>
      <h2>{title}</h2>
      <p>{note}</p>
    </div>
    {'receipt' in result && <Details receipt={result.receipt} />}
    <div className="ticket-end">
      <span>Transaction hash</span>
      <code>{request.hash}</code>
      <a target="_blank" rel="noreferrer" href={'https://etherscan.io/tx/' + request.hash}>View on Etherscan ↗</a>
    </div>
  </article>
}

const key = 'eth-receipt:mainnet:last'
function initialRequest(): Request {
  try {
    const hash = sessionStorage.getItem(key)
    if (hash && validHash(hash)) return { hash }
  } catch { /* Private browsing can disable storage. */ }
  return { hash: transfer.hash, sample: transfer }
}

function App() {
  const [request, setRequest] = useState(initialRequest)
  const [attempt, setAttempt] = useState(0)
  const [value, setValue] = useState(request.sample ? '' : request.hash)
  const [error, setError] = useState(false)

  function show(next: Request) {
    setError(false)
    setRequest(next)
    setValue(next.hash)
    setAttempt(n => n + 1)
    try {
      if (next.sample) sessionStorage.removeItem(key)
      else sessionStorage.setItem(key, next.hash)
    } catch { /* Lookups still work without persistence. */ }
  }

  return <>
    <header><strong>ETH Receipt</strong><a href="https://github.com/vova-dmitriev/eth-receipt" target="_blank" rel="noreferrer">Source on GitHub ↗</a></header>
    <main>
      <section>
        <h1>Check a <br />transaction</h1>
        <p className="intro">Look up an Ethereum mainnet receipt. No wallet connection or signature required.</p>
        <form onSubmit={e => {
          e.preventDefault()
          const hash = value.trim()
          if (validHash(hash)) show({ hash })
          else setError(true)
        }}>
          <label htmlFor="hash">Public transaction hash</label>
          <textarea id="hash" rows={2} value={value} onChange={e => { setValue(e.target.value); setError(false) }}
            spellCheck={false} autoCapitalize="none" autoComplete="off" aria-invalid={error}
            aria-describedby={error ? 'error hint' : 'hint'} placeholder="0x followed by 64 hex characters" />
          {error && <p id="error" role="alert">Enter 0x followed by exactly 64 hexadecimal characters.</p>}
          <button className="submit">{!request.sample && request.hash === value.trim() ? 'Check again' : 'Check receipt'}</button>
        </form>
        <div className="examples">
          <span>Examples</span>
          <button onClick={() => show({ hash: transfer.hash, sample: transfer })}>USDC transfer</button>
          <button onClick={() => show({ hash: swap.hash, sample: swap })}>Reverted swap</button>
        </div>
        <p id="hint">Checks send the hash to PublicNode. This tab remembers your last lookup until you close it or select an example. Never paste a private key.</p>
      </section>
      <div aria-live="polite" aria-atomic="true"><Ticket request={request} key={attempt} /></div>
    </main>
  </>
}

createRoot(document.getElementById('root')!).render(<App />)

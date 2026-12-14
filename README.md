# ETH Receipt

[Check a transaction on Ethereum mainnet](https://vova-dmitriev.github.io/eth-receipt/)

A read-only React and TypeScript interface for inspecting a transaction by hash. Try the [USDC transfer](https://etherscan.io/tx/0x93a82e98cff5fa742c0dbb76d23a4186e7f021682476163eace61c6c8b00136d) or the [reverted swap](https://etherscan.io/tx/0x7e2fa348cf8cc6d1c94b76bb31531db45471a9901277f2e55b027269b1d795ed) from block 26,627,133. The two saved receipts load locally. Select an example and press **Check receipt** to query the network.

## How it works

- ethers.js reads the receipt from PublicNode. A missing receipt triggers a transaction lookup. Only an unmined transaction known to that node gets a pending label.
- A reverted call still incurs gas costs. The UI shows execution fees in ETH using integer arithmetic and decodes the first USDC Transfer event from the mainnet USDC contract. That event alone does not describe the net result of a swap.
- An interrupted request leaves the outcome unknown. Changing the lookup discards late responses. Refreshing the tab rechecks the last submitted hash instead of trusting an old verdict.
- The hash goes to PublicNode for live queries and stays in session storage for the tab. Choosing an example clears that saved hash. Use public hashes only. This site never asks a wallet to connect or sign.

## Local development

Use Node.js 24 or later.

```sh
npm ci
npm test
npm run build
npm run preview
```

For development, run `npm run dev`. GitHub Pages serves the contents of `dist/` from the root of the `gh-pages` branch.

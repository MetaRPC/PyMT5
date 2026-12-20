# Getting Started with PyMT5

> **Quick Setup & Overview** - Start automating your trading with PyMT5 (Python for MetaTrader 5) in minutes.

---

## 🎯 What is PyMT5?

**PyMT5** is a Python client for managed **MetaTrader 5** terminals via **gRPC**. Start with [the bounded read-only examples](READ_ONLY_EXAMPLES.md) to check authentication, account reads and cleanup before submitting demo trades.

It's organised in **three layers** you can mix freely:

* **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** — raw gRPC, protobuf in/out, full control.
* **[MT5Service](../MT5Service/MT5Service.Overview.md)** — typed objects, plain arguments.
* **[MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** — one-line helpers.

See the [Project Map](PROJECT_MAP.md) for how they fit together.

### 🌟 Key Advantages

-  **Streaming**: gRPC subscriptions deliver available price and trade events. Network conditions and broker execution determine timing; no latency guarantee is implied.
-  **Three-Layer Architecture**: Low-level gRPC (`MT5Account`), typed wrapper methods (`MT5Service`), and high-level convenience (`MT5Sugar`).
-  **Connection recovery**: Selected terminal-not-found and unavailable errors trigger reconnect attempts. Applications still need deadlines, reconciliation and cleanup.
-  **Documented operations**: Account, market data, trading and streaming methods across three layers. Check the reference for the operation and transport you need.

---

## 📦 Install & downloads

Two ways to use PyMT5 — take **our ready-made project**, or take **only the protobuf stubs** and build your own client.

### 1 · Take our project (recommended)

The complete thing we built: the three layers (`MT5Sugar` / `MT5Service` / `MT5Account`), the typed wrappers, and the generated stubs — all wired together. The three-layer SDK ships **with the repository**, so clone it and install the low-level client from `package/`:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package     # installs MetaRpcMT5 (MT5Account + protobuf stubs)
python examples/read_account.py     # read-only first run
```

This gives you `MT5Account` (low-level) from the installed `MetaRpcMT5` package, **plus** `MT5Service` and `MT5Sugar` (the mid/high layers in `src/pymt5/`) and the runnable `examples/`.

> 🎓 **New here? Start with the full repo (the `git clone` above).** It's the best way in: you get all **three layers** side by side (`MT5Account` → `MT5Service` → `MT5Sugar`) and ready-made **examples written on each of them** that you can run and read. Learn the SDK this way first — only once you're comfortable should you consider building your own from the raw protos (option 2 below).

> Both import spellings work: `from MetaRpcMT5 import MT5Account` and `from pymt5 import MT5Account, MT5Service, MT5Sugar`.

### 2 · Take only the protos and build it yourself (raw gRPC)

**For advanced use — after you know the SDK.** Skip our layers and talk to the gateway from the generated stubs directly. The stubs ship in the **`package/MetaRpcMT5/`** folder (`mt5_term_api_*_pb2.py`, `*_pb2_grpc.py`, and the helpers).

**Download just the `package/` folder** (not the whole repo) — for example:

```bash
# A) quickest — grab only the subfolder (no git history)
npx degit MetaRPC/PyMT5/package package

# B) pure git — sparse-checkout only package/
git clone --depth 1 --filter=blob:none --no-checkout https://github.com/MetaRPC/PyMT5.git
cd PyMT5 && git sparse-checkout set --no-cone 'package/**' && git checkout
```

Then install the gRPC + protobuf runtime next to it:

```bash
pip install grpcio grpcio-tools googleapis-common-protos
```

The raw **`.proto`** sources (to regenerate stubs for another language or version) are on the **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** → *Download MT5 Protos*.

> ⚠️ **The stubs are not standalone — take the whole `package/MetaRpcMT5/` folder, not single files.** Each `*_pb2.py` cross-imports its siblings and the `helpers/` subfolder. This path gives you **raw gRPC with no 3-layer SDK** — see the [Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md).

---

## 🔑 API Key & Authentication

Connecting to MetaRPC production endpoints (`mt5.mrpc.pro:443`) requires an API key:

1. **Sign Up**: Create an account for free at [https://mrpc.pro/signup](https://mrpc.pro/signup?lang=en&utm_source=github&utm_medium=referral&utm_campaign=sdk_docs_signup&utm_content=pymt5_en).
2. **Generate API Key**: In your MetaRPC Portal dashboard at [https://mrpc.pro/my](https://mrpc.pro/my), go to **API Keys** to generate and copy your personal API token.
3. **Configure Connection**: Pass your API key / token along with the server address (`mt5.mrpc.pro:443`) in your connection settings — or set the `MRPC_API_KEY` environment variable instead of hard-coding it.

> 💡 **`TRIAL` / keyless.** No account yet? Pass the literal value `TRIAL` as the key to connect for a first look. Your own key — free from sign-up — is for normal use.

You'll also need an MT5 **demo** account (login / password / server, e.g. `MetaQuotes-Demo`) — see [MT5 for Beginners](MT5_For_Beginners.md) to create one (one click for $1, or free via the MT5 terminal).

### 🆔 Session ID is automatic

You never call `GetId` or supply an `id` header. On `Connect` / `ConnectEx` the server generates a terminal session GUID (`terminalInstanceGuid`) and the SDK attaches it — alongside your `APIKey` — to every later request and stream automatically.

---

## 🔌 Connect & read the account

The low-level client is all you need to connect and read:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(user=user, password=password, grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name("MetaQuotes-Demo", base_chart_symbol="EURUSD", timeout_seconds=30)

    summary = await account.account_summary()
    print(f"Balance: {summary.account_balance}, Equity: {summary.account_equity}")

    await account.disconnect()

asyncio.run(main())
```

---

## 💸 A first trade (demo)

Wrap the account in **Sugar** for one-line trading on your demo account:

```python
from pymt5 import MT5Service, MT5Sugar

sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

ticket = await sugar.buy_market("EURUSD", 0.01)   # tiny demo position
print("opened #", ticket)
await sugar.close_position(ticket)
```

Trading helpers raise on a broker rejection — wrap them in `try/except`. See [Return Codes & the error model](RETURN_CODES_REFERENCE.md).

---

## 🪜 Dropping down a layer

Sugar wraps Service, and Service wraps Account — reach for a lower layer whenever you need something the higher one doesn't expose:

```python
service = sugar.service          # MT5Service — typed objects
account = service.get_account()  # MT5Account — raw protobuf

quote = await service.get_symbol_tick("EURUSD")   # typed tick → .bid / .ask
tick = await account.symbol_info_tick("EURUSD")   # raw protobuf *Data
```

---

## 🗺️ Documentation Road Map

To get the most out of PyMT5, follow this suggested reading order:

1.  **[Your First Project](Your_First_Project.md)** - Build and run a working project in 10 minutes.
2.  **[Project Map](PROJECT_MAP.md)** - Understand the 3 architectural layers and interaction flow.
3.  **[Glossary](GLOSSARY.md)** - Essential MetaTrader 5 and algorithmic trading terminology.
4.  **[MT5 for Beginners](MT5_For_Beginners.md)** - Step-by-step terminal setup and demo account guide.
5.  **[gRPC Streaming](GRPC_STREAM_MANAGEMENT.md)** - Subscribe to ticks, trades, DOM, and position updates.
6.  **[Return Codes](RETURN_CODES_REFERENCE.md)** - Complete reference of broker and gateway return codes.
7.  **[SDK Ecosystem](SDK_Ecosystem.md)** - How PyMT5 pairs with the **Trade Copier** ([PyCopier](https://github.com/MetaRPC/PyCopier)) to mirror trades across accounts.

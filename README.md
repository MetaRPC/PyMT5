# PyMT5 SDK — Cloud Python SDK for MetaTrader 5 (MT5)

[![Python](https://img.shields.io/badge/python-3.8+-blue.svg)](https://www.python.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Docs](https://img.shields.io/badge/docs-PyMT5-0083ff.svg)](https://metarpc.github.io/PyMT5/)
[![Cloud](https://img.shields.io/badge/VPS-Not_Required-success.svg)](https://mrpc.pro/?lang=en&utm_source=github&utm_medium=referral&utm_campaign=sdk_readme_home&utm_content=pymt5_en)
[![Platform](https://img.shields.io/badge/OS-Linux%20|%20macOS%20|%20Windows%20|%20Docker-brightgreen.svg)](https://mrpc.pro/?lang=en&utm_source=github&utm_medium=referral&utm_campaign=sdk_readme_home&utm_content=pymt5_en)

Python client for managed MetaTrader 5 terminals. Run your Python application on Linux, macOS or Windows; the remote MetaTrader terminal still runs on Windows. Broker access, account permissions and API service availability apply.

**Test a connected demo terminal.** [Read the account summary with Python over REST](https://mrpc.pro/sdks/python?lang=en&utm_source=github&utm_medium=referral&utm_campaign=sdk_quickstarts&utm_content=pymt5_en&platform=mt5#request). [Preview the Python REST request](https://livecodes.io/?mode=result&config=https://raw.githubusercontent.com/MetaRPC/MetaRPC/0243b5b48ba2d9336d17efe451fc492f5b6d1d2a/request-lab/livecodes.json&htmlAttrs=data-lab%3D%22mt5--python%22) without credentials, or run it on your server with your API key and MT5 terminal ID. [Compare broker server latency](https://mrpc.pro/broker-ping?lang=en&utm_source=github&utm_medium=referral&utm_campaign=sdk_quickstarts&utm_content=pymt5_en) from Germany and Singapore.

In VS Code, use the [read-only Python snippet](https://github.com/MetaRPC/MetaRPC/tree/main/editor) `mrpc-mt5` to check a connected demo terminal. It prints only the HTTP status. Without a terminal, use the [MetaTrader documentation MCP server](https://github.com/MetaRPC/MetaRPC/tree/main/docs-mcp#vs-code) to compare `GET /SymbolInfoTick` in MT5 with `GET /Quote` in MT4.

[Check five sample quotes in Python](https://godbolt.org/clientstate/eyJzZXNzaW9ucyI6W3siaWQiOjEsImxhbmd1YWdlIjoicHl0aG9uIiwic291cmNlIjoiIyBNZXRhUlBDIHwgU3ludGhldGljIHF1b3RlcyBpbiBpbnRlZ2VyIHBvaW50cywgdGltZXMgaW4gbXMuIE5vIGFjY291bnQgbmVlZGVkLlxuZGVmIGNoZWNrKGJpZCwgYXNrLCBhZ2VfbXMpOlxuICAgIGlmIGFnZV9tcyA8IDA6XG4gICAgICAgIHJldHVybiBcImZ1dHVyZVwiXG4gICAgaWYgYWdlX21zID4gMjAwMDpcbiAgICAgICAgcmV0dXJuIFwic3RhbGVcIlxuICAgIGlmIGFzayA8IGJpZDpcbiAgICAgICAgcmV0dXJuIFwiY3Jvc3NlZFwiXG4gICAgcmV0dXJuIGZcInNwcmVhZD17YXNrIC0gYmlkfVwiXG5cblxuZm9yIGJpZCwgYXNrLCB0aW1lIGluIFtcbiAgICAoMTA4NDIwLCAxMDg0MzIsIDk4MDApLCAoMTA4NDIwLCAxMDg0MzIsIDc5OTkpLFxuICAgICgxMDg0MzIsIDEwODQyMCwgOTkwMCksICgxMDg0MjAsIDEwODQzMiwgMTAwMDEpLFxuICAgICgxMDg0MjAsIDEwODQyMCwgODAwMCksXG5dOlxuICAgIHByaW50KGNoZWNrKGJpZCwgYXNrLCAxMDAwMCAtIHRpbWUpKVxuIiwiZXhlY3V0b3JzIjpbeyJjb21waWxlciI6eyJpZCI6InB5dGhvbjMxMiIsImxpYnMiOltdLCJvcHRpb25zIjoiIn0sInN0ZGluIjoiIiwiYXJndW1lbnRzIjoiIn1dfV19) in Compiler Explorer. See how a stale MT5 tick differs from a crossed quote. Use synthetic data only. [Local code and 16 language guides](https://github.com/MetaRPC/MetaRPC/tree/main/quote-check). [Check a live MT5 tick with on_symbol_tick](docs/MT5Account/6.%20Streaming_Methods/on_symbol_tick.md).

<details>
<summary>Read-only guide in 16 languages</summary>

[English](https://mrpc.pro/sdks/python?lang=en&utm_source=github&utm_medium=referral&utm_campaign=sdk_quickstarts&utm_content=pymt5_en&platform=mt5#request) · [Русский](https://mrpc.pro/sdks/python?lang=ru&utm_source=github&utm_medium=referral&utm_campaign=sdk_quickstarts&utm_content=pymt5_ru&platform=mt5#request) · [中文](https://mrpc.pro/sdks/python?lang=zh&utm_source=github&utm_medium=referral&utm_campaign=sdk_quickstarts&utm_content=pymt5_zh&platform=mt5#request) · [日本語](https://mrpc.pro/sdks/python?lang=ja&utm_source=github&utm_medium=referral&utm_campaign=sdk_quickstarts&utm_content=pymt5_ja&platform=mt5#request) · [한국어](https://mrpc.pro/sdks/python?lang=ko&utm_source=github&utm_medium=referral&utm_campaign=sdk_quickstarts&utm_content=pymt5_ko&platform=mt5#request) · [Español](https://mrpc.pro/sdks/python?lang=es&utm_source=github&utm_medium=referral&utm_campaign=sdk_quickstarts&utm_content=pymt5_es&platform=mt5#request) · [हिन्दी](https://mrpc.pro/sdks/python?lang=hi&utm_source=github&utm_medium=referral&utm_campaign=sdk_quickstarts&utm_content=pymt5_hi&platform=mt5#request) · [Français](https://mrpc.pro/sdks/python?lang=fr&utm_source=github&utm_medium=referral&utm_campaign=sdk_quickstarts&utm_content=pymt5_fr&platform=mt5#request) · [العربية](https://mrpc.pro/sdks/python?lang=ar&utm_source=github&utm_medium=referral&utm_campaign=sdk_quickstarts&utm_content=pymt5_ar&platform=mt5#request) · [Português](https://mrpc.pro/sdks/python?lang=pt&utm_source=github&utm_medium=referral&utm_campaign=sdk_quickstarts&utm_content=pymt5_pt&platform=mt5#request) · [ไทย](https://mrpc.pro/sdks/python?lang=th&utm_source=github&utm_medium=referral&utm_campaign=sdk_quickstarts&utm_content=pymt5_th&platform=mt5#request) · [বাংলা](https://mrpc.pro/sdks/python?lang=bn&utm_source=github&utm_medium=referral&utm_campaign=sdk_quickstarts&utm_content=pymt5_bn&platform=mt5#request) · [اردو](https://mrpc.pro/sdks/python?lang=ur&utm_source=github&utm_medium=referral&utm_campaign=sdk_quickstarts&utm_content=pymt5_ur&platform=mt5#request) · [Tiếng Việt](https://mrpc.pro/sdks/python?lang=vi&utm_source=github&utm_medium=referral&utm_campaign=sdk_quickstarts&utm_content=pymt5_vi&platform=mt5#request) · [Türkçe](https://mrpc.pro/sdks/python?lang=tr&utm_source=github&utm_medium=referral&utm_campaign=sdk_quickstarts&utm_content=pymt5_tr&platform=mt5#request) · [Bahasa Indonesia](https://mrpc.pro/sdks/python?lang=id&utm_source=github&utm_medium=referral&utm_campaign=sdk_quickstarts&utm_content=pymt5_id&platform=mt5#request)

</details>

## Start with a read-only demo

The smallest example connects, reads the account summary and attempts to disconnect in `finally`. It does not submit orders. Hosted connection usage is billed: see [current pricing](https://mrpc.pro/?lang=en&utm_source=github&utm_medium=referral&utm_campaign=sdk_readme_pricing&utm_content=pymt5_en#pricing) and the [cost calculator](https://mrpc.pro/tools/terminal-cost?lang=en&utm_source=github&utm_medium=referral&utm_campaign=sdk_readme_cost&utm_content=pymt5_en).

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package
# Set MRPC_API_KEY, MT5_LOGIN, MT5_PASSWORD and MT5_SERVER
# in your private process environment, using a disposable demo account.
python examples/read_account.py
```

The repository also stores the documentation, including every translation. Those files are most of the download. The SDK, examples and tests run without the local `docs/` folder. To clone everything except the documentation:

```bash
git clone --depth 1 --filter=blob:none --no-checkout https://github.com/MetaRPC/PyMT5.git
cd PyMT5
git sparse-checkout set --no-cone '/*' '!/docs/**'
git checkout
python -m pip install ./package
```

The published guides remain at [https://metarpc.github.io/PyMT5/](https://metarpc.github.io/PyMT5/).

Get your API key from [the portal](https://mrpc.pro/my). Do not paste passwords or API keys into issues, screenshots, source files or command-line arguments. The SDK supplies authentication metadata and uses the connection identifier returned by the server. Keep that identifier private too.

The example displays amounts in the account currency, not necessarily USD. A network failure can leave connection status uncertain; check the portal and stop an unused terminal. The SDK's disconnect method suppresses server errors, so returning from cleanup alone is not proof of remote shutdown.

## Choose your next example

**Zero pending orders, two positions.** The [offline migration notebook in 16 languages](https://github.com/MetaRPC/MetaRPC/tree/main/migration) shows how a dashboard can miss both positions when porting an MT4 order table to MT5. Compare the two REST replies before mapping fields into your own model. No terminal or credentials are required.

- [Reconcile account history](https://github.com/MetaRPC/MetaRPC/tree/main/history-sql/charts) with four synthetic records in 16 languages. [`get_deals`](src/pymt5/mt5_sugar.py) reads closed positions. A deposit or credit can move your balance independently of those results. [Export MT5 history](https://mrpc.pro/tutorials/console/history?lang=en&utm_source=github&utm_medium=referral&utm_campaign=mt5_history_chart&utm_content=python_mt5) and check cash adjustments separately.
- [Read-only account example](examples/read_account.py): the starting point above.
- [Account dashboard](examples/account_dashboard.py): `python examples/account_dashboard.py --samples 6 --interval 5` prints a bounded balance/equity/free-margin view. No web server or trades.
- [Bounded gRPC quotes](examples/stream_quotes.py): `python examples/stream_quotes.py --symbol EURUSD --seconds 30 --events 20` stops at the first limit, including when no ticks arrive. Use the broker's exact symbol. This SDK stream is gRPC; the WebSocket tutorial below uses the REST service's streaming interface.
- [Interactive examples](examples/main.py): configure `examples/0_common/settings.json` locally and run `python examples/main.py`. A positional argument selects an example; it is **not** an API key. Some examples place trades. Review each before running and use disposable demo accounts.
- [Python walkthrough](https://mrpc.pro/tutorials/console/python?lang=en&utm_source=github&utm_medium=referral&utm_campaign=sdk_readme_python&utm_content=pymt5_en): the existing recorded workflow.
- [Quote streaming](https://mrpc.pro/tutorials/console/websocket?lang=en&utm_source=github&utm_medium=referral&utm_campaign=sdk_readme_websocket&utm_content=pymt5_en): subscriptions, events and cleanup.
- [Local Python versus a hosted API](https://mrpc.pro/guides/local-python-vs-cloud-api?lang=en&utm_source=github&utm_medium=referral&utm_campaign=sdk_readme_comparison&utm_content=pymt5_en): deployment and operational tradeoffs.
- [Copier sizing calculator](https://mrpc.pro/tools/copier-sizing?lang=en&utm_source=github&utm_medium=referral&utm_campaign=sdk_readme_sizing&utm_content=pymt5_en): inspect requested volume before broker rounding. Copy trading uses the separate [PyCopier SDK](https://metarpc.github.io/PyCopier/).

The example menu includes trading and strategy demonstrations. They are examples, not investment recommendations or production reliability guarantees. Check actual order/history state before retrying a timed-out trade request — see [Unknown trade outcome](https://metarpc.github.io/PyMT5/All_Guides/RETURN_CODES_REFERENCE/#unknown-trade-outcome-transport-failure).

## Endpoints and deployment

| Service | Address |
| --- | --- |
| MT5 gRPC over TLS | `mt5.mrpc.pro:443` |
| MT5 REST/API console | [mt5.mrpc.pro/apiui](https://mt5.mrpc.pro/apiui) |
| Terminals and API key | [mrpc.pro/my](https://mrpc.pro/my) |
| Product and pricing | [mrpc.pro](https://mrpc.pro/?lang=en&utm_source=github&utm_medium=referral&utm_campaign=sdk_readme_home&utm_content=pymt5_en) |

This package's low-level client is gRPC; the REST console is a separate interface. Do not mix REST header examples with gRPC method signatures. Broker support must be checked against the actual server and demo account. No universal broker coverage, execution-latency guarantee or free hosted usage is implied.

## Development checks

```bash
python -m unittest discover -s tests -p 'test_*example*.py'
```

These offline tests verify the example's lifecycle, failure cleanup and credential handling. They do not prove broker connectivity or order execution.

## 📚 Complete Documentation & Code Examples

- 📖 [Comprehensive Documentation](https://metarpc.github.io/PyMT5/)
- 🚀 [10-Minute First Project Guide](https://metarpc.github.io/PyMT5/All_Guides/Your_First_Project/)
- 📡 [Live Tick & Bar gRPC Streaming](https://metarpc.github.io/PyMT5/All_Guides/GRPC_STREAM_MANAGEMENT/)
- 💼 [Order Execution & Position Management](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
- 💡 [Example Scripts & Strategies](https://github.com/MetaRPC/PyMT5/tree/main/examples)

The documentation is published in English, with translations available via the in-page language switcher (untranslated pages fall back to English).

## 📄 License

This SDK is open-sourced under the [MIT License](LICENSE).  
Cloud infrastructure and API services are operated by [MetaRPC](https://mrpc.pro/?lang=en&utm_source=github&utm_medium=referral&utm_campaign=sdk_readme_home&utm_content=pymt5_en).

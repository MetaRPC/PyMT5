# MetaRpcMT5 — Python client for the MetaTrader 5 API

Use Python to connect to MetaRPC's hosted MT5 gateway, read account and market data,
subscribe to updates, and send trading requests. This package uses **gRPC**.
MetaRPC's REST and WebSocket interfaces are separate interfaces.

## Install

```bash
python -m pip install MetaRpcMT5
```

Check the import without connecting to a broker or sending a trade:

```python
from MetaRpcMT5 import MT5Account
print(MT5Account.__name__)
```

## Documentation and examples

- [Python MT5 documentation](https://metarpc.github.io/PyMT5/)
- [Source and runnable examples](https://github.com/MetaRPC/PyMT5)
- [Report an SDK issue](https://github.com/MetaRPC/PyMT5/issues)
- [Choose an API and start with a demo account](https://mrpc.pro/start/api?lang=en&utm_source=pypi&utm_medium=referral&utm_campaign=mt5_package)

Follow the connection and method guides for the package version you use. Start with
a disposable demo account and a read-only request before testing trade operations.
Do not post API keys, broker passwords or customer account details in public issues.

## Hosted-service requirements

The Python client can run separately from the remote terminal. MetaRPC runs the
MT5 terminal on hosted Windows infrastructure; client installation does not
install MetaTrader locally or provide broker access. A compatible broker account,
service access and permission for the requested operation are required.

Installing the SDK does not include free hosted terminal use.
[Review service pricing](https://mrpc.pro/#pricing) and the
[terminal-cost calculator](https://mrpc.pro/tools/terminal-cost?lang=en&utm_source=pypi&utm_medium=referral&utm_campaign=mt5_package)
before connecting. Broker availability and account permissions vary.

For customer-controlled copying between accounts, use the separate
[trade copier product and SDKs](https://mrpc.pro/start/copier?lang=en&utm_source=pypi&utm_medium=referral&utm_campaign=mt5_package).
MetaRPC provides software and APIs; it does not hold or manage customer trading funds.

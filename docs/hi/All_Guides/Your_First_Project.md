# 10 मिनट में आपका पहला project (Python)

> **करके सीखें: जल्दी शुरुआत** — एक छोटी, पूरी PyMT5 script बनाएँ: connect करें, quote देखें, risk sizing के साथ trade करें और report पाएँ।

---

## Step 0: अपनी API key पाएँ

MetaRPC endpoints (`mt5.mrpc.pro:443`) से connect करने के लिए API key पाएँ:

1. [https://mrpc.pro/signup](https://mrpc.pro/signup) पर मुफ़्त register करें।
2. [https://mrpc.pro/my](https://mrpc.pro/my) वाले dashboard में अपना API token बनाएँ।
3. Token पास रखें — इसे `MRPC_API_KEY` environment variable से दें (या पहली बार बिना key आज़माने के लिए ठीक `TRIAL` value दें)।

Script चलाने से पहले shell में variable set करें:

```bash
# macOS / Linux (bash / zsh) के लिए
export MRPC_API_KEY="your_token_here"
```

```powershell
# Windows (PowerShell) के लिए
$env:MRPC_API_KEY = "your_token_here"
```

आपको MT5 **demo** account भी चाहिए (login / password / server, जैसे `MetaQuotes-Demo`) — इसे बनाने के लिए [शुरुआती लोगों के लिए MT5](MT5_For_Beginners.md) देखें।

---

## Step 1: अपना project setup करें

तीन-layer SDK (`MT5Account` → `MT5Service` → `MT5Sugar`) repository के साथ आता है। इसे clone करके low-level client इंस्टॉल करें:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package
```

Repo के root में `main.py` बनाएँ। सभी calls asynchronous हैं, इसलिए पूरी script `asyncio.run(...)` के अंदर चलेगी।

---

## Step 2: Connect करें

PyMT5 **तीन layers** में है जिन्हें आप साथ इस्तेमाल कर सकते हैं — low-level `MT5Account` (raw gRPC), mid-level `MT5Service` (typed objects) और high-level `MT5Sugar` (एक line वाले helpers)। इस project में आसान **Sugar** layer इस्तेमाल होगी, जो बाकी दोनों को wrap करती है:

```python
import asyncio
from MetaRpcMT5 import MT5Account
from pymt5 import MT5Service, MT5Sugar

async def main():
    # low-level client बनाएँ (session id अपने-आप बनता है और जुड़ जाता है)
    account = MT5Account(
        user=591129415,                  # आपका MT5 login
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",  # MetaRPC gateway का address
    )

    # इसे Service और Sugar में wrap करें; सभी helpers के लिए default symbol set करें।
    sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

    # broker/cluster name से connect करें (ऊपर दिए credentials इस्तेमाल होंगे)।
    await sugar.quick_connect("MetaQuotes-Demo", timeout_seconds=30)
    print("कनेक्शन चालू है?", sugar.is_connected())
```

> Secrets को code में hard-code नहीं करना चाहते? `user` / `password` environment variables से पढ़ें और API key `MRPC_API_KEY` से दें (जल्दी से बिना key test करने के लिए `TRIAL` इस्तेमाल करें)। [Getting Started → API Key](GETTING_STARTED.md) देखें।

---

## Step 3: Market देखें

```python
    symbol = "EURUSD"
    price = await sugar.get_price_info(symbol)
    print(f"{symbol}  bid {price.bid:.5f}  ask {price.ask:.5f}  spread {price.spread:.5f}")
```

`get_price_info()` एक `PriceInfo` object देता है, जिसमें `.bid`, `.ask`, `.spread` (ask − bid, price units में) और `.time` शामिल हैं।

---

## Step 4: Risk sizing के साथ trade करें

SDK को position size तय करने दें — 20-pip stop पर balance का 1% risk रखें और target 40 pips का रखें:

```python
    # Trade का size तय करें: 20-pip stop पर balance का 1% risk।
    lots = await sugar.calculate_position_size(symbol, risk_percent=1.0, sl_pips=20)

    # Broker को भेजने से पहले जाँच करें।
    can_open, reason = await sugar.can_open_position(symbol, lots)
    if not can_open:
        raise RuntimeError(f"Trade नहीं कर सकते: {reason}")

    # pips में दिए SL/TP के साथ Market BUY करें।
    ticket = await sugar.buy_market_with_pips(symbol, lots, sl_pips=20, tp_pips=40)
    print(f"#{ticket} खुला, volume {lots} lots")
```

`can_open_position()` `(can_open, reason)` tuple लौटाता है; `buy_market_with_pips()` **position ticket** लौटाता है।

---

## Step 5: Manage करें और report पाएँ

```python
    print("खुली positions:", await sugar.count_open_positions())
    print("floating P/L:", await sugar.get_total_profit())

    # Demo की सफ़ाई के लिए — खोली गई सभी positions बंद करें।
    await sugar.close_all_positions()

    # Position history से daily summary पाएँ।
    stats = await sugar.get_daily_stats()
    print(f"आज: {stats.deals_count} deals, net {stats.profit:.2f}")

    await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

`close_all_positions()` बंद की गई positions की संख्या लौटाता है; `get_daily_stats()` `.deals_count`, `.profit`, `.volume`, `.commission` और `.swap` वाला `DailyStats` लौटाता है।

---

## Step 6: इसे चलाएँ

```bash
python main.py
```

आपको connection status, live quote, खुले order का ticket और daily summary दिखनी चाहिए, उदाहरण के लिए:

```
connected? True
EURUSD  bid 1.08542  ask 1.08559  spread 0.00017
opened #123456789 with 0.5 lots
open positions: 1
floating P/L: -0.17
today: 1 deals, net -0.02
```

---

## 🚀 आगे क्या करें

बधाई हो! आपने connect → quote → trade → report का पूरा flow बना लिया। अब आगे:

- Live prices की stream लें → **[gRPC Streaming](GRPC_STREAM_MANAGEMENT.md)**।
- Strategy loops → **[स्ट्रैटेजी का परिचय](../Strategies/Strategies.Master.Overview.md)**।
- सभी helpers → **[MT5Sugar API](../MT5Sugar/MT5Sugar.Master.Overview.md)** (62 methods + 7 properties)।
- पूरी terminal API → **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** (43 methods)।

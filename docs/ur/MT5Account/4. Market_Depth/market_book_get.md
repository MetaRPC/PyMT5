# مارکیٹ کی گہرائی کا ڈیٹا حاصل کریں۔

> **درخواست:** سبسکرائب شدہ سمبل کے لیے مارکیٹ کی موجودہ گہرائی (آرڈر بک) ڈیٹا کو بازیافت کریں۔

**API کی معلومات:**

* **کم سطح کا API:** `MT5Account.market_book_get(...)` (`package/MetaRpcMT5/mt5_account.py` میں بیان کیا گیا ہے)
* **gRPC سروس:** `mt5_term_api.MarketInfo`
* **Proto تعریف:** `مارکیٹ بک گیٹ` (`mt5-term-api-market-info.proto` میں بیان کیا گیا ہے)
* **اس میتھڈ میں Enums:** 1 enum 4 constants کے ساتھ (1 آؤٹ پٹ)

### RPC

* **سروس:** `mt5_term_api.MarketInfo`
* **میتھڈ:** `MarketBookGet(MarketBookGetRequest) -> MarketBookGetReply`
* **کم سطح کا کلائنٹ (جنریٹڈ):** `MarketInfoStub.MarketBookGet(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_get(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookGetData:
        """
        Gets the current Depth of Market (DOM) data for a symbol.

        Returns:
            MarketBookGetData: A list of book entries for the symbol's DOM.
        """


```

**درخواست کا پیغام:**

```protobuf
MarketBookGetRequest {
  string symbol = 1;  // Symbol name
}

```

---

## 🔽 Input

| Parameter | Type | Description |
| -------------------- | ------------------------------------------- | ---------------------------------------------------------------------------------- |
| `سمبل` | `str` | سمبل کا نام (مثال کے طور پر، "EURUSD") |
| `deadline` | `Optional[datetime]` | آپریشن کی آخری تاریخ (اختیاری) |
| `cancellation_event` | `Optional[asyncio.Event]` | درخواست منسوخ کرنے کا واقعہ (اختیاری) |

---

## ⬆️ Output

'MarketBookGetData' آبجیکٹ لوٹاتا ہے۔

**مارکیٹ بک گیٹ ڈیٹا فیلڈز:**

| Field | Type | Description |
| ---------------------- | ------------------------ | -------------------------------------------------- |
| `mql_book_infos` | فہرست[MrpcMqlBookInfo]` | آرڈر بک اندراجات کی فہرست |

**MrpcMqlBookInfo فیلڈز:**

| Field | Type | Description |
| ---------------------- | --------- | -------------------------------------------------- |
| `قسم` | 'کتاب کی قسم' | آرڈر کی قسم (enum) |
| `قیمت` | `double` | قیمت کی سطح |
| `حجم` | `int64` | حجم میں لاٹ (وراثت) |
| `حجم_حقیقی` | `double` | لاٹ میں اصلی حجم |

---

## 🧱 متعلقہ enums (Proto سے)

### `کتاب کی قسم`

آرڈر بک کے اندراج کی قسم کی نشاندہی کرنے کے لیے `MrpcMqlBookInfo` میں استعمال کیا جاتا ہے۔

| Constant | Value | Description |
| ------------------------ | ----- | -------------------------------------------------- |
| `BOOK_TYPE_SELL` | 0 | آرڈر فروخت کریں |
| `BOOK_TYPE_BUY` | 1 | آرڈر خریدیں |
| `BOOK_TYPE_SELL_MARKET` | 2 | مارکیٹ قیمت پر آرڈر فروخت کریں |
| `BOOK_TYPE_BUY_MARKET` | 3 | مارکیٹ قیمت پر آرڈر خریدیں |

**استعمال:**

```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_pb2

# Access enum values
market_pb2.BOOK_TYPE_SELL        # = 0
market_pb2.BOOK_TYPE_BUY         # = 1

```

---

## 💬 اہم نکات

* **یہ کیا ہے۔** سمبل کے لیے موجودہ لیول 2 مارکیٹ ڈیٹا (آرڈر بک) بازیافت کرتا ہے۔
* **آپ کو کیوں چاہیے.** مارکیٹ کی گہرائی کا تجزیہ کریں، بولی/لیکویڈیٹی پوچھیں، اور آرڈر فلو۔
* **سبسکرپشن درکار ہے۔** پہلے `market_book_add` کو کال کرنا ضروری ہے۔

---

## 🎯 مقصد

اسے استعمال کریں:

* موجودہ DOM سنیپ شاٹ حاصل کریں۔
* بولی کا تجزیہ کریں / لیکویڈیٹی لیول پوچھیں۔
* آرڈر بک کی گہرائی کی نگرانی کریں۔
* سپورٹ/مزاحمت والے علاقوں کی شناخت کریں۔
* قیمت کی سطح پر حجم کا حساب لگائیں۔
* بڑے آرڈرز کا پتہ لگائیں (آئس برگ کا پتہ لگانا)
* مارکیٹ مائکرو اسٹرکچر کا تجزیہ

---

## 📚 ٹیوٹوریل

مثالوں کے ساتھ تفصیلی وضاحت کے لیے دیکھیں:
**[مارکیٹ بک گیٹ - یہ کیسے کام کرتا ہے](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)**

---

## 🧩 نوٹس اور ٹپس

* **خودکار دوبارہ کنکشن:** تمام `MT5Account` طریقوں میں `execute_with_reconnect` کے ذریعے خودکار دوبارہ کنکشن کے ساتھ عارضی gRPC غلطیوں کے خلاف بلٹ ان تحفظ ہے۔
* **سبسکرپشن درکار:** اس میتھڈ سے پہلے `market_book_add` کال کرنا ضروری ہے۔
* **خالی ڈیٹا:** اگر کوئی DOM ڈیٹا دستیاب نہیں ہے تو خالی فہرست لوٹاتا ہے۔
* **بروکر سپورٹ:** تمام بروکرز DOM ڈیٹا فراہم نہیں کرتے ہیں۔
* **ریئل ٹائم سنیپ شاٹ:** درخواست کے وقت موجودہ حالت لوٹاتا ہے۔
* ** والیوم فیلڈز:** والیوم (int64) کی بجائے `volume_real` (ڈبل) استعمال کریں۔
* **قیمت کی سطحیں:** قیمت کے لحاظ سے ترتیب دی گئی (بہترین بولی/پہلے پوچھیں)۔

---

## 🔗 استعمال کی مثالیں۔

### 1) موجودہ DOM ڈیٹا حاصل کریں.

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def get_dom():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # First, subscribe to DOM
        await account.market_book_add("EURUSD")

        # Get DOM data
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] EURUSD Market Depth:")
        print(f"Total levels: {len(dom_data.mql_book_infos)}\n")

        print(f"{'Type':<10} {'Price':<15} {'Volume':<15}")
        print("-" * 45)

        for entry in dom_data.mql_book_infos[:10]:  # Show first 10 levels
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())

```

### 2) بولی/اسپریڈ کا تجزیہ کریں.

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def analyze_spread():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbol = "EURUSD"

        # Subscribe and get DOM
        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        if not dom_data.mql_book_infos:
            print(f"[WARNING] No DOM data available for {symbol}")
            return

        # Separate buy and sell orders
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[SPREAD ANALYSIS] {symbol}")
            print(f"  Best Bid: {best_bid.price:.5f} (Volume: {best_bid.volume_real:.2f})")
            print(f"  Best Ask: {best_ask.price:.5f} (Volume: {best_ask.volume_real:.2f})")
            print(f"  Spread: {spread:.5f} ({spread_pips:.1f} pips)")

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())

```

### 3) کل لیکویڈیٹی کا حساب لگائیں.

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def calculate_liquidity():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbol = "EURUSD"

        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # Calculate total volume by side
        sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
        buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITY] {symbol}")
        print(f"  Total DOM levels: {len(dom_data.mql_book_infos)}")
        print(f"  BUY side volume: {buy_volume:.2f} lots")
        print(f"  SELL side volume: {sell_volume:.2f} lots")
        print(f"  Total volume: {total_volume:.2f} lots")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100
            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] Strong BUY side liquidity")
            elif sell_percent > 60:
                print("  [SIGNAL] Strong SELL side liquidity")
            else:
                print("  [SIGNAL] Balanced liquidity")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())

```

### 4) سپورٹ/مزاحمت کی سطحیں تلاش کریں.

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def find_key_levels():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbol = "EURUSD"

        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # Find top 5 volume levels
        sorted_levels = sorted(dom_data.mql_book_infos, key=lambda x: x.volume_real, reverse=True)

        print(f"[KEY LEVELS] {symbol} - Highest Volume Levels:\n")
        print(f"{'Rank':<6} {'Type':<10} {'Price':<15} {'Volume':<15}")
        print("-" * 50)

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i:<6} {entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

        print("\n[NOTE] Large volume clusters may act as support/resistance")

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())

```

### 5) DOM کے عدم توازن کی نگرانی کریں.

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_imbalance(duration: int = 30):
    """Monitor DOM imbalance for specified duration"""
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbol = "EURUSD"

        await account.market_book_add(symbol)
        print(f"[MONITORING] {symbol} DOM imbalance for {duration} seconds\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            # Calculate imbalance
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            if sell_volume + buy_volume > 0:
                imbalance = ((buy_volume - sell_volume) / (buy_volume + sell_volume)) * 100

                # Clear screen
                print("\033[2J\033[H")

                print(f"=== {symbol} DOM Imbalance ===\n")
                print(f"BUY:  {buy_volume:>8.2f} lots")
                print(f"SELL: {sell_volume:>8.2f} lots")
                print(f"\nImbalance: {imbalance:+.2f}%")

                if imbalance > 20:
                    print("\n[SIGNAL] Strong BUY pressure")
                elif imbalance < -20:
                    print("\n[SIGNAL] Strong SELL pressure")
                else:
                    print("\n[SIGNAL] Balanced market")

            await asyncio.sleep(1)

        await account.market_book_release(symbol)
        print(f"\n[STOPPED] Monitoring ended")

    finally:
        await account.channel.close()

asyncio.run(monitor_imbalance(duration=30))

```

### 6) حجم پر قیمت (VAP) تجزیہ```python
import asyncio
from MetaRpcMT5 import MT5Account
from collections import defaultdict

async def volume_at_price():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbol = "EURUSD"

        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # Group volume by price bins (e.g., 5 pip ranges)
        pip_range = 5
        pip_size = 0.0001
        bin_size = pip_range * pip_size

        volume_bins = defaultdict(float)

        for entry in dom_data.mql_book_infos:
            # Round price to nearest bin
            bin_price = round(entry.price / bin_size) * bin_size
            volume_bins[bin_price] += entry.volume_real

        # Sort by price
        sorted_bins = sorted(volume_bins.items(), key=lambda x: x[0])

        print(f"[VOLUME AT PRICE] {symbol} ({pip_range} pip bins)\n")
        print(f"{'Price Range':<20} {'Volume':<15} {'Bar':<30}")
        print("-" * 70)

        max_volume = max(volume_bins.values()) if volume_bins else 1

        for price, volume in sorted_bins[:15]:  # Show top 15 bins
            bar_length = int((volume / max_volume) * 30)
            bar = "#" * bar_length
            print(f"{price:.5f}-{price+bin_size:.5f}  {volume:>8.2f} lots  {bar}")

    finally:
        await account.channel.close()

asyncio.run(volume_at_price())

```

---

## 📚 یہ بھی دیکھیں

* [MarketBookAdd](./market_book_add.md) - DOM اپ ڈیٹس کو سبسکرائب کریں
* [MarketBookRelease](./market_book_release.md) - DOM سے ان سبسکرائب کریں
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - موجودہ ٹک قیمتیں حاصل کریں
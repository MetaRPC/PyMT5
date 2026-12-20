# சந்தை ஆழம் data-ஐப் பெறுதல்

> ஏற்கெனவே சந்தா அமைத்த வர்த்தகக் குறியீட்டின் தற்போதைய சந்தை ஆழத் தரவை (DOM) பெறலாம்.

**API தகவல்:**

* **Python API:** `MT5Account.market_book_get(...)` (`package/MetaRpcMT5/mt5_account.py`-இல் வரையறுக்கப்பட்டுள்ளது)
* **gRPC சேவை:** `mt5_term_api.MarketInfo`
* **Proto வரையறை:** `MarketBookGet` (`mt5-term-api-market-info.proto`-இல் வரையறுக்கப்பட்டுள்ளது)
* **இந்த method-இல் enum-கள்:** 4 constant-களைக் கொண்ட 1 enum (1 output)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `MarketBookGet(MarketBookGetRequest) -> MarketBookGetReply`
* **Low-level client (தானாக உருவாக்கப்பட்டது):** `MarketInfoStub.MarketBookGet(request, metadata)`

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
        ஒரு symbol-க்கான தற்போதைய DOM data-ஐப் பெறுகிறது.

        திருப்பும் மதிப்பு:
            MarketBookGetData: அந்த symbol-இன் DOM entries பட்டியல்.
        """
```

**Request message:**

```protobuf
MarketBookGetRequest {
  string symbol = 1;  // Symbol name
}
```

---

## 🔽 உள்ளீடு

| அளவுரு                | வகை                           | விளக்கம்                                      |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol`             | `str`                          | வர்த்தகக் குறியீட்டின் பெயர் (எ.கா., `EURUSD`)                  |
| `deadline`           | `Optional[datetime]`           | செயல்பாட்டிற்கான deadline (விருப்பத் தேர்வு)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | கோரிக்கையை ரத்து செய்யும் நிகழ்வு (விருப்பம்)        |

---

## ⬆️ வெளியீடு

Returns `MarketBookGetData` object.

**MarketBookGetData புலங்கள்:**

| புலம்                  | வகை                     | விளக்கம்                          |
| ---------------------- | ------------------------ | ------------------------------------ |
| `mql_book_infos`       | `list[MrpcMqlBookInfo]`  | order book பதிவுகளின் பட்டியல்           |

**MrpcMqlBookInfo புலங்கள்:**

| புலம்                  | வகை      | விளக்கம்                          |
| ---------------------- | --------- | ------------------------------------ |
| `type`                 | `BookType` | ஆர்டர் வகை (enum)                   |
| `price`                | `double`  | விலை level                          |
| `volume`               | `int64`   | volume in lot-கள் (legacy)              |
| `volume_real`          | `double`  | Real volume in lot-கள்                  |

---

## 🧱 தொடர்புடைய enum-கள் (proto-விலிருந்து)

### `BookType`

`MrpcMqlBookInfo`-இல் order book பதிவு வகையைக் குறிக்கப் பயன்படுகிறது.

| மாறிலியின் பெயர்          | மதிப்பு | விளக்கம்                               |
| ----------------------- | ----- | ------------------------------------ |
| `BOOK_TYPE_SELL`        | 0     | விற்பனை order                         |
| `BOOK_TYPE_BUY`         | 1     | வாங்கும் order                         |
| `BOOK_TYPE_SELL_MARKET` | 2     | சந்தை விலையில் விற்பனை order           |
| `BOOK_TYPE_BUY_MARKET`  | 3     | சந்தை விலையில் வாங்கும் order           |

**பயன்பாடு:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_pb2

# enum மதிப்புகளை அணுகுதல்
market_pb2.BOOK_TYPE_SELL        # = 0
market_pb2.BOOK_TYPE_BUY         # = 1
```

---

## 💬 சுருக்கமாக

* **இது என்ன?** ஒரு வர்த்தகக் குறியீட்டின் தற்போதைய Level 2 சந்தை ஆழத் தரவைப் பெறுகிறது.
* **எதற்கு?** சந்தை ஆழம், Bid/Ask liquidity மற்றும் order flow-ஐப் பகுப்பாய்வு செய்ய.
* **முன்பே subscribe செய்திருக்க வேண்டும்.** முதலில் `market_book_add`-ஐ அழைக்கவும்.

---

## 🎯 நோக்கம்

இந்த method மூலம்:

* தற்போதைய DOM snapshot-ஐப் பெறுதல்
* Bid/Ask liquidity நிலைகளைப் பகுப்பாய்வு செய்தல்
* order book ஆழத்தைக் கண்காணித்தல்
* support/resistance மண்டலங்களைக் கண்டறிதல்
* ஒவ்வொரு விலை நிலையிலும் உள்ள volume-ஐக் கணக்கிடுதல்
* மறைக்கப்பட்ட பெரிய order-களைக் கண்டறிதல் (iceberg detection)
* market microstructure பகுப்பாய்வு

---

## 📚 வழிகாட்டி

ஒவ்வொரு வரியும் எடுத்துக்காட்டுகளுடன் விளக்கப்பட்டுள்ள வழிகாட்டியைப் பார்க்கவும்:
**[MarketBookGet - செயல்படும் விதம்](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)**

---

## 🧩 குறிப்புகள் மற்றும் ஆலோசனைகள்

* **தானாக மீண்டும் இணைதல்:** தற்காலிக gRPC பிழை ஏற்பட்டால், `MT5Account` செயல்முறைகள் `execute_with_reconnect` மூலம் தானாக மீண்டும் இணைக்க முயலும்.
* **முன்கூட்டியே subscribe செய்ய வேண்டும்:** இந்த method-க்கு முன் `market_book_add`-ஐ அழைக்கவும்.
* **காலியான data:** DOM data கிடைக்காவிட்டால் காலியான பட்டியலைத் தரும்.
* **broker ஆதரவு:** எல்லா broker-களும் DOM data வழங்குவதில்லை.
* **நிகழ்நேர snapshot:** request செய்யப்பட்ட நேரத்தில் உள்ள நிலையைத் தரும்.
* **Volume புலங்கள்:** `volume` (int64)-க்குப் பதிலாக `volume_real` (double)-ஐப் பயன்படுத்தவும்.
* **விலை நிலைகள்:** விலை அடிப்படையில் வரிசைப்படுத்தப்பட்டிருக்கும் (சிறந்த Bid/Ask முதலில்).

---

## 🔗 பயன்பாட்டு எடுத்துக்காட்டுகள்

### 1) தற்போதைய DOM data-ஐப் பெறுதல்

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
        # முதலில் DOM-க்கு subscribe செய்யவும்
        await account.market_book_add("EURUSD")

        # DOM data-ஐப் பெறுதல்
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] EURUSD சந்தை ஆழம்:")
        print(f"மொத்த நிலைகள்: {len(dom_data.mql_book_infos)}\n")

        print(f"{'Type':<10} {'Price':<15} {'Volume':<15}")
        print("-" * 45)

        for entry in dom_data.mql_book_infos[:10]:  # முதல் 10 levels-ஐக் காட்டவும்
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

### 2) Bid/Ask Spread-ஐப் பகுப்பாய்வு செய்தல்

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

        # subscribe செய்து DOM-ஐப் பெறுதல்
        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        if not dom_data.mql_book_infos:
            print(f"[எச்சரிக்கை] {symbol}-க்கான DOM data கிடைக்கவில்லை")
            return

        # BUY மற்றும் SELL order-களைத் தனியாகப் பிரித்தல்
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[SPREAD ANALYSIS] {symbol}")
            print(f"  சிறந்த Bid: {best_bid.price:.5f} (volume: {best_bid.volume_real:.2f})")
            print(f"  சிறந்த Ask: {best_ask.price:.5f} (volume: {best_ask.volume_real:.2f})")
            print(f"  விலை இடைவெளி: {spread:.5f} ({spread_pips:.1f} pips)")

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

### 3) மொத்த liquidity-ஐக் கணக்கிடுதல்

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

        # ஒவ்வொரு பக்கத்தின் மொத்த volume-ஐக் கணக்கிடுதல்
        sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
        buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITY] {symbol}")
        print(f"  DOM-இன் மொத்த நிலைகள்: {len(dom_data.mql_book_infos)}")
        print(f"  BUY பக்க volume: {buy_volume:.2f} lot-கள்")
        print(f"  SELL பக்க volume: {sell_volume:.2f} lot-கள்")
        print(f"  மொத்த volume: {total_volume:.2f} lot-கள்")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100
            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] BUY பக்கத்தில் வலுவான liquidity")
            elif sell_percent > 60:
                print("  [SIGNAL] SELL பக்கத்தில் வலுவான liquidity")
            else:
                print("  [SIGNAL] சமநிலையான liquidity")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

### 4) support/resistance நிலைகளைக் கண்டறிதல்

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

        # அதிக volume கொண்ட முதல் 5 நிலைகளைக் கண்டறிதல்
        sorted_levels = sorted(dom_data.mql_book_infos, key=lambda x: x.volume_real, reverse=True)

        print(f"[KEY LEVELS] {symbol} - அதிக volume கொண்ட நிலைகள்:\n")
        print(f"{'Rank':<6} {'Type':<10} {'Price':<15} {'Volume':<15}")
        print("-" * 50)

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i:<6} {entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

        print("\n[NOTE] பெரிய volume திரள்கள் support/resistance ஆகச் செயல்படலாம்")

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

### 5) DOM சமநிலையின்மையைக் கண்காணித்தல்

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_imbalance(duration: int = 30):
    """குறிப்பிட்ட காலத்திற்கு DOM சமநிலையின்மையைக் கண்காணித்தல்"""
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
        print(f"[MONITORING] {symbol} DOM சமநிலையின்மை {duration} விநாடிகள்\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            # சமநிலையின்மையைக் கணக்கிடுதல்
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            if sell_volume + buy_volume > 0:
                imbalance = ((buy_volume - sell_volume) / (buy_volume + sell_volume)) * 100

                # திரையைத் துடைத்தல்
                print("\033[2J\033[H")

                print(f"=== {symbol} DOM சமநிலையின்மை ===\n")
                print(f"BUY:  {buy_volume:>8.2f} lot-கள்")
                print(f"SELL: {sell_volume:>8.2f} lot-கள்")
                print(f"\nசமநிலையின்மை: {imbalance:+.2f}%")

                if imbalance > 20:
                    print("\n[SIGNAL] வலுவான BUY அழுத்தம்")
                elif imbalance < -20:
                    print("\n[SIGNAL] வலுவான SELL அழுத்தம்")
                else:
                    print("\n[SIGNAL] சமநிலையான சந்தை")

            await asyncio.sleep(1)

        await account.market_book_release(symbol)
        print(f"\n[STOPPED] கண்காணிப்பு முடிந்தது")

    finally:
        await account.channel.close()

asyncio.run(monitor_imbalance(duration=30))
```

### 6) volume at விலை (VAP) பகுப்பாய்வு

```python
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

        # விலை வரம்புகளின்படி volume-ஐக் குழுவாக்குதல் (எ.கா., 5 pip வரம்புகள்)
        pip_range = 5
        pip_size = 0.0001
        bin_size = pip_range * pip_size

        volume_bins = defaultdict(float)

        for entry in dom_data.mql_book_infos:
            # விலையை அருகிலுள்ள வரம்பாக round செய்தல்
            bin_price = round(entry.price / bin_size) * bin_size
            volume_bins[bin_price] += entry.volume_real

        # விலையின் அடிப்படையில் வரிசைப்படுத்துதல்
        sorted_bins = sorted(volume_bins.items(), key=lambda x: x[0])

        print(f"[VOLUME AT PRICE] {symbol} ({pip_range} pip வரம்புகள்)\n")
        print(f"{'Price Range':<20} {'Volume':<15} {'Bar':<30}")
        print("-" * 70)

        max_volume = max(volume_bins.values()) if volume_bins else 1

        for price, volume in sorted_bins[:15]:  # முதல் 15 bins-ஐக் காட்டவும்
            bar_length = int((volume / max_volume) * 30)
            bar = "#" * bar_length
            print(f"{price:.5f}-{price+bin_size:.5f}  {volume:>8.2f} lot-கள்  {bar}")

    finally:
        await account.channel.close()

asyncio.run(volume_at_price())
```

---

## 📚 மேலும் பார்க்க

* [MarketBookAdd](./market_book_add.md) - DOM புதுப்பிப்புகளுக்கு subscribe செய்தல்
* [MarketBookRelease](./market_book_release.md) - DOM-இலிருந்து unsubscribe செய்தல்
* [symbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - தற்போதைய tick விலைகளைப் பெறுதல்

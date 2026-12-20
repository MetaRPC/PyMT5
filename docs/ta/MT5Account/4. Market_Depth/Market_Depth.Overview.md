# MT5Account - சந்தை ஆழம் - மேலோட்டம்

> சந்தை ஆழத் தரவுக்கு (DOM) சந்தா அமைத்து, ஆர்டர் பதிவேட்டைக் கண்காணிக்கலாம். சந்தையின் திரவத்தன்மையைப் பகுப்பாய்வு செய்யவும் bid, ask விலை நிலைகளைப் பின்தொடரவும் இந்தத் தரவு உதவும்.

## 📁 இந்தப் பிரிவில் உள்ளவை

### DOM செயல்பாடுகள்

* **[market_book_add](./market_book_add.md)** - symbol-க்கான DOM புதுப்பிப்புகளுக்கு subscribe செய்தல்.
* **[market_book_get](./market_book_get.md)** - தற்போதைய DOM data-ஐப் பெறுதல்.
* **[market_book_release](./market_book_release.md)** - DOM புதுப்பிப்புகளிலிருந்து unsubscribe செய்தல்.

---

## 📚 படிப்படியான வழிகாட்டிகள்

**குறிப்பு:** DOM செயல்பாடுகள் அனைத்தும் async method-கள். விரிவான எடுத்துக்காட்டுகளுக்கு ஒவ்வொரு method பக்கத்தையும் பார்க்கவும்.

* **[market_book_add](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)** - subscribe செய்வதற்கான எடுத்துக்காட்டுகள்
* **[market_book_get](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)** - DOM பகுப்பாய்வு முறைகள்
* **[market_book_release](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)** - சந்தாவை நிறுத்தி வளங்களை விடுவிக்கும் எடுத்துக்காட்டுகள்

---

## 🧭 எளிய விளக்கம்

* **market_book_add** -> Level 2 market data-க்கு (order book) **subscribe** செய்தல்.
* **market_book_get** -> Bid/Ask நிலைகளுடன் தற்போதைய DOM snapshot-ஐப் **பெறுதல்**.
* **market_book_release** -> முடித்ததும் **unsubscribe** செய்து resource-களை விடுவித்தல்.

> பொதுவான வழிமுறை: `market_book_add` மூலம் ஒருமுறை **subscribe** செய்யவும்; `market_book_get` மூலம் தொடர்ந்து **poll** செய்யவும்; முடித்ததும் `market_book_release` மூலம் **cleanup** செய்யவும்.

---

## விரைவான தேர்வு

| உங்களுக்குத் தேவைப்படுவது...                         | பயன்படுத்தவும்          | கிடைக்கும் முடிவு             | முக்கிய உள்ளீடுகள்                  |
| ------------------------------------------------ | --------------------- | -------------------------- | ----------------------------------- |
| DOM புதுப்பிப்புகளுக்கு subscribe செய்தல்            | `market_book_add`     | MarketBookAddData          | symbol                              |
| தற்போதைய order book snapshot-ஐப் பெறுதல்                  | `market_book_get`     | MarketBookGetData          | symbol                              |
| DOM-இலிருந்து unsubscribe செய்தல்                    | `market_book_release` | MarketBookReleaseData      | symbol                              |
| Bid/Ask liquidity-ஐப் பகுப்பாய்வு செய்தல்             | `market_book_get`     | MarketBookGetData          | symbol                              |
| order flow-ஐக் கண்காணித்தல்                               | `market_book_get`     | MarketBookGetData          | சுழற்சியில் பயன்படுத்தும் வர்த்தகக் குறியீடு                    |
| support/resistance நிலைகளைக் கண்டறிதல்               | `market_book_get`     | MarketBookGetData          | symbol                              |

---

## ℹ️ தொடர்புடைய குறிப்புகள் மற்றும் கவனிக்க வேண்டியவை

* **broker ஆதரவு:** எல்லா broker-களும் DOM data வழங்குவதில்லை; உங்கள் broker-இடம் உறுதிசெய்யவும்.
* **முன்பே subscribe செய்திருக்க வேண்டும்:** `market_book_get`-க்கு முன் `market_book_add`-ஐ அழைக்கவும்.
* **symbol தேர்ந்தெடுக்கப்பட்டிருக்க வேண்டும்:** subscribe செய்வதற்கு முன் symbol Market Watch-இல் இருப்பதை உறுதிசெய்யவும்.
* **முடித்ததும் release செய்யவும்:** resource-களை விடுவிக்க `market_book_release`-ஐ அழைக்கவும்.
* **காலியான data:** DOM data இல்லையெனில் அல்லது subscribe செய்யப்படவில்லை என்றால் காலியான பட்டியலைத் தரும்.
* **Async method-கள்:** DOM செயல்பாடுகள் அனைத்தும் async; `await` பயன்படுத்தவும்.
* **தானியங்கி reconnect:** அனைத்து method-களிலும் `execute_with_reconnect` மூலம் reconnect வசதி உள்ளது.
* **ஒவ்வொரு symbol-க்கும் தனித்தனியாக:** ஒவ்வொரு symbol-க்கும் தனித்தனியாக subscribe/unsubscribe செய்யவும்.
* **வகை enum:** `MrpcMqlBookInfo`-இல் 0 மற்றும் 2 ஆகியவை SELL order-களையும், 1 மற்றும் 3 ஆகியவை BUY order-களையும் குறிக்கின்றன.
* **volume புலங்கள்:** `volume` (int64)-க்குப் பதிலாக `volume_real` (double)-ஐப் பயன்படுத்தவும்.
* **நிகழ்நேர data:** DOM நிகழ்நேரத்தில் புதுப்பிக்கப்படும்; கண்காணிக்க `market_book_get`-ஐ மீண்டும் மீண்டும் அழைக்கவும்.

---

## 🟢 குறைந்தபட்ச code துணுக்குகள்

```python
import asyncio
from MetaRpcMT5 import MT5Account

# DOM-க்கு subscribe செய்தல்
async def subscribe_dom():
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
        # EURUSD DOM-க்கு subscribe செய்யவும்
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[வெற்றி] EURUSD DOM-க்கு subscribe செய்யப்பட்டது")
        else:
            print(f"[தோல்வி] subscribe செய்ய முடியவில்லை")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

```python
# DOM data-ஐப் பெறுதல்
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
        # முதலில் subscribe செய்யவும்
        await account.market_book_add("EURUSD")

        # DOM snapshot-ஐப் பெறுதல்
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] EURUSD-இல் {len(dom_data.mql_book_infos)} நிலைகள் உள்ளன")

        for entry in dom_data.mql_book_infos[:5]:  # முதல் 5-ஐக் காட்டவும்
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<6} {entry.price:.5f} volume: {entry.volume_real:.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

```python
# DOM-இலிருந்து unsubscribe செய்தல்
async def unsubscribe_dom():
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
        # subscribe செய்யவும்
        await account.market_book_add("EURUSD")

        # பகுப்பாய்வு செய்யவும்...
        dom_data = await account.market_book_get("EURUSD")
        print(f"[பகுப்பாய்வு] {len(dom_data.mql_book_infos)} நிலைகள்")

        # முடித்ததும் unsubscribe செய்யவும்
        result = await account.market_book_release("EURUSD")

        if result.closed_successfully:
            print(f"[வெற்றி] DOM release செய்யப்பட்டது")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

```python
# DOM பணிச்சுற்றை முடித்தல்
async def dom_workflow():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbol = "EURUSD"

    try:
        # 1. DOM-க்கு subscribe செய்தல்
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[பிழை] {symbol}-க்கு subscribe செய்ய முடியவில்லை")
            return

        print(f"[1] {symbol} DOM-க்கு subscribe செய்யப்பட்டது")

        # 2. DOM-ஐ 10 விநாடிகள் கண்காணித்தல்
        print(f"[2] DOM-ஐக் கண்காணிக்கிறது...")

        for i in range(10):
            dom_data = await account.market_book_get(symbol)

            # liquidity-ஐக் கணக்கிடுதல்
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            print(f"  [{i+1}/10] நிலைகள்: {len(dom_data.mql_book_infos)}, "
                  f"BUY: {buy_volume:.2f}, SELL: {sell_volume:.2f}")

            await asyncio.sleep(1)

        # 3. unsubscribe செய்தல்
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[3] DOM வெற்றிகரமாக release செய்யப்பட்டது")

    finally:
        await account.channel.close()

asyncio.run(dom_workflow())
```

```python
# Bid/Ask Spread-ஐப் பகுப்பாய்வு செய்தல்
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

        # BUY மற்றும் SELL order-களைத் தனியாகப் பிரித்தல்
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[SPREAD] {symbol}")
            print(f"  சிறந்த Bid: {best_bid.price:.5f}")
            print(f"  சிறந்த Ask: {best_ask.price:.5f}")
            print(f"  விலை இடைவெளி: {spread_pips:.1f} pips")

        # cleanup செய்தல்
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

```python
# பல symbol-களைக் கண்காணித்தல்
async def monitor_multiple_symbols():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    try:
        # எல்லா symbol-களுக்கும் subscribe செய்யவும்
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"[சந்தா தொடங்கியது] {symbol}")

        # அனைத்து symbol-களையும் கண்காணித்தல்
        print("\n[MONITORING] அனைத்து symbol-களின் DOM:")

        for _ in range(5):  # 5 முறை கண்காணிக்கவும்
            print("\n" + "="*50)

            for symbol in symbols:
                dom_data = await account.market_book_get(symbol)

                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"{symbol:<8} நிலைகள்: {len(dom_data.mql_book_infos):<4} "
                      f"BUY: {buy_volume:>8.2f}  SELL: {sell_volume:>8.2f}")

            await asyncio.sleep(2)

        # அனைத்து symbol-களிலிருந்தும் unsubscribe செய்தல்
        print("\n[RELEASING] அனைத்து subscription-களும்...")
        for symbol in symbols:
            await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

```python
# தானியங்கி cleanup-க்கான context manager
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """DOM subscription-ஐத் தானாக cleanup செய்யும் context manager"""
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Failed to subscribe to {symbol} DOM")
        yield
    finally:
        await account.market_book_release(symbol)

async def main():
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
        # வெளியேறும்போது DOM தானாக release செய்யப்படுகிறது
        async with dom_subscription(account, "EURUSD"):
            dom_data = await account.market_book_get("EURUSD")
            print(f"[DOM] {len(dom_data.mql_book_infos)} நிலைகள்")

    finally:
        await account.channel.close()

asyncio.run(main())
```

```python
# முக்கிய liquidity நிலைகளைக் கண்டறிதல்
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
        sorted_levels = sorted(dom_data.mql_book_infos,
                             key=lambda x: x.volume_real,
                             reverse=True)

        print(f"[KEY LEVELS] {symbol} - அதிக volume கொண்ட முதல் 5 நிலைகள்:\n")

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i}. {entry_type:<6} {entry.price:.5f} - {entry.volume_real:.2f} lot-கள்")

        # cleanup செய்தல்
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

---

## 📚 மேலும் பார்க்க

* **Symbols:** [symbol_select](../2.%20Symbol_Information/symbol_select.md) - subscribe செய்வதற்கு முன் symbol-ஐ Market Watch-இல் சேர்த்தல்
* **Prices:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - தற்போதைய tick விலைகளைப் பெறுதல்
* **Streaming:** [on_symbol_tick](../6.%20Streaming_Methods/on_symbol_tick.md) - நிகழ்நேர tick stream-ஐப் பெறுதல்

# சந்தை ஆழம்-க்கு subscribe செய்தல் (DOM)

> ஒரு வர்த்தகக் குறியீட்டின் சந்தை ஆழத் தரவு (DOM) புதுப்பிப்புகளுக்குச் சந்தா அமைக்கலாம்.

**API தகவல்:**

* **Python API:** `MT5Account.market_book_add(...)` (`package/MetaRpcMT5/mt5_account.py`-இல் வரையறுக்கப்பட்டுள்ளது)
* **gRPC சேவை:** `mt5_term_api.MarketInfo`
* **Proto வரையறை:** `MarketBookAdd` (`mt5-term-api-market-info.proto`-இல் வரையறுக்கப்பட்டுள்ளது)
* **இந்த method-இல் enum-கள்:** 0 enum (எளிய boolean முடிவு)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `MarketBookAdd(MarketBookAddRequest) -> MarketBookAddReply`
* **Low-level client (தானாக உருவாக்கப்பட்டது):** `MarketInfoStub.MarketBookAdd(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_add(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookAddData:
        """
        ஒரு symbol-க்கான DOM-ஐத் திறந்து அதன் updates-க்கு subscribe செய்கிறது.

        திருப்பும் மதிப்பு:
            MarketBookAddData: Subscription முடிவு.
        """
```

**Request message:**

```protobuf
MarketBookAddRequest {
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

Returns `MarketBookAddData` object.

**MarketBookAddData புலங்கள்:**

| புலம்                   | வகை   | விளக்கம்                                |
| ---------------------- | ------ | ------------------------------------ |
| `opened_successfully`  | `bool` | subscribe வெற்றிகரமாக நடந்தால் True  |

---

## 💬 சுருக்கமாக

* **இது என்ன?** ஒரு வர்த்தகக் குறியீட்டின் Level 2 சந்தை ஆழத் தரவுக்குச் சந்தா அமைக்கிறது.
* **எதற்கு?** DOM data-ஐப் பெற `market_book_get`-ஐ அழைப்பதற்கு முன் இது தேவை.
* **ஒருமுறை subscribe செய்தால் போதும்.** ஒவ்வொரு symbol-க்கும் ஒருமுறை அழைத்த பிறகு, data பெற `market_book_get`-ஐப் பயன்படுத்தவும்.

---

## 🎯 நோக்கம்

இந்த method மூலம்:

* சந்தை ஆழம் (DOM) புதுப்பிப்புகளைப் பெற subscribe செய்தல்
* ஒரு symbol-க்கான Level 2 data அணுகலைச் செயல்படுத்துதல்
* order book பகுப்பாய்வுக்குத் தயாராகுதல்
* Bid/Ask liquidity நிலைகளைக் கண்காணித்தல்
* market microstructure-ஐப் பகுப்பாய்வு செய்தல்

---

## 📚 வழிகாட்டி

ஒவ்வொரு வரியும் எடுத்துக்காட்டுகளுடன் விளக்கப்பட்டுள்ள வழிகாட்டியைப் பார்க்கவும்:
**[market_book_add - செயல்படும் விதம்](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)**

---

## 🧩 குறிப்புகள் மற்றும் ஆலோசனைகள்

* **தானாக மீண்டும் இணைதல்:** தற்காலிக gRPC பிழை ஏற்பட்டால், `MT5Account` செயல்முறைகள் `execute_with_reconnect` மூலம் தானாக மீண்டும் இணைக்க முயலும்.
* **முன்கூட்டியே subscribe செய்ய வேண்டும்:** `market_book_get`-ஐ அழைப்பதற்கு முன் இந்த method-ஐ அழைக்கவும்.
* **symbol தேர்ந்தெடுக்கப்பட்டிருக்க வேண்டும்:** subscribe செய்வதற்கு முன் symbol Market Watch-இல் இருப்பதை உறுதிசெய்யவும்.
* **broker ஆதரவு:** எல்லா broker-களும் DOM data வழங்குவதில்லை.
* **resource cleanup:** முடித்ததும் unsubscribe செய்ய `market_book_release`-ஐ அழைக்கவும்.
* **ஒரு subscription போதும்:** ஒவ்வொரு symbol-க்கும் ஒருமுறை மட்டுமே subscribe செய்ய வேண்டும்.
* **வெற்றியைச் சரிபார்க்கவும்:** `opened_successfully == True` என்பதை எப்போதும் உறுதிப்படுத்தவும்.

---

## 🔗 பயன்பாட்டு எடுத்துக்காட்டுகள்

### 1) EURUSD DOM-க்கு subscribe செய்தல்

```python
import asyncio
from MetaRpcMT5 import MT5Account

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
        # DOM-க்கு subscribe செய்தல்
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[வெற்றி] EURUSD DOM-க்கு subscribe செய்யப்பட்டது")
        else:
            print(f"[தோல்வி] DOM-க்கு subscribe செய்ய முடியவில்லை")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

### 2) subscribe செய்து சரிபார்த்தல்

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_and_verify():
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

        # முதலில் symbol Market Watch-இல் தேர்ந்தெடுக்கப்பட்டுள்ளதா என உறுதிப்படுத்தவும்
        await account.symbol_select(symbol=symbol, select=True)
        print(f"[1] {symbol} symbol Market Watch-இல் தேர்ந்தெடுக்கப்பட்டது")

        # இப்போது DOM-க்கு subscribe செய்யவும்
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[2] {symbol} DOM-க்கு வெற்றிகரமாக subscribe செய்யப்பட்டது")

            # DOM data-ஐப் பெற்று சரிபார்க்கவும்
            dom_data = await account.market_book_get(symbol)
            print(f"[3] DOM-இல் {len(dom_data.mql_book_infos)} நிலைகள் உள்ளன")
        else:
            print(f"[2] DOM-க்கு subscribe செய்ய முடியவில்லை")

    finally:
        await account.channel.close()

asyncio.run(subscribe_and_verify())
```

### 3) பல symbol-களுக்கு subscribe செய்தல்

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_multiple():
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
        for symbol in symbols:
            result = await account.market_book_add(symbol)

            if result.opened_successfully:
                print(f"[OK] {symbol} - DOM-க்கு subscribe செய்யப்பட்டது")
            else:
                print(f"[தோல்வி] {symbol} - subscribe செய்ய முடியவில்லை")

    finally:
        await account.channel.close()

asyncio.run(subscribe_multiple())
```

### 4) error-handling உடன் subscribe செய்தல்

```python
import asyncio
from MetaRpcMT5 import MT5Account, ApiExceptionMT5

async def subscribe_with_error_handling():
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
        # DOM-க்கு subscribe செய்தல்
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[வெற்றி] {symbol} DOM-க்கு subscribe செய்யப்பட்டது")
            return True
        else:
            print(f"[எச்சரிக்கை] subscription தோல்வியடைந்தது")
            return False

    except ApiExceptionMT5 as e:
        print(f"[API ERROR] {e}")
        return False

    except Exception as e:
        print(f"[பிழை] எதிர்பாராத பிழை: {e}")
        return False

    finally:
        await account.channel.close()

asyncio.run(subscribe_with_error_handling())
```

### 5) broker DOM-ஐ ஆதரிக்கிறதா எனச் சரிபார்த்தல்

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def check_dom_support():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    test_symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

    try:
        print("symbol-களுக்கான DOM ஆதரவைச் சரிபார்க்கிறது:\n")
        print(f"{'Symbol':<10} {'DOM Support':<15}")
        print("-" * 30)

        for symbol in test_symbols:
            try:
                result = await account.market_book_add(symbol)

                if result.opened_successfully:
                    # DOM data-ஐப் பெற முயற்சிக்கவும்
                    dom_data = await account.market_book_get(symbol)

                    if len(dom_data.mql_book_infos) > 0:
                        print(f"{symbol:<10} {'YES ('+str(len(dom_data.mql_book_infos))+' levels)':<15}")
                    else:
                        print(f"{symbol:<10} {'NO DATA':<15}")

                    # resource-களை விடுவித்தல்
                    await account.market_book_release(symbol)
                else:
                    print(f"{symbol:<10} {'NOT SUPPORTED':<15}")

            except Exception as e:
                print(f"{symbol:<10} {'ERROR':<15}")

    finally:
        await account.channel.close()

asyncio.run(check_dom_support())
```

### 6) DOM-க்கு subscribe செய்து கண்காணித்தல்

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """குறிப்பிட்ட காலத்திற்கு DOM-க்கு subscribe செய்து கண்காணித்தல்"""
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
        # DOM-க்கு subscribe செய்தல்
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[தோல்வி] {symbol} DOM-க்கு subscribe செய்ய முடியவில்லை")
            return

        print(f"[சந்தா தொடங்கியது] {symbol} DOM-ஐ {duration} விநாடிகள் கண்காணிக்கிறது\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            # தற்போதைய DOM நிலையைப் பெறுதல்
            dom_data = await account.market_book_get(symbol)

            # திரையைத் துடைத்தல்
            print("\033[2J\033[H")

            print(f"=== {symbol} சந்தை ஆழம் ===")
            print(f"மொத்த நிலைகள்: {len(dom_data.mql_book_infos)}\n")

            print(f"{'Type':<10} {'Price':<15} {'Volume':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:  # முதல் 10 levels-ஐக் காட்டவும்
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(f"{entry_type:<10} {book_entry.price:<15.5f} {book_entry.volume_real:<15.2f}")

            await asyncio.sleep(1)  # ஒவ்வொரு வினாடியும் புதுப்பிக்கவும்

        # முடித்ததும் unsubscribe செய்யவும்
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] {symbol} DOM கண்காணிப்பு நிறுத்தப்பட்டது")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 📚 மேலும் பார்க்க

* [MarketBookGet](./market_book_get.md) - தற்போதைய DOM data-ஐப் பெறுதல்
* [MarketBookRelease](./market_book_release.md) - DOM-இலிருந்து unsubscribe செய்தல்
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - Market Watch-இல் symbol-ஐச் சேர்த்தல்

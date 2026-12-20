# சந்தை ஆழம்-இலிருந்து unsubscribe செய்தல்

> ஒரு வர்த்தகக் குறியீட்டின் சந்தை ஆழத் தரவு (DOM) புதுப்பிப்புகளுக்கான சந்தாவை நிறுத்தலாம்.

**API தகவல்:**

* **Python API:** `MT5Account.market_book_release(...)` (`package/MetaRpcMT5/mt5_account.py`-இல் வரையறுக்கப்பட்டுள்ளது)
* **gRPC சேவை:** `mt5_term_api.MarketInfo`
* **Proto வரையறை:** `MarketBookRelease` (`mt5-term-api-market-info.proto`-இல் வரையறுக்கப்பட்டுள்ளது)
* **இந்த method-இல் enum-கள்:** 0 enum (எளிய boolean முடிவு)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `MarketBookRelease(MarketBookReleaseRequest) -> MarketBookReleaseReply`
* **Low-level client (தானாக உருவாக்கப்பட்டது):** `MarketInfoStub.MarketBookRelease(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_release(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookReleaseData:
        """
        ஒரு symbol-க்கான DOM-ஐ மூடி updates-இலிருந்து unsubscribe செய்கிறது.

        திருப்பும் மதிப்பு:
            MarketBookReleaseData: Unsubscription முடிவு.
        """
```

**Request message:**

```protobuf
MarketBookReleaseRequest {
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

Returns `MarketBookReleaseData` object.

**MarketBookReleaseData புலங்கள்:**

| புலம்                   | வகை   | விளக்கம்                                |
| ---------------------- | ------ | ------------------------------------ |
| `closed_successfully`  | `bool` | unsubscribe வெற்றிகரமாக நடந்தால் True|

---

## 💬 சுருக்கமாக

* **இது என்ன?** ஒரு வர்த்தகக் குறியீட்டின் Level 2 சந்தை ஆழத் தரவுக்கான சந்தாவை நிறுத்துகிறது.
* **எதற்கு?** DOM புதுப்பிப்புகள் தேவையில்லாதபோது resource-களை விடுவித்து அவற்றைப் பெறுவதை நிறுத்த.
* **சிறந்த நடைமுறை.** DOM கண்காணிப்பை முடித்ததும் resource-களை விடுவிக்க இதை எப்போதும் அழைக்கவும்.

---

## 🎯 நோக்கம்

இந்த method மூலம்:

* DOM புதுப்பிப்புகளிலிருந்து unsubscribe செய்தல்
* system resource-களை விடுவித்தல்
* DOM பகுப்பாய்வு முடிந்ததும் cleanup செய்தல்
* சந்தை ஆழம் கண்காணிப்பை நிறுத்துதல்
* subscription lifecycle-ஐ நிர்வகித்தல்
* bandwidth பயன்பாட்டைக் குறைத்தல்

---

## 📚 வழிகாட்டி

ஒவ்வொரு வரியும் எடுத்துக்காட்டுகளுடன் விளக்கப்பட்டுள்ள வழிகாட்டியைப் பார்க்கவும்:
**[MarketBookRelease - செயல்படும் விதம்](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)**

---

## 🧩 குறிப்புகள் மற்றும் ஆலோசனைகள்

* **தானாக மீண்டும் இணைதல்:** தற்காலிக gRPC பிழை ஏற்பட்டால், `MT5Account` செயல்முறைகள் `execute_with_reconnect` மூலம் தானாக மீண்டும் இணைக்க முயலும்.
* **resource cleanup:** DOM கண்காணிப்பை முடித்ததும் இதை எப்போதும் அழைக்கவும்.
* **subscribe செய்யாவிட்டாலும் error இல்லை:** தற்போது subscribe செய்யப்படவில்லை என்றாலும் பாதுகாப்பாக அழைக்கலாம்.
* **ஒவ்வொரு symbol-க்கும் தனித்தனியாக:** ஒவ்வொரு symbol-ஐயும் தனித்தனியாக release செய்ய வேண்டும்.
* **add உடன் இணை:** ஒவ்வொரு `market_book_add`-க்கும் இணையாக `market_book_release` இருக்க வேண்டும்.
* **session cleanup:** `release` செய்யும் வரை அல்லது session முடியும் வரை subscription-கள் செயலில் இருக்கும்.
* **வெற்றியைச் சரிபார்க்கவும்:** `closed_successfully == True` என்பதை எப்போதும் உறுதிப்படுத்தவும்.

---

## 🔗 பயன்பாட்டு எடுத்துக்காட்டுகள்

### 1) அடிப்படை unsubscribe

```python
import asyncio
from MetaRpcMT5 import MT5Account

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
        symbol = "EURUSD"

        # DOM-க்கு subscribe செய்தல்
        add_result = await account.market_book_add(symbol)
        if add_result.opened_successfully:
            print(f"[சந்தா தொடங்கியது] {symbol} DOM")

        # பகுப்பாய்வு செய்யவும்...
        dom_data = await account.market_book_get(symbol)
        print(f"[பகுப்பாய்வு] {len(dom_data.mql_book_infos)} DOM levels")

        # முடித்ததும் unsubscribe செய்யவும்
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[UNSUBSCRIBED] {symbol} DOM released")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

### 2) context manager முறை

```python
import asyncio
from MetaRpcMT5 import MT5Account
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """DOM subscription-ஐத் தானாக cleanup செய்யும் context manager"""
    try:
        # subscribe செய்யவும்
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Failed to subscribe to {symbol} DOM")

        print(f"[சந்தா தொடங்கியது] {symbol} DOM")
        yield
    finally:
        # வெளியேறும் போது எப்போதும் release செய்யவும்
        await account.market_book_release(symbol)
        print(f"[RELEASED] {symbol} DOM")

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
        async with dom_subscription(account, "EURUSD"):
            # இங்கு DOM செயல்பாட்டில் உள்ளது
            dom_data = await account.market_book_get("EURUSD")
            print(f"[பகுப்பாய்வு] {len(dom_data.mql_book_infos)} DOM நிலைகள்")
        # இங்கு DOM தானாக release செய்யப்படுகிறது

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 3) பல symbol-களை release செய்தல்

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def release_multiple_symbols():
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
        # பல symbol-களுக்கு subscribe செய்யவும்
        print("[SUBSCRIBING] பல symbol-களுக்கு...")
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"  [OK] {symbol}-க்கு subscribe செய்யப்பட்டது")

        # பகுப்பாய்வு செய்யவும்...
        await asyncio.sleep(5)

        # அனைத்து symbol-களையும் release செய்யவும்
        print("\n[RELEASING] அனைத்து subscription-களும்...")
        for symbol in symbols:
            result = await account.market_book_release(symbol)
            if result.closed_successfully:
                print(f"  [OK] {symbol} release செய்யப்பட்டது")

    finally:
        await account.channel.close()

asyncio.run(release_multiple_symbols())
```

### 4) error-handling மற்றும் cleanup

```python
import asyncio
from MetaRpcMT5 import MT5Account, ApiExceptionMT5

async def safe_dom_usage():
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
    subscribed = False

    try:
        # subscribe செய்யவும்
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[பிழை] {symbol}-க்கு subscribe செய்ய முடியவில்லை")
            return

        subscribed = True
        print(f"[சந்தா தொடங்கியது] {symbol} DOM")

        # பகுப்பாய்வு செய்யவும்
        dom_data = await account.market_book_get(symbol)
        print(f"[பகுப்பாய்வு] {len(dom_data.mql_book_infos)} நிலைகள்")

    except ApiExceptionMT5 as e:
        print(f"[API ERROR] {e}")

    except Exception as e:
        print(f"[பிழை] எதிர்பாராத பிழை: {e}")

    finally:
        # subscribe செய்திருந்தால் resource-களை எப்போதும் விடுவிக்கவும்
        if subscribed:
            try:
                release_result = await account.market_book_release(symbol)
                if release_result.closed_successfully:
                    print(f"[CLEANUP] {symbol} DOM வெற்றிகரமாக release செய்யப்பட்டது")
                else:
                    print(f"[எச்சரிக்கை] {symbol} DOM-ஐ release செய்ய முடியவில்லை")
            except Exception as e:
                print(f"[CLEANUP ERROR] {e}")

        await account.channel.close()

asyncio.run(safe_dom_usage())
```

### 5) subscription manager class-ஐ உருவாக்குதல்

```python
import asyncio
from MetaRpcMT5 import MT5Account

class DOMSubscriptionManager:
    def __init__(self, account):
        self.account = account
        self.active_subscriptions = set()

    async def subscribe(self, symbol: str):
        """tracking உடன் DOM-க்கு subscribe செய்தல்"""
        result = await self.account.market_book_add(symbol)

        if result.opened_successfully:
            self.active_subscriptions.add(symbol)
            print(f"[சந்தா தொடங்கியது] {symbol} (மொத்தம்: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[தோல்வி] {symbol}-க்கு subscribe செய்ய முடியவில்லை")
            return False

    async def unsubscribe(self, symbol: str):
        """DOM-இலிருந்து unsubscribe செய்தல்"""
        if symbol not in self.active_subscriptions:
            print(f"[எச்சரிக்கை] {symbol} செயல்படும் subscription-களில் இல்லை")
            return False

        result = await self.account.market_book_release(symbol)

        if result.closed_successfully:
            self.active_subscriptions.remove(symbol)
            print(f"[UNSUBSCRIBED] {symbol} (மீதமுள்ளது: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[தோல்வி] {symbol}-இலிருந்து unsubscribe செய்ய முடியவில்லை")
            return False

    async def release_all(self):
        """செயல்பாட்டிலுள்ள அனைத்து subscription-களையும் release செய்தல்"""
        print(f"[RELEASING] {len(self.active_subscriptions)} subscription-களையும் release செய்கிறது...")

        for symbol in list(self.active_subscriptions):
            await self.unsubscribe(symbol)

        print(f"[DONE] அனைத்து subscription-களும் release செய்யப்பட்டன")

    def list_active(self):
        """செயல்பாட்டிலுள்ள அனைத்து subscription-களையும் பட்டியலிடுதல்"""
        return list(self.active_subscriptions)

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

    manager = DOMSubscriptionManager(account)

    try:
        # பல symbol-களுக்கு subscribe செய்யவும்
        await manager.subscribe("EURUSD")
        await manager.subscribe("GBPUSD")
        await manager.subscribe("USDJPY")

        print(f"\n[ACTIVE] Subscription-கள்: {manager.list_active()}")

        # பகுப்பாய்வு செய்யவும்...
        await asyncio.sleep(5)

        # குறிப்பிட்ட symbol-ஐ release செய்தல்
        await manager.unsubscribe("GBPUSD")

        # மீதமுள்ள அனைத்தையும் release செய்தல்
        await manager.release_all()

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 6) தற்காலிக DOM snapshot helper

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def get_dom_snapshot(account, symbol: str):
    """
    DOM snapshot-ஐ விரைவாகப் பெற்று தானாக cleanup செய்யும் helper function.
    Subscribe -> data பெறுதல் -> Release
    """
    try:
        # subscribe செய்யவும்
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[பிழை] {symbol}-க்கு subscribe செய்ய முடியவில்லை")
            return None

        # DOM data-ஐப் பெறுதல்
        dom_data = await account.market_book_get(symbol)

        return dom_data

    finally:
        # எப்போதும் release செய்யவும்
        try:
            await account.market_book_release(symbol)
        except Exception as e:
            print(f"[எச்சரிக்கை] cleanup பிழை: {e}")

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
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]

        for symbol in symbols:
            print(f"\n[SNAPSHOT] பெறுகிறது: {symbol} DOM...")

            dom_data = await get_dom_snapshot(account, symbol)

            if dom_data:
                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"  நிலைகள்: {len(dom_data.mql_book_infos)}")
                print(f"  BUY volume: {buy_volume:.2f} lot-கள்")
                print(f"  SELL volume: {sell_volume:.2f} lot-கள்")

            await asyncio.sleep(1)  # Snapshots இடையே சிறிது நேரம் காத்திருக்கவும்

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 மேலும் பார்க்க

* [MarketBookAdd](./market_book_add.md) - DOM புதுப்பிப்புகளுக்கு subscribe செய்தல்
* [MarketBookGet](./market_book_get.md) - DOM data-ஐப் பெறுதல்
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - Market Watch symbol-களை நிர்வகித்தல்

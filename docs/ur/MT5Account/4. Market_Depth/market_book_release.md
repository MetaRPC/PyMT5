# مارکیٹ ڈیپتھ سے ان سبسکرائب کریں۔

> **درخواست:** ایک سمبل کے لیے مارکیٹ کی گہرائی (آرڈر بک) اپ ڈیٹس سے ان سبسکرائب کریں۔

**API کی معلومات:**

* **کم سطح کا API:** `MT5Account.market_book_release(...)` (`package/MetaRpcMT5/mt5_account.py` میں بیان کیا گیا ہے)
* **gRPC سروس:** `mt5_term_api.MarketInfo`
* **Proto تعریف:** `مارکیٹ بک ریلیز` (`mt5-term-api-market-info.proto` میں بیان کردہ)
* **اس میتھڈ میں Enums:** 0 enums (سادہ بولین نتیجہ)

### RPC

* **سروس:** `mt5_term_api.MarketInfo`
* **میتھڈ:** `MarketBookRelease(MarketBookReleaseRequest) -> MarketBookReleaseReply`
* **کم سطح کا کلائنٹ (جنریٹڈ):** `MarketInfoStub.MarketBookRelease(request, metadata)`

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
        Closes the Depth of Market (DOM) for a symbol and unsubscribes from updates.

        Returns:
            MarketBookReleaseData: Unsubscription result.
        """


```

**درخواست کا پیغام:**

```protobuf
MarketBookReleaseRequest {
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

'MarketBookReleaseData' آبجیکٹ لوٹاتا ہے۔

**مارکیٹ بک ریلیز ڈیٹا فیلڈز:**

| Field | Type | Description |
| ---------------------- | ------ | -------------------------------------------------- |
| 'کامیابی سے_بند' | 'بول' | سچ ہے اگر ان سبسکرپشن کامیاب رہی

---

## 💬 اہم نکات

* **یہ کیا ہے۔** سمبل کے لیے لیول 2 مارکیٹ ڈیٹا (آرڈر بک) سے ان سبسکرائب کرتا ہے۔
* **آپ کو کیوں چاہیے.** وسائل کو صاف کریں اور جب مزید ضرورت نہ ہو تو DOM اپ ڈیٹس وصول کرنا بند کریں۔
* **بہترین عمل۔** جب DOM کی نگرانی مکمل ہو جائے تو ہمیشہ مفت وسائل پر کال کریں۔

---

## 🎯 مقصد

اسے استعمال کریں:

* DOM اپ ڈیٹس سے ان سبسکرائب کریں۔
* مفت سسٹم کے وسائل
* DOM تجزیہ کے بعد صاف کریں۔
* مارکیٹ کی گہرائی کی نگرانی بند کریں۔
* سبسکرپشن لائف سائیکل کا نظم کریں۔
* بینڈوتھ کے استعمال کو کم کریں۔

---

## 📚 ٹیوٹوریل

مثالوں کے ساتھ تفصیلی وضاحت کے لیے دیکھیں:
**[مارکیٹ بک ریلیز - یہ کیسے کام کرتا ہے](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)**

---

## 🧩 نوٹس اور ٹپس

* **خودکار دوبارہ کنکشن:** تمام `MT5Account` طریقوں میں `execute_with_reconnect` کے ذریعے خودکار دوبارہ کنکشن کے ساتھ عارضی gRPC غلطیوں کے خلاف بلٹ ان تحفظ ہے۔
* **وسائل کی صفائی:** DOM مانیٹرنگ کے ساتھ مکمل ہونے پر اسے ہمیشہ کال کریں۔
* **سبسکرائب نہ ہونے پر کوئی غلطی نہیں:** کال کرنا محفوظ ہے چاہے فی الحال سبسکرائب نہ کیا ہو۔
* **فی سمبل کی بنیاد:** ہر سمبل کو الگ الگ جاری کیا جانا چاہیے۔
* **اضافہ کے ساتھ جوڑا:** ہر `market_book_add` میں ایک مماثل `market_book_release` ہونا چاہیے۔
* **سیشن کلین اپ:** سبسکرپشنز اس وقت تک برقرار رہتی ہیں جب تک کہ واضح طور پر جاری نہ ہو یا سیشن ختم نہ ہو۔
* **کامیابی کو چیک کریں:** ہمیشہ `closed_successfully == True` کی تصدیق کریں۔

---

## 🔗 استعمال کی مثالیں۔

### 1) بنیادی رکنیت ختم کریں.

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

        # Subscribe to DOM
        add_result = await account.market_book_add(symbol)
        if add_result.opened_successfully:
            print(f"[SUBSCRIBED] {symbol} DOM")

        # Do some analysis...
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} DOM levels")

        # Unsubscribe when done
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[UNSUBSCRIBED] {symbol} DOM released")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())

```

### 2) سیاق و سباق مینیجر پیٹرن```python
import asyncio
from MetaRpcMT5 import MT5Account
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """Context manager for automatic DOM subscription cleanup"""
    try:
        # Subscribe
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Failed to subscribe to {symbol} DOM")

        print(f"[SUBSCRIBED] {symbol} DOM")
        yield
    finally:
        # Always release on exit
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
            # DOM is active here
            dom_data = await account.market_book_get("EURUSD")
            print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} DOM levels")
        # DOM automatically released here

    finally:
        await account.channel.close()

asyncio.run(main())

```

### 3) متعدد سمبلیں جاری کریں.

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
        # Subscribe to multiple symbols
        print("[SUBSCRIBING] To multiple symbols...")
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"  [OK] {symbol} subscribed")

        # Do analysis...
        await asyncio.sleep(5)

        # Release all symbols
        print("\n[RELEASING] All subscriptions...")
        for symbol in symbols:
            result = await account.market_book_release(symbol)
            if result.closed_successfully:
                print(f"  [OK] {symbol} released")

    finally:
        await account.channel.close()

asyncio.run(release_multiple_symbols())

```

### 4) ہینڈلنگ اور صفائی کی خرابی.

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
        # Subscribe
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] Failed to subscribe to {symbol}")
            return

        subscribed = True
        print(f"[SUBSCRIBED] {symbol} DOM")

        # Perform analysis
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} levels")

    except ApiExceptionMT5 as e:
        print(f"[API ERROR] {e}")

    except Exception as e:
        print(f"[ERROR] Unexpected error: {e}")

    finally:
        # Always clean up if subscribed
        if subscribed:
            try:
                release_result = await account.market_book_release(symbol)
                if release_result.closed_successfully:
                    print(f"[CLEANUP] {symbol} DOM released successfully")
                else:
                    print(f"[WARNING] Failed to release {symbol} DOM")
            except Exception as e:
                print(f"[CLEANUP ERROR] {e}")

        await account.channel.close()

asyncio.run(safe_dom_usage())

```

### 5) سبسکرپشن مینیجر کلاس```python
import asyncio
from MetaRpcMT5 import MT5Account

class DOMSubscriptionManager:
    def __init__(self, account):
        self.account = account
        self.active_subscriptions = set()

    async def subscribe(self, symbol: str):
        """Subscribe to DOM with tracking"""
        result = await self.account.market_book_add(symbol)

        if result.opened_successfully:
            self.active_subscriptions.add(symbol)
            print(f"[SUBSCRIBED] {symbol} (Total: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[FAILED] Could not subscribe to {symbol}")
            return False

    async def unsubscribe(self, symbol: str):
        """Unsubscribe from DOM"""
        if symbol not in self.active_subscriptions:
            print(f"[WARNING] {symbol} not in active subscriptions")
            return False

        result = await self.account.market_book_release(symbol)

        if result.closed_successfully:
            self.active_subscriptions.remove(symbol)
            print(f"[UNSUBSCRIBED] {symbol} (Remaining: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[FAILED] Could not unsubscribe from {symbol}")
            return False

    async def release_all(self):
        """Release all active subscriptions"""
        print(f"[RELEASING] All {len(self.active_subscriptions)} subscriptions...")

        for symbol in list(self.active_subscriptions):
            await self.unsubscribe(symbol)

        print(f"[DONE] All subscriptions released")

    def list_active(self):
        """List all active subscriptions"""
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
        # Subscribe to multiple symbols
        await manager.subscribe("EURUSD")
        await manager.subscribe("GBPUSD")
        await manager.subscribe("USDJPY")

        print(f"\n[ACTIVE] Subscriptions: {manager.list_active()}")

        # Do analysis...
        await asyncio.sleep(5)

        # Release specific symbol
        await manager.unsubscribe("GBPUSD")

        # Release all remaining
        await manager.release_all()

    finally:
        await account.channel.close()

asyncio.run(main())

```

### 6) عارضی DOM سنیپ شاٹ مددگار```python
import asyncio
from MetaRpcMT5 import MT5Account

async def get_dom_snapshot(account, symbol: str):
    """
    Helper function to get a quick DOM snapshot with automatic cleanup.
    Subscribe -> Get data -> Release
    """
    try:
        # Subscribe
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] Failed to subscribe to {symbol}")
            return None

        # Get DOM data
        dom_data = await account.market_book_get(symbol)

        return dom_data

    finally:
        # Always release
        try:
            await account.market_book_release(symbol)
        except Exception as e:
            print(f"[WARNING] Cleanup error: {e}")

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
            print(f"\n[SNAPSHOT] Getting {symbol} DOM...")

            dom_data = await get_dom_snapshot(account, symbol)

            if dom_data:
                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"  Levels: {len(dom_data.mql_book_infos)}")
                print(f"  BUY volume: {buy_volume:.2f} lots")
                print(f"  SELL volume: {sell_volume:.2f} lots")

            await asyncio.sleep(1)  # Brief pause between snapshots

    finally:
        await account.channel.close()

asyncio.run(main())

```

---

## 📚 یہ بھی دیکھیں

* [MarketBookAdd](./market_book_add.md) - DOM اپ ڈیٹس کو سبسکرائب کریں
* [MarketBookGet](./market_book_get.md) - DOM ڈیٹا حاصل کریں
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - مارکیٹ واچ سمبلوں کا نظم کریں
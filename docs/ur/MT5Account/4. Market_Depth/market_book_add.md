# مارکیٹ ڈیپتھ (DOM) کو سبسکرائب کریں

> **درخواست:** سمبل کے لیے مارکیٹ کی گہرائی (آرڈر بک) اپ ڈیٹس کو سبسکرائب کریں۔

**API کی معلومات:**

* **کم سطح کا API:** `MT5Account.market_book_add(...)` (`package/MetaRpcMT5/mt5_account.py` میں بیان کیا گیا ہے)
* **gRPC سروس:** `mt5_term_api.MarketInfo`
* **Proto تعریف:** `MarketBookAdd` (`mt5-term-api-market-info.proto` میں بیان کیا گیا ہے)
* **اس میتھڈ میں Enums:** 0 enums (سادہ بولین نتیجہ)

### RPC

* **سروس:** `mt5_term_api.MarketInfo`
* **میتھڈ:** `MarketBookAdd(MarketBookAddRequest) -> MarketBookAddReply`
* **کم سطح کا کلائنٹ (جنریٹڈ):** `MarketInfoStub.MarketBookAdd(request, metadata)`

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
        Opens the Depth of Market (DOM) for a symbol and subscribes to updates.

        Returns:
            MarketBookAddData: Subscription result.
        """


```

**درخواست کا پیغام:**

```protobuf
MarketBookAddRequest {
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

'MarketBookAddData' آبجیکٹ لوٹاتا ہے۔

**MarketBookAddData فیلڈز:**

| Field | Type | Description |
| ---------------------- | ------ | -------------------------------------------------- |
| 'کامیابی سے_کھلا' | 'بول' | سچ ہے اگر سبسکرپشن کامیاب رہی |

---

## 💬 اہم نکات

* **یہ کیا ہے۔** سمبل کے لیے لیول 2 مارکیٹ ڈیٹا (آرڈر بک) کو سبسکرائب کرتا ہے۔
* **آپ کو کیوں چاہیے.** اس سے پہلے کہ آپ DOM ڈیٹا بازیافت کرنے کے لیے `market_book_get` کال کر سکیں درکار ہے۔
* **ایک بار سبسکرپشن۔** فی سمبل ایک بار کال کریں، پھر ڈیٹا حاصل کرنے کے لیے `market_book_get` استعمال کریں۔

---

## 🎯 مقصد

اسے استعمال کریں:

* مارکیٹ ڈیپتھ (DOM) اپ ڈیٹس کو سبسکرائب کریں۔
* سمبل کے لیے لیول 2 ڈیٹا تک رسائی کو فعال کریں۔
* آرڈر بک کے تجزیہ کی تیاری کریں۔
* بولی کی نگرانی کریں / لیکویڈیٹی لیول سے پوچھیں۔
* مارکیٹ مائیکرو اسٹرکچر کا تجزیہ کریں۔

---

## 📚 ٹیوٹوریل

مثالوں کے ساتھ تفصیلی وضاحت کے لیے دیکھیں:
**[market_book_add - یہ کیسے کام کرتا ہے](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)**

---

## 🧩 نوٹس اور ٹپس

* **خودکار دوبارہ کنکشن:** تمام `MT5Account` طریقوں میں `execute_with_reconnect` کے ذریعے خودکار دوبارہ کنکشن کے ساتھ عارضی gRPC غلطیوں کے خلاف بلٹ ان تحفظ ہے۔
* **سبسکرپشن درکار ہے:** اسے `market_book_get` سے پہلے کال کرنا چاہیے۔
* **سمبل کا انتخاب کرنا ضروری ہے:** سبسکرائب کرنے سے پہلے یقینی بنائیں کہ سمبل مارکیٹ واچ میں ہے۔
* **بروکر سپورٹ:** تمام بروکرز DOM ڈیٹا فراہم نہیں کرتے ہیں۔
* **وسائل کی صفائی:** رکنیت ختم کرنے کے لیے `market_book_release` پر کال کریں۔
* **ایک سبسکرپشن:** آپ کو فی سمبل صرف ایک بار سبسکرائب کرنے کی ضرورت ہے۔
* **کامیابی کو چیک کریں:** ہمیشہ `کھلے_کامیابی سے == سچ` کی تصدیق کریں۔

---

## 🔗 استعمال کی مثالیں۔

### 1) EURUSD کے لیے DOM کو سبسکرائب کریں.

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
        # Subscribe to DOM
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCCESS] Subscribed to EURUSD DOM")
        else:
            print(f"[FAILED] Could not subscribe to DOM")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())

```

### 2) سبسکرائب کریں اور تصدیق کریں.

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

        # First, ensure symbol is selected in Market Watch
        await account.symbol_select(symbol=symbol, select=True)
        print(f"[1] Symbol {symbol} selected in Market Watch")

        # Now subscribe to DOM
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[2] Successfully subscribed to {symbol} DOM")

            # Verify by getting DOM data
            dom_data = await account.market_book_get(symbol)
            print(f"[3] DOM has {len(dom_data.mql_book_infos)} levels")
        else:
            print(f"[2] Failed to subscribe to DOM")

    finally:
        await account.channel.close()

asyncio.run(subscribe_and_verify())

```

### 3) متعدد سمبلوں کو سبسکرائب کریں.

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
                print(f"[OK] {symbol} - DOM subscribed")
            else:
                print(f"[FAIL] {symbol} - Could not subscribe")

    finally:
        await account.channel.close()

asyncio.run(subscribe_multiple())

```

### 4) ایرر ہینڈلنگ کے ساتھ سبسکرائب کریں.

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
        # Subscribe to DOM
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[SUCCESS] Subscribed to {symbol} DOM")
            return True
        else:
            print(f"[WARNING] Subscription returned false")
            return False

    except ApiExceptionMT5 as e:
        print(f"[API ERROR] {e}")
        return False

    except Exception as e:
        print(f"[ERROR] Unexpected error: {e}")
        return False

    finally:
        await account.channel.close()

asyncio.run(subscribe_with_error_handling())

```

### 5) بروکر DOM سپورٹ چیک کریں.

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
        print("Checking DOM support for symbols:\n")
        print(f"{'Symbol':<10} {'DOM Support':<15}")
        print("-" * 30)

        for symbol in test_symbols:
            try:
                result = await account.market_book_add(symbol)

                if result.opened_successfully:
                    # Try to get DOM data
                    dom_data = await account.market_book_get(symbol)

                    if len(dom_data.mql_book_infos) > 0:
                        print(f"{symbol:<10} {'YES ('+str(len(dom_data.mql_book_infos))+' levels)':<15}")
                    else:
                        print(f"{symbol:<10} {'NO DATA':<15}")

                    # Clean up
                    await account.market_book_release(symbol)
                else:
                    print(f"{symbol:<10} {'NOT SUPPORTED':<15}")

            except Exception as e:
                print(f"{symbol:<10} {'ERROR':<15}")

    finally:
        await account.channel.close()

asyncio.run(check_dom_support())

```

### 6) سبسکرائب کریں اور DOM کی نگرانی کریں.

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """Subscribe and monitor DOM for specified duration"""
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
        # Subscribe to DOM
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] Could not subscribe to {symbol} DOM")
            return

        print(f"[SUBSCRIBED] Monitoring {symbol} DOM for {duration} seconds\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            # Get current DOM state
            dom_data = await account.market_book_get(symbol)

            # Clear screen
            print("\033[2J\033[H")

            print(f"=== {symbol} Market Depth ===")
            print(f"Total levels: {len(dom_data.mql_book_infos)}\n")

            print(f"{'Type':<10} {'Price':<15} {'Volume':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:  # Show first 10 levels
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(f"{entry_type:<10} {book_entry.price:<15.5f} {book_entry.volume_real:<15.2f}")

            await asyncio.sleep(1)  # Update every second

        # Unsubscribe when done
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] Stopped monitoring {symbol} DOM")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))

```

---

## 📚 یہ بھی دیکھیں

* [MarketBookGet](./market_book_get.md) - موجودہ DOM ڈیٹا حاصل کریں
* [MarketBookRelease](./market_book_release.md) - DOM سے ان سبسکرائب کریں
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - مارکیٹ واچ میں سمبل شامل کریں
## market_book_add / market_book_get / market_book_release — របៀបដំណើរការ

---

## 📌 ទិដ្ឋភាពទូទៅ

ឧទាហរណ៍នេះបង្ហាញ **វដ្តទាំងមូលនៃការធ្វើការជាមួយជម្រៅទីផ្សារ (DOM)**៖

1. ជាវ DOM សម្រាប់ symbol
2. យកស្ថានភាព order book ពេលនេះជាប្រចាំ
3. បង្ហាញកម្រិត order
4. បិទការជាវឱ្យត្រឹមត្រូវ

នៅទីនេះ DOM ប្រើជា **ស្ថានភាពទីផ្សារភ្លាមៗ** ដែលធ្វើបច្ចុប្បន្នភាពតាមពេល។ វិធីកម្រិតទាបជាប្រភពទិន្នន័យ និងប្រតិបត្តិការគ្រប់គ្រង។

---

## វិធីដែលប្រើ

ឧទាហរណ៍នេះប្រើវិធីកម្រិតទាបបី៖

```python
market_book_add(symbol)
market_book_get(symbol)
market_book_release(symbol)
```

តួនាទី៖

* `market_book_add` — បើក DOM ហើយចាប់ផ្តើមជាវ
* `market_book_get` — ត្រឡប់ស្ថានភាព order book ភ្លាមពេលនេះ
* `market_book_release` — បិទ DOM ហើយដោះធនធាន

---

## 🧩 ឧទាហរណ៍កូដ — ជាវ និងតាមដាន DOM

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
        # 1. Subscribe to DOM
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] Could not subscribe to {symbol} DOM")
            return

        print(f"[SUBSCRIBED] Monitoring {symbol} DOM for {duration} seconds\n")

        start_time = asyncio.get_event_loop().time()

        # 2. Periodically read DOM snapshot
        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            print("\033[2J\033[H")  # clear screen

            print(f"=== {symbol} Market Depth ===")
            print(f"Total levels: {len(dom_data.mql_book_infos)}\n")

            print(f"{'Type':<10} {'Price':<15} {'Volume':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(
                    f"{entry_type:<10} "
                    f"{book_entry.price:<15.5f} "
                    f"{book_entry.volume_real:<15.2f}"
                )

            await asyncio.sleep(1)

        # 3. Unsubscribe from DOM
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] Stopped monitoring {symbol} DOM")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 🟢 ការពន្យល់លម្អិត

---

### 1️⃣ ការជាវ DOM

```python
result = await account.market_book_add(symbol)
```

នៅជំហាននេះ៖

* terminal បើក order book សម្រាប់ symbol
* ម៉ាស៊ីនមេចាប់ផ្តើមរក្សាស្ថានភាព DOM
* ត្រឡប់ទង់ជោគជ័យនៃប្រតិបត្តិការ

បើគ្មានជំហាននេះ `market_book_get` មិនដំណើរការ។

---

### 2️⃣ រង្វិលតាមដាន

```python
while (asyncio.get_event_loop().time() - start_time) < duration:
```

រង្វិលនេះ៖

* ដំណើរការតាមរយៈពេលដែលបានកំណត់
* ស្នើស្ថានភាព DOM ពេលនេះជាប្រចាំ
* មិនរក្សាប្រវត្តិ — មានតែស្ថានភាពភ្លាមពេលនេះ

---

### 3️⃣ យកស្ថានភាព order book ពេលនេះ

```python
dom_data = await account.market_book_get(symbol)
```

វិធីនេះត្រឡប់៖

* បញ្ជីកម្រិត order
* កម្រិតនីមួយៗមានតម្លៃ បរិមាណ និងប្រភេទ

នេះជា **ស្ថានភាពភ្លាមនៃទីផ្សារនៅពេលនេះ**។

---

### 4️⃣ បង្ហាញកម្រិត

```python
for book_entry in dom_data.mql_book_infos[:10]:
```

កូដអ្នកប្រើ៖

* ជ្រើសចំនួនកម្រិតដែលត្រូវបង្ហាញ
* បកស្រាយប្រភេទ order (BUY / SELL)
* រៀបទម្រង់លទ្ធផល

API មិនធ្វើការបង្ហាញ។

---

### 5️⃣ បិទការជាវ

```python
await account.market_book_release(symbol)
```

សំខាន់៖

* ត្រូវបិទ DOM ឱ្យច្បាស់
* ជំហាននេះដោះធនធានលើម៉ាស៊ីនមេ និង terminal
* បើមិនបិទ ការជាវនៅតែសកម្ម

---

## តួនាទីនៃវិធីកម្រិតទាប

ចែកភារកិច្ចឱ្យច្បាស់៖

**`market_book_add`**៖

* បើក DOM
* ចាប់ផ្តើមជាវ

**`market_book_get`**៖

* ត្រឡប់ស្ថានភាព order book ពេលនេះ
* មិន stream ទិន្នន័យ

**`market_book_release`**៖

* បិទ DOM
* ដោះធនធាន

**កូដអ្នកប្រើ**៖

* កំណត់ថាសួរញឹកប៉ុណ្ណា
* រៀបទម្រង់ទិន្នន័យ
* សម្រេចថាតាមដានទីផ្សារយូរប៉ុនណា

---

## សង្ខេប

ឧទាហរណ៍នេះបង្ហាញលំនាំ DOM ស្តង់ដារ៖

> **ជាវ → យកស្ថានភាពជាប្រចាំ → ប្រើទិន្នន័យ → ឈប់ជាវឱ្យត្រឹមត្រូវ**

វិធីកម្រិតទាបគ្រប់គ្រងការចូលប្រើ DOM។ ការតាមដាន និងការប្រើទិន្នន័យទាំងអស់នៅខាងអ្នក។

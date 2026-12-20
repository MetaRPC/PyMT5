## on_symbol_tick — របៀបដំណើរការ

---

## 📌 ទិដ្ឋភាពទូទៅ

`on_symbol_tick()` ជាវិធី streaming កម្រិតទាប សម្រាប់ទទួល **ទិន្នន័យ tick ឆៅ ភ្លាមៗ** សម្រាប់ symbol មួយ ឬច្រើន។

វិធីនេះផ្តល់ tick ទីផ្សារនីមួយៗ (bid / ask) តែ **មិនគណនា និងមិនរក្សាស្ថានភាព**។ រង្វាស់ដែលបានមក វិភាគ និងការសម្រេចជួញដូរ សរសេរតែខាងអ្នកប្រើ។

ក្នុងឧទាហរណ៍នេះ stream tick ប្រើដើម្បី **ប្រមូលស្ថិតិ spread bid-ask** ក្នុងរយៈពេលកំណត់។

---

## ហត្ថលេខាវិធី

```python
async def on_symbol_tick(
    symbols: list[str],
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnSymbolTickData]
```

លក្ខណៈសំខាន់៖

* វិធី streaming async (`async for`)
* ត្រឡប់ stream បច្ចុប្បន្នភាព tick
* គ្មានយន្តការបញ្ឈប់ក្នុងខ្លួន
* អាយុកាលគ្រប់គ្រងពេញដោយអ្នកប្រើ

---

## 🧩 ឧទាហរណ៍កូដ — តាមដានស្ថិតិ spread bid-ask

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def track_spread_stats():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after(seconds: int):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        asyncio.create_task(stop_after(60))

        symbols = ["EURUSD", "GBPUSD"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread = tick.ask - tick.bid
            spreads[tick.symbol].append(spread)

        print("\n=== Spread Statistics ===")
        for symbol, values in spreads.items():
            avg_spread = sum(values) / len(values)
            print(f"\n{symbol}:")
            print(f"  Ticks received: {len(values)}")
            print(f"  Average spread: {avg_spread * 10000:.1f} pips")
            print(f"  Min spread: {min(values) * 10000:.1f} pips")
            print(f"  Max spread: {max(values) * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

---

## 🟢 ការពន្យល់លម្អិត

---

### 1️⃣ រៀបកន្លែងផ្ទុកទិន្នន័យ

```python
spreads = defaultdict(list)
```

បង្កើតរចនាសម្ព័ន្ធដើម្បីប្រមូលទិន្នន័យអ្នកប្រើ៖

* សោ — ឈ្មោះ symbol ជួញដូរ
* តម្លៃ — បញ្ជីតម្លៃ spread ដែលបានកត់

វិធី `on_symbol_tick()` **មិនបូករួម និងមិនរក្សាប្រវត្តិ** ដូច្នេះស្ថិតិទាំងអស់ប្រមូលដោយដៃ។

---

### 2️⃣ គ្រប់គ្រងអាយុកាល stream

```python
cancel_event = asyncio.Event()
```

stream គ្មានយន្តការបញ្ចប់ក្នុងខ្លួន។

អាយុកាល stream គ្រប់គ្រងពេញដោយអ្នកប្រើ តាម `cancellation_event`។

---

### 3️⃣ បញ្ចប់តាមកម្មវិធីកំណត់ពេល async

```python
async def stop_after(seconds: int):
    await asyncio.sleep(seconds)
    cancel_event.set()
```

អនុគមន៍ async ជំនួយ៖

* រត់ស្របជាមួយដំណើរការ tick
* រង់ចាំចន្លោះពេលដែលកំណត់
* បញ្ចប់ stream ឱ្យត្រឹមត្រូវ ដោយគ្មាន exception

---

### 4️⃣ ជាវ stream tick

```python
async for tick_data in account.on_symbol_tick(
    symbols=symbols,
    cancellation_event=cancel_event
):
```

នៅដំណាក់កាលនេះ៖

* បង្កើតការជាវសម្រាប់ symbol ដែលកំណត់
* server ចាប់ផ្តើមផ្ញើបច្ចុប្បន្នភាព tick
* រាល់ជុំរង្វិលជុំត្រូវនឹង tick ទីផ្សារមួយ

វិធីនេះត្រឡប់ **stream ព្រឹត្តិការណ៍** មិនមែនស្ថានភាពទីផ្សារ។

---

### 5️⃣ ដំណើរការ tick ខាងអ្នកប្រើ

```python
spread = tick.ask - tick.bid
spreads[tick.symbol].append(spread)
```

ទីនេះការសម្រេចទាំងអស់ត្រូវបានដំណើរការ៖

* គណនាតម្លៃដែលបានមក
* បូករួមទិន្នន័យ
* រៀបវិភាគ

ក្នុងដំណើរការនេះ API ដើរតួជាប្រភពទិន្នន័យសុទ្ធ។

---

### 6️⃣ បញ្ចប់ stream និងដំណើរការក្រោយ

បន្ទាប់ពី `cancel_event` ត្រូវបាន `set`៖

* stream ទិន្នន័យបញ្ចប់ត្រឹមត្រូវ
* កូដអ្នកប្រើបន្តទៅវិភាគ
* គណនាអ្វីដែលត្រូវ

---

### 7️⃣ ដំណើរការក្រោយ និងបង្ហាញស្ថិតិ

```python
print("\n=== Spread Statistics ===")
for symbol, values in spreads.items():
    avg_spread = sum(values) / len(values)
    print(f"\n{symbol}:")
    print(f"  Ticks received: {len(values)}")
    print(f"  Average spread: {avg_spread * 10000:.1f} pips")
    print(f"  Min spread: {min(values) * 10000:.1f} pips")
    print(f"  Max spread: {max(values) * 10000:.1f} pips")
```

នៅដំណាក់កាលនេះ stream បានចប់ហើយ ហើយកូដធ្វើការ **តែលើទិន្នន័យដែលប្រមូលទុក**។

ទីនេះធ្វើការដូចតទៅ៖

* ដើរតាម symbol ទាំងអស់ដែលបានទទួល tick
* វិភាគតម្លៃ spread ដែលប្រមូល
* គណនារង្វាស់ដែលបូករួម

---

#### ចំនួន tick ដែលទទួល

```python
len(values)
```

បង្ហាញ៖

* បានទទួលព្រឹត្តិការណ៍ទីផ្សារប៉ុន្មាន
* ភាពញឹកពិតនៃ stream
* វាយតម្លៃបរិមាណជួញដូរ symbol ដោយប្រយោល សម្រាប់រយៈពេលដែលជ្រើស

---

#### spread មធ្យម

```python
avg_spread = sum(values) / len(values)
```

តម្លៃមធ្យមគណនា **បន្ទាប់ពី stream ចប់**៖

* API មិនផ្តល់តម្លៃបូករួមរួច
* ការគណនាធ្វើនៅខាងអ្នកប្រើ
* រូបមន្តកែបានតាមតម្រូវការ

បំប្លែងទៅ pip៖

```python
avg_spread * 10000
```

— នេះជារបៀបគិតរបស់អ្នកប្រើ មិនមែនផ្នែកនៃ API។

---

#### spread អប្បបរមា និងអតិបរមា

```python
min(values)
max(values)
```

អនុញ្ញាតឱ្យ៖

* វាយតម្លៃចន្លោះប្រែប្រួល spread
* ចាប់តម្លៃខ្លាំង
* ប្រៀបធៀបឥរិយាបថ symbol ផ្សេងគ្នា

---

## គំរូទំនួលខុសត្រូវចុងក្រោយ

**`on_symbol_tick()`**៖

* ផ្តល់ព្រឹត្តិការណ៍ទីផ្សារឆៅ
* មិនអានទិន្នន័យ
* មិនគ្រប់គ្រងអាយុកាល
* មិនរក្សាប្រវត្តិ

**កូដអ្នកប្រើ**៖

* គ្រប់គ្រងការជាវ
* កំណត់រយៈពេលដំណើរការ
* គណនារង្វាស់
* សរសេរវិភាគ ឬយុទ្ធសាស្ត្រ

---

## សេចក្តីសង្ខេប

ឧទាហរណ៍នេះបង្ហាញលំនាំ streaming ទិន្នន័យឆៅ៖

**ជាវ → ទទួល tick ឆៅ → ប្រមូលទិន្នន័យ → គណនាស្ថិតិ**

ចំណុចសំខាន់៖

* `on_symbol_tick()` ផ្តល់ tick ទីផ្សារឆៅ (bid/ask) មិនមែនរង្វាស់ដែលគណនាបាន
* tick នីមួយៗជាព្រឹត្តិការណ៍ទីផ្សារ atomic
* កូដអ្នកប្រើទទួលខុសត្រូវ៖
  * រក្សាប្រវត្តិ tick
  * គណនាតម្លៃដែលបានមក (spread, មធ្យម, អប្បបរមា/អតិបរមា)
  * កំណត់អាយុកាល stream
  * ដំណើរការក្រោយលើទិន្នន័យដែលប្រមូល

API ដើរតួជាប្រភពទិន្នន័យសុទ្ធ ចំណែកវិភាគ ការបូករួម និងការអាន នៅទាំងស្រុងខាងអ្នកប្រើ។

## on_trade — របៀបដំណើរការ

---

## 📌 ទិដ្ឋភាពទូទៅ

`on_trade()` ជាវិធី streaming កម្រិតទាប សម្រាប់ជាវ **ព្រឹត្តិការណ៍ជួញដូរទាំងអស់របស់គណនី** ភ្លាមៗ។

វាផ្តល់ stream រួមនៃការប្រែប្រួលដែលទាក់ទងនឹង៖

* ទីតាំង
* order
* deal

វិធីនេះមិនបំបែកព្រឹត្តិការណ៍ទៅ stream ផ្សេងគ្នា និងមិនសម្រេចជំនួសអ្នក។ វាគ្រាន់តែ **កត់ការពិតថាស្ថានភាពជួញដូរបានប្រែ** ហើយទុកការអាន និងប្រតិកម្មទាំងស្រុងខាងអ្នកប្រើ។

ក្នុងឧទាហរណ៍នេះ `on_trade()` ប្រើជា **កម្មវិធីកត់កំណត់ហេតុជួញដូរទូទៅ** តាមដាន និងបង្ហាញព្រឹត្តិការណ៍ជួញដូរគ្រប់ប្រភេទ។

---

## ហត្ថលេខាវិធី

```python
async def on_trade(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeData]
```

លក្ខណៈសំខាន់៖

* វិធី streaming async (`async for`)
* ត្រឡប់ stream ព្រឹត្តិការណ៍ជួញដូរគណនី
* រួមទីតាំង, order និង deal
* គ្មាន timeout ក្នុងខ្លួន
* បញ្ឈប់បានតាម `cancellation_event` ឬការផ្អាកពីខាងក្រៅ

---

## 🧩 ឧទាហរណ៍កូដ — កម្មវិធីកត់ព្រឹត្តិការណ៍ជួញដូរ

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_trade_events():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    event_count = 0

    try:
        async for trade_data in account.on_trade():
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            event = trade_data.event_data

            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] NEW_POSITION | Index: {pos.index}")

            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] CLOSED_POSITION | Index: {pos.index}")

            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] UPDATED_POSITION | Index: {pos.index}")

            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] NEW_ORDER | Index: {order.index}")

            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] ORDER_STATE_CHANGE | Index: {order.index}")

            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] NEW_DEAL | Index: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- Total events logged: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nStopping logger. Total events: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

---

## 🟢 ការពន្យល់លម្អិត

---

### 1️⃣ ជាវព្រឹត្តិការណ៍ជួញដូរ

```python
async for trade_data in account.on_trade():
```

បង្កើតការជាវទៅ stream ការប្រែប្រួលជួញដូរ៖

* server ផ្ញើបច្ចុប្បន្នភាពនៅរាល់ព្រឹត្តិការណ៍ជួញដូរ
* stream ដំណើរការបន្ត
* រាល់ជុំគឺ **កញ្ចប់ការប្រែប្រួល** មិនមែនព្រឹត្តិការណ៍តែមួយ

---

### 2️⃣ ធុងព្រឹត្តិការណ៍ `event_data`

```python
event = trade_data.event_data
```

`event_data` មានបញ្ជីការប្រែប្រួល ដាក់ជាក្រុមតាមប្រភេទ៖

* `new_positions`
* `disappeared_positions`
* `updated_positions`
* `new_orders`
* `state_changed_orders`
* `new_history_deals`

បញ្ជីនីមួយៗអាចទទេ ឬមានធាតុច្រើន។

---

### 3️⃣ ដំណើរការព្រឹត្តិការណ៍ជាបញ្ជី

```python
for pos in event.new_positions:
```

បច្ចុប្បន្នភាពជួញដូរមួយអាចមាន **ព្រឹត្តិការណ៍ប្រភេទដូចគ្នាច្រើន**។

ដូច្នេះ៖

* ការដំណើរការធ្វើតាមរង្វិលជុំជានិច្ច
* មិនអាចសន្មតថាមានវត្ថុតែមួយក្នុងមួយបច្ចុប្បន្នភាព
* កូដទប់ទល់បានពេលជួញដូរកក

---

### 4️⃣ កត់ការពិតនៃព្រឹត្តិការណ៍

សម្រាប់ព្រឹត្តិការណ៍ដែលចាប់បាននីមួយៗ៖

* កត់ពេលក្នុងមូលដ្ឋាន
* បង្កើនរាប់ព្រឹត្តិការណ៍
* បង្ហាញប្រភេទព្រឹត្តិការណ៍ និង index

ឧទាហរណ៍កំណត់ហេតុ៖

```
[2026-02-05 12:01:22] NEW_POSITION | Index: 123456
```

---

### 5️⃣ រាប់ព្រឹត្តិការណ៍

```python
event_count += 1
```

រាប់ប្រើសម្រាប់៖

* តាមដានសកម្មភាព stream
* ស្ថិតិបំបាត់កំហុស
* បង្ហាញស្ថានភាពកម្មវិធីកត់កំណត់ហេតុតាមពេល

```python
if event_count % 10 == 0:
```

រៀងរាល់ 10 ព្រឹត្តិការណ៍ បង្ហាញសេចក្តីសង្ខេបកណ្តាល។

---

### 6️⃣ បញ្ចប់ stream

ក្នុងឧទាហរណ៍នេះ stream ត្រូវបានចាត់ទុកថាមិនចប់៖

* ការបញ្ចប់ធ្វើដោយដៃ (`Ctrl+C`)
* ចាប់ `KeyboardInterrupt` ឱ្យច្បាស់
* បិទការតភ្ជាប់ឱ្យត្រឹមត្រូវ

---

## គំរូទំនួលខុសត្រូវចុងក្រោយ

**`on_trade()`**៖

* ផ្តល់ព្រឹត្តិការណ៍ជួញដូរ
* រួមទីតាំង, order និង deal
* មិនអានការប្រែប្រួល
* មិនសម្រេចការជួញដូរ

**កូដអ្នកប្រើ**៖

* ជ្រើសព្រឹត្តិការណ៍ណាដែលត្រូវដំណើរការ
* សរសេរការប្រតិកម្ម ឬកត់កំណត់ហេតុ
* គ្រប់គ្រងអាយុកាល stream

---

## សេចក្តីសង្ខេប

ឧទាហរណ៍នេះបង្ហាញលំនាំ streaming ព្រឹត្តិការណ៍ជួញដូររួម៖

**ជាវ → ទទួលព្រឹត្តិការណ៍ជួញដូរ → ចាត់ថ្នាក់តាមប្រភេទ → ដំណើរការប្រភេទនីមួយៗ**

ចំណុចសំខាន់៖

* `on_trade()` ផ្តល់ stream រួមនៃសកម្មភាពជួញដូរទាំងអស់ (ទីតាំង, order, deal)
* បច្ចុប្បន្នភាពនីមួយៗអាចមានប្រភេទព្រឹត្តិការណ៍ច្រើនក្នុងពេលតែមួយ
* កូដអ្នកប្រើទទួលខុសត្រូវ៖
  * ដើរតាមបញ្ជីព្រឹត្តិការណ៍ (`new_positions`, `disappeared_positions` ។ល។)
  * ចាត់ថ្នាក់ប្រភេទព្រឹត្តិការណ៍
  * សរសេរការសម្រេចតាមប្រភេទព្រឹត្តិការណ៍
  * កត់កំណត់ហេតុ ឬប្រតិកម្មនឹងការប្រែប្រួល

API ដើរតួជាប្រភពព្រឹត្តិការណ៍ជួញដូរពេញ បញ្ចូលទីតាំង, order និង deal ទៅក្នុង stream តែមួយ ចំណែកការដោះស្រាយព្រឹត្តិការណ៍ និងការសម្រេច នៅទាំងស្រុងខាងអ្នកប្រើ។

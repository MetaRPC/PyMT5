## on_trade_transaction — របៀបដំណើរការ

---

## 📌 ទិដ្ឋភាពទូទៅ

`on_trade_transaction()` ជាវិធី streaming កម្រិតទាប សម្រាប់ទទួល **ប្រតិបត្តិការជួញដូរ atomic** ភ្លាមៗ។

ប្រតិបត្តិការនីមួយៗឆ្លុះ **សកម្មភាពជួញដូរ ឬការផ្លាស់ស្ថានភាពមួយជាក់លាក់** ឧទាហរណ៍៖

* order លេចឡើង
* ស្ថានភាព order ប្រែ
* ការប្រតិបត្តិ
* ការបិទ

ខុសពី stream ជួញដូរដែលបូករួម វិធីនេះសម្រាប់ **ត្រួតពិនិត្យ បំបាត់កំហុស និងស្តារប្រវត្តិព្រឹត្តិការណ៍ឱ្យពេញ**។

ក្នុងឧទាហរណ៍នេះ `on_trade_transaction()` ប្រើដើម្បី **តាមដានវដ្ត order** ដោយកត់ត្រាស្ថានភាពទាំងអស់តាម `order_ticket`។

---

## ហត្ថលេខាវិធី

```python
async def on_trade_transaction(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeTransactionData]
```

លក្ខណៈសំខាន់៖

* stream async (`async for`)
* ត្រឡប់ប្រតិបត្តិការជួញដូរ atomic
* មិនបូករួមព្រឹត្តិការណ៍
* មិនរក្សាប្រវត្តិ
* សម្រាប់វិភាគដំណើរការជួញដូរឱ្យលម្អិត

---

## 🧩 ឧទាហរណ៍កូដ — តាមដានវដ្ត order

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_order_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    order_states = {}  # order_ticket -> list of states

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[LIFECYCLE] Order #{tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. State: {state['state']}, "
                          f"Type: {state['type']}, "
                          f"Price: {state['price']}")

    except KeyboardInterrupt:
        print("\nStopping lifecycle tracker...")
        print(f"\nTracked {len(order_states)} orders")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

---

## 🟢 ការពន្យល់លម្អិត

---

### 1️⃣ ជាវ stream ប្រតិបត្តិការជួញដូរ

```python
async for tx_data in account.on_trade_transaction():
```

បង្កើតការជាវទៅ stream ជួញដូរកម្រិតទាប៖

* server ផ្ញើប្រតិបត្តិការជួញដូរនីមួយៗ
* ព្រឹត្តិការណ៍មកដល់ពេលវាកើត
* stream មិនបូករួម ឬចម្រោះទិន្នន័យ

រាល់ជុំរង្វិលជុំគឺ **ព្រឹត្តិការណ៍ atomic មួយ**។

---

### 2️⃣ ទាញប្រតិបត្តិការ

```python
tx = tx_data.trade_transaction
```

`trade_transaction` ពណ៌នាសកម្មភាពជួញដូរតែមួយ និងមាន៖

* អត្តសញ្ញាណ order (`order_ticket`)
* ស្ថានភាព order បច្ចុប្បន្ន (`order_state`)
* ប្រភេទប្រតិបត្តិការ
* តម្លៃ និង volume

នេះជាឯកតាតូចបំផុតនៃប្រវត្តិជួញដូរ។

---

### 3️⃣ ចម្រោះប្រតិបត្តិការ order

```python
if tx.order_ticket > 0:
```

មិនមែនប្រតិបត្តិការជួញដូរទាំងអស់ទាក់ទងនឹង order ទេ។

ការចម្រោះអនុញ្ញាតឱ្យ៖

* ដកព្រឹត្តិការណ៍សេវា និងព្រឹត្តិការណ៍មិនពាក់ព័ន្ធ
* ផ្តោតលើវដ្ត order
* មិនលាយប្រភេទអង្គភាពជួញដូរផ្សេងគ្នា

---

### 4️⃣ ចាប់ផ្តើមប្រវត្តិ order

```python
if tx.order_ticket not in order_states:
    order_states[tx.order_ticket] = []
```

ពេល `order_ticket` លេចឡើងលើកដំបូង៖

* បង្កើតកំណត់ត្រាថ្មី
* ចាប់ផ្តើមប្រមូលប្រវត្តិស្ថានភាព
* ព្រឹត្តិការណ៍បន្ទាប់ត្រូវបានបន្ថែមតាមលំដាប់

---

### 5️⃣ កត់ត្រាស្ថានភាព order

```python
order_states[tx.order_ticket].append({...})
```

ប្រតិបត្តិការនីមួយៗត្រូវបានរក្សាទុកជាជំហានវដ្តជីវិត៖

* ស្ថានភាព order
* ប្រភេទប្រតិបត្តិការ
* ប៉ារ៉ាម៉ែត្រ deal

វិធី `on_trade_transaction()` មិនរក្សាប្រវត្តិ — នេះជាទំនួលខុសត្រូវរបស់អ្នកប្រើ។

---

### 6️⃣ ស្ថាបនាវដ្តជីវិតឡើងវិញ

```python
for i, state in enumerate(order_states[tx.order_ticket], 1):
```

ប្រវត្តិ order ត្រូវបានបង្ហាញពេញ នៅរាល់ព្រឹត្តិការណ៍ថ្មី៖

* លំដាប់ការផ្លាស់ប្តូរមើលឃើញ
* ងាយវិភាគឥរិយាបថ order
* មានប្រយោជន៍សម្រាប់វិនិច្ឆ័យ និងត្រួតពិនិត្យ

នេះជាបច្ចេកទេសវិនិច្ឆ័យ មិនមែនលំនាំចាំបាច់ទេ។

---

### 7️⃣ បញ្ចប់ stream

ក្នុងឧទាហរណ៍នេះ stream រត់មិនកំណត់៖

* ការបញ្ចប់ធ្វើដោយដៃ (`Ctrl+C`)
* ចាប់ `KeyboardInterrupt`
* បិទការតភ្ជាប់ឱ្យត្រឹមត្រូវ

---

## គំរូទំនួលខុសត្រូវចុងក្រោយ

**`on_trade_transaction()`**៖

* ផ្តល់ប្រតិបត្តិការជួញដូរ atomic
* ឆ្លុះជំហាននីមួយៗនៃដំណើរការជួញដូរ
* មិនបូករួម ឬអានព្រឹត្តិការណ៍
* មិនរក្សាប្រវត្តិ

**កូដអ្នកប្រើ**៖

* ដាក់ប្រតិបត្តិការជាក្រុម
* ស្ថាបនាវដ្តជីវិតឡើងវិញ
* ធ្វើត្រួតពិនិត្យ និងវិភាគ
* សរសេរឧបករណ៍វិនិច្ឆ័យ

---

## សេចក្តីសង្ខេប

ឧទាហរណ៍នេះបង្ហាញលំនាំប្រភពព្រឹត្តិការណ៍កម្រិតប្រតិបត្តិការ៖

**ជាវ → ទទួលព្រឹត្តិការណ៍ atomic → ដាក់ជាក្រុមតាមអង្គភាព → ស្ថាបនាវដ្តជីវិតឡើងវិញ**

ចំណុចសំខាន់៖

* `on_trade_transaction()` ផ្តល់ព្រឹត្តិការណ៍ជួញដូរ atomic មិនមែនស្ថានភាពដែលបូករួម
* ព្រឹត្តិការណ៍នីមួយៗតំណាងជំហានតែមួយក្នុងដំណើរការជួញដូរ
* កូដអ្នកប្រើទទួលខុសត្រូវ៖
  * ដាក់ព្រឹត្តិការណ៍ជាក្រុម (តាម `order_ticket`)
  * រក្សាលំដាប់របស់ពួកវា
  * ស្ថាបនាអត្ថន័យកម្រិតខ្ពស់ឡើងវិញ (វដ្ត order)

API ដើរតួជាប្រភពការពិតសុទ្ធ ចំណែកការអាន ការបង្កើតប្រវត្តិ និងការវិភាគ នៅទាំងស្រុងខាងអ្នកប្រើ។

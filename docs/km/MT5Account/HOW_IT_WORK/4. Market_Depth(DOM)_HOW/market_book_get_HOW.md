## market_book_get — របៀបដំណើរការ

---

## 📌 ទិដ្ឋភាពទូទៅ

ឧទាហរណ៍នេះបង្ហាញរបៀបប្រើវិធី async កម្រិតទាប `market_book_get()` ដើម្បីយក **ស្ថានភាព DOM ពេលនេះ** ហើយ **គណនាបរិមាណជួញដូរខាង BUY និង SELL** តាមដែលអ្នកសរសេរ។

DOM ផ្តល់ស្ថានភាពទីផ្សារភ្លាមៗ។ ការវិភាគទាំងអស់ធ្វើនៅខាង client។

---

## ហត្ថលេខាវិធី

```python
async def market_book_get(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

**ចំណុចសំខាន់៖**

* វិធីនេះជា async ហើយហៅដោយ `await`
* ត្រឡប់ **ស្ថានភាព DOM ភ្លាមពេលនេះ** មិនមែន stream បច្ចុប្បន្នភាព
* មិនបូកសរុប ឬវិភាគទិន្នន័យ
* សន្មតថាការជាវ DOM បានបើករួច

---

## 🧩 ឧទាហរណ៍កូដ — គណនាបរិមាណជួញដូរសរុប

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

        # 1. Open DOM
        await account.market_book_add(symbol)

        # 2. Get current DOM snapshot
        dom_data = await account.market_book_get(symbol)

        # 3. Calculate total volume by side
        sell_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2]
        )
        buy_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3]
        )
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITY] {symbol}")
        print(f"  Total DOM levels: {len(dom_data.mql_book_infos)}")
        print(f"  BUY side volume: {buy_volume:.2f} lots")
        print(f"  SELL side volume: {sell_volume:.2f} lots")
        print(f"  Total volume: {total_volume:.2f} lots")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100

            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] Strong BUY side liquidity")
            elif sell_percent > 60:
                print("  [SIGNAL] Strong SELL side liquidity")
            else:
                print("  [SIGNAL] Balanced liquidity")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

ឧទាហរណ៍នេះបង្ហាញការគណនាបរិមាណជួញដូរពេញលេញនៅកម្រិតអ្នកប្រើ ផ្អែកលើទិន្នន័យ DOM។

---

## 🟢 ការពន្យល់លម្អិត

---

### 1️⃣ បើក DOM

```python
await account.market_book_add(symbol)
```

នៅជំហាននេះ៖

* terminal ចាប់ផ្តើមរក្សា order book សម្រាប់ symbol
* បើមិនហៅនេះ `market_book_get` អាចត្រឡប់ទិន្នន័យទទេ

---

### 2️⃣ យកស្ថានភាព DOM ភ្លាម

```python
dom_data = await account.market_book_get(symbol)
```

វិធីនេះត្រឡប់៖

* បញ្ជីកម្រិត order `mql_book_infos`
* ធាតុនីមួយៗជាកម្រិត order book មួយ

នេះជា **ស្ថានភាពភ្លាម** មិនមែន stream។

---

### 3️⃣ បំបែក order តាមខាង

```python
e.type in [0, 2]  # SELL
e.type in [1, 3]  # BUY
```

ប្រភេទ order កំណត់ខាងទីផ្សារ៖

* SELL — បរិមាណជួញដូរដែលផ្តល់
* BUY — បរិមាណជួញដូរដែលត្រូវការ

ការបកស្រាយប្រភេទធ្វើដោយអ្នកប្រើ។

---

### 4️⃣ បូកសរុបបរិមាណ

```python
sell_volume = sum(...)
buy_volume = sum(...)
```

នៅជំហាននេះ៖

* បរិមាណត្រូវបានបូកតាមខាង
* API មិនធ្វើការបូកសរុប

---

### 5️⃣ ការវិភាគកម្រិតអ្នកប្រើ

```python
if buy_percent > 60:
    ...
elif sell_percent > 60:
    ...
```

តម្លៃកំណត់៖

* អ្នកប្រើជ្រើស
* API មិនមានតម្លៃថេរ

---

## តួនាទីនៃវិធីកម្រិតទាប

ចែកភារកិច្ចឱ្យច្បាស់៖

**`market_book_get()`**៖

* ត្រឡប់ស្ថានភាព order book ពេលនេះ
* មិនរក្សាប្រវត្តិ
* មិនគណនាបរិមាណជួញដូរ
* មិនបង្កើតសញ្ញា

**កូដអ្នកប្រើ**៖

* បូកសរុបបរិមាណ
* គណនាភាគរយ
* បកស្រាយតុល្យភាពនៃការផ្គត់ផ្គង់ និងតម្រូវការ

---

## សង្ខេប

ឧទាហរណ៍នេះបង្ហាញលំនាំវិភាគ DOM៖

> **យកស្ថានភាព order book ភ្លាម → បូកសរុបកម្រិត → វាយតម្លៃបរិមាណជួញដូរ → សន្និដ្ឋាន**

វិធី `market_book_get()` ផ្តល់ទិន្នន័យ DOM ឆៅ។ ការវិភាគ និងសញ្ញាទាំងអស់បង្កើតពេញលេញនៅខាងអ្នកប្រើ។

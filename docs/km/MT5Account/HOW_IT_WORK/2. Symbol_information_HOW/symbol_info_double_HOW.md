## symbol_info_double — របៀបដំណើរការ

---

## 📌 ទិដ្ឋភាពទូទៅ

ឧទាហរណ៍នេះបង្ហាញរបៀបយក **លក្ខណៈលេខរបស់ symbol ជួញដូរ** ដោយប្រើវិធី async កម្រិតទាប `symbol_info_double()`។

វិធីនេះប្រើដើម្បីអានប៉ារ៉ាម៉ែត្រ symbol ដែល MetaTrader រក្សាជាចំនួនទសភាគ៖ swap, spread, ជំហានតម្លៃ, ចម្ងាយអប្បបរមា និងលក្ខណៈជួញដូរផ្សេងទៀត។

ការហៅម្ដងៗស្នើ **លក្ខណៈលេខជាក់លាក់មួយ នៃ symbol មួយ**។

---

## ហត្ថលេខាវិធី

```python
async def symbol_info_double(
    symbol: str,
    property: SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ចំណុចសំខាន់៖

* វិធីនេះជា async ហើយត្រូវហៅជាមួយ `await`
* `symbol` — ឈ្មោះ symbol ជួញដូរ (ឧ. `"GBPUSD"`)
* `property` បញ្ជាក់ **លក្ខណៈលេខណាមួយរបស់ symbol** ដែលត្រូវយក
* `deadline` និង `cancellation_event` គ្រប់គ្រងរយៈពេលដំណើរការ
* វិធីនេះត្រឡប់ object ដែលមានតម្លៃលក្ខណៈលេខ

---

## 🧩 ឧទាហរណ៍កូដ — យកអត្រា Swap របស់ Symbol

```python
async def get_swap_info(account: MT5Account, symbol: str):
    # Get long swap
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # Get short swap
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"Swap for {symbol}:")
    print(f"  Long: {long_swap_data.value:.2f}")
    print(f"  Short: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }
```

ក្នុងឧទាហរណ៍នេះ `symbol_info_double()` ប្រើដើម្បីយកតម្លៃ swap សម្រាប់ទីតាំង long និង short នៃ symbol មួយ។

---

## 🟢 ការពន្យល់លម្អិត

---

### 1️⃣ ស្នើលក្ខណៈលេខរបស់ Symbol

```python
long_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_LONG
)
```

នៅជំហាននេះ មានការហៅ async មួយ។

* ឈ្មោះ symbol ដាក់ទៅវិធី
* អាគុយម៉ង់ទីពីរបញ្ជាក់ប្រភេទលក្ខណៈលេខ
* មានសំណើទៅ terminal

លទ្ធផលជា object ឆ្លើយដែលមានតម្លៃលក្ខណៈ។

---

### 2️⃣ ហៅម្ដងទៀតសម្រាប់លក្ខណៈផ្សេង

```python
short_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_SHORT
)
```

វិធីនេះត្រូវបានហៅម្ដងទៀត ប៉ុន្តែជាមួយតម្លៃ `property` ផ្សេង។

សំខាន់៖

* ការហៅម្ដងៗស្នើ **លក្ខណៈតែមួយ**
* តម្លៃមិនត្រូវបានរក្សាក្នុង cache
* ប៉ារ៉ាម៉ែត្រនីមួយៗត្រូវបានយកដោយសំណើដាច់ពីគ្នា

---

### 3️⃣ យកតម្លៃលេខ

```python
long_swap_data.value
short_swap_data.value
```

object ដែលត្រឡប់មានវាល `value`។

* វាលនេះផ្ទុកតម្លៃលក្ខណៈលេខ
* ប្រភេទតម្លៃគឺ `float`

បន្ទាប់ពីយក `.value` អ្នកអាចប្រើលេខនោះដូចតម្លៃ Python ធម្មតា។

---

### 4️⃣ ប្រើទិន្នន័យដែលបានយក

```python
return {
    "long": long_swap_data.value,
    "short": short_swap_data.value
}
```

តម្លៃដែលបានយកត្រូវបានដាក់ចូល dictionary។

ធ្វើបែបនេះតែដើម្បីឱ្យកូដអ្នកហៅងាយប្រើ — វិធី `symbol_info_double()`៖

* មិនរួមលក្ខណៈ
* មិនអានតម្លៃ
* មិនដឹងថាតម្លៃនោះនឹងត្រូវបានប្រើយ៉ាងណា

---

## សង្ខេប

ក្នុងឧទាហរណ៍នេះ `symbol_info_double()` ប្រើជាប្រភពប៉ារ៉ាម៉ែត្រលេខរបស់ symbol ជួញដូរ។

វិធីនេះត្រូវបានហៅច្រើនដងតាមចំនួនលក្ខណៈដែលត្រូវយក ហើយការដំណើរការ និងរួមទិន្នន័យទាំងអស់ធ្វើនៅខាងអ្នកប្រើ។

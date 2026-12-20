## market_book_release — របៀបដំណើរការ

---

## 📌 ទិដ្ឋភាពទូទៅ

វិធី `market_book_release()` សម្រាប់ **បញ្ចប់ការងារជាមួយជម្រៅទីផ្សារ (DOM) ឱ្យច្បាស់** សម្រាប់ symbol។

វាមិនមែនសម្រាប់ទាញទិន្នន័យ ឬវិភាគទីផ្សារ។ វាសម្រាប់ **គ្រប់គ្រងវដ្ត DOM ជាធនធានឱ្យត្រឹមត្រូវ**។

ត្រូវហៅវិធីនេះ **ជានិច្ច** ពេលការងារជាមួយ order book រួច។

---

## ហេតុអ្វីមាន market_book_release

DOM **មិនមែនការស្នើម្ដងហើយចប់** តែជាធនធានសកម្ម៖

* បើកដោយហៅ `market_book_add()`
* រក្សាដោយម៉ាស៊ីនមេ និង terminal
* ប្រើធនធាន
* នៅបន្តតាមពេល

ត្រូវការ `market_book_release()` ដើម្បី **ប្រាប់ប្រព័ន្ធឱ្យច្បាស់** ថា៖

> "order book នេះលែងត្រូវការ អាចដោះធនធានបាន"

បើមិនហៅនេះ DOM នៅតែរាប់ថាសកម្ម។

---

## ហត្ថលេខាវិធី

```python
async def market_book_release(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

**ចំណុចសំខាន់៖**

* វិធីនេះជា async
* ធ្វើការក្នុងការភ្ជាប់ដែលមានរួច
* មិនត្រឡប់ទិន្នន័យទីផ្សារ
* មិនបិទការភ្ជាប់ទៅម៉ាស៊ីនមេ

---

## 🧩 ឧទាហរណ៍កូដ — ឈប់ជាវឱ្យជាប់ តាម context manager

```python
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Failed to subscribe to {symbol} DOM")

        print(f"[SUBSCRIBED] {symbol} DOM")
        yield
    finally:
        await account.market_book_release(symbol)
        print(f"[RELEASED] {symbol} DOM")
```

ឧទាហរណ៍នេះបង្ហាញលំនាំប្រើ `market_book_release()` ឱ្យត្រឹមត្រូវ។

---

## 🟢 ការពន្យល់លម្អិត

---

### 1️⃣ បើក DOM

```python
await account.market_book_add(symbol)
```

DOM ចូលស្ថានភាពសកម្ម៖

* terminal ចាប់ផ្តើមរក្សា order book
* ទិន្នន័យអាចយកបានតាម `market_book_get()`

---

### 2️⃣ ធ្វើការជាមួយ order book ក្នុង context

```python
yield
```

ក្នុងប្លុកនេះ៖

* DOM ប្រាកដជាបើក
* អ្នកស្នើស្ថានភាពបានដោយសុវត្ថិភាព
* កូដអ្នកប្រើអាចបញ្ចប់តាមរបៀបណាក៏បាន

---

### 3️⃣ ឈប់ជាវស្វ័យប្រវត្តិ

```python
await account.market_book_release(symbol)
```

កូដនេះដំណើរការ **ជានិច្ច**៖

* ពេលចេញធម្មតា
* ពេល `return`
* ពេលមាន exception

នេះជាការធានាសំខាន់ថាធនធានត្រូវបានដោះត្រឹមត្រូវ។

---

## អ្វីដែល market_book_release ធ្វើ និងមិនធ្វើ

**ធ្វើ៖**

* បិទ DOM សម្រាប់ symbol
* ដោះធនធាន terminal និងម៉ាស៊ីនមេ
* បញ្ចប់ការជាវ order book

**មិនធ្វើ៖**

* មិនបិទការភ្ជាប់
* មិនបញ្ចប់វគ្គជួញដូរ
* មិនប៉ះពាល់ symbol ផ្សេង
* មិនត្រឡប់ទិន្នន័យ

---

## តួនាទីនៃវិធីកម្រិតទាប

ចែកភារកិច្ចឱ្យច្បាស់៖

**`market_book_release()`**៖

* គ្រប់គ្រងវដ្ត DOM
* បញ្ចប់ការងារធនធាន

**កូដអ្នកប្រើ**៖

* សម្រេចថាពេលណា DOM លែងត្រូវការ
* ធានាការហៅដោះ
* កំណត់ស្ថាបត្យកម្ម (try/finally, context manager ។ល។)

---

## សង្ខេប

វិធី `market_book_release()` បង្កើតសម្រាប់គោលបំណងតែមួយ៖

> **បញ្ចប់ការងារជាមួយ order book ឱ្យច្បាស់ និងសុវត្ថិភាព**

វាមិនមែនជាជម្រើស។ ត្រូវរាប់ជា **ជំហានចាំបាច់** ក្នុងការធ្វើការជាមួយ DOM ទាំងអស់។

លំនាំប្រើឱ្យត្រឹមត្រូវ៖

> **បើក DOM → ធ្វើការ → ដោះធនធានជានិច្ច**

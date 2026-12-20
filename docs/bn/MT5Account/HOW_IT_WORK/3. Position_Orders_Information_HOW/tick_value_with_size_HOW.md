## tick_value_with_size — এটি কীভাবে কাজ করে

---

## 📌 সংক্ষিপ্ত পরিচিতি

এই উদাহরণে low-level asynchronous method `tick_value_with_size()` দিয়ে **instrument-এর tick value ও tick size** নিয়ে নির্দিষ্ট সর্বোচ্চ ক্ষতির জন্য **গ্রহণযোগ্য Stop Loss distance** হিসাব করা দেখানো হয়েছে।

method-টি instrument-এর market parameter-এর উৎস হিসেবে কাজ করে; risk-এর সব হিসাব user code-এ করা হয়।

---

## Method signature

```python
async def tick_value_with_size(
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

মূল বিষয়গুলো:

* method-টি asynchronous; `await` দিয়ে call করতে হয়।
* একটি symbol দরকার হলেও symbol-এর list নেয়;
* tick value ও tick size parameter ফেরত দেয়;
* risk বা SL-এর হিসাব করে না।

---

## 🧩 কোডের উদাহরণ — Stop Loss-এর দূরত্ব হিসাব

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """Calculate maximum SL distance for given max loss"""

    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # গ্রহণযোগ্য pip-এর সংখ্যা হিসাব
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\n{symbol}-এর Stop Loss হিসাব:")
    print(f"  volume: {lots} lot")
    print(f"  সর্বোচ্চ loss: ${max_loss:.2f}")
    print(f"  প্রতি pip-এ profit: ${profit_per_pip:.2f}")
    print(f"  সর্বোচ্চ SL distance: {max_pips:.1f} pip")

    return max_pips
```

এই উদাহরণে market data ব্যবহার করে user code-এ Stop Loss parameter হিসাবের সম্পূর্ণ ধাপ দেখানো হয়েছে।

---

## 🟢 বিস্তারিত ব্যাখ্যা

---

### 1️⃣ Instrument-এর tick parameter নেওয়া

```python
data = await account.tick_value_with_size(symbols=[symbol])
```

এই ধাপে:

* একটি asynchronous request পাঠানো হয়;
* server instrument-এর parameter ফেরত দেয়;
* data `symbol_tick_size_infos` list হিসেবে আসে।

এই value-গুলো কীভাবে ব্যবহার হবে, method-টি তা জানে না।

---

### 2️⃣ Symbol-এর data আছে কি না পরীক্ষা

```python
if not data.symbol_tick_size_infos:
    raise ValueError(f"Symbol {symbol} not found")
```

এটি user code-এর সুরক্ষামূলক check:

* server data ফেরত দিয়েছে কি না পরীক্ষা করে;
* data না থাকলে হিসাব থামায়।

---

### 3️⃣ Symbol-এর data বের করা

```python
info = data.symbol_tick_size_infos[0]
```

প্রতিটি element-এ থাকে:

* `TradeTickValue` — একটি tick-এর value;
* tick size ও contract parameter।

কোন field ব্যবহার হবে, তা user বেছে নেন।

---

### 4️⃣ Pip value হিসাব

```python
profit_per_pip = info.TradeTickValue * 10 * lots
```

এখান থেকে business logic শুরু হয়:

* tick value অনুযায়ী scale করা হয়;
* lot-এ position volume হিসাবের মধ্যে ধরা হয়;
* pip size সম্পর্কে একটি অনুমান ব্যবহার করা হয়।

API এই হিসাব করে না।

---

### 5️⃣ গ্রহণযোগ্য Stop Loss distance হিসাব

```python
max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0
```

এই ধাপে:

* সর্বোচ্চ গ্রহণযোগ্য ক্ষতিকে pip-এ রূপান্তর করা হয়;
* শূন্য দিয়ে ভাগ হওয়া ঠেকানোর check যোগ করা হয়।

এটি পুরোপুরি user code-এর সিদ্ধান্ত।

---

### 6️⃣ Output দেখানো ও result ফেরত

```python
return max_pips
```

function-টি আগে থেকে ব্যাখ্যা করা value ফেরত দেয়, যা trading-এর সিদ্ধান্তে ব্যবহার করা যায়।

---

## Low-level method-এর ভূমিকা

কোনটির দায়িত্ব কোথায় শেষ, তা স্পষ্ট:

**`tick_value_with_size()`-এর কাজ:**

* tick value ও size parameter ফেরত দেওয়া;
* position volume না জানা;
* গ্রহণযোগ্য risk না জানা;
* Stop Loss হিসাব না করা।

**user code-এর কাজ:**

* volume ও risk নির্ধারণ করা;
* সব হিসাব করা;
* trading-এর সিদ্ধান্ত নেওয়া।

---

## সারসংক্ষেপ

এই উদাহরণে risk ব্যবস্থাপনার মূল ধাপ দেখানো হয়েছে:

> **market parameter নেওয়া → risk হিসাব → trading level নির্ধারণ**

`tick_value_with_size()` প্রয়োজনীয় source data দেয়; risk management-এর সব logic user code-এ থাকে।

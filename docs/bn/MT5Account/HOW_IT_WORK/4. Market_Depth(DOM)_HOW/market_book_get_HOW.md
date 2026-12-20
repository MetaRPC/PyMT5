## market_book_get — এটি কীভাবে কাজ করে

---

## 📌 সংক্ষিপ্ত পরিচিতি

এই উদাহরণে low-level asynchronous method `market_book_get()` দিয়ে **Depth of Market (DOM)-এর বর্তমান snapshot** নিয়ে BUY ও SELL side অনুযায়ী **নিজস্ব liquidity হিসাব** করা দেখানো হয়েছে।

এখানে DOM তাৎক্ষণিক market state-এর উৎস; সব analysis ও ব্যাখ্যা client side-এ করা হয়।

---

## Method signature

```python
async def market_book_get(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

মূল বিষয়গুলো:

* method-টি asynchronous; `await` দিয়ে call করতে হয়।
* update-এর stream নয়, **DOM-এর বর্তমান snapshot** ফেরত দেয়;
* data aggregate বা analyze করে না;
* ধরে নেয় DOM subscription আগে থেকেই খোলা আছে।

---

## 🧩 কোডের উদাহরণ — মোট liquidity হিসাব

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

        # 1. DOM খুলুন
        await account.market_book_add(symbol)

        # 2. DOM-এর বর্তমান snapshot নিন
        dom_data = await account.market_book_get(symbol)

        # 3. side অনুযায়ী মোট volume হিসাব করুন
        sell_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2]
        )
        buy_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3]
        )
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITY] {symbol}")
        print(f"  DOM-এর মোট level: {len(dom_data.mql_book_infos)}")
        print(f"  BUY side-এর volume: {buy_volume:.2f} lots")
        print(f"  SELL side-এর volume: {sell_volume:.2f} lots")
        print(f"  মোট volume: {total_volume:.2f} lots")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100

            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] BUY side-এ liquidity বেশি")
            elif sell_percent > 60:
                print("  [SIGNAL] SELL side-এ liquidity বেশি")
            else:
                print("  [SIGNAL] liquidity-র ভারসাম্য রয়েছে")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

এই উদাহরণে DOM data ব্যবহার করে user code-এ সম্পূর্ণ liquidity হিসাব দেখানো হয়েছে।

---

## 🟢 বিস্তারিত ব্যাখ্যা

---

### 1️⃣ DOM খোলা

```python
await account.market_book_add(symbol)
```

এই ধাপে:

* terminal symbol-টির order book ধরে রাখা শুরু করে;
* এই call ছাড়া `market_book_get` খালি data ফেরত দিতে পারে।

---

### 2️⃣ DOM snapshot নেওয়া

```python
dom_data = await account.market_book_get(symbol)
```

method-টি ফেরত দেয়:

* order level-এর list `mql_book_infos`;
* প্রতিটি element order book-এর একটি level বোঝায়।

এটি **তাৎক্ষণিক snapshot**, stream নয়।

---

### 3️⃣ Side অনুযায়ী order আলাদা করা

```python
e.type in [0, 2]  # SELL
e.type in [1, 3]  # BUY
```

order type দেখে market side বোঝা যায়:

* SELL — বিক্রির liquidity;
* BUY — কেনার liquidity।

type-এর ব্যাখ্যা user code-এ করা হয়।

---

### 4️⃣ Volume একত্র করা

```python
sell_volume = sum(...)
buy_volume = sum(...)
```

এই ধাপে:

* side অনুযায়ী volume যোগ করা হয়;
* API aggregation করে না।

---

### 5️⃣ User code-এ analysis

```python
if buy_percent > 60:
    ...
elif sell_percent > 60:
    ...
```

threshold value-গুলো:

* user বেছে নেন;
* API-তে এগুলোর নির্দিষ্ট মান নেই।

---

## Low-level method-এর ভূমিকা

কোনটির দায়িত্ব কোথায় শেষ, তা স্পষ্ট:

**`market_book_get()`-এর কাজ:**

* order book-এর বর্তমান state ফেরত দেওয়া;
* history সংরক্ষণ না করা;
* liquidity হিসাব না করা;
* signal তৈরি না করা।

**user code-এর কাজ:**

* volume একত্র করা;
* percentage হিসাব করা;
* supply ও demand-এর ভারসাম্য ব্যাখ্যা করা।

---

## সারসংক্ষেপ

এই উদাহরণে DOM analysis-এর ধাপ দেখানো হয়েছে:

> **order book snapshot নেওয়া → level একত্র করা → liquidity মূল্যায়ন → সিদ্ধান্তে আসা**

`market_book_get()` raw DOM data দেয়; analysis ও signal-এর সব logic user code-এ তৈরি হয়।

# ১০ মিনিটে আপনার প্রথম প্রজেক্ট (Python)

> **হাতে-কলমে দ্রুত শুরু** - একটি ছোট, সম্পূর্ণ PyMT5 স্ক্রিপ্ট তৈরি করুন: সংযোগ স্থাপন করুন, মার্কেট কোট পড়ুন, ঝুঁকির ভিত্তিতে পজিশনের আকার নির্ধারণ করে ট্রেড করুন এবং রিপোর্ট তৈরি করুন।

---

## ধাপ ০: আপনার API Key সংগ্রহ করুন

MetaRPC এন্ডপয়েন্টের (`mt5.mrpc.pro:443`) সঙ্গে সংযোগ স্থাপন করতে আপনার API key সংগ্রহ করুন:

1. [https://mrpc.pro/signup](https://mrpc.pro/signup)-এ বিনামূল্যে নিবন্ধন করুন।
2. [https://mrpc.pro/my](https://mrpc.pro/my)-এ আপনার ড্যাশবোর্ড থেকে API টোকেন তৈরি করুন।
3. টোকেনটি ব্যবহারের জন্য প্রস্তুত রাখুন — `MRPC_API_KEY` এনভায়রনমেন্ট ভেরিয়েবলের মাধ্যমে এটি প্রদান করুন (অথবা API key ছাড়া প্রাথমিকভাবে পরীক্ষা করার জন্য সরাসরি `TRIAL` মানটি প্রদান করুন)।

স্ক্রিপ্ট চালানোর আগে আপনার টার্মিনালে এই ভেরিয়েবলটি সেট করুন:

```bash
# macOS / Linux (bash / zsh)
export MRPC_API_KEY="your_token_here"
```

```powershell
# Windows (PowerShell)
$env:MRPC_API_KEY = "your_token_here"
```

আপনার একটি MT5 **ডেমো** অ্যাকাউন্টও প্রয়োজন (লগইন / পাসওয়ার্ড / সার্ভার, যেমন `MetaQuotes-Demo`) — একটি অ্যাকাউন্ট তৈরি করতে [নতুনদের জন্য MT5](MT5_For_Beginners.md) গাইড দেখুন।

---

## ধাপ ১: আপনার প্রজেক্ট সেটআপ করুন

SDK-এর তিনটি স্তরই (`MT5Account` → `MT5Service` → `MT5Sugar`) রিপোজিটরিতে রয়েছে, তাই রিপোজিটরিটি ক্লোন করুন এবং নিম্ন-স্তরের ক্লায়েন্ট ইনস্টল করুন:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package
```

রিপোজিটরির রুট ডিরেক্টরিতে `main.py` তৈরি করুন। প্রতিটি কল asynchronous, তাই সম্পূর্ণ স্ক্রিপ্টটি `asyncio.run(...)`-এর মধ্যে চলে।

---

## ধাপ ২: সংযোগ স্থাপন করুন

PyMT5 **তিনটি স্তরে** সংগঠিত, যেগুলো আপনি স্বাধীনভাবে একসঙ্গে ব্যবহার করতে পারেন — নিম্ন-স্তরের `MT5Account` (সরাসরি gRPC), মধ্য-স্তরের `MT5Service` (টাইপযুক্ত অবজেক্ট) এবং উচ্চ-স্তরের `MT5Sugar` (এক লাইনের সহায়ক মেথড)। এই প্রজেক্টে সহজে ব্যবহারযোগ্য **Sugar** স্তরটি ব্যবহার করা হয়েছে, যা অন্য দুটি স্তরকে wrap করে:

```python
import asyncio
from MetaRpcMT5 import MT5Account
from pymt5 import MT5Service, MT5Sugar

async def main():
    # নিম্ন-স্তরের ক্লায়েন্ট তৈরি করুন (সেশন ID স্বয়ংক্রিয়ভাবে তৈরি ও সংযুক্ত করা হয়)।
    account = MT5Account(
        user=591129415,                  # আপনার MT5 লগইন
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",  # MetaRPC গেটওয়ের ঠিকানা
    )

    # প্রতিটি সহায়ক মেথডের জন্য একটি ডিফল্ট সিম্বলসহ Service + Sugar দিয়ে wrap করুন।
    sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

    # ব্রোকার/ক্লাস্টারের নাম ব্যবহার করে সংযোগ স্থাপন করুন (উপরের ক্রেডেনশিয়াল ব্যবহার করে)।
    await sugar.quick_connect("MetaQuotes-Demo", timeout_seconds=30)
    print("সংযুক্ত?", sugar.is_connected())
```

> গোপন তথ্য সরাসরি কোডে হার্ডকোড করতে চান না? এনভায়রনমেন্ট ভেরিয়েবল থেকে `user` / `password` পড়ুন এবং `MRPC_API_KEY`-এর মাধ্যমে আপনার API key প্রদান করুন (অথবা API key ছাড়া দ্রুত পরীক্ষা করার জন্য `TRIAL` ব্যবহার করুন)। আরও জানতে [শুরু করা → API Key](GETTING_STARTED.md) দেখুন।

---

## ধাপ ৩: মার্কেট পর্যবেক্ষণ করুন

```python
    symbol = "EURUSD"
    price = await sugar.get_price_info(symbol)
    print(f"{symbol}  bid {price.bid:.5f}  ask {price.ask:.5f}  স্প্রেড {price.spread:.5f}")
```

`get_price_info()` একটি `PriceInfo` ফেরত দেয়, যাতে `.bid`, `.ask`, `.spread` (ask − bid, মূল্যের এককে) এবং `.time` রয়েছে।

---

## ধাপ ৪: ঝুঁকির ভিত্তিতে পজিশনের আকার নির্ধারণ করে ট্রেড করুন

SDK-কে আপনার জন্য পজিশনের আকার নির্ধারণ করতে দিন — 20 পিপের Stop Loss এবং 40 পিপের লক্ষ্যমাত্রা রেখে ব্যালেন্সের 1% ঝুঁকি নিন:

```python
    # ট্রেডের আকার নির্ধারণ করুন: 20 পিপের Stop Loss সহ ব্যালেন্সের 1% ঝুঁকি।
    lots = await sugar.calculate_position_size(symbol, risk_percent=1.0, sl_pips=20)

    # ব্রোকারের কাছে কোনো request পাঠানোর আগে প্রাথমিক যাচাই করুন।
    can_open, reason = await sugar.can_open_position(symbol, lots)
    if not can_open:
        raise RuntimeError(f"ট্রেড করা সম্ভব নয়: {reason}")

    # পিপসে নির্ধারিত SL/TP সহ মার্কেট BUY।
    ticket = await sugar.buy_market_with_pips(symbol, lots, sl_pips=20, tp_pips=40)
    print(f"{lots} লটসহ #{ticket} খোলা হয়েছে")
```

`can_open_position()` একটি `(can_open, reason)` tuple ফেরত দেয়; `buy_market_with_pips()` **পজিশনের টিকিট** ফেরত দেয়।

---

## ধাপ ৫: পরিচালনা করুন এবং রিপোর্ট তৈরি করুন

```python
    print("খোলা পজিশন:", await sugar.count_open_positions())
    print("ফ্লোটিং P/L:", await sugar.get_total_profit())

    # ডেমো পরীক্ষার শেষে সবকিছু গুছিয়ে নিন — খোলা সব পজিশন বন্ধ করুন।
    await sugar.close_all_positions()

    # সরাসরি পজিশনের হিস্ট্রি থেকে দৈনিক সারসংক্ষেপ পান।
    stats = await sugar.get_daily_stats()
    print(f"আজ: {stats.deals_count}টি ডিল, নিট লাভ/ক্ষতি {stats.profit:.2f}")

    await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

`close_all_positions()` কতটি পজিশন বন্ধ করেছে, সেই সংখ্যা ফেরত দেয়; `get_daily_stats()` একটি `DailyStats` ফেরত দেয়, যাতে `.deals_count`, `.profit`, `.volume`, `.commission` এবং `.swap` রয়েছে।

---

## ধাপ ৬: স্ক্রিপ্টটি চালান

```bash
python main.py
```

আপনি সংযোগের স্ট্যাটাস, লাইভ মার্কেট কোট, খোলা পজিশনের টিকিট এবং দৈনিক সারসংক্ষেপ দেখতে পাবেন, যেমন:

```
সংযুক্ত? True
EURUSD  bid 1.08542  ask 1.08559  স্প্রেড 0.00017
0.5 লটসহ #123456789 খোলা হয়েছে
খোলা পজিশন: 1
ফ্লোটিং P/L: -0.17
আজ: 1টি ডিল, নিট লাভ/ক্ষতি -0.02
```

---

## 🚀 এরপর কী করবেন

অভিনন্দন! আপনি একটি সম্পূর্ণ সংযোগ স্থাপন → মার্কেট কোট → ট্রেড → রিপোর্ট চক্র তৈরি করেছেন। পরবর্তী ধাপগুলো:

- লাইভ মূল্য স্ট্রিম করুন → **[gRPC স্ট্রিমিং](GRPC_STREAM_MANAGEMENT.md)**।
- স্ট্র্যাটেজি লুপ → **[স্ট্র্যাটেজিসমূহের ওভারভিউ](../Strategies/Strategies.Master.Overview.md)**।
- সব সহায়ক মেথড → **[MT5Sugar API](../MT5Sugar/MT5Sugar.Master.Overview.md)** (62টি মেথড + 7টি প্রপার্টি)।
- সম্পূর্ণ টার্মিনাল API → **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** (43টি মেথড)।

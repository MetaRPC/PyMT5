# User Code Sandbox গাইড

## এটি কী?

এটি Python-এ কাস্টম MT5 ট্রেডিং কোড লেখার জন্য **আপনার নিজস্ব স্যান্ডবক্স**। সংযোগের সেটআপ আগে থেকেই সম্পন্ন করা হয়েছে — আপনাকে শুধু আপনার ট্রেডিং লজিক যোগ করতে হবে!

## 🏁 দ্রুত শুরু

1. **main.py-তে Case 17 আগে থেকেই ব্যবহারের জন্য প্রস্তুত আছে**

   - `examples/main.py` খুলুন
   - User Code Sandbox-এর জন্য Case "17" ব্যবহারের জন্য প্রস্তুত রয়েছে

2. **`examples/5_usercode/17_usercode.py` খুলুন**

   - আপনার নিজস্ব কোড লিখুন অথবা উদাহরণগুলোর কমেন্ট সরিয়ে দিন

3. **চালান:**

   ```bash
   cd examples
   python main.py usercode
   ```

ব্যস! আপনার কোড সম্পূর্ণ MT5 সংযোগসহ এক্সিকিউট হবে।

## কীভাবে ব্যবহার করবেন

### বিকল্প ১: উদাহরণগুলোর কমেন্ট সরিয়ে দিন

ফাইলটিতে ব্যবহারের জন্য প্রস্তুত ৫টি উদাহরণ রয়েছে:

```python
# উদাহরণ ১: অ্যাকাউন্টের ব্যালেন্স পান (Sugar - সবচেয়ে সহজ)
# balance = await sugar.get_balance()
# print(f"ব্যালেন্স: {balance:.2f}")
```

সক্রিয় করতে শুধু `#` সরিয়ে দিন!

### বিকল্প ২: নিজের কোড লিখুন

চিহ্নিত অংশের মধ্যে আপনার লজিক যোগ করুন:

```python
# =================================================================
# আপনার কোড এখানে লিখুন
# =================================================================

# আপনার ট্রেডিং স্ট্র্যাটেজি এখানে লিখুন...

# TODO: আপনার ট্রেডিং লজিক এখানে লিখুন
```

## উপলব্ধ কমান্ডসমূহ

নিচের কমান্ডগুলো ব্যবহার করে আপনার কোড চালান:

```bash
# examples ডিরেক্টরি থেকে
python main.py usercode
python main.py 17
python main.py user
python main.py sandbox
```

## যা আগে থেকেই কনফিগার করা হয়েছে

+ **সংযোগ** - gRPC-এর মাধ্যমে MT5 টার্মিনাল সংযুক্ত রয়েছে
+ **কনফিগারেশন** - `examples/0_common/settings.json` থেকে লোড করা হয়েছে
+ **account** - নিম্ন-স্তরের gRPC ক্লায়েন্ট (MT5Account)
+ **service** - মধ্য-স্তরের wrapper (MT5Service)
+ **sugar** - উচ্চ-স্তরের Sugar API (MT5Sugar)
+ **async/await** - সব মেথড asynchronous

## 🧩 আমি কি API-এর বিভিন্ন স্তর একসঙ্গে ব্যবহার করতে পারি?

**হ্যাঁ!** আপনি একই ফাইলে তিনটি স্তরই ব্যবহার করতে পারেন:

```python
# নিম্ন-স্তর (সরাসরি gRPC protobuf)
summary = await account.account_summary()
balance_pb = summary.account_balance

# মধ্য-স্তর (MT5Service)
account_info = await service.get_account_summary()
balance_svc = account_info.balance

# উচ্চ-স্তর (MT5Sugar)
balance_sugar = await sugar.get_balance()
```

তিনটি ভেরিয়েবলই একই সময়ে ব্যবহারের জন্য উপলব্ধ:

- `account` - সম্পূর্ণ নিয়ন্ত্রণের জন্য (gRPC protobuf)
- `service` - সুবিধাজনক মেথড ব্যবহারের জন্য (Service স্তর)
- `sugar` - সবচেয়ে সহজ ব্যবহারের জন্য (Sugar API)

## দ্রুত রেফারেন্স

### অ্যাকাউন্টের তথ্য পান

```python
# Sugar API (সবচেয়ে সহজ)
balance = await sugar.get_balance()
print(f"ব্যালেন্স: {balance:.2f}")

# Service API (আরও বিস্তারিত তথ্য)
account_info = await service.get_account_summary()
print(f"ব্যালেন্স: {account_info.balance:.2f} {account_info.currency}")
print(f"ইকুইটি:  {account_info.equity:.2f}")

# Account API (সম্পূর্ণ নিয়ন্ত্রণ)
summary = await account.account_summary()
print(f"ব্যালেন্স: {summary.account_balance:.2f}")
```

### বর্তমান মূল্য পান

```python
# Sugar API
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
print(f"EURUSD: Bid={bid:.5f}, Ask={ask:.5f}")

# Service API
tick = await service.get_symbol_tick("EURUSD")
print(f"EURUSD Bid: {tick.bid:.5f}, Ask: {tick.ask:.5f}")
```

### মার্কেট অর্ডার খুলুন

```python
# Sugar API (সবচেয়ে সহজ)
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"অর্ডার খোলা হয়েছে: #{ticket}")
except Exception as e:
    print(f"অর্ডার ব্যর্থ হয়েছে: {e}")

# পিপসে SL/TP সহ
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

# ঝুঁকির ভিত্তিতে পজিশনের আকার গণনা করুন (50 পিপ SL সহ 2% ঝুঁকি)
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

### পেন্ডিং অর্ডার স্থাপন করুন

```python
# নির্দিষ্ট মূল্য এবং পিপসে SL/TP সহ Buy Limit
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.0850,
                                          sl_pips=20, tp_pips=30)

# নির্দিষ্ট মূল্য সহ Buy Stop
ticket = await sugar.buy_stop("EURUSD", 0.01, price=1.0950)

# নির্দিষ্ট মূল্য এবং SL/TP সহ Sell Limit
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=1.1050,
                                           sl=1.1070, tp=1.1030)
```

### খোলা পজিশনগুলো পান

```python
# Sugar API
positions = await sugar.get_open_positions()
print(f"খোলা পজিশন: {len(positions)}")
for pos in positions:
    print(f"  #{pos.ticket} {pos.symbol} {pos.volume:.2f} লট, "
          f"লাভ: {pos.profit:.2f}")

# ফিল্টারসহ Service API
opened_data = await service.get_opened_orders()
positions = opened_data.position_infos
```

### পজিশন বন্ধ করুন

```python
# নির্দিষ্ট পজিশন বন্ধ করুন
await sugar.close_position(ticket)

# নির্দিষ্ট সিম্বলের সব পজিশন বন্ধ করুন
await sugar.close_all_positions("EURUSD")

# সব পজিশন বন্ধ করুন (সব সিম্বল)
await sugar.close_all_positions()
```

### পজিশন পরিবর্তন করুন

```python
# SL/TP পরিবর্তন করুন
await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)

# শুধু Stop Loss পরিবর্তন করুন
await sugar.modify_position_sl(ticket, sl=1.0850)

# শুধু Take Profit পরিবর্তন করুন
await sugar.modify_position_tp(ticket, tp=1.0950)
```

### পজিশনের আকার গণনা করুন

```python
# ঝুঁকির ভিত্তিতে পজিশনের আকার গণনা করুন
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=20)
print(f"20 পিপ SL সহ 2% ঝুঁকির জন্য ভলিউম: {volume:.2f} লট")

# এরপর গণনা করা ভলিউম ব্যবহার করুন
ticket = await sugar.buy_market("EURUSD", volume)
```

## রিটার্ন কোডসমূহ (RetCodes)

**ট্রেডিং অপারেশনের পরে সর্বদা returned_code পরীক্ষা করুন!**

```python
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

# request তৈরি করুন
request = OrderSendRequest(
    symbol="EURUSD",
    volume=0.01,
    operation=pb_trading.TMT5_ORDER_TYPE_BUY,
    price=0.0,  # মার্কেট অর্ডার (ব্রোকার মূল্য নির্ধারণ করবে)
    # ... অন্যান্য ফিল্ড
)

result = await service.place_order(request)

# RetCode পরীক্ষা করুন
if result.returned_code == 10009:  # মার্কেট অর্ডারের ক্ষেত্রে সফল
    print(f"[OK] অর্ডার খোলা হয়েছে: #{result.order}")
elif result.returned_code == 10008:  # পেন্ডিং অর্ডারের ক্ষেত্রে সফল
    print(f"[OK] পেন্ডিং অর্ডার স্থাপন করা হয়েছে: #{result.order}")
else:
    print(f"[X] অর্ডার ব্যর্থ হয়েছে: {result.comment} (কোড {result.returned_code})")
```

**সাধারণ RetCodes:**

- `10009` - মার্কেট অর্ডার সফলভাবে এক্সিকিউট হয়েছে
- `10008` - পেন্ডিং অর্ডার সফলভাবে স্থাপন করা হয়েছে
- `10019` - অপর্যাপ্ত অর্থ (অপর্যাপ্ত মার্জিন)
- `10016` - অবৈধ স্টপ (SL/TP মূল্যের খুব কাছাকাছি)
- `10018` - মার্কেট বন্ধ

সম্পূর্ণ তালিকা: [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)

## ℹ️ error-handling

PyMT5 error পরিচালনার জন্য Python exception ব্যবহার করে:

### ১. সংযোগ/নেটওয়ার্ক error

```python
try:
    result = await service.place_order(request)
except Exception as e:
    print(f"সংযোগ অথবা নেটওয়ার্ক error: {e}")
    return
```

### ২. ট্রেডিং অপারেশনের error (RetCode)

```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"ট্রেড প্রত্যাখ্যাত হয়েছে: {result.comment}")
```

**সর্বদা উভয়টিই পরীক্ষা করুন!**

### প্রস্তাবিত প্যাটার্ন:

```python
try:
    result = await service.place_order(request)

    if result.returned_code == 10009:
        print(f"[OK] সফল: অর্ডার #{result.order}")
    else:
        print(f"[X] ব্যর্থ: {result.comment} (কোড: {result.returned_code})")

except Exception as e:
    print(f"[X] error: {e}")
```

## 📝 ডকুমেন্টেশন

- [MT5Account-এর সম্পূর্ণ ওভারভিউ](../MT5Account/MT5Account.Master.Overview.md) - সম্পূর্ণ API রেফারেন্স (43টি মেথড)
- [MT5Service ওভারভিউ](../MT5Service/MT5Service.Overview.md) - মধ্য-স্তরের wrapper (37টি মেথড)
- [MT5Sugar-এর সম্পূর্ণ ওভারভিউ](../MT5Sugar/MT5Sugar.Master.Overview.md) - উচ্চ-স্তরের Sugar API (62টি মেথড + 7টি প্রপার্টি)
- [ENUMS ব্যবহারের রেফারেন্স](ENUMS_USAGE_REFERENCE.md) - সব ENUM এক জায়গায়

## 🔑 কনফিগারেশন

`load_settings()` ব্যবহার করে `examples/0_common/settings.json` থেকে কনফিগারেশন পড়া হয় — উদাহরণগুলো শুধু এই কনফিগারেশনই ব্যবহার করে (কোনো `.env` স্তর নেই)।

```json
{
  "user": 591129415,
  "password": "YourPassword",
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "MetaQuotes-Demo",
  "test_symbol": "EURUSD",
  "test_volume": 0.01,
  "api_key": "TRIAL"
}
```

আবশ্যক ফিল্ড: `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`। `api_key` ঐচ্ছিক — এটি প্রদান করা না হলে প্রথমে `MRPC_API_KEY` এনভায়রনমেন্ট ভেরিয়েবলের মান ব্যবহার করা হয়, সেটিও না থাকলে `"TRIAL"` ব্যবহার করা হয়।

কনফিগারেশন লোডার সম্পর্কে জানতে [`demo_helpers.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/0_common/demo_helpers.py) দেখুন।

## পরামর্শ

1. **সহজভাবে শুরু করুন** - একবারে একটি উদাহরণের কমেন্ট সরিয়ে সক্রিয় করুন।

2. **Sugar API ব্যবহার করুন** - `buy_market_with_pips()` এবং `calculate_position_size()`-এর মতো মেথডগুলো নিম্ন-স্তরের API ব্যবহারের তুলনায় সহজ।

3. **returned_code পরীক্ষা করুন** - সর্বদা ট্রেডিং অপারেশনের ফলাফল যাচাই করুন (10009 = সফল)।

4. **ডেমো অ্যাকাউন্টে পরীক্ষা করুন** - নিশ্চিত করুন যে আপনি প্রথমে একটি ডেমো অ্যাকাউন্ট ব্যবহার করছেন!

5. **ডকুমেন্টেশন পড়ুন** - [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)-এ সব error কোড ব্যাখ্যা করা হয়েছে।

6. **async/await ব্যবহার করুন** - সব মেথড asynchronous।

7. **Type hints** - আরও সুবিধাজনক ডেভেলপমেন্ট অভিজ্ঞতার জন্য IDE-এর অটোকমপ্লিট সুবিধা ব্যবহার করুন।

8. **উদাহরণগুলো দেখুন** - 15টিরও বেশি কার্যকর উদাহরণের জন্য `examples/` ফোল্ডার দেখুন।

## সাধারণ ভুলসমূহ

[X] **await ব্যবহার করতে ভুলে যাওয়া**

```python
balance = sugar.get_balance()  # await ব্যবহার করতে ভুলবেন না!
```

[+] **সর্বদা await ব্যবহার করুন**

```python
balance = await sugar.get_balance()
```

[X] **exception পরীক্ষা না করা**

```python
ticket = await sugar.buy_market("EURUSD", 0.01)  # কোনো try/except নেই!
```

[+] **সর্বদা exception পরিচালনা করুন**

```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"অর্ডার খোলা হয়েছে: #{ticket}")
except Exception as e:
    print(f"error: {e}")
```

[X] **returned_code পরীক্ষা না করা**

```python
result = await service.place_order(request)
# ধরে নেওয়া হচ্ছে যে অপারেশনটি সফল হয়েছে!
```

[+] **ট্রেডিং অপারেশনের জন্য returned_code পরীক্ষা করুন**

```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"ট্রেড ব্যর্থ হয়েছে: {result.comment}")
    return
```

## সহায়তা পাওয়ার উপায়

- **Protobuf টাইপসমূহ**: সব protobuf ডেফিনিশনের জন্য `package/MetaRpcMT5/` ফোল্ডার দেখুন।
- **error কোডসমূহ**: [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) দেখুন।
- **উদাহরণসমূহ**: কার্যকর কোডের জন্য `examples/` ফোল্ডার দেখুন।
- **API ডকুমেন্টেশন**: সম্পূর্ণ রেফারেন্সের জন্য docs ফোল্ডার দেখুন।

## উদাহরণ: সম্পূর্ণ ট্রেডিং স্ট্র্যাটেজি

নিচে সঠিক error-handling প্রদর্শনকারী একটি সম্পূর্ণ উদাহরণ দেওয়া হলো:

```python
async def run_user_code():
    """আপনার স্যান্ডবক্স ফাংশন - এখানে আপনার কোড লিখুন!"""

    try:
        # কনফিগারেশন লোড করুন
        config = load_settings()
    except Exception as e:
        print(f"কনফিগারেশন error: {e}")
        return

    try:
        # MT5-এর সঙ্গে সংযোগ স্থাপন করুন
        account = await create_and_connect_mt5(config)
    except Exception as e:
        print(f"সংযোগ error: {e}")
        return

    # service এবং sugar wrapper তৈরি করুন
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config.get('test_symbol', 'EURUSD'))

    # অ্যাকাউন্টের তথ্য পান
    try:
        balance = await sugar.get_balance()
        print(f"ব্যালেন্স: {balance:.2f}")
    except Exception as e:
        print(f"ব্যালেন্স সংক্রান্ত error: {e}")
        return

    # ঝুঁকির ভিত্তিতে পজিশনের আকার গণনা করুন (50 পিপ SL সহ 1% ঝুঁকি)
    try:
        volume = await sugar.calculate_position_size("EURUSD",
                                                      risk_percent=1.0,
                                                      sl_pips=50)
    except Exception as e:
        print(f"পজিশনের আকার সংক্রান্ত error: {e}")
        return

    # গণনা করা ভলিউম দিয়ে পজিশন খুলুন
    try:
        ticket = await sugar.buy_market_with_pips("EURUSD", volume,
                                                   sl_pips=50, tp_pips=100)
        print(f"[OK] পজিশন খোলা হয়েছে: #{ticket}, {volume:.2f} লট সহ")
    except Exception as e:
        print(f"অর্ডার সংক্রান্ত error: {e}")
        return

    print("স্ট্র্যাটেজির এক্সিকিউশন সম্পন্ন হয়েছে!")

if __name__ == "__main__":
    asyncio.run(run_user_code())
```

**শুভ ট্রেডিং!**

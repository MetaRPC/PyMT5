# User Code Sandbox လမ်းညွှန်

## ဒါက ဘာလဲ

ဒါက Python နဲ့ ကိုယ်ပိုင် MT5 အရောင်းအဝယ် ကုဒ် ရေးဖို့ **သင့် sandbox** ပါ။ ချိတ်ဆက်မှု ပြင်ဆင်ပြီးသား — သင့် အရောင်းအဝယ် ကုဒ် ကို ထည့်ရုံပါ။

## 🏁 အမြန် စတင်ခြင်း

1. **main.py ထဲမှာ case ဖွင့်ထားပြီး**
   - `examples/main.py` ကို ဖွင့်ပါ
   - user code sandbox အတွက် case "17" သုံးလို့ ရပါတယ်

2. **`examples/5_usercode/17_usercode.py` ကို ဖွင့်ပါ**
   - ကိုယ့်ကုဒ် ရေးပါ၊ ဒါမှမဟုတ် ဥပမာ တွေက comment ဖြုတ်ပါ

3. **မောင်းပါ:**
   ```bash
   cd examples
   python main.py usercode
   ```

ဒါပဲ။ သင့်ကုဒ် က MT5 ချိတ်ဆက်မှု အပြည့် နဲ့ အလုပ်လုပ်ပါမယ်။

## ဘယ်လို သုံးမလဲ

### ရွေးချယ်မှု ၁: ဥပမာ တွေက comment ဖြုတ်ပါ

ဖိုင်ထဲမှာ သုံးလို့ရတဲ့ ဥပမာ 5 ခု ရှိပါတယ်။

```python
# ဥပမာ 1: အကောင့် balance ယူ (Sugar - အလွယ်ဆုံး)
# balance = await sugar.get_balance()
# print(f"balance: {balance:.2f}")
```

ဖွင့်ချင်ရင် `#` ကို ဖြုတ်ပါ။

### ရွေးချယ်မှု ၂: ကိုယ့်ကုဒ် ရေးပါ

အမှတ်အသားတွေ ကြားမှာ သင့်ကုဒ် ကို ထည့်ပါ။

```python
# =================================================================
# ဒီမှာ ကုဒ် ရေး
# =================================================================

# ဒီမှာ အရောင်းအဝယ် နည်းဗျူဟာ ရေး...

# TODO: ဒီမှာ အရောင်းအဝယ် ကုဒ် ရေး
```

## သုံးနိုင်တဲ့ command

ကုဒ် ကို ဒီလို မောင်းပါ။

```bash
# examples ဖိုလ်ဒါ ကနေ
python main.py usercode
python main.py 17
python main.py user
python main.py sandbox
```

## ပြင်ဆင်ပြီးသား အရာ

+ **ချိတ်ဆက်မှု** - MT5 terminal ကို gRPC နဲ့ ချိတ်ထားပြီး

+ **ပြင်ဆင်ချက်** - `examples/0_common/settings.json` ကနေ ဖတ်ထားပြီး

+ **account** - အနိမ့်အဆင့် gRPC client (MT5Account)

+ **service** - အလယ်အဆင့် wrapper (MT5Service)

+ **sugar** - အမြင့်အဆင့် Sugar API (MT5Sugar)

+ **async/await** - မက်သဒ် အားလုံး asynchronous

## 🧩 API အဆင့် ရောသုံးလို့ ရသလား

**ရပါတယ်။** ဖိုင် တစ်ခုတည်းမှာ အဆင့် သုံးခုလုံး သုံးနိုင်ပါတယ်။

```python
# အနိမ့်အဆင့် (gRPC protobuf တိုက်ရိုက်)
summary = await account.account_summary()
balance_pb = summary.account_balance

# အလယ်အဆင့် (MT5Service)
account_info = await service.get_account_summary()
balance_svc = account_info.balance

# အမြင့်အဆင့် (MT5Sugar)
balance_sugar = await sugar.get_balance()
```

ကိန်းရှင် သုံးခု တစ်ပြိုင်နက် ရပါတယ်။

- `account` - ထိန်းချုပ်မှု အပြည့် (gRPC protobuf)
- `service` - အဆင်ပြေတဲ့ မက်သဒ် (Service အလွှာ)
- `sugar` - အရိုးရှင်းဆုံး (Sugar API)

## အမြန် ကိုးကားချက်

### အကောင့် အချက်အလက် ယူခြင်း

```python
# Sugar API (အလွယ်ဆုံး)
balance = await sugar.get_balance()
print(f"balance: {balance:.2f}")

# Service API (အသေးစိတ် ပို)
account_info = await service.get_account_summary()
print(f"balance: {account_info.balance:.2f} {account_info.currency}")
print(f"equity:  {account_info.equity:.2f}")

# Account API (ထိန်းချုပ်မှု အပြည့်)
summary = await account.account_summary()
print(f"balance: {summary.account_balance:.2f}")
```

### လက်ရှိ ဈေး ယူခြင်း

```python
# Sugar API
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
print(f"EURUSD: bid={bid:.5f}, ask={ask:.5f}")

# Service API
tick = await service.get_symbol_tick("EURUSD")
print(f"EURUSD bid: {tick.bid:.5f}, ask: {tick.ask:.5f}")
```

### market order ဖွင့်ခြင်း

```python
# Sugar API (အလွယ်ဆုံး)
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"order ဖွင့်ပြီး: #{ticket}")
except Exception as e:
    print(f"order မအောင်ဘူး: {e}")

# SL/TP ကို pip နဲ့
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

# အန္တရာယ် အလိုက် position အရွယ် တွက် (2%၊ SL pip 50)
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

### pending order တင်ခြင်း

```python
# BUY LIMIT ကို ဈေး အမှန် နဲ့၊ SL/TP ကို pip နဲ့ order တင်
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.0850,
                                          sl_pips=20, tp_pips=30)

# BUY STOP ကို ဈေး အမှန် နဲ့ order တင်
ticket = await sugar.buy_stop("EURUSD", 0.01, price=1.0950)

# SELL LIMIT ကို ဈေး အမှန် နဲ့ SL/TP နဲ့ order တင်
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=1.1050,
                                           sl=1.1070, tp=1.1030)
```

### ဖွင့်ထားတဲ့ position ယူခြင်း

```python
# Sugar API
positions = await sugar.get_open_positions()
print(f"ဖွင့်ထားတဲ့ position: {len(positions)}")
for pos in positions:
    print(f"  #{pos.ticket} {pos.symbol} lot {pos.volume:.2f}, "
          f"အမြတ်: {pos.profit:.2f}")

# Service API၊ စစ်ထုတ်ချက် ပါ
opened_data = await service.get_opened_orders()
positions = opened_data.position_infos
```

### position ပိတ်ခြင်း

```python
# position သတ်မှတ် ပိတ်
await sugar.close_position(ticket)

# symbol ရဲ့ position အားလုံး ပိတ်
await sugar.close_all_positions("EURUSD")

# position အားလုံး ပိတ် (symbol အားလုံး)
await sugar.close_all_positions()
```

### position ပြင်ခြင်း

```python
# SL/TP ပြင်
await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)

# Stop Loss ပဲ ပြင်
await sugar.modify_position_sl(ticket, sl=1.0850)

# Take Profit ပဲ ပြင်
await sugar.modify_position_tp(ticket, tp=1.0950)
```

### position အရွယ် တွက်ခြင်း

```python
# အန္တရာယ် အလိုက် position အရွယ် တွက်
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=20)
print(f"အန္တရာယ် 2%၊ SL pip 20 အတွက် volume: lot {volume:.2f}")

# ပြီးမှ တွက်ထားတဲ့ volume သုံး
ticket = await sugar.buy_market("EURUSD", volume)
```

## return code (RetCode)

**အရောင်းအဝယ် လုပ်ဆောင်ချက် ပြီးရင် returned_code ကို အမြဲ စစ်ပါ။**

```python
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

# တောင်းဆိုမှု ဆောက်
request = OrderSendRequest(
    symbol="EURUSD",
    volume=0.01,
    operation=pb_trading.TMT5_ORDER_TYPE_BUY,
    price=0.0,  # ဈေးကွက် order (ဈေး ကို broker က ဖြည့်)
    # ... တခြား အကွက်
)

result = await service.place_order(request)

# RetCode စစ်
if result.returned_code == 10009:  # ဈေးကွက် order အောင်
    print(f"[OK] order ဖွင့်ပြီး: #{result.order}")
elif result.returned_code == 10008:  # စောင့်နေတဲ့ order အောင်
    print(f"[OK] စောင့်နေတဲ့ order တင်ပြီး: #{result.order}")
else:
    print(f"[X] order မအောင်ဘူး: {result.comment} (ကုဒ် {result.returned_code})")
```

**အဖြစ်များတဲ့ RetCode:**

- `10009` - market order အောင်မြင်စွာ အကောင်အထည် ပေါ်ပါတယ်
- `10008` - pending order အောင်မြင်စွာ တင်ပြီး
- `10019` - ငွေ မလုံလောက် (margin မလုံလောက်)
- `10016` - stop မမှန် (SL/TP က ဈေး နဲ့ အရမ်းနီး)
- `10018` - ဈေးကွက် ပိတ်နေ

စာရင်း အပြည့်: [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)

## ℹ️ အမှား ကိုင်တွယ်ခြင်း

PyMT5 က အမှား အတွက် Python ခြွင်းချက် သုံးပါတယ်။

### 1. ချိတ်ဆက်မှု/ကွန်ရက် အမှား

```python
try:
    result = await service.place_order(request)
except Exception as e:
    print(f"ချိတ်ဆက်မှု သို့မဟုတ် ကွန်ရက် အမှား: {e}")
    return
```

### 2. အရောင်းအဝယ် လုပ်ဆောင်ချက် အမှား (RetCode)

```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"အရောင်းအဝယ် ငြင်းခံရတယ်: {result.comment}")
```

**နှစ်ခုလုံး အမြဲ စစ်ပါ။**

### အကြံပြု ပုံစံ:

```python
try:
    result = await service.place_order(request)

    if result.returned_code == 10009:
        print(f"[OK] အောင်ပြီ: order #{result.order}")
    else:
        print(f"[X] မအောင်ဘူး: {result.comment} (ကုဒ်: {result.returned_code})")

except Exception as e:
    print(f"[X] အမှား: {e}")
```

## 📝 စာရွက်စာတမ်း

- [MT5Account ပင်မ အကျဉ်းချုပ်](../MT5Account/MT5Account.Master.Overview.md) - API ကိုးကားချက် အစုံ (မက်သဒ် 43)
- [MT5Service အကျဉ်းချုပ်](../MT5Service/MT5Service.Overview.md) - အလယ်အဆင့် wrapper (မက်သဒ် 37)
- [MT5Sugar ပင်မ အကျဉ်းချုပ်](../MT5Sugar/MT5Sugar.Master.Overview.md) - အမြင့်အဆင့် Sugar API (မက်သဒ် 62 + ဂုဏ်သတ္တိ 7)
- [ENUM အသုံး ကိုးကားချက်](ENUMS_USAGE_REFERENCE.md) - ENUM အားလုံး တစ်နေရာတည်း

## 🔑 ပြင်ဆင်ချက်

ပြင်ဆင်ချက် ကို `examples/0_common/settings.json` ကနေ `load_settings()` က ဖတ်ပါတယ် — ဥပမာတွေ သုံးတဲ့ ပြင်ဆင်ချက် က ဒါပဲ (`.env` အလွှာ မရှိပါ)။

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

လိုအပ်: `user`၊ `password`၊ `grpc_server`၊ `mt_cluster`၊ `test_symbol`။ `api_key` က ရွေးချယ်နိုင်ပါတယ် — မရှိရင် `MRPC_API_KEY` ပတ်ဝန်းကျင် ကိန်းရှင်၊ ပြီးရင် `"TRIAL"` ကို သုံးပါတယ်။

ဖတ်တဲ့ ကုဒ် က [`demo_helpers.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/0_common/demo_helpers.py) မှာ ရှိပါတယ်။

## အကြံပြုချက်

1. **ရိုးရိုး ကနေ စပါ** - ဥပမာ တစ်ခုချင်း comment ဖြုတ်ပါ

2. **Sugar API သုံးပါ** - `buy_market_with_pips()` နဲ့ 
`calculate_position_size()` က အနိမ့်အဆင့် ထက် လွယ်ပါတယ်

3. **returned_code စစ်ပါ** - အရောင်းအဝယ် လုပ်ဆောင်ချက် ကို အမြဲ စစ်ပါ (10009 = အောင်မြင်)

4. **demo ပေါ်မှာ စမ်းပါ** - demo အကောင့် သုံးနေတာ သေချာအောင် အရင် လုပ်ပါ

5. **စာရွက်စာတမ်း ဖတ်ပါ** - [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) က အမှား ကုဒ် အားလုံး ရှင်းပါတယ်

6. **async/await သုံးပါ** - မက်သဒ် အားလုံး asynchronous

7. **အမျိုးအစား အရိပ်အမြွက်** - IDE အလိုအလျောက် ဖြည့်စွက် ကို သုံးပါ

8. **ဥပမာ ကြည့်ပါ** - `examples/` ဖိုလ်ဒါ မှာ အလုပ်လုပ်တဲ့ ဥပမာ 15+ ရှိပါတယ်

## အဖြစ်များတဲ့ အမှား

[X] **await မသုံးမိ**
```python
balance = sugar.get_balance()  # await မမေ့နဲ့!
```

[+] **await ကို အမြဲ သုံးပါ**
```python
balance = await sugar.get_balance()
```

[X] **ခြွင်းချက် မစစ်မိ**
```python
ticket = await sugar.buy_market("EURUSD", 0.01)  # try/except မရှိ!
```

[+] **ခြွင်းချက် ကို အမြဲ ကိုင်ပါ**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"order ဖွင့်ပြီး: #{ticket}")
except Exception as e:
    print(f"အမှား: {e}")
```

[X] **returned_code မစစ်မိ**
```python
result = await service.place_order(request)
# အောင်ပြီ လို့ ယူဆ! ခေါ်မှု မအောင်မြင်နိုင်!
```

[+] **အရောင်းအဝယ် လုပ်ဆောင်ချက် အတွက် returned_code စစ်ပါ**
```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"အရောင်းအဝယ် မအောင်ဘူး: {result.comment}")
    return
```

## အကူအညီ ရယူခြင်း

- **protobuf အမျိုးအစား**: protobuf အဓိပ္ပာယ် အားလုံး အတွက် `package/MetaRpcMT5/` ဖိုလ်ဒါ ကြည့်ပါ
- **အမှား ကုဒ်**: [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) ကြည့်ပါ
- **ဥပမာ**: အလုပ်လုပ်တဲ့ ကုဒ် အတွက် `examples/` ဖိုလ်ဒါ ကြည့်ပါ
- **API စာရွက်စာတမ်း**: ကိုးကားချက် အစုံ အတွက် docs ဖိုလ်ဒါ ကြည့်ပါ

## ဥပမာ: အရောင်းအဝယ် ဗျူဟာ အစုံ

အမှား ကိုင်တွယ်ပုံ မှန် ကို ပြတဲ့ ဥပမာ အစုံ။

```python
async def run_user_code():
    """sandbox လုပ်ဆောင်ချက် — ကုဒ် ကို ဒီမှာ ရေး။"""

    try:
        # ပြင်ဆင်ချက် ဖွင့်
        config = load_settings()
    except Exception as e:
        print(f"ပြင်ဆင်ချက် အမှား: {e}")
        return

    try:
        # MT5 ချိတ်
        account = await create_and_connect_mt5(config)
    except Exception as e:
        print(f"ချိတ်ဆက်မှု အမှား: {e}")
        return

    # service နဲ့ sugar အုပ် ဆောက်
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config.get('test_symbol', 'EURUSD'))

    # အကောင့် အချက်အလက် ယူ
    try:
        balance = await sugar.get_balance()
        print(f"balance: {balance:.2f}")
    except Exception as e:
        print(f"balance အမှား: {e}")
        return

    # အန္တရာယ် အလိုက် position အရွယ် တွက် (1%၊ SL pip 50)
    try:
        volume = await sugar.calculate_position_size("EURUSD",
                                                      risk_percent=1.0,
                                                      sl_pips=50)
    except Exception as e:
        print(f"position အရွယ် အမှား: {e}")
        return

    # တွက်ထားတဲ့ volume နဲ့ position ဖွင့်
    try:
        ticket = await sugar.buy_market_with_pips("EURUSD", volume,
                                                   sl_pips=50, tp_pips=100)
        print(f"[OK] position ဖွင့်ပြီး: #{ticket}၊ lot {volume:.2f}")
    except Exception as e:
        print(f"order အမှား: {e}")
        return

    print("ဗျူဟာ အလုပ် ပြီးပြီ!")


if __name__ == "__main__":
    asyncio.run(run_user_code())
```

**အရောင်းအဝယ် အောင်မြင်ပါစေ။**

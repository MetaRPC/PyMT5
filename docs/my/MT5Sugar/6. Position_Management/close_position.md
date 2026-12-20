# position အပြည့် ပိတ် (`close_position`)

> **Sugar မက်သဒ်:** ခေါ်ဆို တစ်ခုတည်း နဲ့ ticket နံပါတ် နဲ့ ဖွင့်ထားတဲ့ position ပိတ်တယ်။

**API အချက်အလက်:**

* **မက်သဒ်:** `sugar.close_position(ticket: int)`
* **ပြန်လာတဲ့ တန်ဖိုး:** ပိတ် အောင်ရင် `True`၊ မအောင်ရင် `False`
* **အလွှာ: အမြင့်** (MT5Sugar)

---

## မက်သဒ် လက်မှတ်

```python
async def close_position(self, ticket: int) -> bool
```

---

## 🔽 ထည့်သွင်း ပါရာမီတာ

| ပါရာမီတာ | အမျိုးအစား | လိုအပ် | မူလတန်ဖိုး | ဖော်ပြချက် |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | ဟုတ် | - | ပိတ်မယ့် position ticket နံပါတ် |

---

## ပြန်လာတဲ့ တန်ဖိုး

| အမျိုးအစား | ဖော်ပြချက် |
|------|-------------|
| `bool` | position ပိတ် အောင်ရင် `True` (`return_code == 10009`)၊ မအောင်ရင် `False` |

---

## 🏛️ အဓိက အချက်

**ဘာလုပ်သလဲ:**

- ticket နံပါတ် နဲ့ position အပြည့် ပိတ်တယ်
- ပြောင်းပြန် market order ကို အလိုအလျောက် ဆောက်တယ် (BUY→SELL, SELL→BUY)
- အောင်/မအောင် ကို bool ပြန်ပေးတယ်
- terminal က ပြန်တဲ့ ကုဒ် ကို စစ်တယ်

**အဓိက လုပ်ပုံ:**

- BUY position ကို BID ဈေး မှာ SELL နဲ့ ပိတ်တယ်
- SELL position ကို ASK ဈေး မှာ BUY နဲ့ ပိတ်တယ်
- ပိတ် မအောင်ရင် ခြွင်းချက် မပစ်ဘဲ `False` ပြန်တယ်
- အောင်ရင် terminal ကနေ position ပျောက်တယ်

---

## ⚡ အတွင်းပိုင်း

```
MT5Sugar.close_position()
    ↓ builds OrderCloseRequest
MT5Service.close_order()
    ↓ calls
MT5Account.order_close()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ MT5 Terminal
```

**ခေါ်ဆို ကွင်းဆက်:**

1. Sugar က ticket ပါတဲ့ OrderCloseRequest ဆောက်တယ်
2. Sugar က `Service.close_order()` ခေါ်တယ်
3. Service က `Account.order_close()` ဆီ ပို့တယ်
4. Account က terminal ဆီ gRPC တောင်းဆိုမှု ပို့တယ်
5. terminal က position ပိတ်ဖို့ ပြောင်းပြန် market order ဆောက်တယ်
6. Sugar က `return_code == 10009` (`TRADE_RETCODE_DONE`) ကို စစ်တယ်
7. အောင်ရင် `True`၊ မအောင်ရင် `False` ပြန်တယ်

**ဆက်စပ် ဖိုင်:**

- Sugar: `src/pymt5/mt5_sugar.py:1141`
- Service: `src/pymt5/mt5_service.py:996`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1803`

---

## ဘယ်အချိန် သုံးမလဲ

**`close_position()` သုံးသင့်ချိန်:**

- position ကနေ အပြည့် ထွက်ချင်
- အမြတ် ယူ၊ ဒါမှမဟုတ် အရှုံး ကို ကိုယ်တိုင် ဖြတ်
- အရေးပေါ် position ပိတ်
- အရောင်းအဝယ် အချိန် ကုန်ရင် ရှင်း

**မသုံးသင့်တဲ့ အချိန်:**

- တစ်စိတ်တစ်ပိုင်း ပိတ်ချင် (`close_position_partial()` သုံး)
- position အားလုံး ပိတ်ချင် (`close_all_positions()` သုံး)
- position ပိတ်ပြီးသား

---

## 🔗 ဥပမာ

### ဥပမာ 1: အခြေခံ position ပိတ်

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_close():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # position ဖွင့်
    ticket = await sugar.buy_market(volume=0.1)
    print(f"position ဖွင့်ပြီး: #{ticket}")

    # position ပိတ်
    success = await sugar.close_position(ticket)

    if success:
        print(f"position #{ticket} ပိတ်တာ အောင်မြင်တယ်")
    else:
        print(f"position #{ticket} ပိတ်တာ မအောင်မြင်နိုင်")
```

### ဥပမာ 2: အမြတ် စစ်ပြီး ပိတ်

```python
async def close_with_profit_check():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # position ဖွင့်
    ticket = await sugar.buy_market(volume=0.1)

    # အမြတ် စောင့်ကြည့်
    while True:
        profit = await sugar.get_floating_profit()
        print(f"လက်ရှိ အမြတ်: ${profit:.2f}")

        # အမြတ် $50 ရရင်၊ ဒါမှမဟုတ် အရှုံး $20 ရရင် ပိတ်
        if profit >= 50 or profit <= -20:
            success = await sugar.close_position(ticket)

            if success:
                print(f"${profit:.2f} မှာ position ပိတ်ပြီး")
                break
            else:
                print("ပိတ်တာ မအောင်မြင်နိုင်၊ ပြန်ကြိုးစားမယ်...")

        await asyncio.sleep(5)
```

### ဥပမာ 3: position အများ ပိတ်

```python
async def close_multiple():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # position အများ ဖွင့်
    tickets = []
    for i in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)
        print(f"position {i+1}: #{ticket}")

    # position တစ်ခုစီ ပိတ်
    for ticket in tickets:
        success = await sugar.close_position(ticket)

        if success:
            print(f"#{ticket} ပိတ်ပြီး")
        else:
            print(f"#{ticket} မအောင်မြင်နိုင်")
```

---

## အဖြစ်များတဲ့ အမှား

**အမှား 1: ပြန်လာတဲ့ တန်ဖိုး မစစ်**
```python
# အမှား: ပိတ်တာ အမြဲ အောင်မယ် လို့ ထင်
await sugar.close_position(ticket)
# ပိတ်တာ မအောင်ရင် position က ဖွင့်နေသေးနိုင်!
```

**ဖြေရှင်းနည်း:** ပြန်လာတဲ့ တန်ဖိုး ကို အမြဲ စစ်ပါ
```python
success = await sugar.close_position(ticket)

if not success:
    print(f"position {ticket} ပိတ်တာ မအောင်မြင်နိုင်")
    # မအောင်ရင် ကိုင်တွယ် (ပြန်ကြိုးစား၊ သတိပေး၊ စသဖြင့်)
```

**အမှား 2: ပိတ်ပြီးသား position ကို ထပ် ပိတ်**
```python
# position ပိတ်
await sugar.close_position(ticket)

# အမှား: ထပ် ပိတ်ဖို့ ကြိုးစား
await sugar.close_position(ticket)  # False ပြန်
```

**ဖြေရှင်းနည်း:** ပိတ်ပြီးသား position ကို မှတ်ထားပါ
```python
success = await sugar.close_position(ticket)

if success:
    closed_tickets.add(ticket)

# နောက်မှ: ပိတ်ခင် စစ်
if ticket not in closed_tickets:
    await sugar.close_position(ticket)
```

**အမှား 3: ဈေးကွက် အခြေအနေ ကို လျစ်လျူ**
```python
# စနေ တနင်္ဂနွေ ဈေးကွက် ပိတ်
success = await sugar.close_position(ticket)  # False ပြန်
```

**ဖြေရှင်းနည်း:** ဈေးကွက် ဖွင့်ချိန် စစ်ပါ၊ ဒါမှမဟုတ် မအောင်တာ ကို သေသပ်စွာ ကိုင်ပါ
```python
success = await sugar.close_position(ticket)

if not success:
    # ဈေးကွက် ပိတ်တာ၊ ချိတ်ဆက်မှု ပြဿနာ၊ စသဖြင့် ဖြစ်နိုင်
    print("ပိတ်တာ မအောင်မြင်နိုင် - ဈေးကွက် အခြေအနေ စစ်ပါ")
```

---

## အကြံပြုချက်

**အကြံ 1: ပိုခိုင်အောင် try-except နဲ့ သုံး**
```python
try:
    success = await sugar.close_position(ticket)

    if success:
        print("position ပိတ်ပြီး")
    else:
        print("ပိတ်တာ False ပြန်လာတယ်")

except Exception as e:
    print(f"ပိတ်နေရင်း ခြွင်းချက်: {e}")
```

**အကြံ 2: position အမြတ် စစ်တာ နဲ့ တွဲ**
```python
# ပိတ်ခင် နောက်ဆုံး အမြတ် ယူ
profit = await sugar.get_floating_profit()

success = await sugar.close_position(ticket)

if success:
    print(f"အမြတ် ${profit:.2f} နဲ့ ပိတ်ပြီး")
```

**အကြံ 3: magic နံပါတ် နဲ့ position ပိတ်**
```python
# position အားလုံး ယူ
positions_data = await sugar._service.get_opened_orders()

# သတ်မှတ် magic ပါတဲ့ position ပဲ ပိတ်
magic_to_close = 12345

for pos in positions_data.position_infos:
    if pos.magic_number == magic_to_close:
        success = await sugar.close_position(pos.ticket)
        print(f"magic {magic_to_close} ပိတ်ပြီး: #{pos.ticket}")
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

- [close_all_positions](close_all_positions.md) - ဖွင့်ထားတဲ့ position အားလုံး ပိတ်
- [close_position_partial](close_position_partial.md) - position ကို တစ်စိတ်တစ်ပိုင်း ပိတ်
- [buy_market](../4.%20Simple_Trading/buy_market.md) - BUY position ဖွင့်
- [sell_market](../4.%20Simple_Trading/sell_market.md) - SELL position ဖွင့်

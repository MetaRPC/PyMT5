# position တစ်စိတ်တစ်ပိုင်း ပိတ် (`close_position_partial`)

> **Sugar မက်သဒ်:** သတ်မှတ် ပမာဏ နဲ့ position တစ်စိတ်တစ်ပိုင်း ပိတ်တယ်။

**API အချက်အလက်:**

* **မက်သဒ်:** `sugar.close_position_partial(ticket, volume)`
* **ပြန်လာတဲ့ တန်ဖိုး:** တစ်စိတ်တစ်ပိုင်း ပိတ် အောင်ရင် `True`၊ မအောင်ရင် `False`
* **အလွှာ: အမြင့်** (MT5Sugar)

---

## မက်သဒ် လက်မှတ်

```python
async def close_position_partial(self, ticket: int, volume: float) -> bool
```

---

## 🔽 ထည့်သွင်း ပါရာမီတာ

| ပါရာမီတာ | အမျိုးအစား | လိုအပ် | မူလတန်ဖိုး | ဖော်ပြချက် |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | ဟုတ် | - | position ticket နံပါတ် |
| `volume` | `float` | ဟုတ် | - | ပိတ်မယ့် ပမာဏ (position ပမာဏ ထက် နည်းရမယ်) |

---

## ပြန်လာတဲ့ တန်ဖိုး

| အမျိုးအစား | ဖော်ပြချက် |
|------|-------------|
| `bool` | တစ်စိတ်တစ်ပိုင်း ပိတ် အောင်ရင် `True` (`return_code == 10009`)၊ မအောင်ရင် `False` |

**ပစ်တဲ့ ခြွင်းချက်:**

- position မတွေ့ရင် `ValueError`
- ပမာဏ က position ပမာဏ ထက် ကြီး၊ ဒါမှမဟုတ် တူရင် `ValueError`

---

## 🏛️ အဓိက အချက်

**ဘာလုပ်သလဲ:**

- ဖွင့်ထားတဲ့ position ရဲ့ သတ်မှတ် ပမာဏ ကို ပိတ်တယ်
- ကျန် ပမာဏ က မူလ position အဖြစ် ကျန်တယ်
- သတ်မှတ် ပမာဏ အတွက် ပြောင်းပြန် market order ဆောက်တယ်
- မူလ position ticket က ပမာဏ လျှော့ပြီး ကျန်တယ်

**အဓိက လုပ်ပုံ:**

- ပမာဏ က position ပမာဏ ထက် နည်းရမယ်
- BUY position: BID ဈေး မှာ SELL နဲ့ ပိတ်တယ်
- SELL position: ASK ဈေး မှာ BUY နဲ့ ပိတ်တယ်
- ကျန် position က ticket နံပါတ် အတူတူ
- မူလ slippage point 10 သုံးတယ်

---

## ⚡ အတွင်းပိုင်း

```
MT5Sugar.close_position_partial()
    ↓ fetches position
MT5Service.get_opened_orders()
    ↓ validates volume < position.volume
    ↓ determines opposite order type
    ↓ fetches current price
MT5Service.get_symbol_tick()
    ↓ builds OrderSendRequest (opposite direction)
MT5Service.place_order()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**ခေါ်ဆို ကွင်းဆက်:**

1. ကိုက်တဲ့ ticket ရှာဖို့ Sugar က position အားလုံး ယူတယ်
2. position မတွေ့ရင် `ValueError` ပစ်တယ်
3. ပမာဏ က position ပမာဏ ထက် နည်းသလား စစ်တယ် (ကြီး၊ ဒါမှမဟုတ် တူရင် ပစ်တယ်)
4. ပြောင်းပြန် order အမျိုးအစား ဆုံးဖြတ်တယ် (BUY→SELL, SELL→BUY)
5. လက်ရှိ tick ဈေး ယူတယ် (SELL ဆိုရင် BID၊ BUY ဆိုရင် ASK)
6. ပြောင်းပြန် လုပ်ဆောင်ချက် နဲ့ တစ်စိတ်တစ်ပိုင်း ပမာဏ ပါတဲ့ OrderSendRequest ဆောက်တယ်
7. `Service.place_order()` ကနေ order ပို့တယ်
8. `returned_code == 10009` ဆိုရင် `True` ပြန်တယ်

**ဆက်စပ် ဖိုင်:**

- Sugar: `src/pymt5/mt5_sugar.py:1241`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## ဘယ်အချိန် သုံးမလဲ

**`close_position_partial()` သုံးသင့်ချိန်:**

- ပစ်မှတ် မှာ အမြတ် တစ်စိတ်တစ်ပိုင်း ယူ
- position ကနေ တဖြည်းဖြည်း လျှော့ထွက်
- position ဖွင့်ထားပြီး အန္တရာယ် လျှော့
- အဆင့်လိုက် ထွက်တဲ့ နည်း

**မသုံးသင့်တဲ့ အချိန်:**

- position အပြည့် ပိတ်ချင် (`close_position()` သုံး)
- ပမာဏ က position ပမာဏ နဲ့ တူ၊ ဒါမှမဟုတ် ကျော်
- position ပိတ်ပြီးသား

---

## 🔗 ဥပမာ

### ဥပမာ 1: အမြတ် တစ်ဝက် ယူ

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def take_half_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # lot 0.1 position ဖွင့်
    ticket = await sugar.buy_market(volume=0.10)
    print(f"position ဖွင့်ပြီး: #{ticket}၊ lot 0.10")

    # အမြတ် စောင့် (ရိုးရှင်းထား)
    profit = await sugar.get_floating_profit()
    while profit < 50:
        await asyncio.sleep(5)
        profit = await sugar.get_floating_profit()

    # position တစ်ဝက် ပိတ်
    success = await sugar.close_position_partial(ticket, volume=0.05)

    if success:
        print("lot 0.05 ပိတ်ပြီး၊ lot 0.05 ကျန်")
    else:
        print("တစ်စိတ်တစ်ပိုင်း ပိတ်တာ မအောင်မြင်နိုင်")

```

### ဥပမာ 2: အဆင့်လိုက် ထွက်တဲ့ နည်း

```python
async def tiered_exit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # lot 0.3 position ဖွင့်
    ticket = await sugar.buy_market(volume=0.30)
    entry_price = await sugar.get_ask()

    print(f"position: #{ticket}၊ lot 0.30၊ ဈေး {entry_price}")

    # အဆင့် 3 ဆင့် ထွက်
    targets = [
        (entry_price + 0.0030, 0.10, "ပစ်မှတ် 1: pip +30"),
        (entry_price + 0.0060, 0.10, "ပစ်မှတ် 2: pip +60"),
        (entry_price + 0.0100, 0.10, "ပစ်မှတ် 3: pip +100")
    ]

    for target_price, close_volume, label in targets:
        # ဈေး က ပစ်မှတ် ရောက်အောင် စောင့်
        while True:
            current = await sugar.get_bid()

            if current >= target_price:
                success = await sugar.close_position_partial(
                    ticket,
                    volume=close_volume
                )

                if success:
                    print(f"{label} - lot {close_volume} ပိတ်ပြီး")
                    break

            await asyncio.sleep(5)

    print("ပစ်မှတ် အားလုံး ရောက်ပြီ၊ position အပြည့် ပိတ်ပြီး")

```

### ဥပမာ 3: အမြတ် ရရင် အန္တရာယ် လျှော့

```python
async def reduce_risk_on_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # position ဖွင့်
    ticket = await sugar.buy_market(volume=0.20)
    entry_price = await sugar.get_ask()

    # pip 50 အမြတ် ရရင် 75% ပိတ်၊ 25% ဆက်ထား
    while True:
        current_price = await sugar.get_bid()
        profit_pips = (current_price - entry_price) / 0.0001

        if profit_pips >= 50:
            # lot 0.15 ပိတ် (75%)၊ lot 0.05 ချန် (25%)
            success = await sugar.close_position_partial(
                ticket,
                volume=0.15
            )

            if success:
                print("75% ပိတ်ပြီး၊ 25% ကို trailing stop နဲ့ ဆက်ထားမယ်")

                # ကျန် lot 0.05 ကို အရှုံးအမြတ် မရှိတဲ့ ဈေး ဆီ ရွှေ့
                await sugar.modify_position_sltp(
                    ticket,
                    sl=entry_price,
                    tp=None
                )
                break

        await asyncio.sleep(5)

```

---

## အဖြစ်များတဲ့ အမှား

**အမှား 1: ပမာဏ ကြီးလွန်း**
```python
# position မှာ lot 0.10 ရှိ
ticket = await sugar.buy_market(volume=0.10)

# အမှား: 0.10 ဒါမှမဟုတ် ပိုများတာ ပိတ်လို့ မရ
try:
    await sugar.close_position_partial(ticket, volume=0.10)
except ValueError as e:
    print(e)  # "တစ်စိတ်တစ်ပိုင်း ပမာဏ က position ပမာဏ ထက် နည်းရမယ်"
```

**ဖြေရှင်းနည်း:** position ပမာဏ ထက် အမြဲ နည်းအောင် ပိတ်ပါ
```python
# တစ်စိတ်တစ်ပိုင်း ပဲ ပိတ်၊ အပြည့် မပိတ်
await sugar.close_position_partial(ticket, volume=0.05)  # ရ
await sugar.close_position_partial(ticket, volume=0.09)  # ရ
```

**အမှား 2: ကျန် ပမာဏ ကို မမှတ်**
```python
# lot 0.10 ဖွင့်
ticket = await sugar.buy_market(volume=0.10)

# lot 0.05 ပိတ်
await sugar.close_position_partial(ticket, volume=0.05)

# အမှား: 0.06 ပိတ်လို့ မရ (ကျန် lot 0.05 ပဲ)
await sugar.close_position_partial(ticket, volume=0.06)
```

**ဖြေရှင်းနည်း:** ကျန် ပမာဏ ကို မှတ်ပါ၊ ဒါမှမဟုတ် စစ်ပါ
```python
# ပိတ်ခင် position ပမာဏ စစ်
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        remaining = pos.volume
        print(f"ကျန်တဲ့ ပမာဏ: {remaining}")

        # ကျန်တာ ပဲ ပိတ်
        close_vol = min(0.05, remaining)
        await sugar.close_position_partial(ticket, close_vol)
```

**အမှား 3: တစ်စိတ်တစ်ပိုင်း အကြိမ်များ ပိတ်ရင် ပမာဏ မပြင်**
```python
# lot 0.30 ဖွင့်
ticket = await sugar.buy_market(volume=0.30)

# အဆင့်လိုက် ပိတ်
await sugar.close_position_partial(ticket, 0.10)  # ကျန် 0.20
await sugar.close_position_partial(ticket, 0.10)  # ကျန် 0.10
await sugar.close_position_partial(ticket, 0.10)  # ကျန် 0.00

# အမှား: position အပြည့် ပိတ်ပြီး၊ နောက်ထပ် တစ်စိတ်တစ်ပိုင်း အတွက် ticket မရတော့
await sugar.close_position_partial(ticket, 0.05)
```

**ဖြေရှင်းနည်း:** position ကျန်သေးသလား စစ်ပါ
```python
# တစ်စိတ်တစ်ပိုင်း ပိတ်တိုင်း position ကျန်သေးသလား စစ်
success = await sugar.close_position_partial(ticket, 0.10)

if success:
    # position ရှိသေးသလား စစ်
    positions_data = await sugar._service.get_opened_orders()
    still_open = any(p.ticket == ticket for p in positions_data.position_infos)

    if not still_open:
        print("position အပြည့် ပိတ်ပြီး")
```

---

## အကြံပြုချက်

**အကြံ 1: ရာခိုင်နှုန်း နဲ့ လျှော့ထွက်**
```python
# လက်ရှိ position ပမာဏ ယူ
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        # position ရဲ့ 50% ပိတ်
        close_volume = pos.volume * 0.5

        await sugar.close_position_partial(ticket, close_volume)
        print(f"50% ပိတ်ပြီး: lot {close_volume}")
```

**အကြံ 2: SL ပြင်တာ နဲ့ တွဲ**
```python
# တစ်စိတ်တစ်ပိုင်း ပိတ်ပြီး SL ကို အရှုံးအမြတ် မရှိတဲ့ ဈေး ဆီ ရွှေ့
entry_price = 1.0850

# 50% ပိတ်
await sugar.close_position_partial(ticket, volume=0.05)

# ကျန်တာ ရဲ့ SL ကို အရှုံးအမြတ် မရှိတဲ့ ဈေး ဆီ ရွှေ့
await sugar.modify_position_sltp(ticket, sl=entry_price, tp=None)
```

**အကြံ 3: ပိရမစ် ပုံ ထွက်တဲ့ နည်း**
```python
# ပိရမစ် ပုံ ထွက် (ပမာဏ များတာ အရင် ပိတ်)
total_volume = 0.30

exits = [
    (0.15, "50%"),  # တစ်ဝက် ပိတ်
    (0.10, "33%"),  # ကျန်တာ ရဲ့ သုံးပုံတစ်ပုံ ပိတ်
    (0.05, "17%")   # အနည်းငယ် ဆက်ထား
]

for volume, label in exits:
    success = await sugar.close_position_partial(ticket, volume)

    if success:
        print(f"{label} ပိတ်ပြီး: lot {volume}")

    await asyncio.sleep(60)  # ထွက်ကြား စောင့်
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

- [close_position](close_position.md) - position အပြည့် ပိတ်
- [close_all_positions](close_all_positions.md) - position အားလုံး ပိတ်
- [modify_position_sltp](modify_position_sltp.md) - SL/TP ပြင်
- [buy_market](../4.%20Simple_Trading/buy_market.md) - BUY position ဖွင့်

# symbol တွေ ရဲ့ tick တန်ဖိုး နဲ့ contract အရွယ် ယူခြင်း

> **တောင်းဆိုမှု:** symbol အများအပြား ရဲ့ tick တန်ဖိုး နဲ့ contract အရွယ် အချက်။

**API အချက်အလက်:**

* **အနိမ့်အဆင့် API:** `MT5Account.tick_value_with_size(...)` (`package/MetaRpcMT5/mt5_account.py` မှာ သတ်မှတ်ထားတယ်)
* **gRPC service:** `mt5_term_api.AccountHelper`
* **proto သတ်မှတ်ချက်:** `TickValueWithSize` (`mt5-term-api-account-helper.proto` မှာ သတ်မှတ်ထားတယ်)
* **ဒီ မက်သဒ် မှာ ပါတဲ့ enum:** enum 0 ခု (ရိုးရိုး ဒေတာ ပုံစံ)

### RPC

* **service:** `mt5_term_api.AccountHelper`
* **မက်သဒ်:** `TickValueWithSize(TickValueWithSizeRequest) -> TickValueWithSizeReply`
* **အနိမ့်အဆင့် client (ထုတ်ထားတဲ့):** `AccountHelperStub.TickValueWithSize(request, metadata, timeout)`

## 💬 အဓိက အချက်

* **ဘာလဲ.** symbol အများအပြား ရဲ့ tick တန်ဖိုး နဲ့ contract အရွယ် ကို ခေါ်မှု တစ်ကြိမ် နဲ့ ယူတယ်။
* **ဘာလို့ လိုသလဲ.** position တန်ဖိုး၊ လိုတဲ့ margin၊ အကောင့် ငွေကြေး နဲ့ အမြတ်/အရှုံး တွက်ဖို့။
* **ဘယ်အချိန် သုံးမလဲ.** အန္တရာယ် တွက်ဖို့ tick တန်ဖိုး နဲ့ contract အရွယ် သိချင်ရင် အရောင်းအဝယ် မလုပ်ခင် သုံးပါ။

---

## 🎯 ရည်ရွယ်ချက်

အရောင်းအဝယ် အတွက် အရေးကြီးတဲ့ ပါရာမီတာ ယူဖို့ သုံးပါ:

* tick တန်ဖိုး ယူ (tick တစ်လှမ်း ရဲ့ တန်ဖိုး)
* tick အရွယ် ယူ (အနည်းဆုံး ဈေး ပြောင်းလဲမှု)
* contract အရွယ် ယူ (lot အရွယ်)
* tick တစ်ခု ချင်း အမြတ်/အရှုံး တွက်
* လိုတဲ့ margin နားလည်
* symbol အများအပြား ကို တစ်ခါတည်း ထိရောက်စွာ မေး

---

## 📚 သင်ခန်းစာ

အသေးစိတ် တစ်ကြောင်းချင်း ရှင်းချက် နဲ့ ဥပမာ အတွက်:
**-> [tick_value_with_size - ဘယ်လို အလုပ်လုပ်လဲ](../HOW_IT_WORK/3.%20Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## မက်သဒ် လက်မှတ်

```python
async def tick_value_with_size(
    self,
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.TickValueWithSizeData
```

**တောင်းဆိုမှု စာ:**

```protobuf
message TickValueWithSizeRequest {
  repeated string symbol_names = 1;
}
```

**ပြန်စာ:**

```protobuf
message TickValueWithSizeReply {
  TickValueWithSizeData data = 1;
  Error error = 2;
}

message TickValueWithSizeData {
  repeated TickSizeSymbol symbol_tick_size_infos = 1;
}
```

---

## 🔽 ထည့်သွင်းချက်

| ပါရာမီတာ | အမျိုးအစား | ဖော်ပြချက် |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbols` | `list[str]` (လိုအပ်) | မေးမယ့် symbol အမည် စာရင်း |
| `deadline` | `datetime` (ထည့်စရာ မလို) | gRPC ခေါ်မှု အတွက် deadline (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (ထည့်စရာ မလို) | လုပ်ဆောင်ချက် ပယ်ဖျက်ဖို့ event |

**သုံးပုံ:**

```python
from datetime import datetime, timedelta, timezone

# symbol အများအပြား မေး
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.tick_value_with_size(
    symbols=symbols,
    deadline=deadline
)
```

---

## ⬆️ ရလဒ် - `TickValueWithSizeData`

| အကွက် | အမျိုးအစား | Python အမျိုးအစား | ဖော်ပြချက် |
| ------------------------ | ------------------------- | ---------------------- | ---------------------------------------- |
| `symbol_tick_size_infos` | `repeated TickSizeSymbol` | `list[TickSizeSymbol]` | symbol တစ်ခု ချင်း tick တန်ဖိုး/အရွယ် အချက် စာရင်း |

**TickSizeSymbol တစ်ခု ချင်း မှာ ပါတာ:**

| အကွက် | အမျိုးအစား | Python အမျိုးအစား | ဖော်ပြချက် |
| ---------------------- | -------- | ----------- | ---------------------------------------------------- |
| `Index` | `int32` | `int` | ရလဒ် အစု ထဲ index |
| `Name` | `string` | `str` | symbol အမည် |
| `TradeTickValue` | `double` | `float` | tick တန်ဖိုး (အမြတ် ရော အရှုံး ရော) |
| `TradeTickValueProfit` | `double` | `float` | အမြတ် တွက်ဖို့ tick တန်ဖိုး |
| `TradeTickValueLoss` | `double` | `float` | အရှုံး တွက်ဖို့ tick တန်ဖိုး |
| `TradeTickSize` | `double` | `float` | အနည်းဆုံး ဈေး ပြောင်းလဲမှု (tick အရွယ်) |
| `TradeContractSize` | `double` | `float` | contract အရွယ် (lot အရွယ်၊ ဥပမာ EURUSD အတွက် 100000) |

---

## 🧩 မှတ်ချက် နဲ့ အကြံ

* **တစ်ခါတည်း မေး:** ထိရောက်အောင် symbol အများအပြား ကို ခေါ်မှု တစ်ကြိမ် နဲ့ မေးပါ။
* **tick တန်ဖိုး:** tick တစ်လှမ်း ရဲ့ တန်ဖိုး၊ အကောင့် ငွေကြေး နဲ့။
* **contract အရွယ်:** ပုံမှန် lot တစ်ခု ရဲ့ အရွယ် (ဥပမာ EURUSD အတွက် ယူနစ် 100000)။
* **အမြတ်/အရှုံး တွက်ပုံ:** pip/tick တစ်ခု ချင်း အမြတ်/အရှုံး တွက်ဖို့ tick တန်ဖိုး နဲ့ tick အရွယ် သုံးပါ။
* **အလိုအလျောက် ပြန်ချိတ်:** ခဏတာ gRPC အမှား ကာကွယ်မှု ပါတယ်။
* **ချိတ်ဆက်မှု လိုတယ်:** အရင် `connect_by_host_port()` သို့မဟုတ် `connect_by_server_name()` ခေါ်ပါ။
* **တစ်ပြိုင်တည်း ခေါ်လို့ ရတယ်:** asyncio task အများအပြား က တစ်ပြိုင်တည်း ခေါ်လို့ ရတယ်။

---

## 🔗 ဥပမာ

### 1) symbol အများအပြား ရဲ့ tick တန်ဖိုး ယူခြင်း

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]
        deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

        data = await account.tick_value_with_size(
            symbols=symbols,
            deadline=deadline
        )

        for info in data.symbol_tick_size_infos:
            print(f"\n{info.Name}:")
            print(f"  tick တန်ဖိုး: ${info.TradeTickValue:.2f}")
            print(f"  tick အရွယ်: {info.TradeTickSize}")
            print(f"  contract အရွယ်: {info.TradeContractSize:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) pip တစ်ခု ချင်း အမြတ် တွက်ခြင်း

```python
async def calculate_profit_per_pip(
    account: MT5Account,
    symbol: str,
    lots: float
) -> float:
    """ပေးထားတဲ့ symbol နဲ့ volume အတွက် pip တစ်ခု အမြတ် တွက်တယ်။"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"symbol {symbol} မတွေ့ဘူး")

    info = data.symbol_tick_size_infos[0]

    # pip တစ်ခု ချင်း အမြတ် တွက် (စုံ အများစု မှာ pip တစ်ခု ကို tick 10 လို့ ယူဆ)
    profit_per_pip = info.TradeTickValue * 10 * lots

    print(f"{symbol}:")
    print(f"  volume: {lots} lots")
    print(f"  pip တစ်ခု အမြတ်: ${profit_per_pip:.2f}")

    return profit_per_pip

# သုံးပုံ:
profit_per_pip = await calculate_profit_per_pip(account, "EURUSD", 1.0)
```

### 3) လိုတဲ့ margin တွက်ခြင်း

```python
async def calculate_margin(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float,
    leverage: int
) -> float:
    """position အတွက် လိုအပ်တဲ့ margin တွက်တယ်။"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"symbol {symbol} မတွေ့ဘူး")

    info = data.symbol_tick_size_infos[0]

    # margin = (contract အရွယ် * lot * ဈေး) / leverage
    contract_value = info.TradeContractSize * lots * price
    margin = contract_value / leverage

    print(f"{symbol} ရဲ့ margin တွက်ချက်:")
    print(f"  volume: {lots} lots")
    print(f"  ဈေး: {price}")
    print(f"  leverage: 1:{leverage}")
    print(f"  contract အရွယ်: {info.TradeContractSize:.0f}")
    print(f"  လိုအပ်တဲ့ margin: ${margin:.2f}")

    return margin

# သုံးပုံ:
margin = await calculate_margin(account, "EURUSD", 1.0, 1.10000, 100)
```

### 4) အဓိက စုံ ရဲ့ tick အချက် ယူခြင်း

```python
async def get_major_pairs_info(account: MT5Account):
    """အဓိက ငွေကြေး pair တွေ ရဲ့ tick တန်ဖိုး ယူတယ်။"""
    major_pairs = [
        "EURUSD", "GBPUSD", "USDJPY", "USDCHF",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    data = await account.tick_value_with_size(symbols=major_pairs)

    print("\nအဓိက pair tick အချက်အလက်:")
    print(f"{'Symbol':<10} {'tick တန်ဖိုး':<12} {'tick အရွယ်':<12} {'contract အရွယ်':<15}")
    print("-" * 60)

    for info in data.symbol_tick_size_infos:
        print(f"{info.Name:<10} ${info.TradeTickValue:<11.2f} "
              f"{info.TradeTickSize:<12} {info.TradeContractSize:<15.0f}")

    return data

# သုံးပုံ:
await get_major_pairs_info(account)
```

### 5) position တန်ဖိုး တွက်ခြင်း

```python
async def calculate_position_value(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float
) -> dict:
    """position တန်ဖိုး စုစုပေါင်း တွက်တယ်။"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"symbol {symbol} မတွေ့ဘူး")

    info = data.symbol_tick_size_infos[0]

    # position တန်ဖိုး = contract အရွယ် * lot * ဈေး
    position_value = info.TradeContractSize * lots * price

    result = {
        "symbol": symbol,
        "lots": lots,
        "price": price,
        "contract_size": info.TradeContractSize,
        "position_value": position_value,
        "tick_value": info.TradeTickValue,
        "tick_size": info.TradeTickSize
    }

    print(f"\nposition တန်ဖိုး တွက်ချက်မှု:")
    print(f"  symbol: {symbol}")
    print(f"  volume: {lots} lots")
    print(f"  ဈေး: {price}")
    print(f"  contract အရွယ်: {info.TradeContractSize:.0f}")
    print(f"  position တန်ဖိုး: ${position_value:,.2f}")

    return result

# သုံးပုံ:
value = await calculate_position_value(account, "EURUSD", 1.0, 1.10000)
```

### 6) symbol အချင်းချင်း tick တန်ဖိုး နှိုင်းခြင်း

```python
async def compare_tick_values(account: MT5Account, symbols: list[str]):
    """symbol အများအပြား ရဲ့ tick တန်ဖိုး နှိုင်းတယ်။"""
    data = await account.tick_value_with_size(symbols=symbols)

    # tick တန်ဖိုး အလိုက် စီ
    sorted_infos = sorted(
        data.symbol_tick_size_infos,
        key=lambda x: x.TradeTickValue,
        reverse=True
    )

    print("\ntick တန်ဖိုး အလိုက် symbol:")
    for i, info in enumerate(sorted_infos, 1):
        print(f"{i}. {info.Name}: ${info.TradeTickValue:.2f} tick တစ်ခု လျှင်")

    return sorted_infos

# သုံးပုံ:
symbols = ["EURUSD", "GBPUSD", "USDJPY", "GOLD", "OIL"]
await compare_tick_values(account, symbols)
```

### 7) SL အကွာအဝေး တွက်ခြင်း

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """ပေးထားတဲ့ အရှုံး အများဆုံး အတွက် SL အကွာအဝေး အများဆုံး တွက်တယ်။"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"symbol {symbol} မတွေ့ဘူး")

    info = data.symbol_tick_size_infos[0]

    # ရနိုင်တဲ့ pip တွက်
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\n{symbol} ရဲ့ SL တွက်ချက်:")
    print(f"  volume: {lots} lots")
    print(f"  အရှုံး အများဆုံး: ${max_loss:.2f}")
    print(f"  pip တစ်ခု အမြတ်: ${profit_per_pip:.2f}")
    print(f"  SL အကွာအဝေး အများဆုံး: {max_pips:.1f} pips")

    return max_pips

# သုံးပုံ:
max_pips = await calculate_sl_distance(account, "EURUSD", 1.0, 100.0)
```

### 8) symbol ရှိမရှိ စစ်ခြင်း

```python
async def validate_symbols(
    account: MT5Account,
    symbols: list[str]
) -> dict:
    """ဘယ် symbol တွေ မှန်ပြီး ရနိုင်လဲ စစ်တယ်။"""
    data = await account.tick_value_with_size(symbols=symbols)

    returned_symbols = {info.Name for info in data.symbol_tick_size_infos}
    requested_symbols = set(symbols)

    valid = list(returned_symbols)
    invalid = list(requested_symbols - returned_symbols)

    result = {
        "valid": valid,
        "invalid": invalid,
        "valid_count": len(valid),
        "invalid_count": len(invalid)
    }

    print(f"\nsymbol စစ်ဆေးမှု:")
    print(f"  မှန်တဲ့ symbol: {valid}")
    if invalid:
        print(f"  မမှန်တဲ့ symbol: {invalid}")

    return result

# သုံးပုံ:
symbols = ["EURUSD", "INVALID_SYMBOL", "GBPUSD"]
validation = await validate_symbols(account, symbols)
```

---

## အသုံးများတဲ့ ပုံစံ

### symbol တစ်ခု ရဲ့ tick တန်ဖိုး ယူခြင်း

```python
async def get_symbol_tick_value(account: MT5Account, symbol: str) -> float:
    """symbol တစ်ခု ရဲ့ tick တန်ဖိုး ယူတယ်။"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if data.symbol_tick_size_infos:
        return data.symbol_tick_size_infos[0].TradeTickValue
    return 0.0
```

### position တစ်ခု ချင်း အန္တရာယ် တွက်ခြင်း

```python
async def calculate_risk(
    account: MT5Account,
    symbol: str,
    lots: float,
    sl_pips: float
) -> float:
    """SL ပါတဲ့ position ရဲ့ risk ပမာဏ တွက်တယ်။"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        return 0.0

    info = data.symbol_tick_size_infos[0]
    profit_per_pip = info.TradeTickValue * 10 * lots
    risk = profit_per_pip * sl_pips

    return risk
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

* [opened_orders](./opened_orders.md) - လက်ရှိ ဖွင့်ထားတဲ့ position ယူခြင်း
* [positions_total](./positions_total.md) - ဖွင့်ထားတဲ့ position အရေအတွက် ယူခြင်း

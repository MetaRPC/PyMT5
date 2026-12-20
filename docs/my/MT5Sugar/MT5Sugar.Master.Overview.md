# MT5Sugar - အဓိက အကျဉ်းချုပ်

> Python နဲ့ MetaTrader 5 အရောင်းအဝယ် အလိုအလျောက် လုပ်ဖို့ အမြင့် အဆင်ပြေ မက်သဒ်

**MT5Sugar** က `MT5Service` instance ကို ပတ်ထားတယ် (ပေါင်းစပ်၊ အမွေ မဆက်)၊ ပြီးတော့ အဆင်ပြေ မက်သဒ် ထပ်ထည့်တယ်:

- အန္တရာယ် အပေါ် မူတည်တဲ့ position အရွယ်အစား (ရာခိုင်နှုန်း အန္တရာယ်၊ pip အခြေ SL/TP)
- volume နဲ့ ဈေး ကို အလိုအလျောက် ပုံမှန် ဖြစ်အောင်
- အစုလိုက် လုပ်ဆောင်ချက် (position အားလုံး ပိတ်၊ အရောင်းအဝယ် အများ စီမံ)
- မှတ်တမ်း ခွဲခြမ်း နဲ့ စာရင်းအင်း
- အရောင်းအဝယ် မလုပ်ခင် စစ်ဆေး နဲ့ margin စစ်
- ချက်ချင်း ရောက်လာတဲ့ အမြတ်/အရှုံး စောင့်ကြည့် နဲ့ position ခြေရာခံ
- ချိတ်ဆက်မှု စီမံခန့်ခွဲမှု ကို ရိုးရှင်းအောင်

---

## အမျိုးအစား အလိုက် လမ်းညွှန်

### 🔌 [01] ချိတ်ဆက်မှု

**MT5 terminal ဆီ ချိတ်ဆက်ပြီး ချိတ်ဆက်မှု အခြေအနေ စစ်**

| မက်သဒ် | ဖော်ပြချက် | မှတ်တမ်း |
|--------|-------------|---------------|
| `quick_connect()` | cluster အမည် နဲ့ ချိတ်ဆက် (အကြံပြု) | [မှတ်တမ်း](1.%20Connection/quick_connect.md) |
| `is_connected()` | MT5 ဆီ ချိတ်ဆက်ထားသလား စစ် | [မှတ်တမ်း](1.%20Connection/is_connected.md) |
| `ping()` | ချိတ်ဆက်မှု ရှင်သေးသလား စစ် | [မှတ်တမ်း](1.%20Connection/ping.md) |

---

### 💰 [02] အကောင့် ဂုဏ်သတ္တိ

**အကောင့် balance နဲ့ margin တန်ဖိုး ကို မြန်မြန် ယူ**

| မက်သဒ် | ဖော်ပြချက် | မှတ်တမ်း |
|--------|-------------|---------------|
| `get_balance()` | အကောင့် balance (ရပြီးသား အမြတ် ပဲ) | [မှတ်တမ်း](2.%20Account_Properties/get_balance.md) |
| `get_equity()` | လက်ရှိ equity (balance + floating အမြတ်/အရှုံး) | [မှတ်တမ်း](2.%20Account_Properties/get_equity.md) |
| `get_margin()` | အခု သုံးနေတဲ့ margin | [မှတ်တမ်း](2.%20Account_Properties/get_margin.md) |
| `get_free_margin()` | position အသစ် အတွက် ရနိုင်တဲ့ margin | [မှတ်တမ်း](2.%20Account_Properties/get_free_margin.md) |
| `get_margin_level()` | margin level ရာခိုင်နှုန်း (Equity / Margin x 100) | [မှတ်တမ်း](2.%20Account_Properties/get_margin_level.md) |
| `get_floating_profit()` | ဖွင့်ထားတဲ့ position အားလုံး ရဲ့ floating အမြတ်/အရှုံး စုစုပေါင်း | [မှတ်တမ်း](2.%20Account_Properties/get_floating_profit.md) |
| `get_account_info()` | အကောင့် လျှပ်တစ်ပြက် အပြည့် ကို တစ်ခါတည်း | [မှတ်တမ်း](2.%20Account_Properties/get_account_info.md) |

**property သုံးပုံ:**

- `balance` -- async property၊ `get_balance()` နဲ့ တူ | [မှတ်တမ်း](2.%20Account_Properties/balance_property.md)

**ဒေတာ တည်ဆောက်ပုံ:**

- `AccountInfo` -- login, balance, equity, profit, margin, free_margin, margin_level, leverage, currency, company, trade_allowed, trade_expert, server_name, server_time

---

### 💹 [03] ဈေးနှုန်း

**လက်ရှိ ဈေးကွက် ဈေး နဲ့ အလုပ်လုပ်**

| မက်သဒ် | ဖော်ပြချက် | မှတ်တမ်း |
|--------|-------------|---------------|
| `get_bid()` | symbol ရဲ့ လက်ရှိ BID ဈေး | [မှတ်တမ်း](3.%20Prices_Quotes/get_bid.md) |
| `get_ask()` | symbol ရဲ့ လက်ရှိ ASK ဈေး | [မှတ်တမ်း](3.%20Prices_Quotes/get_ask.md) |
| `get_spread()` | လက်ရှိ spread (ASK - BID)၊ ဈေး ယူနစ် နဲ့ | [မှတ်တမ်း](3.%20Prices_Quotes/get_spread.md) |
| `get_price_info()` | ဈေး လျှပ်တစ်ပြက် အပြည့် (bid, ask, spread, time) | [မှတ်တမ်း](3.%20Prices_Quotes/get_price_info.md) |
| `wait_for_price()` | timeout နဲ့ မှန်တဲ့ ဈေး ကို စောင့် | [မှတ်တမ်း](3.%20Prices_Quotes/wait_for_price.md) |

**ဒေတာ တည်ဆောက်ပုံ:**

- `PriceInfo` -- symbol, bid, ask, spread, time

---

### 📦 [04] ရိုးရှင်း အရောင်းအဝယ်

**SL/TP မပါဘဲ market နဲ့ စောင့်နေတဲ့ order တင်**

#### market order

| မက်သဒ် | ဖော်ပြချက် | မှတ်တမ်း |
|--------|-------------|---------------|
| `buy_market()` | လက်ရှိ ASK ဈေး မှာ BUY | [မှတ်တမ်း](4.%20Simple_Trading/buy_market.md) |
| `sell_market()` | လက်ရှိ BID ဈေး မှာ SELL | [မှတ်တမ်း](4.%20Simple_Trading/sell_market.md) |

#### စောင့်နေတဲ့ order

| မက်သဒ် | ဖော်ပြချက် | မှတ်တမ်း |
|--------|-------------|---------------|
| `buy_limit()` | Buy Limit -- လက်ရှိ ဈေး အောက် မှာ ဝယ် | [မှတ်တမ်း](4.%20Simple_Trading/buy_limit.md) |
| `sell_limit()` | Sell Limit -- လက်ရှိ ဈေး အပေါ် မှာ ရောင်း | [မှတ်တမ်း](4.%20Simple_Trading/sell_limit.md) |
| `buy_stop()` | Buy Stop -- လက်ရှိ ဈေး အပေါ် မှာ ဝယ် (ဈေး ဖောက်ထွက်) | [မှတ်တမ်း](4.%20Simple_Trading/buy_stop.md) |
| `sell_stop()` | Sell Stop -- လက်ရှိ ဈေး အောက် မှာ ရောင်း (ဈေး ကျိုးကျ) | [မှတ်တမ်း](4.%20Simple_Trading/sell_stop.md) |

---

### 🎯 [05] SL/TP နဲ့ အရောင်းအဝယ်

**Stop Loss နဲ့ Take Profit ပါတဲ့ order ကို တစ်ခါတည်း တင်**

`sl_pips` / `tp_pips` ပါရာမီတာ နဲ့ ဈေး အမှန် နဲ့ pip ရေးပုံ နှစ်မျိုး လုံး သုံးလို့ရတယ်။

#### SL/TP ပါ Market order

| မက်သဒ် | ဖော်ပြချက် | မှတ်တမ်း |
|--------|-------------|---------------|
| `buy_market_with_sltp()` | SL/TP ပါ BUY (ဈေး ဒါမှမဟုတ် pip) | [မှတ်တမ်း](5.%20Trading_With_SLTP/buy_market_with_sltp.md) |
| `sell_market_with_sltp()` | SL/TP ပါ SELL (ဈေး ဒါမှမဟုတ် pip) | [မှတ်တမ်း](5.%20Trading_With_SLTP/sell_market_with_sltp.md) |

#### SL/TP ပါ စောင့်နေတဲ့ order

| မက်သဒ် | ဖော်ပြချက် | မှတ်တမ်း |
|--------|-------------|---------------|
| `buy_limit_with_sltp()` | SL/TP ပါ Buy Limit | [မှတ်တမ်း](5.%20Trading_With_SLTP/buy_limit_with_sltp.md) |
| `sell_limit_with_sltp()` | SL/TP ပါ Sell Limit | [မှတ်တမ်း](5.%20Trading_With_SLTP/sell_limit_with_sltp.md) |

**ဥပမာ:**
```python
# EURUSD BUY: SL pip 50, TP pip 100 (1:2 R:R)
ticket = await sugar.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)
```

---

### ⚙️ [06] position စီမံခန့်ခွဲမှု

**ရှိပြီးသား position ကို ပြင် နဲ့ ပိတ်**

| မက်သဒ် | ဖော်ပြချက် | မှတ်တမ်း |
|--------|-------------|---------------|
| `close_position()` | ticket နဲ့ position အပြည့် ပိတ် | [မှတ်တမ်း](6.%20Position_Management/close_position.md) |
| `close_position_partial()` | သတ်မှတ် volume နဲ့ တစ်စိတ်တစ်ပိုင်း ပိတ် | [မှတ်တမ်း](6.%20Position_Management/close_position_partial.md) |
| `close_all_positions()` | ဖွင့်ထားတဲ့ position အားလုံး ပိတ် (symbol အလိုက် လည်း ရ) | [မှတ်တမ်း](6.%20Position_Management/close_all_positions.md) |
| `modify_position_sltp()` | SL နဲ့/ဒါမှမဟုတ် TP ပြင် (မထိချင်ရင် None ပေး) | [မှတ်တမ်း](6.%20Position_Management/modify_position_sltp.md) |
| `modify_position_sl()` | Stop Loss ပဲ ပြင် | [မှတ်တမ်း](6.%20Position_Management/modify_position_sl.md) |
| `modify_position_tp()` | Take Profit ပဲ ပြင် | [မှတ်တမ်း](6.%20Position_Management/modify_position_tp.md) |

---

### 📋 [07] position အချက်အလက်

**ဖွင့်ထားတဲ့ position ကို မေး နဲ့ ခွဲခြမ်း**

| မက်သဒ် | ဖော်ပြချက် | မှတ်တမ်း |
|--------|-------------|---------------|
| `get_open_positions()` | ဖွင့်ထားတဲ့ position အားလုံး ယူ | [မှတ်တမ်း](7.%20Position_Information/get_open_positions.md) |
| `get_position_by_ticket()` | ticket နဲ့ position တစ်ခု ယူ (မတွေ့ရင် None) | [မှတ်တမ်း](7.%20Position_Information/get_position_by_ticket.md) |
| `get_positions_by_symbol()` | symbol တစ်ခု ရဲ့ position အားလုံး ယူ | [မှတ်တမ်း](7.%20Position_Information/get_positions_by_symbol.md) |
| `has_open_position()` | position ရှိသလား စစ် (symbol အလိုက် လည်း ရ) | [မှတ်တမ်း](7.%20Position_Information/has_open_position.md) |
| `count_open_positions()` | ဖွင့်ထားတဲ့ position အရေအတွက် | [မှတ်တမ်း](7.%20Position_Information/count_open_positions.md) |
| `get_total_profit()` | position အားလုံး ရဲ့ floating အမြတ်/အရှုံး စုစုပေါင်း | [မှတ်တမ်း](7.%20Position_Information/get_total_profit.md) |
| `get_profit_by_symbol()` | symbol တစ်ခု ရဲ့ floating အမြတ်/အရှုံး | [မှတ်တမ်း](7.%20Position_Information/get_profit_by_symbol.md) |

**ဒေတာ တည်ဆောက်ပုံ:**

- `PositionInfo` -- ticket, symbol, volume, type, profit, sl, tp, open_price, open_time

---

### 📊 [08] မှတ်တမ်း နဲ့ စာရင်းအင်း

**အရောင်းအဝယ် မှတ်တမ်း နဲ့ စွမ်းဆောင်ရည် ခွဲခြမ်း ယူ**

| မက်သဒ် | ဖော်ပြချက် | မှတ်တမ်း |
|--------|-------------|---------------|
| `get_deals()` | သတ်မှတ် ကာလ ရဲ့ ပိတ်ပြီး position | [မှတ်တမ်း](8.%20History_Statistics/get_deals.md) |
| `get_profit()` | သတ်မှတ် ကာလ ရဲ့ ရပြီးသား အမြတ်/အရှုံး စုစုပေါင်း | [မှတ်တမ်း](8.%20History_Statistics/get_profit.md) |
| `get_daily_stats()` | နေ့စဉ် စာရင်းအင်း အပြည့် | [မှတ်တမ်း](8.%20History_Statistics/get_daily_stats.md) |

**`get_deals()` အတွက် အဆင်ပြေ အထုပ်:**

- `get_deals_today()` -- Period.TODAY
- `get_deals_yesterday()` -- Period.YESTERDAY
- `get_deals_this_week()` -- Period.THIS_WEEK (တနင်္လာ မှ အခု)
- `get_deals_this_month()` -- Period.THIS_MONTH
- `get_deals_date_range(from_date, to_date)` -- Period.CUSTOM

**`get_profit()` အတွက် အဆင်ပြေ အထုပ်:**

- `get_profit_today()` -- Period.TODAY
- `get_profit_this_week()` -- Period.THIS_WEEK
- `get_profit_this_month()` -- Period.THIS_MONTH

**ဒေတာ တည်ဆောက်ပုံ:**

- `DailyStats` -- date, deals_count, profit, commission, swap, volume

---

### 🏷️ [09] symbol အချက်အလက်

**symbol ဂုဏ်သတ္တိ နဲ့ အရောင်းအဝယ် စည်းကမ်း**

| မက်သဒ် | ဖော်ပြချက် | မှတ်တမ်း |
|--------|-------------|---------------|
| `get_symbol_info()` | symbol ပါရာမီတာ အပြည့် ကို တစ်ခါတည်း | [မှတ်တမ်း](9.%20Symbol_Information/get_symbol_info.md) |
| `get_all_symbols()` | broker မှာ ရနိုင်တဲ့ symbol အားလုံး စာရင်း | [မှတ်တမ်း](9.%20Symbol_Information/get_all_symbols.md) |
| `is_symbol_available()` | symbol ရှိပြီး ရနိုင်သလား စစ် | [မှတ်တမ်း](9.%20Symbol_Information/is_symbol_available.md) |
| `get_min_stop_level()` | point နဲ့ SL/TP အနည်းဆုံး အကွာ | [မှတ်တမ်း](9.%20Symbol_Information/get_min_stop_level.md) |
| `get_symbol_digits()` | symbol ဈေး ရဲ့ ဒသမ တိကျမှု | [မှတ်တမ်း](9.%20Symbol_Information/get_symbol_digits.md) |

**ဒေတာ တည်ဆောက်ပုံ:**

- `SymbolInfo` -- name, bid, ask, spread, digits, point, volume_min, volume_max, volume_step, contract_size

---

### 🛡️ [10] အန္တရာယ် စီမံခန့်ခွဲမှု

**position အရွယ်အစား၊ margin တွက်ချက်၊ အရောင်းအဝယ် မလုပ်ခင် စစ်ဆေး**

| မက်သဒ် | ဖော်ပြချက် | မှတ်တမ်း |
|--------|-------------|---------------|
| `calculate_position_size()` | အန္တရာယ် ရာခိုင်နှုန်း နဲ့ lot အရွယ်အစား အလိုအလျောက် တွက် | [မှတ်တမ်း](10.%20Risk_Management/calculate_position_size.md) |
| `calculate_required_margin()` | position တစ်ခု အတွက် လိုတဲ့ margin | [မှတ်တမ်း](10.%20Risk_Management/calculate_required_margin.md) |
| `can_open_position()` | MT5 order_check နဲ့ အရောင်းအဝယ် မလုပ်ခင် စစ်ဆေး အပြည့် | [မှတ်တမ်း](10.%20Risk_Management/can_open_position.md) |
| `get_max_lot_size()` | symbol အတွက် အရောင်းအဝယ် လုပ်လို့ရတဲ့ အများဆုံး volume | [မှတ်တမ်း](10.%20Risk_Management/get_max_lot_size.md) |

**ဥပမာ:**
```python
# lot ပမာဏ ကို အလိုအလျောက် တွက်။ အန္တရာယ် 2%၊ SL pip 50
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

## အသုံးများတဲ့ အခြေအနေ

### 1. ရိုးရှင်း market order
```python
ticket = await sugar.buy_market("EURUSD", volume=0.10)
print(f"position ဖွင့်ပြီး: #{ticket}")
```

### 2. pip နဲ့ SL/TP ပါ market order
```python
ticket = await sugar.buy_market_with_sltp(
    "EURUSD", volume=0.10,
    sl_pips=50, tp_pips=100
)
print(f"BUY #{ticket} ဖွင့်ပြီး (1:2 R:R)")
```

### 3. အန္တရာယ် အပေါ် မူတည်တဲ့ position အရွယ်အစား
```python
symbol = "EURUSD"
risk_percent = 2.0      # balance ရဲ့ 2% အန္တရာယ်
sl_pips = 50            # SL pip 50

# lot ပမာဏ ကို အလိုအလျောက် တွက်
volume = await sugar.calculate_position_size(symbol, risk_percent, sl_pips)

# အရောင်းအဝယ် မလုပ်ခင် စစ်
can_open, reason = await sugar.can_open_position(symbol, volume)
if not can_open:
    print(f"အရောင်းအဝယ် မလုပ်နိုင်: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp(symbol, volume, sl_pips=50, tp_pips=100)
    print(f"position #{ticket} ဖွင့်ပြီး (အန္တရာယ် {risk_percent}%)")
```

### 4. အရောင်းအဝယ် လုပ်ငန်းစဉ် အပြည့်
```python
# အဆင့် 1: ချိတ်
await sugar.quick_connect("FxPro-MT5 Demo")

# အဆင့် 2: symbol စစ်
if not await sugar.is_symbol_available("EURUSD"):
    raise ValueError("symbol မရနိုင်")

# အဆင့် 3: position ပမာဏ တွက် (အန္တရာယ် 2%)
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# အဆင့် 4: စစ်
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    raise RuntimeError(f"အရောင်းအဝယ် မလုပ်နိုင်: {reason}")

# အဆင့် 5: အရောင်းအဝယ် လုပ်
ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
print(f"position #{ticket} ဖွင့်ပြီး")
```

### 5. position စောင့်ကြည့်ပြီး ဆုတ်ယုတ် အရှုံး ရောက်ရင် ပိတ်
```python
total_profit = await sugar.get_total_profit()
print(f"floating P/L: ${total_profit:.2f}")

if total_profit < -500:
    print("အရှုံး $500 ရောက်ပြီ -- position အားလုံး ပိတ်မယ်")
    closed_count = await sugar.close_all_positions()
    print(f"position {closed_count} ခု ပိတ်ပြီး")
```

### 6. နေ့စဉ် စွမ်းဆောင်ရည် အစီရင်ခံ
```python
info = await sugar.get_account_info()
print(f"အကောင့်: #{info.login}, balance: ${info.balance:.2f}, equity: ${info.equity:.2f}")

stats = await sugar.get_daily_stats()
print(f"ဒီနေ့ -- deal: {stats.deals_count}, အမြတ်: ${stats.profit:.2f}")
```

### 7. symbol အလိုက် ခွဲခြမ်း
```python
symbol = "EURUSD"

has_pos = await sugar.has_open_position(symbol)
print(f"{symbol} မှာ position ဖွင့်ထားတယ်: {has_pos}")

if has_pos:
    profit = await sugar.get_profit_by_symbol(symbol)
    print(f"{symbol} floating P/L: ${profit:.2f}")

    if profit < -100:
        closed = await sugar.close_all_positions(symbol)
        print(f"{symbol} position {closed} ခု ပိတ်ပြီး")
```

### 8. စစ်ဆေးပြီး စောင့်နေတဲ့ order
```python
symbol = "EURUSD"
volume = 0.1
limit_price = 1.08500

# လက်ရှိ ဈေး ယူ
price_info = await sugar.get_price_info(symbol)
print(f"လက်ရှိ bid: {price_info.bid}, ask: {price_info.ask}")

# margin စစ်
margin_needed = await sugar.calculate_required_margin(symbol, volume)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    raise RuntimeError("margin မလုံလောက်")

# လက်ရှိ ဈေး အောက် မှာ Buy Limit တင်
if limit_price < price_info.ask:
    ticket = await sugar.buy_limit_with_sltp(
        symbol, volume, price=limit_price,
        sl=1.08000, tp=1.09000
    )
    print(f"BUY LIMIT order တင်ပြီး: #{ticket}")
```

### 9. အပတ်စဉ် စွမ်းဆောင်ရည် ခြေရာခံ
```python
deals = await sugar.get_deals_this_week()
print(f"ဒီအပတ် အရောင်းအဝယ်: {len(deals)}")

if deals:
    total_profit = sum(d.profit for d in deals)
    winners = sum(1 for d in deals if d.profit > 0)
    win_rate = (winners / len(deals)) * 100

    print(f"အနိုင်နှုန်း: {win_rate:.1f}%")
    print(f"စုစုပေါင်း အမြတ်: ${total_profit:.2f}")
```

### 10. symbol အများ အစု
```python
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

print("portfolio အခြေအနေ")
print("=" * 40)

total_floating = 0.0

for symbol in symbols:
    positions = await sugar.get_positions_by_symbol(symbol)
    count = len(positions)
    profit = 0.0

    if count > 0:
        profit = await sugar.get_profit_by_symbol(symbol)
        total_floating += profit

    print(f"{symbol}: position {count} ခု, P/L: ${profit:.2f}")

print(f"\nစုစုပေါင်း floating P/L: ${total_floating:.2f}")
```

---

## ဆက်စပ် မှတ်တမ်း

- **MT5Account** -- အနိမ့် gRPC/Proto မက်သဒ် | [MT5Account အကျဉ်းချုပ်](../MT5Account/MT5Account.Master.Overview.md)
- **MT5Service** -- အလယ် service အလွှာ | [MT5Service အကျဉ်းချုပ်](../MT5Service/MT5Service.Overview.md)
- **MT5Sugar** (ဒီ စာမျက်နှာ) -- အမြင့် အဆင်ပြေ မက်သဒ်

---

## ဖွဲ့စည်းပုံ

```
MT5Sugar (High-level)  <-- You are here
    |  Simplified trading, risk management, analytics
    v
MT5Service (Mid-level)
    |  Type conversion, timeout management
    v
MT5Account (Low-level)
    |  Direct gRPC/Protobuf calls
    v
MetaTrader 5 Terminal
```

**အလွှာ နှိုင်းယှဉ်ချက်:**

| လုပ်ဆောင်ချက် | MT5Account | MT5Service | MT5Sugar |
|---------|------------|------------|----------|
| ရှုပ်ထွေးမှု | အနိမ့် Proto | အလယ် အမျိုးအစား | အမြင့် အဆင်ပြေ |
| သင်ယူရ ခက်မှု | မတ်စောက် | အသင့်အတင့် | လွယ် |
| စာသား များမှု | များ | အလယ် | နည်း |
| အန္တရာယ် စီမံ | ကိုယ်တိုင် | ကိုယ်တိုင် | ပါပြီး |
| position အရွယ်အစား | ကိုယ်တိုင် | ကိုယ်တိုင် | အလိုအလျောက် |
| SL/TP | ဈေး ပဲ | ဈေး ပဲ | pip ဒါမှမဟုတ် ဈေး |
| သုံးပုံ | ကိုယ်ပိုင် အထုပ် | ပုံမှန် app | အရောင်းအဝယ် bot |

---

## စည်းမျဉ်း

- မက်သဒ် အားလုံး async -- အမြဲ `await` သုံး
- ဈေး က အမြဲ အမှန် (ဥပမာ 1.08500)၊ နှိုင်းယှဉ် မဟုတ်
- volume က အမြဲ lot (ဥပမာ 0.1)၊ ငွေကြေး ယူနစ် မဟုတ်
- **Point** -- အနည်းဆုံး ဈေး တိုး (ဂဏန်း 5 လုံး ဆို 0.00001)
- **Pip** -- အရောင်းအဝယ် သမား သုံးတဲ့ ယူနစ် (ဂဏန်း 5 လုံး ဆို 1 pip = 10 point = 0.0001)
- `sl_pips` / `tp_pips` ပါရာမီတာ က pip လက်ခံ
- `get_min_stop_level()` က point ပြန်တယ် (pip မဟုတ်)
- timeout က ထည့်ပြီးသား (ပုံမှန် 5 စက္ကန့်) -- သတ်မှတ်စရာ မလို
- အချိန် အားလုံး MT5 server အချိန် (စက်တွင်း အချိန် မဟုတ်)
- symbol အမည် က အကြီးအသေး ခွဲ -- အကြီး သုံး (ဥပမာ "EURUSD")
- `get_profit()` က စုစုပေါင်း အမြတ် ပြန်တယ် -- commission/swap မနုတ်။ အသားတင် အတွက် `get_daily_stats()` သုံး
- `get_deals()` က တစ်ကြိမ် ကို position 10,000 အထိ ပြန်တယ် -- ရက်အပိုင်းအခြား ကြီးရင် ခွဲပါ

---

## ကောင်းတဲ့ အလေ့အကျင့်

### အန္တရာယ် စီမံခန့်ခွဲမှု

```python
# အန္တရာယ် အလိုက် အရောင်းအဝယ် လုပ်ရင် calculate_position_size ကို အမြဲ သုံး
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)  # ကောင်း

# ပုံသေ lot မသုံးပါနဲ့။ အကောင့် အရွယ် နဲ့ မလိုက်
# volume = 0.1  # မကောင်း
```

### အရောင်းအဝယ် မလုပ်ခင် စစ်ဆေး

```python
# အရောင်းအဝယ် မလုပ်ခင် အမြဲ စစ်
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    print(f"အရောင်းအဝယ် မလုပ်နိုင်: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
```

### အမှား ကိုင်တွယ်

```python
# အမှား ကို အမြဲ စစ်
try:
    ticket = await sugar.buy_market("EURUSD", volume=0.1)
    print(f"အောင်ပြီ: #{ticket}")
except RuntimeError as e:
    print(f"အရောင်းအဝယ် မအောင်မြင်နိုင်: {e}")
```

### pip အခြေ မက်သဒ် သုံး

```python
# pip နဲ့ ရေးတာ ကို ပိုသုံး (ပိုရှင်း)
await sugar.buy_market_with_sltp("EURUSD", 0.1, sl_pips=50, tp_pips=100)  # ကောင်း

# ဈေး ကို ကိုယ်တိုင် တွက်တာ မလုပ်ပါနဲ့ (မှားလွယ်)
# ask = await sugar.get_ask("EURUSD")
# sl = ask - 0.00050  # မကောင်း။ ကိုယ်တိုင် တွက်တာ
```

### ချိတ်ဆက်မှု စီမံခန့်ခွဲမှု

```python
# အရောင်းအဝယ် မလုပ်ခင် ချိတ်ဆက်မှု စစ်
if not sugar.is_connected():  # is_connected() က sync (await မလို)
    await sugar.quick_connect("FxPro-MT5 Demo")

# ping နဲ့ အတည်ပြု
if not await sugar.ping():
    raise RuntimeError("ချိတ်ဆက်မှု ပြတ်")
```

---

## အမြန် စတင်

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def main():
    # 1. instance ဆောက်
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # 2. ချိတ်
    await sugar.quick_connect("FxPro-MT5 Demo")

    # 3. position အရွယ် တွက် (အန္တရာယ် 2%)
    volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

    # 4. စစ်
    can_open, reason = await sugar.can_open_position("EURUSD", volume)
    if not can_open:
        raise RuntimeError(f"အရောင်းအဝယ် မလုပ်နိုင်: {reason}")

    # 5. pip နဲ့ အရောင်းအဝယ် လုပ်
    ticket = await sugar.buy_market_with_sltp(
        "EURUSD", volume,
        sl_pips=50, tp_pips=100
    )
    print(f"position #{ticket} ဖွင့်ပြီး")
    print(f"အန္တရာယ်: 2% | SL: pip 50 | TP: pip 100 | R:R 1:2")
```

---

`buy_market_with_sltp()`, `calculate_position_size()`, `can_open_position()` သုံးပြီး စပါ -- ဒီ မက်သဒ် သုံးခု က အရောင်းအဝယ် လိုအပ်ချက် ရဲ့ 80% ကို ဖုံးတယ်။

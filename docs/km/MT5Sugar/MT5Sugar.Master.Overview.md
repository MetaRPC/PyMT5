# MT5Sugar - ទិដ្ឋភាពទូទៅ

> វិធីកម្រិតខ្ពស់ដែលងាយប្រើ សម្រាប់ការជួញដូរ MetaTrader 5 ស្វ័យប្រវត្តិក្នុង Python

**MT5Sugar** រុំ `MT5Service` (សមាសភាព មិនមែនមរតក) ហើយបន្ថែមវិធីងាយៗសម្រាប់៖

- គណនាទំហំទីតាំងតាមហានិភ័យ (ភាគរយហានិភ័យ, SL/TP តាម pip)
- បង្គត់តម្លៃ និងបរិមាណដោយស្វ័យប្រវត្តិ
- ប្រតិបត្តិជាក្រុម (បិទទីតាំងទាំងអស់, គ្រប់គ្រងការជួញច្រើន)
- វិភាគប្រវត្តិ និងស្ថិតិ
- ពិនិត្យមុនជួញ និងពិនិត្យ margin
- តាមដានចំណេញ/ខាតផ្ទាល់ និងតាមដានទីតាំង
- គ្រប់គ្រងការតភ្ជាប់ឱ្យសាមញ្ញ

---

## រុករកតាមប្រភេទ

### 🔌 [01] តភ្ជាប់

**ភ្ជាប់ទៅ terminal MT5 ហើយពិនិត្យស្ថានភាពការតភ្ជាប់**

| វិធី | ការពិពណ៌នា | ឯកសារ |
|--------|-------------|---------------|
| `quick_connect()` | ភ្ជាប់តាមឈ្មោះ cluster (ណែនាំ) | [ឯកសារ](1.%20Connection/quick_connect.md) |
| `is_connected()` | ពិនិត្យថាបានភ្ជាប់ MT5 ហើយឬនៅ | [ឯកសារ](1.%20Connection/is_connected.md) |
| `ping()` | ពិនិត្យថាម៉ាស៊ីនមេនៅឆ្លើយ | [ឯកសារ](1.%20Connection/ping.md) |

---

### 💰 [02] លក្ខណៈគណនី

**ចូលមើល balance និងរង្វាស់ margin បានរហ័ស**

| វិធី | ការពិពណ៌នា | ឯកសារ |
|--------|-------------|---------------|
| `get_balance()` | balance គណនី (ចំណេញដែលបានបិទប៉ុណ្ណោះ) | [ឯកសារ](2.%20Account_Properties/get_balance.md) |
| `get_equity()` | equity បច្ចុប្បន្ន (balance + ចំណេញ/ខាតអណ្តែត) | [ឯកសារ](2.%20Account_Properties/get_equity.md) |
| `get_margin()` | margin កំពុងប្រើ | [ឯកសារ](2.%20Account_Properties/get_margin.md) |
| `get_free_margin()` | margin ទំនេរសម្រាប់ទីតាំងថ្មី | [ឯកសារ](2.%20Account_Properties/get_free_margin.md) |
| `get_margin_level()` | កម្រិត margin ជាភាគរយ (Equity/Margin × 100) | [ឯកសារ](2.%20Account_Properties/get_margin_level.md) |
| `get_floating_profit()` | ចំណេញ/ខាតអណ្តែតសរុបពីទីតាំងបើកទាំងអស់ | [ឯកសារ](2.%20Account_Properties/get_floating_profit.md) |
| `get_account_info()` | ព័ត៌មានគណនីពេញក្នុងការហៅតែមួយ | [ឯកសារ](2.%20Account_Properties/get_account_info.md) |

**វាក្យសម្ព័ន្ធ property៖**

- `balance` -- property async ស្មើនឹង `get_balance()` | [ឯកសារ](2.%20Account_Properties/balance_property.md)

**រចនាសម្ព័ន្ធទិន្នន័យ៖**

- `AccountInfo` -- login, balance, equity, profit, margin, free_margin, margin_level, leverage, currency, company, trade_allowed, trade_expert, server_name, server_time

---

### 💹 [03] តម្លៃទីផ្សារ

**ធ្វើការជាមួយតម្លៃទីផ្សារបច្ចុប្បន្ន**

| វិធី | ការពិពណ៌នា | ឯកសារ |
|--------|-------------|---------------|
| `get_bid()` | តម្លៃ bid បច្ចុប្បន្នរបស់ symbol | [ឯកសារ](3.%20Prices_Quotes/get_bid.md) |
| `get_ask()` | តម្លៃ ask បច្ចុប្បន្នរបស់ symbol | [ឯកសារ](3.%20Prices_Quotes/get_ask.md) |
| `get_spread()` | spread បច្ចុប្បន្ន (ask − bid) ជាឯកតាតម្លៃ | [ឯកសារ](3.%20Prices_Quotes/get_spread.md) |
| `get_price_info()` | ទិន្នន័យតម្លៃពេញ (bid, ask, spread, time) | [ឯកសារ](3.%20Prices_Quotes/get_price_info.md) |
| `wait_for_price()` | រង់ចាំតម្លៃដែលប្រើបាន ដោយមាន timeout | [ឯកសារ](3.%20Prices_Quotes/wait_for_price.md) |

**រចនាសម្ព័ន្ធទិន្នន័យ៖**

- `PriceInfo` -- symbol, bid, ask, spread, time

---

### 📦 [04] ការជួញដូរសាមញ្ញ

**ដាក់ការបញ្ជាទីផ្សារ និងការបញ្ជារង់ចាំ ដោយគ្មាន SL/TP**

#### ការបញ្ជាទីផ្សារ

| វិធី | ការពិពណ៌នា | ឯកសារ |
|--------|-------------|---------------|
| `buy_market()` | BUY តាមតម្លៃ ask បច្ចុប្បន្ន | [ឯកសារ](4.%20Simple_Trading/buy_market.md) |
| `sell_market()` | SELL តាមតម្លៃ bid បច្ចុប្បន្ន | [ឯកសារ](4.%20Simple_Trading/sell_market.md) |

#### ការបញ្ជារង់ចាំ

| វិធី | ការពិពណ៌នា | ឯកសារ |
|--------|-------------|---------------|
| `buy_limit()` | Buy Limit — ទិញក្រោមតម្លៃបច្ចុប្បន្ន | [ឯកសារ](4.%20Simple_Trading/buy_limit.md) |
| `sell_limit()` | Sell Limit — លក់លើតម្លៃបច្ចុប្បន្ន | [ឯកសារ](4.%20Simple_Trading/sell_limit.md) |
| `buy_stop()` | Buy Stop — ទិញលើតម្លៃបច្ចុប្បន្ន (បំបែកឡើង) | [ឯកសារ](4.%20Simple_Trading/buy_stop.md) |
| `sell_stop()` | Sell Stop — លក់ក្រោមតម្លៃបច្ចុប្បន្ន (បំបែកចុះ) | [ឯកសារ](4.%20Simple_Trading/sell_stop.md) |

---

### 🎯 [05] ការជួញដូរជាមួយ SL/TP

**ដាក់ការបញ្ជាព្រម SL និង TP ក្នុងការហៅតែមួយ**

ប្រើបានទាំងតម្លៃដាច់ខាត និង pip តាមប៉ារ៉ាម៉ែត្រ `sl_pips` / `tp_pips`។

#### ការបញ្ជាទីផ្សារជាមួយ SL/TP

| វិធី | ការពិពណ៌នា | ឯកសារ |
|--------|-------------|---------------|
| `buy_market_with_sltp()` | BUY ព្រម SL/TP (តម្លៃ ឬ pip) | [ឯកសារ](5.%20Trading_With_SLTP/buy_market_with_sltp.md) |
| `sell_market_with_sltp()` | SELL ព្រម SL/TP (តម្លៃ ឬ pip) | [ឯកសារ](5.%20Trading_With_SLTP/sell_market_with_sltp.md) |

#### ការបញ្ជារង់ចាំជាមួយ SL/TP

| វិធី | ការពិពណ៌នា | ឯកសារ |
|--------|-------------|---------------|
| `buy_limit_with_sltp()` | Buy Limit ព្រម SL/TP | [ឯកសារ](5.%20Trading_With_SLTP/buy_limit_with_sltp.md) |
| `sell_limit_with_sltp()` | Sell Limit ព្រម SL/TP | [ឯកសារ](5.%20Trading_With_SLTP/sell_limit_with_sltp.md) |

**ឧទាហរណ៍៖**
```python
# BUY EURUSD: 50 pip SL, 100 pip TP (1:2 R:R)
ticket = await sugar.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)
```

---

### ⚙️ [06] គ្រប់គ្រងទីតាំង

**កែ និងបិទទីតាំងដែលមានស្រាប់**

| វិធី | ការពិពណ៌នា | ឯកសារ |
|--------|-------------|---------------|
| `close_position()` | បិទទីតាំងទាំងមូលតាម ticket | [ឯកសារ](6.%20Position_Management/close_position.md) |
| `close_position_partial()` | បិទផ្នែកមួយតាមបរិមាណដែលបញ្ជាក់ | [ឯកសារ](6.%20Position_Management/close_position_partial.md) |
| `close_all_positions()` | បិទទីតាំងបើកទាំងអស់ (អាចតាម symbol) | [ឯកសារ](6.%20Position_Management/close_all_positions.md) |
| `modify_position_sltp()` | កែ SL និង/ឬ TP (ដាក់ None ដើម្បីទុកដដែល) | [ឯកសារ](6.%20Position_Management/modify_position_sltp.md) |
| `modify_position_sl()` | កែតែ SL | [ឯកសារ](6.%20Position_Management/modify_position_sl.md) |
| `modify_position_tp()` | កែតែ TP | [ឯកសារ](6.%20Position_Management/modify_position_tp.md) |

---

### 📋 [07] ព័ត៌មានទីតាំង

**សួរ និងវិភាគទីតាំងបើក**

| វិធី | ការពិពណ៌នា | ឯកសារ |
|--------|-------------|---------------|
| `get_open_positions()` | យកទីតាំងបើកទាំងអស់ | [ឯកសារ](7.%20Position_Information/get_open_positions.md) |
| `get_position_by_ticket()` | យកទីតាំងតាម ticket (None បើរកមិនឃើញ) | [ឯកសារ](7.%20Position_Information/get_position_by_ticket.md) |
| `get_positions_by_symbol()` | យកទីតាំងទាំងអស់របស់ symbol មួយ | [ឯកសារ](7.%20Position_Information/get_positions_by_symbol.md) |
| `has_open_position()` | ពិនិត្យថាមានទីតាំងឬអត់ (អាចតាម symbol) | [ឯកសារ](7.%20Position_Information/has_open_position.md) |
| `count_open_positions()` | ចំនួនទីតាំងបើកសរុប | [ឯកសារ](7.%20Position_Information/count_open_positions.md) |
| `get_total_profit()` | ចំណេញ/ខាតអណ្តែតសរុបគ្រប់ទីតាំង | [ឯកសារ](7.%20Position_Information/get_total_profit.md) |
| `get_profit_by_symbol()` | ចំណេញ/ខាតអណ្តែតរបស់ symbol មួយ | [ឯកសារ](7.%20Position_Information/get_profit_by_symbol.md) |

**រចនាសម្ព័ន្ធទិន្នន័យ៖**

- `PositionInfo` -- ticket, symbol, volume, type, profit, sl, tp, open_price, open_time

---

### 📊 [08] ប្រវត្តិ និងស្ថិតិ

**ទាញប្រវត្តិជួញដូរ និងវិភាគលទ្ធផល**

| វិធី | ការពិពណ៌នា | ឯកសារ |
|--------|-------------|---------------|
| `get_deals()` | ទីតាំងដែលបានបិទក្នុងរយៈពេលកំណត់ | [ឯកសារ](8.%20History_Statistics/get_deals.md) |
| `get_profit()` | ចំណេញ/ខាតដែលបានបិទសរុបក្នុងរយៈពេលកំណត់ | [ឯកសារ](8.%20History_Statistics/get_profit.md) |
| `get_daily_stats()` | ស្ថិតិប្រចាំថ្ងៃពេញ | [ឯកសារ](8.%20History_Statistics/get_daily_stats.md) |

**វិធីខ្លីសម្រាប់ `get_deals()`៖**

- `get_deals_today()` -- Period.TODAY
- `get_deals_yesterday()` -- Period.YESTERDAY
- `get_deals_this_week()` -- Period.THIS_WEEK (ច័ន្ទដល់ឥឡូវ)
- `get_deals_this_month()` -- Period.THIS_MONTH
- `get_deals_date_range(from_date, to_date)` -- Period.CUSTOM

**វិធីខ្លីសម្រាប់ `get_profit()`៖**

- `get_profit_today()` -- Period.TODAY
- `get_profit_this_week()` -- Period.THIS_WEEK
- `get_profit_this_month()` -- Period.THIS_MONTH

**រចនាសម្ព័ន្ធទិន្នន័យ៖**

- `DailyStats` -- date, deals_count, profit, commission, swap, volume

---

### 🏷️ [09] ព័ត៌មាន symbol

**លក្ខណៈ symbol និងលក្ខខណ្ឌជួញដូរ**

| វិធី | ការពិពណ៌នា | ឯកសារ |
|--------|-------------|---------------|
| `get_symbol_info()` | ប៉ារ៉ាម៉ែត្រ symbol ពេញក្នុងការហៅតែមួយ | [ឯកសារ](9.%20Symbol_Information/get_symbol_info.md) |
| `get_all_symbols()` | បញ្ជី symbol ទាំងអស់ដែល broker មាន | [ឯកសារ](9.%20Symbol_Information/get_all_symbols.md) |
| `is_symbol_available()` | ពិនិត្យថា symbol មាន ហើយប្រើបាន | [ឯកសារ](9.%20Symbol_Information/is_symbol_available.md) |
| `get_min_stop_level()` | ចម្ងាយ SL/TP អប្បបរមាគិតជាចំណុច | [ឯកសារ](9.%20Symbol_Information/get_min_stop_level.md) |
| `get_symbol_digits()` | ចំនួនខ្ទង់ទសភាគរបស់តម្លៃ symbol | [ឯកសារ](9.%20Symbol_Information/get_symbol_digits.md) |

**រចនាសម្ព័ន្ធទិន្នន័យ៖**

- `SymbolInfo` -- name, bid, ask, spread, digits, point, volume_min, volume_max, volume_step, contract_size

---

### 🛡️ [10] គ្រប់គ្រងហានិភ័យ

**ទំហំទីតាំង ការគណនា margin និងការពិនិត្យមុនជួញ**

| វិធី | ការពិពណ៌នា | ឯកសារ |
|--------|-------------|---------------|
| `calculate_position_size()` | គណនាទំហំ lot ស្វ័យប្រវត្តិតាមភាគរយហានិភ័យ | [ឯកសារ](10.%20Risk_Management/calculate_position_size.md) |
| `calculate_required_margin()` | margin ដែលត្រូវការសម្រាប់ទីតាំងមួយ | [ឯកសារ](10.%20Risk_Management/calculate_required_margin.md) |
| `can_open_position()` | ពិនិត្យមុនជួញពេញ តាម MT5 order_check | [ឯកសារ](10.%20Risk_Management/can_open_position.md) |
| `get_max_lot_size()` | បរិមាណធំបំផុតដែលជួញបានសម្រាប់ symbol | [ឯកសារ](10.%20Risk_Management/get_max_lot_size.md) |

**ឧទាហរណ៍៖**
```python
# Auto-calculate lot size to risk 2% with 50 pip SL
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

## ករណីប្រើញឹកញាប់

### 1. ការបញ្ជាទីផ្សារសាមញ្ញ
```python
ticket = await sugar.buy_market("EURUSD", volume=0.10)
print(f"Position opened: #{ticket}")
```

### 2. ការបញ្ជាទីផ្សារព្រម SL/TP គិតជា pip
```python
ticket = await sugar.buy_market_with_sltp(
    "EURUSD", volume=0.10,
    sl_pips=50, tp_pips=100
)
print(f"BUY #{ticket} opened (1:2 R:R)")
```

### 3. ទំហំទីតាំងតាមហានិភ័យ
```python
symbol = "EURUSD"
risk_percent = 2.0      # Risk 2% of balance
sl_pips = 50            # 50 pip stop loss

# Calculate lot size automatically
volume = await sugar.calculate_position_size(symbol, risk_percent, sl_pips)

# Validate before trading
can_open, reason = await sugar.can_open_position(symbol, volume)
if not can_open:
    print(f"Cannot trade: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp(symbol, volume, sl_pips=50, tp_pips=100)
    print(f"Position #{ticket} opened (risking {risk_percent}%)")
```

### 4. លំហូរជួញដូរពេញ
```python
# Step 1: Connect
await sugar.quick_connect("FxPro-MT5 Demo")

# Step 2: Check symbol
if not await sugar.is_symbol_available("EURUSD"):
    raise ValueError("Symbol not available")

# Step 3: Calculate position size (risk 2%)
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Step 4: Validate
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    raise RuntimeError(f"Cannot trade: {reason}")

# Step 5: Trade
ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
print(f"Position #{ticket} opened")
```

### 5. តាមដានទីតាំង ហើយបិទពេលខាតធ្លាក់
```python
total_profit = await sugar.get_total_profit()
print(f"Floating P/L: ${total_profit:.2f}")

if total_profit < -500:
    print("Drawdown $500 -- closing all positions")
    closed_count = await sugar.close_all_positions()
    print(f"Closed {closed_count} positions")
```

### 6. របាយការណ៍លទ្ធផលប្រចាំថ្ងៃ
```python
info = await sugar.get_account_info()
print(f"Account: #{info.login}, Balance: ${info.balance:.2f}, Equity: ${info.equity:.2f}")

stats = await sugar.get_daily_stats()
print(f"Today -- Deals: {stats.deals_count}, Profit: ${stats.profit:.2f}")
```

### 7. វិភាគតាម symbol
```python
symbol = "EURUSD"

has_pos = await sugar.has_open_position(symbol)
print(f"{symbol} has open position: {has_pos}")

if has_pos:
    profit = await sugar.get_profit_by_symbol(symbol)
    print(f"{symbol} floating P/L: ${profit:.2f}")

    if profit < -100:
        closed = await sugar.close_all_positions(symbol)
        print(f"Closed {closed} positions for {symbol}")
```

### 8. ការបញ្ជារង់ចាំព្រមការពិនិត្យ
```python
symbol = "EURUSD"
volume = 0.1
limit_price = 1.08500

# Get current price
price_info = await sugar.get_price_info(symbol)
print(f"Current bid: {price_info.bid}, ask: {price_info.ask}")

# Validate margin
margin_needed = await sugar.calculate_required_margin(symbol, volume)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    raise RuntimeError("Insufficient margin")

# Place Buy Limit below current price
if limit_price < price_info.ask:
    ticket = await sugar.buy_limit_with_sltp(
        symbol, volume, price=limit_price,
        sl=1.08000, tp=1.09000
    )
    print(f"Buy Limit placed: #{ticket}")
```

### 9. តាមដានលទ្ធផលប្រចាំសប្តាហ៍
```python
deals = await sugar.get_deals_this_week()
print(f"Trades this week: {len(deals)}")

if deals:
    total_profit = sum(d.profit for d in deals)
    winners = sum(1 for d in deals if d.profit > 0)
    win_rate = (winners / len(deals)) * 100

    print(f"Win rate: {win_rate:.1f}%")
    print(f"Total profit: ${total_profit:.2f}")
```

### 10. ផលប័ត្រច្រើន symbol
```python
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

print("PORTFOLIO STATUS")
print("=" * 40)

total_floating = 0.0

for symbol in symbols:
    positions = await sugar.get_positions_by_symbol(symbol)
    count = len(positions)
    profit = 0.0

    if count > 0:
        profit = await sugar.get_profit_by_symbol(symbol)
        total_floating += profit

    print(f"{symbol}: {count} positions, P/L: ${profit:.2f}")

print(f"\nTotal floating P/L: ${total_floating:.2f}")
```

---

## ឯកសារពាក់ព័ន្ធ

- **MT5Account** -- វិធី gRPC/Proto កម្រិតទាប | [ទិដ្ឋភាពទូទៅ MT5Account](../MT5Account/MT5Account.Master.Overview.md)
- **MT5Service** -- ស្រទាប់កណ្តាល | [ទិដ្ឋភាពទូទៅ MT5Service](../MT5Service/MT5Service.Overview.md)
- **MT5Sugar** (ឯកសារនេះ) -- វិធីកម្រិតខ្ពស់ដែលងាយប្រើ

---

## ស្ថាបត្យកម្ម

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

**ប្រៀបធៀបស្រទាប់៖**

| លក្ខណៈ | MT5Account | MT5Service | MT5Sugar |
|---------|------------|------------|----------|
| ភាពស្មុគស្មាញ | Proto កម្រិតទាប | មាន type កម្រិតកណ្តាល | ងាយប្រើ កម្រិតខ្ពស់ |
| ការរៀន | ពិបាក | មធ្យម | ងាយ |
| បរិមាណកូដ | ច្រើន | មធ្យម | តិច |
| គ្រប់គ្រងហានិភ័យ | ដោយដៃ | ដោយដៃ | មានស្រាប់ |
| ទំហំទីតាំង | ដោយដៃ | ដោយដៃ | ស្វ័យប្រវត្តិ |
| SL/TP | តែតម្លៃ | តែតម្លៃ | pip ឬតម្លៃ |
| ករណីប្រើ | រុំផ្ទាល់ខ្លួន | កម្មវិធីធម្មតា | កម្មវិធីជួញស្វ័យប្រវត្តិ |

---

## អនុសញ្ញា

- វិធីទាំងអស់ជា async — ប្រើ `await` ជានិច្ច
- តម្លៃតែងតែដាច់ខាត (ឧ. 1.08500)
- បរិមាណតែងតែគិតជា lot (ឧ. 0.1)
- **ចំណុច (point)** — ជំហានតម្លៃតូចបំផុត (សម្រាប់ 5 ខ្ទង់៖ 0.00001)
- **pip** — ឯកតាស្តង់ដាររបស់អ្នកជួញ (សម្រាប់ 5 ខ្ទង់៖ 1 pip = 10 ចំណុច = 0.0001)
- ប៉ារ៉ាម៉ែត្រ `sl_pips` / `tp_pips` ទទួល pip
- `get_min_stop_level()` ត្រឡប់ចំណុច (point) មិនមែន pip
- timeout មានស្រាប់ (ជាធម្មតា 5 វិនាទី) — អ្នកមិនបាច់បញ្ជាក់
- ពេលទាំងអស់ជាពេលម៉ាស៊ីនមេ MT5
- ឈ្មោះ symbol ប្រកាន់អក្សរធំតូច — ប្រើអក្សរធំ (ឧ. "EURUSD")
- `get_profit()` ត្រឡប់ចំណេញមុនកម្រៃ — មិនដក commission និង swap។ ប្រើ `get_daily_stats()` បើចង់បានចំណេញសុទ្ធ
- `get_deals()` ត្រឡប់បានដល់ 10,000 ទីតាំងក្នុងមួយសំណើ — បំបែកចន្លោះកាលបរិច្ឆេទវែងៗ

---

## វិធីល្អ

### គ្រប់គ្រងហានិភ័យ

```python
# ALWAYS use calculate_position_size for risk-based trading
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)  # Good

# Do not use fixed lot sizes -- does not scale with account size
# volume = 0.1  # Bad
```

### ពិនិត្យមុនជួញ

```python
# ALWAYS validate before trading
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    print(f"Cannot trade: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
```

### ចាប់កំហុស

```python
# ALWAYS check errors
try:
    ticket = await sugar.buy_market("EURUSD", volume=0.1)
    print(f"Success: #{ticket}")
except RuntimeError as e:
    print(f"Trade failed: {e}")
```

### ប្រើវិធីគិតជា pip

```python
# Prefer pip-based notation (more intuitive)
await sugar.buy_market_with_sltp("EURUSD", 0.1, sl_pips=50, tp_pips=100)  # Good

# Instead of calculating prices manually (error-prone)
# ask = await sugar.get_ask("EURUSD")
# sl = ask - 0.00050  # Bad -- manual calculation
```

### គ្រប់គ្រងការតភ្ជាប់

```python
# Check connection before trading
if not sugar.is_connected():  # is_connected() is synchronous (no await)
    await sugar.quick_connect("FxPro-MT5 Demo")

# Verify with ping
if not await sugar.ping():
    raise RuntimeError("Connection lost")
```

---

## ចាប់ផ្តើមរហ័ស

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def main():
    # 1. Create instances
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # 2. Connect
    await sugar.quick_connect("FxPro-MT5 Demo")

    # 3. Calculate position size (risk 2%)
    volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

    # 4. Validate
    can_open, reason = await sugar.can_open_position("EURUSD", volume)
    if not can_open:
        raise RuntimeError(f"Cannot trade: {reason}")

    # 5. Trade with pips
    ticket = await sugar.buy_market_with_sltp(
        "EURUSD", volume,
        sl_pips=50, tp_pips=100
    )
    print(f"Position #{ticket} opened")
    print(f"Risk: 2% | SL: 50 pips | TP: 100 pips | R:R 1:2")
```

---

អ្នកចាប់ផ្តើមពី `buy_market_with_sltp()`, `calculate_position_size()` និង `can_open_position()` — វិធីបីនេះគ្របដណ្តប់ 80% នៃតម្រូវការជួញដូរ។

# MT5Sugar - முதன்மை கண்ணோட்டம்

> Python மூலம் MetaTrader 5 வர்த்தகத்தைத் தானியக்கமாக்க உதவும் மேல்நிலைச் செயல்முறைகள்

**MT5Sugar** ஒரு `MT5Service` instance-ஐத் தன்னுள் வைத்துப் பயன்படுத்துகிறது (composition). அதன் மூலம் பின்வரும் வசதிகளை வழங்குகிறது:

- ஏற்கும் இழப்பு சதவீதத்துக்கு ஏற்ப வர்த்தக நிலையின் அளவைக் கணக்கிடுதல், SL/TP தொலைவை pip அலகில் குறிப்பிடுதல்
- வர்த்தக அளவையும் விலையையும் அனுமதிக்கப்பட்ட படிநிலைகளுக்குத் தானாகச் சீராக்குதல்
- பல செயல்களை ஒன்றாகச் செய்தல் (எல்லா positions-ஐயும் மூடுதல், பல trades-ஐ நிர்வகித்தல்)
- முந்தைய வர்த்தகங்களைப் பகுப்பாய்வு செய்தல், புள்ளிவிவரங்களைப் பெறுதல்
- Trade-க்கு முன் சரிபார்ப்பும் margin பரிசோதனையும்
- நிகழ்நேர P/L கண்காணிப்பும் position tracking-உம்
- எளிய connection நிர்வாகம்

---

## வகை வாரியான வழிகாட்டி

### 🔌 [01] இணைப்பு

**MT5 terminal-உடன் இணைந்து அதன் நிலையைச் சரிபார்த்தல்**

| செயல்முறை | விளக்கம் | ஆவணம் |
|--------|-------------|---------------|
| `quick_connect()` | கிளஸ்டரின் பெயர் மூலம் இணைத்தல் | [ஆவணம்](1.%20Connection/quick_connect.md) |
| `is_connected()` | MT5-உடன் இணைப்பு உள்ளதா எனச் சரிபார்த்தல் | [ஆவணம்](1.%20Connection/is_connected.md) |
| `ping()` | சேவையகம் கோரிக்கைக்குப் பதிலளிக்கிறதா என்று சோதித்தல் | [ஆவணம்](1.%20Connection/ping.md) |

---

### 💰 [02] கணக்கு பண்புகள்

**கணக்கு இருப்பு, நிகர மதிப்பு, மார்ஜின் ஆகியவற்றைப் பெறுதல்**

| செயல்முறை | விளக்கம் | ஆவணம் |
|--------|-------------|---------------|
| `get_balance()` | கணக்கின் தற்போதைய இருப்பு | [ஆவணம்](2.%20Account_Properties/get_balance.md) |
| `get_equity()` | MT5 வழங்கும் தற்போதைய நிகரக் கணக்கு மதிப்பு | [ஆவணம்](2.%20Account_Properties/get_equity.md) |
| `get_margin()` | தற்போது பயன்படுத்தப்படும் மார்ஜின் | [ஆவணம்](2.%20Account_Properties/get_margin.md) |
| `get_free_margin()` | புதிய வர்த்தக நிலைகளுக்குக் கிடைக்கும் மார்ஜின் | [ஆவணம்](2.%20Account_Properties/get_free_margin.md) |
| `get_margin_level()` | Margin level சதவீதம் (Equity / Margin x 100) | [ஆவணம்](2.%20Account_Properties/get_margin_level.md) |
| `get_floating_profit()` | திறந்த நிலைகளின் மொத்த லாபம் அல்லது இழப்பு | [ஆவணம்](2.%20Account_Properties/get_floating_profit.md) |
| `get_account_info()` | ஒரே அழைப்பில் கணக்கின் 10 முக்கியப் புலங்கள் | [ஆவணம்](2.%20Account_Properties/get_account_info.md) |

**Property எழுதும் முறை:**

- `balance` -- async property; இதற்குச் சமம் `get_balance()` | [ஆவணம்](2.%20Account_Properties/balance_property.md)

**தரவு கட்டமைப்புகள்:**

- `AccountInfo` -- login, balance, equity, profit, margin, free_margin, margin_level, leverage, currency, company

---

### 💹 [03] விலைகளும் விலை இடைவெளியும்

**தற்போதைய சந்தை விலைகளைப் பயன்படுத்துதல்**

| செயல்முறை | விளக்கம் | ஆவணம் |
|--------|-------------|---------------|
| `get_bid()` | Symbol-இன் தற்போதைய BID விலை | [ஆவணம்](3.%20Prices_Quotes/get_bid.md) |
| `get_ask()` | Symbol-இன் தற்போதைய ASK விலை | [ஆவணம்](3.%20Prices_Quotes/get_ask.md) |
| `get_spread()` | தற்போதைய விலை இடைவெளி (ASK − BID), விலை அலகில் | [ஆவணம்](3.%20Prices_Quotes/get_spread.md) |
| `get_price_info()` | வாங்கும் விலை, விற்கும் விலை, இடைவெளி மற்றும் நேரம் | [ஆவணம்](3.%20Prices_Quotes/get_price_info.md) |
| `wait_for_price()` | காலக்கெடுவுக்குள் விலைத் தகவலைப் பெற முயலுதல் | [ஆவணம்](3.%20Prices_Quotes/wait_for_price.md) |

**தரவு கட்டமைப்புகள்:**

- `PriceInfo` -- symbol, bid, ask, spread, time

---

### 📦 [04] அடிப்படை வர்த்தகம்

**SL/TP அமைக்காமல் சந்தை ஆர்டர்களையும் நிலுவை ஆர்டர்களையும் இடுதல்**

#### Market orders

| செயல்முறை | விளக்கம் | ஆவணம் |
|--------|-------------|---------------|
| `buy_market()` | தற்போதைய ASK விலையில் BUY | [ஆவணம்](4.%20Simple_Trading/buy_market.md) |
| `sell_market()` | தற்போதைய BID விலையில் SELL | [ஆவணம்](4.%20Simple_Trading/sell_market.md) |

#### நிலுவையில் உள்ள orders

| செயல்முறை | விளக்கம் | ஆவணம் |
|--------|-------------|---------------|
| `buy_limit()` | Buy Limit - தற்போதைய விலைக்குக் கீழே வாங்குதல் | [ஆவணம்](4.%20Simple_Trading/buy_limit.md) |
| `sell_limit()` | Sell Limit - தற்போதைய விலைக்கு மேலே விற்பனை | [ஆவணம்](4.%20Simple_Trading/sell_limit.md) |
| `buy_stop()` | Buy Stop - தற்போதைய விலைக்கு மேலே வாங்குதல் (breakout) | [ஆவணம்](4.%20Simple_Trading/buy_stop.md) |
| `sell_stop()` | Sell Stop - தற்போதைய விலைக்குக் கீழே விற்பனை (breakdown) | [ஆவணம்](4.%20Simple_Trading/sell_stop.md) |

---

### 🎯 [05] SL/TP உடன் வர்த்தகம்

**ஒரே அழைப்பில் Stop Loss, Take Profit ஆகியவற்றுடன் ஆர்டரை இடுதல்**

Absolute விலைகளையும் pips அளவுகளையும் இதன் மூலம் பயன்படுத்தலாம்: `sl_pips` / `tp_pips` parameters.

#### SL/TP உடன் market orders

| செயல்முறை | விளக்கம் | ஆவணம் |
|--------|-------------|---------------|
| `buy_market_with_sltp()` | SL/TP உடன் BUY (விலைகள் அல்லது pips) | [ஆவணம்](5.%20Trading_With_SLTP/buy_market_with_sltp.md) |
| `sell_market_with_sltp()` | SL/TP உடன் SELL (விலைகள் அல்லது pips) | [ஆவணம்](5.%20Trading_With_SLTP/sell_market_with_sltp.md) |

#### SL/TP உடன் pending orders

| செயல்முறை | விளக்கம் | ஆவணம் |
|--------|-------------|---------------|
| `buy_limit_with_sltp()` | SL/TP உடன் Buy Limit | [ஆவணம்](5.%20Trading_With_SLTP/buy_limit_with_sltp.md) |
| `sell_limit_with_sltp()` | SL/TP உடன் Sell Limit | [ஆவணம்](5.%20Trading_With_SLTP/sell_limit_with_sltp.md) |

**எடுத்துக்காட்டு:**
```python
# EURUSD வாங்குதல்: Stop Loss 50 pip, Take Profit 100 pip. இழப்பு–லாப விகிதம் 1:2.
ticket = await sugar.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)
```

---

### ⚙️ [06] வர்த்தக நிலைகளை நிர்வகித்தல்

**திறந்த நிலைகளை மூடுதல் அல்லது அவற்றின் SL/TP-ஐ மாற்றுதல்**

| செயல்முறை | விளக்கம் | ஆவணம் |
|--------|-------------|---------------|
| `close_position()` | Ticket எண்ணைக் கொண்டு வர்த்தக நிலையை முழுமையாக மூடுதல் | [ஆவணம்](6.%20Position_Management/close_position.md) |
| `close_position_partial()` | கொடுத்த அளவுக்கு எதிர்த்திசை ஆர்டர் அனுப்புதல். முடிவு கணக்கின் வர்த்தக முறையைப் பொறுத்தது. | [ஆவணம்](6.%20Position_Management/close_position_partial.md) |
| `close_all_positions()` | அனைத்து திறந்த நிலைகளையும் மூட முயலுதல். குறியீட்டைக் கொடுத்து வடிகட்டலாம். | [ஆவணம்](6.%20Position_Management/close_all_positions.md) |
| `modify_position_sltp()` | SL, TP அல்லது இரண்டையும் மாற்றுதல் (மாறாமல் இருக்க None வழங்கவும்) | [ஆவணம்](6.%20Position_Management/modify_position_sltp.md) |
| `modify_position_sl()` | Stop Loss மட்டும் மாற்றுதல் | [ஆவணம்](6.%20Position_Management/modify_position_sl.md) |
| `modify_position_tp()` | Take Profit மட்டும் மாற்றுதல் | [ஆவணம்](6.%20Position_Management/modify_position_tp.md) |

---

### 📋 [07] வர்த்தக நிலைகளின் தகவல்

**திறந்த நிலைகளின் விவரங்களையும் லாபம் அல்லது இழப்பையும் பெறுதல்**

| செயல்முறை | விளக்கம் | ஆவணம் |
|--------|-------------|---------------|
| `get_open_positions()` | எல்லா திறந்த positions-ஐயும் பெறுதல் | [ஆவணம்](7.%20Position_Information/get_open_positions.md) |
| `get_position_by_ticket()` | Ticket எண்ணுக்குரிய திறந்த நிலையைப் பெறுதல். கிடைக்காவிட்டால் None. | [ஆவணம்](7.%20Position_Information/get_position_by_ticket.md) |
| `get_positions_by_symbol()` | குறிப்பிட்ட symbol-இன் எல்லா positions-ஐயும் பெறுதல் | [ஆவணம்](7.%20Position_Information/get_positions_by_symbol.md) |
| `has_open_position()` | Positions உள்ளனவா எனச் சரிபார்த்தல் (symbol மூலம் வடிகட்டலாம்) | [ஆவணம்](7.%20Position_Information/has_open_position.md) |
| `count_open_positions()` | திறந்த positions-இன் மொத்த எண்ணிக்கை | [ஆவணம்](7.%20Position_Information/count_open_positions.md) |
| `get_total_profit()` | எல்லா positions-இன் மொத்த floating P/L | [ஆவணம்](7.%20Position_Information/get_total_profit.md) |
| `get_profit_by_symbol()` | குறிப்பிட்ட symbol-இன் floating P/L | [ஆவணம்](7.%20Position_Information/get_profit_by_symbol.md) |

**தரவு கட்டமைப்புகள்:**

- `PositionInfo` -- ticket, symbol, volume, type, profit, sl, tp, open_price, open_time

---

### 📊 [08] வர்த்தக வரலாறும் புள்ளிவிவரங்களும்

**மூடப்பட்ட நிலைகளின் வரலாற்றைப் பெற்று முடிவுகளைப் பகுப்பாய்வு செய்தல்**

| செயல்முறை | விளக்கம் | ஆவணம் |
|--------|-------------|---------------|
| `get_deals()` | குறிப்பிட்ட காலத்தில் மூடப்பட்ட positions | [ஆவணம்](8.%20History_Statistics/get_deals.md) |
| `get_profit()` | வரலாற்றுப் பதிவுகளின் profit மதிப்புகளின் கூட்டுத்தொகை | [ஆவணம்](8.%20History_Statistics/get_profit.md) |
| `get_daily_stats()` | முழுமையான தினசரி புள்ளிவிவரங்கள் | [ஆவணம்](8.%20History_Statistics/get_daily_stats.md) |

**`get_deals()`-க்கான உதவும் wrappers:**

- `get_deals_today()` -- Period.TODAY
- `get_deals_yesterday()` -- Period.YESTERDAY
- `get_deals_this_week()` -- Period.THIS_WEEK (திங்கள் முதல் இப்போது வரை)
- `get_deals_this_month()` -- Period.THIS_MONTH
- `get_deals_date_range(from_date, to_date)` -- Period.CUSTOM

**`get_profit()`-க்கான உதவும் wrappers:**

- `get_profit_today()` -- Period.TODAY
- `get_profit_this_week()` -- Period.THIS_WEEK
- `get_profit_this_month()` -- Period.THIS_MONTH

**தரவு கட்டமைப்புகள்:**

- `DailyStats` -- date, deals_count, profit, commission, swap, volume

---

### 🏷️ [09] வர்த்தகக் குறியீட்டுத் தகவல்

**வர்த்தகக் குறியீட்டின் பண்புகளும் வர்த்தக நிபந்தனைகளும்**

| செயல்முறை | விளக்கம் | ஆவணம் |
|--------|-------------|---------------|
| `get_symbol_info()` | வர்த்தகக் குறியீட்டின் 10 முக்கியப் புலங்களை ஒரே அழைப்பில் பெறுதல் | [ஆவணம்](9.%20Symbol_Information/get_symbol_info.md) |
| `get_all_symbols()` | Broker-இல் கிடைக்கும் எல்லா symbols-இன் பட்டியல் | [ஆவணம்](9.%20Symbol_Information/get_all_symbols.md) |
| `is_symbol_available()` | தரகரின் சேவையகத்தில் குறியீடு உள்ளதா என்று சரிபார்த்தல் | [ஆவணம்](9.%20Symbol_Information/is_symbol_available.md) |
| `get_min_stop_level()` | குறைந்தபட்ச SL/TP தூரம், points-இல் | [ஆவணம்](9.%20Symbol_Information/get_min_stop_level.md) |
| `get_symbol_digits()` | Symbol விலையின் decimal துல்லியம் | [ஆவணம்](9.%20Symbol_Information/get_symbol_digits.md) |

**தரவு கட்டமைப்புகள்:**

- `SymbolInfo` -- name, bid, ask, spread, digits, point, volume_min, volume_max, volume_step, contract_size

---

### 🛡️ [10] இடர் நிர்வாகம்

**வர்த்தக அளவு, மார்ஜின் கணக்கீடு, ஆர்டர் அனுப்பும் முன் சரிபார்ப்பு**

| செயல்முறை | விளக்கம் | ஆவணம் |
|--------|-------------|---------------|
| `calculate_position_size()` | Risk சதவீதத்திலிருந்து lot அளவைத் தானாகக் கணக்கிடுதல் | [ஆவணம்](10.%20Risk_Management/calculate_position_size.md) |
| `calculate_required_margin()` | குறிப்பிட்ட position-க்குத் தேவையான margin | [ஆவணம்](10.%20Risk_Management/calculate_required_margin.md) |
| `can_open_position()` | BUY ஆர்டர் அனுப்பும் முன் MT5 order_check மூலம் சரிபார்ப்பு | [ஆவணம்](10.%20Risk_Management/can_open_position.md) |
| `get_max_lot_size()` | Symbol-க்கான அதிகபட்ச trading volume | [ஆவணம்](10.%20Risk_Management/get_max_lot_size.md) |

**எடுத்துக்காட்டு:**
```python
# Stop Loss 50 pip, இழப்பு வரம்பு 2% என்றால் அதற்கான வர்த்தக அளவைக் கணக்கிடுங்கள்.
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

## பொதுவான பயன்பாடுகள்

### 1. எளிய market order
```python
ticket = await sugar.buy_market("EURUSD", volume=0.10)
print(f"வர்த்தக நிலை திறக்கப்பட்டது: #{ticket}")
```

### 2. Pips-இல் SL/TP உடன் market order
```python
ticket = await sugar.buy_market_with_sltp(
    "EURUSD", volume=0.10,
    sl_pips=50, tp_pips=100
)
print(f"BUY #{ticket} திறக்கப்பட்டது (1:2 R:R)")
```

### 3. Risk அடிப்படையில் position அளவு
```python
symbol = "EURUSD"
risk_percent = 2.0      # Balance-இன் 2% risk
sl_pips = 50            # 50 pip Stop Loss

# Lot அளவைத் தானாகக் கணக்கிடவும்
volume = await sugar.calculate_position_size(symbol, risk_percent, sl_pips)

# ஆர்டர் அனுப்பும் முன் சரிபாருங்கள்.
can_open, reason = await sugar.can_open_position(symbol, volume)
if not can_open:
    print(f"வர்த்தகம் செய்ய முடியவில்லை: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp(symbol, volume, sl_pips=50, tp_pips=100)
    print(f"வர்த்தக நிலை #{ticket} திறக்கப்பட்டது (risk {risk_percent}%)")
```

### 4. முழுமையான trading செயல்முறை
```python
# படி 1: இணைக்கவும்
await sugar.quick_connect("FxPro-MT5 Demo")

# படி 2: வர்த்தகக் குறியீட்டைச் சரிபாருங்கள்.
if not await sugar.is_symbol_available("EURUSD"):
    raise ValueError("Symbol not available")

# படி 3: 2% இழப்பு வரம்புக்கு ஏற்ப வர்த்தக அளவைக் கணக்கிடுங்கள்.
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# படி 4: சரிபார்க்கவும்
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    raise RuntimeError(f"Cannot trade: {reason}")

# படி 5: ஆர்டரை அனுப்புங்கள்.
ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
print(f"வர்த்தக நிலை #{ticket} திறக்கப்பட்டது")
```

### 5. Positions-ஐக் கண்காணித்து drawdown ஏற்பட்டால் மூடுதல்
```python
total_profit = await sugar.get_total_profit()
print(f"திறந்த நிலைகளின் நிகர முடிவு: ${total_profit:.2f}")

if total_profit < -500:
    print("கணக்கு மதிப்பு $500 குறைந்துள்ளது. திறந்த நிலைகளை மூட முயல்கிறது.")
    closed_count = await sugar.close_all_positions()
    print(f"{closed_count} நிலைகள் மூடப்பட்டன")
```

### 6. தினசரி செயல்திறன் அறிக்கை
```python
info = await sugar.get_account_info()
print(f"கணக்கு: #{info.login}, இருப்பு: ${info.balance:.2f}, நிகர மதிப்பு: ${info.equity:.2f}")

stats = await sugar.get_daily_stats()
print(f"இன்று: {stats.deals_count} வரலாற்றுப் பதிவுகள், கட்டணங்களுக்கு முந்தைய முடிவு ${stats.profit:.2f}")
```

### 7. Symbol வாரியான பகுப்பாய்வு
```python
symbol = "EURUSD"

has_pos = await sugar.has_open_position(symbol)
print(f"{symbol} திறந்த வர்த்தக நிலை உள்ளதா: {has_pos}")

if has_pos:
    profit = await sugar.get_profit_by_symbol(symbol)
    print(f"{symbol} திறந்த நிலைகளின் நிகர முடிவு: ${profit:.2f}")

    if profit < -100:
        closed = await sugar.close_all_positions(symbol)
        print(f"{closed} நிலைகள் மூடப்பட்டன: {symbol}")
```

### 8. சரிபார்ப்புடன் pending order
```python
symbol = "EURUSD"
volume = 0.1
limit_price = 1.08500

# தற்போதைய விலையைப் பெறவும்
price_info = await sugar.get_price_info(symbol)
print(f"தற்போதைய bid: {price_info.bid}, ask: {price_info.ask}")

# தேவையான மார்ஜினைச் சரிபாருங்கள்.
margin_needed = await sugar.calculate_required_margin(symbol, volume)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    raise RuntimeError("Insufficient margin")

# தற்போதைய விலைக்குக் கீழே Buy Limit வைக்கவும்
if limit_price < price_info.ask:
    ticket = await sugar.buy_limit_with_sltp(
        symbol, volume, price=limit_price,
        sl=1.08000, tp=1.09000
    )
    print(f"BUY LIMIT ஆர்டர் இடப்பட்டது: #{ticket}")
```

### 9. வாராந்திர செயல்திறன் கண்காணிப்பு
```python
deals = await sugar.get_deals_this_week()
print(f"இந்த வார வர்த்தகப் பதிவுகள்: {len(deals)}")

if deals:
    total_profit = sum(d.profit for d in deals)
    winners = sum(1 for d in deals if d.profit > 0)
    win_rate = (winners / len(deals)) * 100

    print(f"வெற்றி விகிதம்: {win_rate:.1f}%")
    print(f"மொத்த லாபம்: ${total_profit:.2f}")
```

### 10. பல symbols கொண்ட portfolio
```python
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

print("போர்ட்ஃபோலியோ நிலை")
print("=" * 40)

total_floating = 0.0

for symbol in symbols:
    positions = await sugar.get_positions_by_symbol(symbol)
    count = len(positions)
    profit = 0.0

    if count > 0:
        profit = await sugar.get_profit_by_symbol(symbol)
        total_floating += profit

    print(f"{symbol}: {count} நிலைகள், நிகர முடிவு: ${profit:.2f}")

print(f"\nமொத்த திறந்த நிலைகளின் நிகர முடிவு: ${total_floating:.2f}")
```

---

## தொடர்புடைய ஆவணங்கள்

- **MT5Account** - Low-level gRPC/Proto methods | [MT5Account கண்ணோட்டம்](../MT5Account/MT5Account.Master.Overview.md)
- **MT5Service** - Mid-level service layer | [MT5Service கண்ணோட்டம்](../MT5Service/MT5Service.Overview.md)
- **MT5Sugar** (இந்த ஆவணம்) - உதவும் high-level methods

---

## கட்டமைப்பு

```
MT5Sugar (அதிகம்-level)  <-- நீங்கள் இங்கே உள்ளீர்கள்
    |  எளிய trading, risk management, பகுப்பாய்வு
    v
MT5Service (Mid-level)
    |  Type conversion, timeout நிர்வாகம்
    v
MT5Account (குறைவு-level)
    |  நேரடி gRPC/Protobuf calls
    v
MetaTrader 5 Terminal
```

**அடுக்குகளின் ஒப்பீடு:**

| அம்சம் | MT5Account | MT5Service | MT5Sugar |
|---------|------------|------------|----------|
| சிக்கல்தன்மை | Low-level Proto | Types கொண்ட mid-level | உதவும் high-level methods |
| கற்றுக்கொள்ளும் சிரமம் | அதிகம் | நடுத்தரம் | எளிது |
| Code அளவு | அதிகம் | நடுத்தரம் | குறைவு |
| இடர் மேலாண்மை | கைமுறை | கைமுறை | உள்ளமைந்தது |
| Position அளவு | கைமுறை | கைமுறை | தானியங்கி |
| SL/TP | விலைகள் மட்டும் | விலைகள் மட்டும் | Pips அல்லது விலைகள் |
| பயன்பாடு | தனிப்பயன் இடைமுகங்கள் | பொதுவான பயன்பாடுகள் | தானியங்கி வர்த்தக நிரல்கள் |

---

## பயன்பாட்டு மரபுகள்

- பெரும்பாலான methods-உம் async. அவற்றை `await` மூலம் அழைக்கவும்
- விலைகள் எப்போதும் absolute (எ.கா. 1.08500); relative அல்ல
- Volumes எப்போதும் lots-இல் (எ.கா. 0.1); currency அலகுகளில் அல்ல
- **Points** - குறைந்தபட்ச விலை மாற்றம் (5-digit-க்கு 0.00001)
- **Pips** - வழக்கமான trading அலகு (5-digit-க்கு 1 pip = 10 points = 0.0001)
- `sl_pips` / `tp_pips` parameters pips-ஐ ஏற்கின்றன
- `get_min_stop_level()` points-ஐத் திருப்புகிறது; pips அல்ல
- Timeouts உள்ளமைந்தவை (பொதுவாக 5 விநாடிகள்); தனியாகக் குறிப்பிட வேண்டியதில்லை
- எல்லா நேரங்களும் MT5 server நேரம்; local நேரம் அல்ல
- Symbol பெயர்களில் பெரிய, சிறிய எழுத்து வேறுபாடு கவனிக்கப்படும்; பெரிய எழுத்துகளில் பயன்படுத்தவும் (எ.கா. "EURUSD")
- `get_profit()` gross profit-ஐத் திருப்புகிறது; commission/swap-ஐக் கழிக்காது. பயன்படுத்தவும் `get_daily_stats()` net மதிப்பிற்கு
- `get_deals()` ஒவ்வொரு request-க்கும் அதிகபட்சம் 10,000 positions திருப்பும்; பெரிய தேதி வரம்புகளைப் பிரிக்கவும்

---

## பரிந்துரைக்கப்படும் நடைமுறைகள்

### இடர் மேலாண்மை

```python
# Risk அடிப்படையிலான trading-க்கு எப்போதும் calculate_position_size பயன்படுத்தவும்
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)  # சரி

# நிலையான lot அளவுகளைத் தவிர்க்கவும்; அவை account அளவிற்கு ஏற்ப மாறாது
# volume = 0.1  # தவறு
```

### Trade-க்கு முன் சரிபார்ப்பு

```python
# Trading-க்கு முன் எப்போதும் சரிபார்க்கவும்
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    print(f"வர்த்தகம் செய்ய முடியவில்லை: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
```

### Error-handling

```python
# ஆர்டர் அனுப்பும்போது ஏற்படும் பிழைகளைக் கையாளுங்கள்.
try:
    ticket = await sugar.buy_market("EURUSD", volume=0.1)
    print(f"வெற்றி: #{ticket}")
except RuntimeError as e:
    print(f"ஆர்டரை நிறைவேற்ற முடியவில்லை: {e}")
```

### Pips அடிப்படையிலான methods

```python
# புரிந்துகொள்ள எளிதான pips வடிவத்தைப் பயன்படுத்தவும்
await sugar.buy_market_with_sltp("EURUSD", 0.1, sl_pips=50, tp_pips=100)  # சரி

# பிழை ஏற்படக்கூடிய நேரடி விலைக் கணக்கீட்டைத் தவிர்க்கவும்
# ask = await sugar.get_ask("EURUSD")
# sl = ask - 0.00050  # தவறு - நேரடிக் கணக்கீடு
```

### Connection நிர்வாகம்

```python
# Trading-க்கு முன் connection-ஐச் சரிபார்க்கவும்
if not sugar.is_connected():  # is_connected() synchronous; await தேவையில்லை
    await sugar.quick_connect("FxPro-MT5 Demo")

# Ping மூலம் உறுதிசெய்யவும்
if not await sugar.ping():
    raise RuntimeError("Connection lost")
```

---

## விரைவான தொடக்கம்

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def main():
    # 1. SDK அடுக்குகளுக்கான பொருள்களை உருவாக்குங்கள்.
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # 2. இணைக்கவும்
    await sugar.quick_connect("FxPro-MT5 Demo")

    # 3. 2% இழப்பு வரம்புக்கு ஏற்ப வர்த்தக அளவைக் கணக்கிடுங்கள்.
    volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

    # 4. சரிபார்க்கவும்
    can_open, reason = await sugar.can_open_position("EURUSD", volume)
    if not can_open:
        raise RuntimeError(f"Cannot trade: {reason}")

    # 5. SL/TP தொலைவுகளை pip அலகில் கொடுத்து ஆர்டரை அனுப்புங்கள்.
    ticket = await sugar.buy_market_with_sltp(
        "EURUSD", volume,
        sl_pips=50, tp_pips=100
    )
    print(f"வர்த்தக நிலை #{ticket} திறக்கப்பட்டது")
    print(f"இழப்பு வரம்பு: 2% | SL: 50 pip | TP: 100 pip | இழப்பு–லாப விகிதம்: 1:2")
```

---

`buy_market_with_sltp()`, `calculate_position_size()` மற்றும் `can_open_position()` ஆகிய மூன்று methods-இல் தொடங்குங்கள். பெரும்பாலான (80%) trading தேவைகளுக்கு இவையே போதுமானவை.

# MT5Sugar — मुख्य अवलोकन

> Python में MetaTrader 5 trading automation के लिए आसान high-level methods

**MT5Sugar**, `MT5Service` instance को अपने भीतर रखता है (inheritance के बजाय composition) और ये सुविधाजनक methods देता है:

- जोखिम के आधार पर position size तय करना (प्रतिशत में risk, pips में SL/TP)
- volume और price को अपने-आप मान्य रूप में समायोजित करना
- एक साथ कई operations (सभी positions बंद करना, कई trades संभालना)
- पुराने data का विश्लेषण और आँकड़े
- trade से पहले जाँच और margin की पुष्टि
- P/L की real-time निगरानी और positions पर नज़र
- connection को आसानी से संभालना

---

## श्रेणी के अनुसार नेविगेशन

### 🔌 [01] कनेक्शन

**MT5 terminal से जुड़ें और connection की स्थिति जाँचें**

| Method | विवरण | दस्तावेज़ |
|--------|-------------|---------------|
| `quick_connect()` | cluster name से connect करें (अनुशंसित) | [दस्तावेज़](1.%20Connection/quick_connect.md) |
| `is_connected()` | जाँचें कि MT5 से connection है या नहीं | [दस्तावेज़](1.%20Connection/is_connected.md) |
| `ping()` | जाँचें कि connection काम कर रहा है या नहीं | [दस्तावेज़](1.%20Connection/ping.md) |

---

### 💰 [02] खाते की जानकारी

**खाते के balance और margin की जानकारी तुरंत पाएँ**

| Method | विवरण | दस्तावेज़ |
|--------|-------------|---------------|
| `get_balance()` | खाते का balance (केवल realized profit) | [दस्तावेज़](2.%20Account_Properties/get_balance.md) |
| `get_equity()` | मौजूदा equity (balance + floating P/L) | [दस्तावेज़](2.%20Account_Properties/get_equity.md) |
| `get_margin()` | अभी इस्तेमाल हो रहा margin | [दस्तावेज़](2.%20Account_Properties/get_margin.md) |
| `get_free_margin()` | नई positions के लिए उपलब्ध margin | [दस्तावेज़](2.%20Account_Properties/get_free_margin.md) |
| `get_margin_level()` | margin level प्रतिशत (Equity / Margin × 100) | [दस्तावेज़](2.%20Account_Properties/get_margin_level.md) |
| `get_floating_profit()` | सभी खुली positions का कुल floating profit/loss | [दस्तावेज़](2.%20Account_Properties/get_floating_profit.md) |
| `get_account_info()` | एक call में खाते की पूरी जानकारी | [दस्तावेज़](2.%20Account_Properties/get_account_info.md) |

**Property का syntax:**

- `balance` — async property; `get_balance()` के बराबर | [दस्तावेज़](2.%20Account_Properties/balance_property.md)

**डेटा संरचनाएँ:**

- `AccountInfo` — login, balance, equity, profit, margin, free_margin, margin_level, leverage, currency, company, trade_allowed, trade_expert, server_name और server_time की जानकारी

---

### 💹 [03] कीमतें और quotes

**मौजूदा market prices के साथ काम करें**

| Method | विवरण | दस्तावेज़ |
|--------|-------------|---------------|
| `get_bid()` | symbol की मौजूदा BID price | [दस्तावेज़](3.%20Prices_Quotes/get_bid.md) |
| `get_ask()` | symbol की मौजूदा ASK price | [दस्तावेज़](3.%20Prices_Quotes/get_ask.md) |
| `get_spread()` | मौजूदा spread (ASK - BID), price units में | [दस्तावेज़](3.%20Prices_Quotes/get_spread.md) |
| `get_price_info()` | कीमतों का पूरा snapshot (bid, ask, spread, time) | [दस्तावेज़](3.%20Prices_Quotes/get_price_info.md) |
| `wait_for_price()` | timeout तक मान्य कीमत का इंतज़ार करें | [दस्तावेज़](3.%20Prices_Quotes/wait_for_price.md) |

**डेटा संरचनाएँ:**

- `PriceInfo` — symbol, bid, ask, spread और time

---

### 📦 [04] सामान्य trading

**SL/TP के बिना market और pending orders भेजें**

#### Market orders

| Method | विवरण | दस्तावेज़ |
|--------|-------------|---------------|
| `buy_market()` | मौजूदा ASK price पर BUY करें | [दस्तावेज़](4.%20Simple_Trading/buy_market.md) |
| `sell_market()` | मौजूदा BID price पर SELL करें | [दस्तावेज़](4.%20Simple_Trading/sell_market.md) |

#### Pending orders

| Method | विवरण | दस्तावेज़ |
|--------|-------------|---------------|
| `buy_limit()` | Buy Limit — मौजूदा कीमत से नीचे खरीदने का order | [दस्तावेज़](4.%20Simple_Trading/buy_limit.md) |
| `sell_limit()` | Sell Limit — मौजूदा कीमत से ऊपर बेचने का order | [दस्तावेज़](4.%20Simple_Trading/sell_limit.md) |
| `buy_stop()` | Buy Stop — मौजूदा कीमत से ऊपर खरीदने का order (breakout) | [दस्तावेज़](4.%20Simple_Trading/buy_stop.md) |
| `sell_stop()` | Sell Stop — मौजूदा कीमत से नीचे बेचने का order (breakdown) | [दस्तावेज़](4.%20Simple_Trading/sell_stop.md) |

---

### 🎯 [05] SL/TP के साथ trading

**एक call में Stop Loss और Take Profit के साथ orders भेजें**

`sl_pips` / `tp_pips` parameters के ज़रिए absolute price या pips में दूरी, दोनों दी जा सकती हैं।

#### SL/TP वाले market orders

| Method | विवरण | दस्तावेज़ |
|--------|-------------|---------------|
| `buy_market_with_sltp()` | SL/TP के साथ BUY (price या pips में) | [दस्तावेज़](5.%20Trading_With_SLTP/buy_market_with_sltp.md) |
| `sell_market_with_sltp()` | SL/TP के साथ SELL (price या pips में) | [दस्तावेज़](5.%20Trading_With_SLTP/sell_market_with_sltp.md) |

#### SL/TP वाले pending orders

| Method | विवरण | दस्तावेज़ |
|--------|-------------|---------------|
| `buy_limit_with_sltp()` | SL/TP के साथ Buy Limit | [दस्तावेज़](5.%20Trading_With_SLTP/buy_limit_with_sltp.md) |
| `sell_limit_with_sltp()` | SL/TP के साथ Sell Limit | [दस्तावेज़](5.%20Trading_With_SLTP/sell_limit_with_sltp.md) |

**उदाहरण:**
```python
# EURUSD पर BUY: 50 pip SL, 100 pip TP (1:2 R:R)
ticket = await sugar.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)
```

---

### ⚙️ [06] positions का प्रबंधन

**मौजूदा positions बदलें और बंद करें**

| Method | विवरण | दस्तावेज़ |
|--------|-------------|---------------|
| `close_position()` | ticket से पूरी position बंद करें | [दस्तावेज़](6.%20Position_Management/close_position.md) |
| `close_position_partial()` | तय volume के अनुसार position का कुछ हिस्सा बंद करें | [दस्तावेज़](6.%20Position_Management/close_position_partial.md) |
| `close_all_positions()` | सभी खुली positions बंद करें (चाहें तो symbol के अनुसार) | [दस्तावेज़](6.%20Position_Management/close_all_positions.md) |
| `modify_position_sltp()` | SL और/या TP बदलें (जिसे न बदलना हो उसके लिए None दें) | [दस्तावेज़](6.%20Position_Management/modify_position_sltp.md) |
| `modify_position_sl()` | केवल Stop Loss बदलें | [दस्तावेज़](6.%20Position_Management/modify_position_sl.md) |
| `modify_position_tp()` | केवल Take Profit बदलें | [दस्तावेज़](6.%20Position_Management/modify_position_tp.md) |

---

### 📋 [07] positions की जानकारी

**खुली positions की जानकारी लें और उनका विश्लेषण करें**

| Method | विवरण | दस्तावेज़ |
|--------|-------------|---------------|
| `get_open_positions()` | सभी खुली positions लें | [दस्तावेज़](7.%20Position_Information/get_open_positions.md) |
| `get_position_by_ticket()` | ticket से कोई खास position लें (न मिलने पर None) | [दस्तावेज़](7.%20Position_Information/get_position_by_ticket.md) |
| `get_positions_by_symbol()` | किसी खास symbol की सभी positions लें | [दस्तावेज़](7.%20Position_Information/get_positions_by_symbol.md) |
| `has_open_position()` | जाँचें कि positions खुली हैं या नहीं (चाहें तो symbol के अनुसार) | [दस्तावेज़](7.%20Position_Information/has_open_position.md) |
| `count_open_positions()` | खुली positions की कुल संख्या | [दस्तावेज़](7.%20Position_Information/count_open_positions.md) |
| `get_total_profit()` | सभी positions का कुल floating P/L | [दस्तावेज़](7.%20Position_Information/get_total_profit.md) |
| `get_profit_by_symbol()` | किसी खास symbol का floating P/L | [दस्तावेज़](7.%20Position_Information/get_profit_by_symbol.md) |

**डेटा संरचनाएँ:**

- `PositionInfo` — ticket, symbol, volume, type, profit, sl, tp, open_price और open_time

---

### 📊 [08] history और आँकड़े

**trading history प्राप्त करें और performance का विश्लेषण करें**

| Method | विवरण | दस्तावेज़ |
|--------|-------------|---------------|
| `get_deals()` | तय अवधि में बंद हुई positions | [दस्तावेज़](8.%20History_Statistics/get_deals.md) |
| `get_profit()` | तय अवधि का कुल realized P/L | [दस्तावेज़](8.%20History_Statistics/get_profit.md) |
| `get_daily_stats()` | दिन के पूरे आँकड़े | [दस्तावेज़](8.%20History_Statistics/get_daily_stats.md) |

**`get_deals()` के आसान wrappers:**

- `get_deals_today()` — Period.TODAY
- `get_deals_yesterday()` — Period.YESTERDAY
- `get_deals_this_week()` — Period.THIS_WEEK (सोमवार से अब तक)
- `get_deals_this_month()` — Period.THIS_MONTH
- `get_deals_date_range(from_date, to_date)` — Period.CUSTOM

**`get_profit()` के आसान wrappers:**

- `get_profit_today()` — Period.TODAY
- `get_profit_this_week()` — Period.THIS_WEEK
- `get_profit_this_month()` — Period.THIS_MONTH

**डेटा संरचनाएँ:**

- `DailyStats` — date, deals_count, profit, commission, swap और volume

---

### 🏷️ [09] symbol की जानकारी

**symbol की properties और trading conditions**

| Method | विवरण | दस्तावेज़ |
|--------|-------------|---------------|
| `get_symbol_info()` | एक call में symbol के सभी parameters | [दस्तावेज़](9.%20Symbol_Information/get_symbol_info.md) |
| `get_all_symbols()` | broker पर उपलब्ध सभी symbols की सूची | [दस्तावेज़](9.%20Symbol_Information/get_all_symbols.md) |
| `is_symbol_available()` | जाँचें कि symbol मौजूद और उपलब्ध है या नहीं | [दस्तावेज़](9.%20Symbol_Information/is_symbol_available.md) |
| `get_min_stop_level()` | points में SL/TP की न्यूनतम दूरी | [दस्तावेज़](9.%20Symbol_Information/get_min_stop_level.md) |
| `get_symbol_digits()` | symbol की कीमत में दशमलव की सटीकता | [दस्तावेज़](9.%20Symbol_Information/get_symbol_digits.md) |

**डेटा संरचनाएँ:**

- `SymbolInfo` — name, bid, ask, spread, digits, point, volume_min, volume_max, volume_step और contract_size

---

### 🛡️ [10] risk management

**position size तय करना, margin की गणना और trade से पहले जाँच**

| Method | विवरण | दस्तावेज़ |
|--------|-------------|---------------|
| `calculate_position_size()` | risk प्रतिशत के अनुसार lot size अपने-आप निकालें | [दस्तावेज़](10.%20Risk_Management/calculate_position_size.md) |
| `calculate_required_margin()` | किसी खास position के लिए ज़रूरी margin | [दस्तावेज़](10.%20Risk_Management/calculate_required_margin.md) |
| `can_open_position()` | MT5 order_check के ज़रिए trade से पहले पूरी जाँच | [दस्तावेज़](10.%20Risk_Management/can_open_position.md) |
| `get_max_lot_size()` | symbol के लिए अधिकतम अनुमत volume | [दस्तावेज़](10.%20Risk_Management/get_max_lot_size.md) |

**उदाहरण:**
```python
# 50 pip SL के साथ 2% risk के लिए lot size निकालें
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

## आम उपयोग

### 1. सामान्य market order
```python
ticket = await sugar.buy_market("EURUSD", volume=0.10)
print(f"Position खुली: #{ticket}")
```

### 2. pips में SL/TP वाला market order
```python
ticket = await sugar.buy_market_with_sltp(
    "EURUSD", volume=0.10,
    sl_pips=50, tp_pips=100
)
print(f"BUY #{ticket} खुली (1:2 R:R)")
```

### 3. risk के आधार पर position size तय करना
```python
symbol = "EURUSD"
risk_percent = 2.0      # Risk 2% of balance
sl_pips = 50            # 50 pip stop loss

# lot size अपने-आप निकालें
volume = await sugar.calculate_position_size(symbol, risk_percent, sl_pips)

# trade से पहले जाँचें
can_open, reason = await sugar.can_open_position(symbol, volume)
if not can_open:
    print(f"trade नहीं कर सकते: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp(symbol, volume, sl_pips=50, tp_pips=100)
    print(f"Position #{ticket} खुली (risk {risk_percent}%)")
```

### 4. trading की पूरी प्रक्रिया
```python
# चरण 1: connect करें
await sugar.quick_connect("FxPro-MT5 Demo")

# चरण 2: symbol जाँचें
if not await sugar.is_symbol_available("EURUSD"):
    raise ValueError("Symbol not available")

# चरण 3: position size निकालें (2% risk)
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# चरण 4: जाँचें
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    raise RuntimeError(f"Cannot trade: {reason}")

# चरण 5: trade करें
ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
print(f"Position #{ticket} खुली")
```

### 5. positions पर नज़र रखें और drawdown पर बंद करें
```python
total_profit = await sugar.get_total_profit()
print(f"Floating P/L: ${total_profit:.2f}")

if total_profit < -500:
    print("Drawdown $500 — सभी positions बंद की जा रही हैं")
    closed_count = await sugar.close_all_positions()
    print(f"{closed_count} positions बंद की गईं")
```

### 6. दिन की performance report
```python
info = await sugar.get_account_info()
print(f"खाता: #{info.login}, balance: ${info.balance:.2f}, equity: ${info.equity:.2f}")

stats = await sugar.get_daily_stats()
print(f"आज — deals: {stats.deals_count}, profit: ${stats.profit:.2f}")
```

### 7. किसी खास symbol का विश्लेषण
```python
symbol = "EURUSD"

has_pos = await sugar.has_open_position(symbol)
print(f"{symbol} की खुली position है: {has_pos}")

if has_pos:
    profit = await sugar.get_profit_by_symbol(symbol)
    print(f"{symbol} का floating P/L: ${profit:.2f}")

    if profit < -100:
        closed = await sugar.close_all_positions(symbol)
        print(f"{symbol} की {closed} positions बंद की गईं")
```

### 8. जाँच के साथ pending order
```python
symbol = "EURUSD"
volume = 0.1
limit_price = 1.08500

# मौजूदा कीमत लें
price_info = await sugar.get_price_info(symbol)
print(f"मौजूदा bid: {price_info.bid}, ask: {price_info.ask}")

# margin की जाँच करें
margin_needed = await sugar.calculate_required_margin(symbol, volume)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    raise RuntimeError("Insufficient margin")

# मौजूदा कीमत से नीचे Buy Limit order लगाएँ
if limit_price < price_info.ask:
    ticket = await sugar.buy_limit_with_sltp(
        symbol, volume, price=limit_price,
        sl=1.08000, tp=1.09000
    )
    print(f"Buy Limit order लगाया गया: #{ticket}")
```

### 9. हफ़्ते की performance पर नज़र
```python
deals = await sugar.get_deals_this_week()
print(f"इस हफ़्ते के trades: {len(deals)}")

if deals:
    total_profit = sum(d.profit for d in deals)
    winners = sum(1 for d in deals if d.profit > 0)
    win_rate = (winners / len(deals)) * 100

    print(f"जीत का प्रतिशत: {win_rate:.1f}%")
    print(f"कुल profit: ${total_profit:.2f}")
```

### 10. कई symbols वाला portfolio
```python
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

print("portfolio की स्थिति")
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

print(f"\nकुल floating P/L: ${total_floating:.2f}")
```

---

## संबंधित दस्तावेज़

- **MT5Account** — low-level gRPC/Proto methods | [MT5Account का overview](../MT5Account/MT5Account.Master.Overview.md)
- **MT5Service** — mid-level service layer | [MT5Service का overview](../MT5Service/MT5Service.Overview.md)
- **MT5Sugar** (यह दस्तावेज़) — सुविधाजनक high-level methods

---

## संरचना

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

**layers की तुलना:**

| विशेषता | MT5Account | MT5Service | MT5Sugar |
|---------|------------|------------|----------|
| जटिलता | low-level Proto | typed mid-level | सुविधाजनक high-level |
| सीखने की कठिनाई | अधिक | मध्यम | कम |
| लिखने की मात्रा | अधिक | मध्यम | कम |
| risk management | खुद करना पड़ता है | खुद करना पड़ता है | built-in |
| position size तय करना | खुद करना पड़ता है | खुद करना पड़ता है | अपने-आप |
| SL/TP | केवल prices | केवल prices | pips या prices |
| उपयोग | custom wrappers | सामान्य apps | trading bots |

---

## प्रचलित नियम

- सभी methods async हैं — हमेशा `await` का उपयोग करें
- prices हमेशा absolute होती हैं (जैसे 1.08500), relative नहीं
- volume हमेशा lots में होती है (जैसे 0.1), currency units में नहीं
- **Points** — कीमत में न्यूनतम बदलाव (5-digit symbol में: 0.00001)
- **Pips** — traders में प्रचलित unit (5-digit symbol में: 1 pip = 10 points = 0.0001)
- `sl_pips` / `tp_pips` parameters pips लेते हैं
- `get_min_stop_level()` points लौटाता है (pips नहीं)
- timeout पहले से तय होता है (आमतौर पर 5 सेकंड); इसे अलग से देने की ज़रूरत नहीं
- सभी समय MT5 server time में हैं (local time नहीं)
- symbol names में uppercase/lowercase का अंतर मायने रखता है — uppercase इस्तेमाल करें (जैसे "EURUSD")
- `get_profit()` gross profit लौटाता है; commission/swap घटाता नहीं। net value के लिए `get_daily_stats()` इस्तेमाल करें
- `get_deals()` हर request में अधिकतम 10,000 positions लौटाता है — बड़ी date range को बाँटें

---

## अच्छे तरीके

### risk management

```python
# risk के आधार पर trade करने के लिए हमेशा calculate_position_size इस्तेमाल करें
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)  # Good

# lot size तय करके न रखें — यह account size के अनुसार नहीं बदलेगा
# volume = 0.1  # गलत तरीका
```

### trade से पहले जाँच

```python
# trade से पहले हमेशा जाँच करें
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    print(f"trade नहीं कर सकते: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
```

### error-handling

```python
# errors को हमेशा संभालें
try:
    ticket = await sugar.buy_market("EURUSD", volume=0.1)
    print(f"सफलता: #{ticket}")
except RuntimeError as e:
    print(f"trade विफल हुआ: {e}")
```

### pips वाले methods का उपयोग

```python
# pips में दूरी देना बेहतर है (समझना आसान है)
await sugar.buy_market_with_sltp("EURUSD", 0.1, sl_pips=50, tp_pips=100)  # Good

# कीमतों की हाथ से गणना करने के बजाय (गलती हो सकती है)
# ask = await sugar.get_ask("EURUSD")
# sl = ask - 0.00050  # गलत — हाथ से गणना
```

### connection management

```python
# trade से पहले connection जाँचें
if not sugar.is_connected():  # is_connected() is synchronous (no await)
    await sugar.quick_connect("FxPro-MT5 Demo")

# ping से जाँचें
if not await sugar.ping():
    raise RuntimeError("Connection lost")
```

---

## जल्दी शुरुआत

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def main():
    # 1. instances बनाएँ
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # 2. connect करें
    await sugar.quick_connect("FxPro-MT5 Demo")

    # 3. position size निकालें (2% risk)
    volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

    # 4. जाँचें
    can_open, reason = await sugar.can_open_position("EURUSD", volume)
    if not can_open:
        raise RuntimeError(f"Cannot trade: {reason}")

    # 5. pips के साथ trade करें
    ticket = await sugar.buy_market_with_sltp(
        "EURUSD", volume,
        sl_pips=50, tp_pips=100
    )
    print(f"Position #{ticket} खुली")
    print(f"risk: 2% | SL: 50 pips | TP: 100 pips | R:R 1:2")
```

---

`buy_market_with_sltp()`, `calculate_position_size()` और `can_open_position()` से शुरुआत करें — ये तीन methods trading की ज़्यादातर ज़रूरतें पूरी करते हैं।

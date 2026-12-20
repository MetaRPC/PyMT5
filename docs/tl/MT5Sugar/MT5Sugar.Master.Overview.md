# MT5Sugar — Pangunahing Buod

> Mataas na antas na convenience methods para sa MetaTrader 5 trading automation sa Python

**MT5Sugar** ay bumabalot sa isang `MT5Service` instance (composition, hindi inheritance) at nagdadagdag ng praktikal na method para sa:

- Laki ng posisyon batay sa risk (risk percent, SL/TP sa pips)
- Awtomatikong pag-normalize ng volume at presyo
- Maramihang operasyon (isara ang lahat ng posisyon, pamahalaan ang maraming trade)
- Pagsusuri ng kasaysayan at estadistika
- Validation bago mag-trade at pagsuri ng margin
- Real-time na P/L monitoring at pagsubaybay sa posisyon
- Pinasimpleng pamamahala ng koneksyon

---

## Pag-navigate ayon sa Kategorya

### 🔌 [01] KONEKSYON

**Kumonekta sa MT5 terminal at suriin ang status ng koneksyon**

| Metode | Paglalarawan | Docs |
|--------|-------------|------|
| `quick_connect()` | Kumonekta gamit ang cluster name (INIREREKOMENDA) | [Docs](1.%20Connection/quick_connect.md) |
| `is_connected()` | Suriin kung nakakonekta sa MT5 | [Docs](1.%20Connection/is_connected.md) |
| `ping()` | Patunayan na aktibo pa ang koneksyon | [Docs](1.%20Connection/ping.md) |

---

### 💰 [02] PROPERTY NG ACCOUNT

**Mabilis na access sa saldo at margin metrics**

| Metode | Paglalarawan | Docs |
|--------|-------------|------|
| `get_balance()` | Saldo (realized profit lang) | [Docs](2.%20Account_Properties/get_balance.md) |
| `get_equity()` | Kasalukuyang equity (saldo + floating P/L) | [Docs](2.%20Account_Properties/get_equity.md) |
| `get_margin()` | Ginamit na margin | [Docs](2.%20Account_Properties/get_margin.md) |
| `get_free_margin()` | Free margin para sa bagong posisyon | [Docs](2.%20Account_Properties/get_free_margin.md) |
| `get_margin_level()` | Porsyento ng margin level (Equity / Margin × 100) | [Docs](2.%20Account_Properties/get_margin_level.md) |
| `get_floating_profit()` | Kabuuang floating P/L ng lahat ng bukas na posisyon | [Docs](2.%20Account_Properties/get_floating_profit.md) |
| `get_account_info()` | Kumpletong snapshot ng account sa isang tawag | [Docs](2.%20Account_Properties/get_account_info.md) |

**Sintaks ng property:**

- `balance` — async property, katumbas ng `get_balance()` | [Docs](2.%20Account_Properties/balance_property.md)

**Estruktura ng data:**

- `AccountInfo` — login, balance, equity, profit, margin, free_margin, margin_level, leverage, currency, company, trade_allowed, trade_expert, server_name, server_time

---

### 💹 [03] PRESYO AT QUOTE

**Trabaho sa kasalukuyang presyo ng market**

| Metode | Paglalarawan | Docs |
|--------|-------------|------|
| `get_bid()` | Kasalukuyang BID ng symbol | [Docs](3.%20Prices_Quotes/get_bid.md) |
| `get_ask()` | Kasalukuyang ASK ng symbol | [Docs](3.%20Prices_Quotes/get_ask.md) |
| `get_spread()` | Kasalukuyang spread (ASK − BID) sa price units | [Docs](3.%20Prices_Quotes/get_spread.md) |
| `get_price_info()` | Kumpletong price snapshot (bid, ask, spread, time) | [Docs](3.%20Prices_Quotes/get_price_info.md) |
| `wait_for_price()` | Maghintay ng valid na presyo na may timeout | [Docs](3.%20Prices_Quotes/wait_for_price.md) |

**Estruktura ng data:**

- `PriceInfo` — symbol, bid, ask, spread, time

---

### 📦 [04] SIMPLENG TRADING

**Maglagay ng market at pending order nang walang SL/TP**

#### Market Order

| Metode | Paglalarawan | Docs |
|--------|-------------|------|
| `buy_market()` | BUY sa kasalukuyang ASK | [Docs](4.%20Simple_Trading/buy_market.md) |
| `sell_market()` | SELL sa kasalukuyang BID | [Docs](4.%20Simple_Trading/sell_market.md) |

#### Pending Order

| Metode | Paglalarawan | Docs |
|--------|-------------|------|
| `buy_limit()` | Buy Limit — bumili sa ibaba ng kasalukuyang presyo | [Docs](4.%20Simple_Trading/buy_limit.md) |
| `sell_limit()` | Sell Limit — magbenta sa itaas ng kasalukuyang presyo | [Docs](4.%20Simple_Trading/sell_limit.md) |
| `buy_stop()` | Buy Stop — bumili sa itaas ng presyo (breakout) | [Docs](4.%20Simple_Trading/buy_stop.md) |
| `sell_stop()` | Sell Stop — magbenta sa ibaba ng presyo (breakdown) | [Docs](4.%20Simple_Trading/sell_stop.md) |

---

### 🎯 [05] TRADING NA MAY SL/TP

**Maglagay ng order na may Stop Loss at Take Profit sa isang tawag**

Sinusuportahan ang absolute price at pip notation sa pamamagitan ng `sl_pips` / `tp_pips`.

#### Market Order na may SL/TP

| Metode | Paglalarawan | Docs |
|--------|-------------|------|
| `buy_market_with_sltp()` | BUY na may SL/TP (presyo o pips) | [Docs](5.%20Trading_With_SLTP/buy_market_with_sltp.md) |
| `sell_market_with_sltp()` | SELL na may SL/TP (presyo o pips) | [Docs](5.%20Trading_With_SLTP/sell_market_with_sltp.md) |

#### Pending Order na may SL/TP

| Metode | Paglalarawan | Docs |
|--------|-------------|------|
| `buy_limit_with_sltp()` | Buy Limit na may SL/TP | [Docs](5.%20Trading_With_SLTP/buy_limit_with_sltp.md) |
| `sell_limit_with_sltp()` | Sell Limit na may SL/TP | [Docs](5.%20Trading_With_SLTP/sell_limit_with_sltp.md) |

**Halimbawa:**
```python
# BUY EURUSD: SL 50 pips, TP 100 pips (R:R 1:2)
ticket = await sugar.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)
```

---

### ⚙️ [06] PAMAMAHALA NG POSISYON

**Baguhin at isara ang kasalukuyang posisyon**

| Metode | Paglalarawan | Docs |
|--------|-------------|------|
| `close_position()` | Isara ang buong posisyon ayon sa ticket | [Docs](6.%20Position_Management/close_position.md) |
| `close_position_partial()` | Partial close na may tinukoy na volume | [Docs](6.%20Position_Management/close_position_partial.md) |
| `close_all_positions()` | Isara ang lahat ng bukas na posisyon (opsyonal ayon sa symbol) | [Docs](6.%20Position_Management/close_all_positions.md) |
| `modify_position_sltp()` | Baguhin ang SL at/o TP (None para panatilihin) | [Docs](6.%20Position_Management/modify_position_sltp.md) |
| `modify_position_sl()` | Baguhin ang Stop Loss lang | [Docs](6.%20Position_Management/modify_position_sl.md) |
| `modify_position_tp()` | Baguhin ang Take Profit lang | [Docs](6.%20Position_Management/modify_position_tp.md) |

---

### 📋 [07] IMPORMASYON NG POSISYON

**Mag-query at mag-analyze ng mga bukas na posisyon**

| Metode | Paglalarawan | Docs |
|--------|-------------|------|
| `get_open_positions()` | Kunin ang lahat ng bukas na posisyon | [Docs](7.%20Position_Information/get_open_positions.md) |
| `get_position_by_ticket()` | Partikular na posisyon ayon sa ticket (None kung wala) | [Docs](7.%20Position_Information/get_position_by_ticket.md) |
| `get_positions_by_symbol()` | Lahat ng posisyon para sa isang simbolo | [Docs](7.%20Position_Information/get_positions_by_symbol.md) |
| `has_open_position()` | May bukas na posisyon ba (opsyonal ayon sa simbolo) | [Docs](7.%20Position_Information/has_open_position.md) |
| `count_open_positions()` | Kabuuang bilang ng bukas na posisyon | [Docs](7.%20Position_Information/count_open_positions.md) |
| `get_total_profit()` | Kabuuang floating P/L mula sa lahat ng posisyon | [Docs](7.%20Position_Information/get_total_profit.md) |
| `get_profit_by_symbol()` | Floating P/L para sa isang simbolo | [Docs](7.%20Position_Information/get_profit_by_symbol.md) |

**Istraktura ng data:**

- `PositionInfo` — ticket, simbolo, volume, uri, profit, sl, tp, open_price, open_time

---

### 📊 [08] KASAYSAYAN AT STATISTIKA

**Makasaysayang trade at analytics ng performance**

| Metode | Paglalarawan | Docs |
|--------|-------------|------|
| `get_deals()` | Nakasarang posisyon sa napiling panahon | [Docs](8.%20History_Statistics/get_deals.md) |
| `get_profit()` | Kabuuang realized P/L para sa panahon | [Docs](8.%20History_Statistics/get_profit.md) |
| `get_daily_stats()` | Kumpletong pang-araw-araw na estadistika | [Docs](8.%20History_Statistics/get_daily_stats.md) |

**Pinasimpleng wrapper para sa `get_deals()`:**

- `get_deals_today()` — Period.TODAY
- `get_deals_yesterday()` — Period.YESTERDAY
- `get_deals_this_week()` — Period.THIS_WEEK (Lunes hanggang ngayon)
- `get_deals_this_month()` — Period.THIS_MONTH
- `get_deals_date_range(from_date, to_date)` — Period.CUSTOM

**Pinasimpleng wrapper para sa `get_profit()`:**

- `get_profit_today()` — Period.TODAY
- `get_profit_this_week()` — Period.THIS_WEEK
- `get_profit_this_month()` — Period.THIS_MONTH

**Istraktura ng data:**

- `DailyStats` — date, deals_count, profit, commission, swap, volume

---

### 🏷️ [09] IMPORMASYON NG SYMBOL

**Mga property ng simbolo at kondisyon ng trading**

| Metode | Paglalarawan | Docs |
|--------|-------------|------|
| `get_symbol_info()` | Kumpletong parameter ng simbolo sa isang tawag | [Docs](9.%20Symbol_Information/get_symbol_info.md) |
| `get_all_symbols()` | Listahan ng lahat ng simbolo sa broker | [Docs](9.%20Symbol_Information/get_all_symbols.md) |
| `is_symbol_available()` | Umiiral at available ba ang simbolo | [Docs](9.%20Symbol_Information/is_symbol_available.md) |
| `get_min_stop_level()` | Minimum na distansya ng SL/TP sa points | [Docs](9.%20Symbol_Information/get_min_stop_level.md) |
| `get_symbol_digits()` | Decimal precision ng presyo | [Docs](9.%20Symbol_Information/get_symbol_digits.md) |

**Istraktura ng data:**

- `SymbolInfo` — name, bid, ask, spread, digits, point, volume_min, volume_max, volume_step, contract_size

---

### 🛡️ [10] PAMAMAHALA NG RISK

**Laki ng posisyon, kalkulasyon ng margin, at validation bago mag-trade**

| Metode | Paglalarawan | Docs |
|--------|-------------|------|
| `calculate_position_size()` | Awtomatikong lot size batay sa risk percent | [Docs](10.%20Risk_Management/calculate_position_size.md) |
| `calculate_required_margin()` | Margin na kailangan para sa posisyon | [Docs](10.%20Risk_Management/calculate_required_margin.md) |
| `can_open_position()` | Kumpletong validation bago mag-trade gamit ang MT5 `order_check` | [Docs](10.%20Risk_Management/can_open_position.md) |
| `get_max_lot_size()` | Maximum volume na puwedeng i-trade para sa simbolo | [Docs](10.%20Risk_Management/get_max_lot_size.md) |

**Halimbawa:**
```python
# Awtomatikong lot size para sa 2% risk na may 50 pip SL
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

## Karaniwang Gamit

### 1. Simpleng market order
```python
ticket = await sugar.buy_market("EURUSD", volume=0.10)
print(f"Binuksan ang posisyon: #{ticket}")
```

### 2. Market order na may SL/TP sa pips
```python
ticket = await sugar.buy_market_with_sltp(
    "EURUSD", volume=0.10,
    sl_pips=50, tp_pips=100
)
print(f"BUY #{ticket} binuksan (R:R 1:2)")
```

### 3. Risk-based position sizing
```python
symbol = "EURUSD"
risk_percent = 2.0      # 2% risk mula sa saldo
sl_pips = 50            # 50 pip stop loss

# Awtomatikong lot size
volume = await sugar.calculate_position_size(symbol, risk_percent, sl_pips)

# Pre-trade validation
can_open, reason = await sugar.can_open_position(symbol, volume)
if not can_open:
    print(f"Hindi puwedeng mag-trade: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp(symbol, volume, sl_pips=50, tp_pips=100)
    print(f"Posisyon #{ticket} binuksan (risk {risk_percent}%)")
```

### 4. Kumpletong trading workflow
```python
# Hakbang 1: Kumonekta
await sugar.quick_connect("FxPro-MT5 Demo")

# Hakbang 2: Suriin ang symbol
if not await sugar.is_symbol_available("EURUSD"):
    raise ValueError("Hindi available ang symbol")

# Hakbang 3: Lot size (2% risk)
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Hakbang 4: Validasyon
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    raise RuntimeError(f"Hindi puwedeng mag-trade: {reason}")

# Hakbang 5: Mag-trade
ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
print(f"Posisyon #{ticket} binuksan")
```

### 5. Monitor at isara kapag drawdown
```python
total_profit = await sugar.get_total_profit()
print(f"Floating P/L: ${total_profit:.2f}")

if total_profit < -500:
    print("Drawdown $500 — isasara ang lahat ng posisyon")
    closed_count = await sugar.close_all_positions()
    print(f"{closed_count} posisyon ang naisara")
```

### 6. Ulat ng performance sa araw
```python
info = await sugar.get_account_info()
print(f"Account: #{info.login}, Saldo: ${info.balance:.2f}, Equity: ${info.equity:.2f}")

stats = await sugar.get_daily_stats()
print(f"Ngayon — Deals: {stats.deals_count}, Kita: ${stats.profit:.2f}")
```

### 7. Pagsusuri ayon sa simbolo
```python
symbol = "EURUSD"

has_pos = await sugar.has_open_position(symbol)
print(f"{symbol} may bukas na posisyon: {has_pos}")

if has_pos:
    profit = await sugar.get_profit_by_symbol(symbol)
    print(f"{symbol} floating P/L: ${profit:.2f}")

    if profit < -100:
        closed = await sugar.close_all_positions(symbol)
        print(f"{closed} posisyon ang naisara para sa {symbol}")
```

### 8. Pending order na may validation
```python
symbol = "EURUSD"
volume = 0.1
limit_price = 1.08500

# Kasalukuyang presyo
price_info = await sugar.get_price_info(symbol)
print(f"Kasalukuyang bid: {price_info.bid}, ask: {price_info.ask}")

# Margin validation
margin_needed = await sugar.calculate_required_margin(symbol, volume)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    raise RuntimeError("Kulang ang margin")

# Buy Limit sa ibaba ng kasalukuyang presyo
if limit_price < price_info.ask:
    ticket = await sugar.buy_limit_with_sltp(
        symbol, volume, price=limit_price,
        sl=1.08000, tp=1.09000
    )
    print(f"Buy Limit nailagay: #{ticket}")
```

### 9. Weekly performance tracking
```python
deals = await sugar.get_deals_this_week()
print(f"Trade ngayong linggo: {len(deals)}")

if deals:
    total_profit = sum(d.profit for d in deals)
    winners = sum(1 for d in deals if d.profit > 0)
    win_rate = (winners / len(deals)) * 100

    print(f"Win rate: {win_rate:.1f}%")
    print(f"Kabuuang kita: ${total_profit:.2f}")
```

### 10. Multi-symbol portfolio
```python
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

print("STATUS NG PORTFOLIO")
print("=" * 40)

total_floating = 0.0

for symbol in symbols:
    positions = await sugar.get_positions_by_symbol(symbol)
    count = len(positions)
    profit = 0.0

    if count > 0:
        profit = await sugar.get_profit_by_symbol(symbol)
        total_floating += profit

    print(f"{symbol}: {count} posisyon, P/L: ${profit:.2f}")

print(f"\nKabuuang floating P/L: ${total_floating:.2f}")
```

---

## Kaugnay na Dokumentasyon

- **MT5Account** — Mababang antas na gRPC/Proto methods | [Buod ng MT5Account](../MT5Account/MT5Account.Master.Overview.md)
- **MT5Service** — Gitnang service layer | [Buod ng MT5Service](../MT5Service/MT5Service.Overview.md)
- **MT5Sugar** (dokumentong ito) — Mataas na antas na convenience methods

---

## Arkitektura

```
MT5Sugar (Mataas)  <-- Nandito ka
    |  Pinasimpleng trading, risk management, analytics
    v
MT5Service (Gitna)
    |  Type conversion, timeout management
    v
MT5Account (Mababa)
    |  Direktang gRPC/Protobuf call
    v
MetaTrader 5 Terminal
```

**Paghahambing ng Layer:**

| Tampok | MT5Account | MT5Service | MT5Sugar |
|---------|------------|------------|----------|
| Kompleksidad | Mababang antas na proto | Gitnang types | Mataas na convenience |
| Learning curve | Matarik | Katamtaman | Banayad |
| Verbosity | Mataas | Katamtaman | Mababa |
| Risk management | Manual | Manual | Built-in |
| Laki ng posisyon | Manual | Manual | Awtomatiko |
| SL/TP | Presyo lang | Presyo lang | Pips o presyo |
| Gamit | Custom wrapper | Standard app | Trading bot |

---

## Konvensyon

- Lahat ng method ay async — laging gamitin ang `await`
- Presyo ay laging absolute (hal. 1.08500), hindi relative
- Volume ay laging sa lot (hal. 0.1), hindi currency units
- **Points** — pinakamaliit na pagbabago ng presyo (5-digit: 0.00001)
- **Pips** — standard na unit ng trader (5-digit: 1 pip = 10 points = 0.0001)
- `sl_pips` / `tp_pips` ay tumatanggap ng pips
- `get_min_stop_level()` ay nagbabalik ng points (hindi pips)
- May default na timeout (karaniwang 5 segundo) — hindi kailangang tukuyin
- Lahat ng oras ay MT5 server time (hindi local time)
- Case-sensitive ang symbol — gumamit ng malalaking titik (hal. `"EURUSD"`)
- `get_profit()` ay gross profit — hindi ibabawas ang commission/swap. Gamitin ang `get_daily_stats()` para sa net
- `get_deals()` ay hanggang 10,000 posisyon bawat request — hatiin ang malalaking date range

---

## Mga Pinakamahusay na Gawain

### Pamamahala ng risk

```python
# LAGING gamitin ang calculate_position_size para sa risk-based trading
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)  # Mabuti

# Huwag fixed lot — hindi umaangkop sa laki ng account
# volume = 0.1  # Masama
```

### Validation bago mag-trade

```python
# LAGING i-validate bago mag-trade
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    print(f"Hindi puwedeng mag-trade: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
```

### Pag-handle ng error

```python
# LAGING suriin ang error
try:
    ticket = await sugar.buy_market("EURUSD", volume=0.1)
    print(f"Tagumpay: #{ticket}")
except RuntimeError as e:
    print(f"Nabigo ang trade: {e}")
```

### Gamitin ang Pip-Based Methods

```python
# Mas mainam ang pip notation (mas intuitive)
await sugar.buy_market_with_sltp("EURUSD", 0.1, sl_pips=50, tp_pips=100)  # Mabuti

# Kaysa manual na kalkulasyon ng presyo (madaling magkamali)
# ask = await sugar.get_ask("EURUSD")
# sl = ask - 0.00050  # Masama — manual
```

### Pamamahala ng koneksyon

```python
# Suriin ang koneksyon bago mag-trade
if not sugar.is_connected():  # synchronous ang is_connected()
    await sugar.quick_connect("FxPro-MT5 Demo")

# Patunayan gamit ang ping
if not await sugar.ping():
    raise RuntimeError("Naputol ang koneksyon")
```

---

## Mabilis na Simula

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def main():
    # 1. Gumawa ng instance
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # 2. Kumonekta
    await sugar.quick_connect("FxPro-MT5 Demo")

    # 3. Lot size (2% risk)
    volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

    # 4. Validasyon
    can_open, reason = await sugar.can_open_position("EURUSD", volume)
    if not can_open:
        raise RuntimeError(f"Hindi puwedeng mag-trade: {reason}")

    # 5. Mag-trade gamit ang pips
    ticket = await sugar.buy_market_with_sltp(
        "EURUSD", volume,
        sl_pips=50, tp_pips=100
    )
    print(f"Posisyon #{ticket} binuksan")
    print(f"Risk: 2% | SL: 50 pips | TP: 100 pips | R:R 1:2")
```

---

Simulan sa `buy_market_with_sltp()`, `calculate_position_size()`, at `can_open_position()` — ang tatlong method na ito ang sumasaklaw sa ~80% ng pangangailangan sa trading.
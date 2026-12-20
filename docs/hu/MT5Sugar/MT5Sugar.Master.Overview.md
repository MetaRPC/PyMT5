# MT5Sugar – áttekintés

> Magas szintű convenience metódusok MetaTrader 5 kereskedési automatizáláshoz Pythonban

Az **MT5Sugar** egy `MT5Service` példányt burkol (kompozíció, nem öröklés), és kényelmes metódusokat ad:

- Kockázat alapú pozícióméretezés (százalékos kockázat, pip alapú SL/TP)
- Automatikus volumen- és árnormalizálás
- Tömeges műveletek (összes pozíció zárása, több trade kezelése)
- Historikus elemzés és statisztikák
- Trade előtti validáció és margin ellenőrzés
- Valós idejű P/L monitoring és pozíciókövetés
- Egyszerűsített kapcsolatkezelés

---

## Navigáció kategória szerint

### 🔌 [01] KAPCSOLAT

**Kapcsolódás MT5 terminalhoz és kapcsolat állapot ellenőrzése**

| Metódus | Leírás | Dokumentáció |
|--------|-------------|---------------|
| `quick_connect()` | Kapcsolódás cluster névvel (AJÁNLOTT) | [Docs](1.%20Connection/quick_connect.md) |
| `is_connected()` | Kapcsolódva van-e az MT5-höz | [Docs](1.%20Connection/is_connected.md) |
| `ping()` | Kapcsolat élő-e | [Docs](1.%20Connection/ping.md) |

---

### 💰 [02] SZÁMLA TULAJDONSÁGOK

**Gyors hozzáférés egyenleghez és margin metrikákhoz**

| Metódus | Leírás | Dokumentáció |
|--------|-------------|---------------|
| `get_balance()` | Számlaegyenleg (csak realizált profit) | [Docs](2.%20Account_Properties/get_balance.md) |
| `get_equity()` | Aktuális equity (egyenleg + lebegő P/L) | [Docs](2.%20Account_Properties/get_equity.md) |
| `get_margin()` | Aktuálisan felhasznált margin | [Docs](2.%20Account_Properties/get_margin.md) |
| `get_free_margin()` | Elérhető margin új pozíciókhoz | [Docs](2.%20Account_Properties/get_free_margin.md) |
| `get_margin_level()` | Margin szint % (Equity / Margin × 100) | [Docs](2.%20Account_Properties/get_margin_level.md) |
| `get_floating_profit()` | Összes lebegő P/L a nyitott pozíciókból | [Docs](2.%20Account_Properties/get_floating_profit.md) |
| `get_account_info()` | Teljes számla pillanatkép egy hívásban | [Docs](2.%20Account_Properties/get_account_info.md) |

**Property szintaxis:**

- `balance` — async property, egyenértékű a `get_balance()`-szel | [Docs](2.%20Account_Properties/balance_property.md)

**Adatstruktúrák:**

- `AccountInfo` — login, balance, equity, profit, margin, free_margin, margin_level, leverage, currency, company, trade_allowed, trade_expert, server_name, server_time

---

### 💹 [03] ÁRAK ÉS QUOTE-OK

**Aktuális piaci árakkal való munka**

| Metódus | Leírás | Dokumentáció |
|--------|-------------|---------------|
| `get_bid()` | Aktuális BID ár szimbólumhoz | [Docs](3.%20Prices_Quotes/get_bid.md) |
| `get_ask()` | Aktuális ASK ár szimbólumhoz | [Docs](3.%20Prices_Quotes/get_ask.md) |
| `get_spread()` | Aktuális spread (ASK − BID) áregységben | [Docs](3.%20Prices_Quotes/get_spread.md) |
| `get_price_info()` | Teljes ár pillanatkép (bid, ask, spread, time) | [Docs](3.%20Prices_Quotes/get_price_info.md) |
| `wait_for_price()` | Várakozás érvényes árra timeouttal | [Docs](3.%20Prices_Quotes/wait_for_price.md) |

**Adatstruktúrák:**

- `PriceInfo` — symbol, bid, ask, spread, time

---

### 📦 [04] EGYSZERŰ KERESKEDÉS

**Market és pending megbízások SL/TP nélkül**

#### Market megbízások

| Metódus | Leírás | Dokumentáció |
|--------|-------------|---------------|
| `buy_market()` | BUY aktuális ASK áron | [Docs](4.%20Simple_Trading/buy_market.md) |
| `sell_market()` | SELL aktuális BID áron | [Docs](4.%20Simple_Trading/sell_market.md) |

#### Pending megbízások

| Metódus | Leírás | Dokumentáció |
|--------|-------------|---------------|
| `buy_limit()` | Buy Limit — vétel az aktuális ár alatt | [Docs](4.%20Simple_Trading/buy_limit.md) |
| `sell_limit()` | Sell Limit — eladás az aktuális ár felett | [Docs](4.%20Simple_Trading/sell_limit.md) |
| `buy_stop()` | Buy Stop — vétel az aktuális ár felett (breakout) | [Docs](4.%20Simple_Trading/buy_stop.md) |
| `sell_stop()` | Sell Stop — eladás az aktuális ár alatt (breakdown) | [Docs](4.%20Simple_Trading/sell_stop.md) |

---

### 🎯 [05] KERESKEDÉS SL/TP-VEL

**Megbízások Stop Loss és Take Profit-tal egy hívásban**

Támogatja az abszolút árakat és a pip alapú jelölést `sl_pips` / `tp_pips` paraméterekkel.

#### Market megbízások SL/TP-vel

| Metódus | Leírás | Dokumentáció |
|--------|-------------|---------------|
| `buy_market_with_sltp()` | BUY SL/TP-vel (árak vagy pipek) | [Docs](5.%20Trading_With_SLTP/buy_market_with_sltp.md) |
| `sell_market_with_sltp()` | SELL SL/TP-vel (árak vagy pipek) | [Docs](5.%20Trading_With_SLTP/sell_market_with_sltp.md) |

#### Pending megbízások SL/TP-vel

| Metódus | Leírás | Dokumentáció |
|--------|-------------|---------------|
| `buy_limit_with_sltp()` | Buy Limit SL/TP-vel | [Docs](5.%20Trading_With_SLTP/buy_limit_with_sltp.md) |
| `sell_limit_with_sltp()` | Sell Limit SL/TP-vel | [Docs](5.%20Trading_With_SLTP/sell_limit_with_sltp.md) |

**Példa:**
```python
# BUY EURUSD: 50 pip SL, 100 pip TP (1:2 R:R)
ticket = await sugar.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)
```

---

### ⚙️ [06] POZÍCIÓKEZELÉS

**Meglévő pozíciók módosítása és zárása**

| Metódus | Leírás | Dokumentáció |
|--------|-------------|---------------|
| `close_position()` | Teljes pozíció zárása ticket szerint | [Docs](6.%20Position_Management/close_position.md) |
| `close_position_partial()` | Részleges zárás megadott volumennel | [Docs](6.%20Position_Management/close_position_partial.md) |
| `close_all_positions()` | Összes nyitott pozíció zárása (opcionálisan szimbólum szerint) | [Docs](6.%20Position_Management/close_all_positions.md) |
| `modify_position_sltp()` | SL és/vagy TP módosítása (None = megtartás) | [Docs](6.%20Position_Management/modify_position_sltp.md) |
| `modify_position_sl()` | Csak Stop Loss módosítása | [Docs](6.%20Position_Management/modify_position_sl.md) |
| `modify_position_tp()` | Csak Take Profit módosítása | [Docs](6.%20Position_Management/modify_position_tp.md) |

---

### 📋 [07] POZÍCIÓ INFORMÁCIÓ

**Nyitott pozíciók lekérdezése és elemzése**

| Metódus | Leírás | Dokumentáció |
|--------|-------------|---------------|
| `get_open_positions()` | Összes nyitott pozíció | [Docs](7.%20Position_Information/get_open_positions.md) |
| `get_position_by_ticket()` | Pozíció ticket szerint (None, ha nincs) | [Docs](7.%20Position_Information/get_position_by_ticket.md) |
| `get_positions_by_symbol()` | Összes pozíció adott szimbólumra | [Docs](7.%20Position_Information/get_positions_by_symbol.md) |
| `has_open_position()` | Van-e pozíció (opcionálisan szimbólum szerint) | [Docs](7.%20Position_Information/has_open_position.md) |
| `count_open_positions()` | Nyitott pozíciók száma | [Docs](7.%20Position_Information/count_open_positions.md) |
| `get_total_profit()` | Összes lebegő P/L | [Docs](7.%20Position_Information/get_total_profit.md) |
| `get_profit_by_symbol()` | Lebegő P/L adott szimbólumra | [Docs](7.%20Position_Information/get_profit_by_symbol.md) |

**Adatstruktúrák:**

- `PositionInfo` — ticket, symbol, volume, type, profit, sl, tp, open_price, open_time

---

### 📊 [08] TÖRTÉNET ÉS STATISZTIKÁK

**Kereskedési történet és teljesítmény analitika**

| Metódus | Leírás | Dokumentáció |
|--------|-------------|---------------|
| `get_deals()` | Zárt pozíciók megadott időszakra | [Docs](8.%20History_Statistics/get_deals.md) |
| `get_profit()` | Összes realizált P/L megadott időszakra | [Docs](8.%20History_Statistics/get_profit.md) |
| `get_daily_stats()` | Átfogó napi statisztikák | [Docs](8.%20History_Statistics/get_daily_stats.md) |

**Convenience wrapperek a `get_deals()`-hez:**

- `get_deals_today()` — Period.TODAY
- `get_deals_yesterday()` — Period.YESTERDAY
- `get_deals_this_week()` — Period.THIS_WEEK (hétfőtől mostig)
- `get_deals_this_month()` — Period.THIS_MONTH
- `get_deals_date_range(from_date, to_date)` — Period.CUSTOM

**Convenience wrapperek a `get_profit()`-hoz:**

- `get_profit_today()` — Period.TODAY
- `get_profit_this_week()` — Period.THIS_WEEK
- `get_profit_this_month()` — Period.THIS_MONTH

**Adatstruktúrák:**

- `DailyStats` — date, deals_count, profit, commission, swap, volume

---

### 🏷️ [09] SZIMBÓLUM INFORMÁCIÓ

**Szimbólum tulajdonságok és kereskedési feltételek**

| Metódus | Leírás | Dokumentáció |
|--------|-------------|---------------|
| `get_symbol_info()` | Teljes szimbólum paraméterek egy hívásban | [Docs](9.%20Symbol_Information/get_symbol_info.md) |
| `get_all_symbols()` | Összes elérhető szimbólum a brokernél | [Docs](9.%20Symbol_Information/get_all_symbols.md) |
| `is_symbol_available()` | Létezik-e és elérhető-e a szimbólum | [Docs](9.%20Symbol_Information/is_symbol_available.md) |
| `get_min_stop_level()` | Minimális SL/TP távolság pontokban | [Docs](9.%20Symbol_Information/get_min_stop_level.md) |
| `get_symbol_digits()` | Ár tizedes pontossága | [Docs](9.%20Symbol_Information/get_symbol_digits.md) |

**Adatstruktúrák:**

- `SymbolInfo` — name, bid, ask, spread, digits, point, volume_min, volume_max, volume_step, contract_size

---

### 🛡️ [10] KOCKÁZATKEZELÉS

**Pozícióméretezés, margin számítások és trade előtti validáció**

| Metódus | Leírás | Dokumentáció |
|--------|-------------|---------------|
| `calculate_position_size()` | Lot méret automatikus számítása kockázat % alapján | [Docs](10.%20Risk_Management/calculate_position_size.md) |
| `calculate_required_margin()` | Margin adott pozícióhoz | [Docs](10.%20Risk_Management/calculate_required_margin.md) |
| `can_open_position()` | Teljes trade előtti validáció MT5 order_check-kel | [Docs](10.%20Risk_Management/can_open_position.md) |
| `get_max_lot_size()` | Maximális kereskedhető volumen szimbólumhoz | [Docs](10.%20Risk_Management/get_max_lot_size.md) |

**Példa:**
```python
# Auto-calculate lot size to risk 2% with 50 pip SL
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

## Gyakori használati esetek

### 1. Egyszerű market megbízás
```python
ticket = await sugar.buy_market("EURUSD", volume=0.10)
print(f"Position opened: #{ticket}")
```

### 2. Market megbízás SL/TP-vel pipekben
```python
ticket = await sugar.buy_market_with_sltp(
    "EURUSD", volume=0.10,
    sl_pips=50, tp_pips=100
)
print(f"BUY #{ticket} opened (1:2 R:R)")
```

### 3. Kockázat alapú pozícióméretezés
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

### 4. Teljes kereskedési munkafolyamat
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

### 5. Pozíciók monitorozása és zárás drawdownnál
```python
total_profit = await sugar.get_total_profit()
print(f"Floating P/L: ${total_profit:.2f}")

if total_profit < -500:
    print("Drawdown $500 -- closing all positions")
    closed_count = await sugar.close_all_positions()
    print(f"Closed {closed_count} positions")
```

### 6. Napi teljesítmény riport
```python
info = await sugar.get_account_info()
print(f"Account: #{info.login}, Balance: ${info.balance:.2f}, Equity: ${info.equity:.2f}")

stats = await sugar.get_daily_stats()
print(f"Today -- Deals: {stats.deals_count}, Profit: ${stats.profit:.2f}")
```

### 7. Szimbólum specifikus elemzés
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

### 8. Pending megbízás validációval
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

### 9. Heti teljesítmény követés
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

### 10. Többszimbólumos portfólió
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

## Kapcsolódó dokumentáció

- **MT5Account** — Alacsony szintű gRPC/Proto metódusok | [MT5Account áttekintés](../MT5Account/MT5Account.Master.Overview.md)
- **MT5Service** — Középszintű service réteg | [MT5Service áttekintés](../MT5Service/MT5Service.Overview.md)
- **MT5Sugar** (ez a dokumentum) — Magas szintű convenience metódusok

---

## Architektúra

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

**Réteg összehasonlítás:**

| Funkció | MT5Account | MT5Service | MT5Sugar |
|---------|------------|------------|----------|
| Komplexitás | Alacsony szintű Proto | Középszintű típusos | Magas szintű convenience |
| Tanulási görbe | Meredek | Közepes | Könnyű |
| Bőbeszédűség | Magas | Közepes | Alacsony |
| Kockázatkezelés | Manuális | Manuális | Beépített |
| Pozícióméretezés | Manuális | Manuális | Automatikus |
| SL/TP | Csak árak | Csak árak | Pipek vagy árak |
| Használati eset | Egyedi wrapperek | Standard appok | Trading botok |

---

## Konvenciók

- Minden metódus async — mindig használd az `await`-et
- Az árak mindig abszolútak (pl. 1.08500), nem relatívak
- A volumenek mindig lotban vannak (pl. 0.1), nem pénznem egységben
- **Pontok** — minimális árnövekmény (5 digitnél: 0.00001)
- **Pipek** — standard trader egység (5 digitnél: 1 pip = 10 pont = 0.0001)
- Az `sl_pips` / `tp_pips` paraméterek pipeket fogadnak
- A `get_min_stop_level()` pontokat ad (nem pipeket)
- A timeoutok beépítettek (tipikusan 5 másodperc) — nem kell megadni
- Minden idő MT5 szerver idő (nem helyi idő)
- A szimbólumnevek kis-/nagybetű érzékenyek — használj nagybetűt (pl. "EURUSD")
- A `get_profit()` bruttó profitot ad — nem vonja le a commission/swapot. Nettóhoz használd a `get_daily_stats()`-ot
- A `get_deals()` kérésenként legfeljebb 10 000 pozíciót ad — nagy dátumtartományokat bontsd

---

## Best practice-ek

### Kockázatkezelés

```python
# ALWAYS use calculate_position_size for risk-based trading
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)  # Good

# Do not use fixed lot sizes -- does not scale with account size
# volume = 0.1  # Bad
```

### Trade előtti validáció

```python
# ALWAYS validate before trading
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    print(f"Cannot trade: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
```

### Hibakezelés

```python
# ALWAYS check errors
try:
    ticket = await sugar.buy_market("EURUSD", volume=0.1)
    print(f"Success: #{ticket}")
except RuntimeError as e:
    print(f"Trade failed: {e}")
```

### Pip alapú metódusok

```python
# Prefer pip-based notation (more intuitive)
await sugar.buy_market_with_sltp("EURUSD", 0.1, sl_pips=50, tp_pips=100)  # Good

# Instead of calculating prices manually (error-prone)
# ask = await sugar.get_ask("EURUSD")
# sl = ask - 0.00050  # Bad -- manual calculation
```

### Kapcsolatkezelés

```python
# Check connection before trading
if not sugar.is_connected():  # is_connected() is synchronous (no await)
    await sugar.quick_connect("FxPro-MT5 Demo")

# Verify with ping
if not await sugar.ping():
    raise RuntimeError("Connection lost")
```

---

## Gyorskezdés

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

Kezdd a `buy_market_with_sltp()`, `calculate_position_size()` és `can_open_position()` metódusokkal — ez a három lefedi a kereskedési igények 80%-át.

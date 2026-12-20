# MT5Sugar – huvudöversikt

> Bekvämlighetsmetoder på hög nivå för automatisering av MetaTrader 5-handel i Python

**MT5Sugar** lindar en `MT5Service`-instans (komposition, inte arv) och lägger till bekväma metoder för:

- Riskbaserad positionsstorlek (procentuell risk, pip-baserad SL/TP)
- Automatisk volym- och prisnormalisering
- Bulkoperationer (stäng alla positioner, hantera flera affärer)
- Historisk analys och statistik
- Validering före handel och marginalkontroll
- Realtidsövervakning av P/L och positionsspårning
- Förenklad anslutningshantering

---

## Navigering efter kategori

### 🔌 [01] ANSLUTNING

**Anslut till MT5-terminalen och kontrollera anslutningsstatus**

| Metod | Beskrivning | Dokumentation |
|--------|-------------|---------------|
| `quick_connect()` | Anslut med klusternamn (REKOMMENDERAS) | [Dok](1.%20Connection/quick_connect.md) |
| `is_connected()` | Kontrollera om ansluten till MT5 | [Dok](1.%20Connection/is_connected.md) |
| `ping()` | Verifiera att anslutningen är aktiv | [Dok](1.%20Connection/ping.md) |

---

### 💰 [02] KONTOEGENSKAPER

**Snabb åtkomst till kontosaldo och marginalmått**

| Metod | Beskrivning | Dokumentation |
|--------|-------------|---------------|
| `get_balance()` | Kontosaldo (endast realiserad vinst) | [Dok](2.%20Account_Properties/get_balance.md) |
| `get_equity()` | Aktuell equity (saldo + flytande P/L) | [Dok](2.%20Account_Properties/get_equity.md) |
| `get_margin()` | Marginal som används just nu | [Dok](2.%20Account_Properties/get_margin.md) |
| `get_free_margin()` | Tillgänglig marginal för nya positioner | [Dok](2.%20Account_Properties/get_free_margin.md) |
| `get_margin_level()` | Marginalnivå i procent (Equity / Marginal x 100) | [Dok](2.%20Account_Properties/get_margin_level.md) |
| `get_floating_profit()` | Total flytande vinst/förlust från alla öppna positioner | [Dok](2.%20Account_Properties/get_floating_profit.md) |
| `get_account_info()` | Komplett kontoögonblicksbild i ett anrop | [Dok](2.%20Account_Properties/get_account_info.md) |

**Egenskapssyntax:**

- `balance` -- async-egenskap, motsvarar `get_balance()` | [Dok](2.%20Account_Properties/balance_property.md)

**Datastrukturer:**

- `AccountInfo` -- login, balance, equity, profit, margin, free_margin, margin_level, leverage, currency, company, trade_allowed, trade_expert, server_name, server_time

---

### 💹 [03] PRISER OCH NOTERINGAR

**Arbeta med aktuella marknadspriser**

| Metod | Beskrivning | Dokumentation |
|--------|-------------|---------------|
| `get_bid()` | Aktuellt BID-pris för symbol | [Dok](3.%20Prices_Quotes/get_bid.md) |
| `get_ask()` | Aktuellt ASK-pris för symbol | [Dok](3.%20Prices_Quotes/get_ask.md) |
| `get_spread()` | Aktuellt spread (ASK - BID) i prisenheter | [Dok](3.%20Prices_Quotes/get_spread.md) |
| `get_price_info()` | Komplett prisögonblicksbild (bid, ask, spread, tid) | [Dok](3.%20Prices_Quotes/get_price_info.md) |
| `wait_for_price()` | Vänta på giltigt pris med timeout | [Dok](3.%20Prices_Quotes/wait_for_price.md) |

**Datastrukturer:**

- `PriceInfo` -- symbol, bid, ask, spread, time

---

### 📦 [04] ENKEL HANDEL

**Lägg marknads- och pending-order utan SL/TP**

#### Marknadsorder

| Metod | Beskrivning | Dokumentation |
|--------|-------------|---------------|
| `buy_market()` | BUY till aktuellt ASK-pris | [Dok](4.%20Simple_Trading/buy_market.md) |
| `sell_market()` | SELL till aktuellt BID-pris | [Dok](4.%20Simple_Trading/sell_market.md) |

#### Pending-order

| Metod | Beskrivning | Dokumentation |
|--------|-------------|---------------|
| `buy_limit()` | Buy Limit -- köp under aktuellt pris | [Dok](4.%20Simple_Trading/buy_limit.md) |
| `sell_limit()` | Sell Limit -- sälj över aktuellt pris | [Dok](4.%20Simple_Trading/sell_limit.md) |
| `buy_stop()` | Buy Stop -- köp över aktuellt pris (breakout) | [Dok](4.%20Simple_Trading/buy_stop.md) |
| `sell_stop()` | Sell Stop -- sälj under aktuellt pris (breakdown) | [Dok](4.%20Simple_Trading/sell_stop.md) |

---

### 🎯 [05] HANDEL MED SL/TP

**Lägg order med Stop Loss och Take Profit i ett anrop**

Stöder både absoluta prisvärden och pip-baserad notation via parametrarna `sl_pips` / `tp_pips`.

#### Marknadsorder med SL/TP

| Metod | Beskrivning | Dokumentation |
|--------|-------------|---------------|
| `buy_market_with_sltp()` | BUY med SL/TP (priser eller pips) | [Dok](5.%20Trading_With_SLTP/buy_market_with_sltp.md) |
| `sell_market_with_sltp()` | SELL med SL/TP (priser eller pips) | [Dok](5.%20Trading_With_SLTP/sell_market_with_sltp.md) |

#### Pending-order med SL/TP

| Metod | Beskrivning | Dokumentation |
|--------|-------------|---------------|
| `buy_limit_with_sltp()` | Buy Limit med SL/TP | [Dok](5.%20Trading_With_SLTP/buy_limit_with_sltp.md) |
| `sell_limit_with_sltp()` | Sell Limit med SL/TP | [Dok](5.%20Trading_With_SLTP/sell_limit_with_sltp.md) |

**Exempel:**
```python
# BUY EURUSD: 50 pip SL, 100 pip TP (1:2 R:R)
ticket = await sugar.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)
```

---

### ⚙️ [06] POSITIONSHANTERING

**Modifiera och stäng befintliga positioner**

| Metod | Beskrivning | Dokumentation |
|--------|-------------|---------------|
| `close_position()` | Stäng hela positionen via ticket | [Dok](6.%20Position_Management/close_position.md) |
| `close_position_partial()` | Delvis stängning med angiven volym | [Dok](6.%20Position_Management/close_position_partial.md) |
| `close_all_positions()` | Stäng alla öppna positioner (valfritt per symbol) | [Dok](6.%20Position_Management/close_all_positions.md) |
| `modify_position_sltp()` | Modifiera SL och/eller TP (skicka None för att behålla) | [Dok](6.%20Position_Management/modify_position_sltp.md) |
| `modify_position_sl()` | Modifiera endast Stop Loss | [Dok](6.%20Position_Management/modify_position_sl.md) |
| `modify_position_tp()` | Modifiera endast Take Profit | [Dok](6.%20Position_Management/modify_position_tp.md) |

---

### 📋 [07] POSITIONSINFORMATION

**Fråga och analysera öppna positioner**

| Metod | Beskrivning | Dokumentation |
|--------|-------------|---------------|
| `get_open_positions()` | Hämta alla öppna positioner | [Dok](7.%20Position_Information/get_open_positions.md) |
| `get_position_by_ticket()` | Hämta specifik position via ticket (None om den inte hittas) | [Dok](7.%20Position_Information/get_position_by_ticket.md) |
| `get_positions_by_symbol()` | Hämta alla positioner för en specifik symbol | [Dok](7.%20Position_Information/get_positions_by_symbol.md) |
| `has_open_position()` | Kontrollera om positioner finns (valfritt per symbol) | [Dok](7.%20Position_Information/has_open_position.md) |
| `count_open_positions()` | Totalt antal öppna positioner | [Dok](7.%20Position_Information/count_open_positions.md) |
| `get_total_profit()` | Total flytande P/L för alla positioner | [Dok](7.%20Position_Information/get_total_profit.md) |
| `get_profit_by_symbol()` | Flytande P/L för en specifik symbol | [Dok](7.%20Position_Information/get_profit_by_symbol.md) |

**Datastrukturer:**

- `PositionInfo` -- ticket, symbol, volume, type, profit, sl, tp, open_price, open_time

---

### 📊 [08] HISTORIK OCH STATISTIK

**Hämta handelshistorik och prestandaanalys**

| Metod | Beskrivning | Dokumentation |
|--------|-------------|---------------|
| `get_deals()` | Stängda positioner för angiven period | [Dok](8.%20History_Statistics/get_deals.md) |
| `get_profit()` | Total realiserad P/L för angiven period | [Dok](8.%20History_Statistics/get_profit.md) |
| `get_daily_stats()` | Omfattande daglig statistik | [Dok](8.%20History_Statistics/get_daily_stats.md) |

**Bekvämlighets-wrappers för `get_deals()`:**

- `get_deals_today()` -- Period.TODAY
- `get_deals_yesterday()` -- Period.YESTERDAY
- `get_deals_this_week()` -- Period.THIS_WEEK (måndag till nu)
- `get_deals_this_month()` -- Period.THIS_MONTH
- `get_deals_date_range(from_date, to_date)` -- Period.CUSTOM

**Bekvämlighets-wrappers för `get_profit()`:**

- `get_profit_today()` -- Period.TODAY
- `get_profit_this_week()` -- Period.THIS_WEEK
- `get_profit_this_month()` -- Period.THIS_MONTH

**Datastrukturer:**

- `DailyStats` -- date, deals_count, profit, commission, swap, volume

---

### 🏷️ [09] SYMBOLINFORMATION

**Symbolegenskaper och handelsvillkor**

| Metod | Beskrivning | Dokumentation |
|--------|-------------|---------------|
| `get_symbol_info()` | Kompletta symbolparametrar i ett anrop | [Dok](9.%20Symbol_Information/get_symbol_info.md) |
| `get_all_symbols()` | Lista över alla tillgängliga symboler hos broker | [Dok](9.%20Symbol_Information/get_all_symbols.md) |
| `is_symbol_available()` | Kontrollera om symbolen finns och är tillgänglig | [Dok](9.%20Symbol_Information/is_symbol_available.md) |
| `get_min_stop_level()` | Minsta SL/TP-avstånd i points | [Dok](9.%20Symbol_Information/get_min_stop_level.md) |
| `get_symbol_digits()` | Decimalprecision för symbolpris | [Dok](9.%20Symbol_Information/get_symbol_digits.md) |

**Datastrukturer:**

- `SymbolInfo` -- name, bid, ask, spread, digits, point, volume_min, volume_max, volume_step, contract_size

---

### 🛡️ [10] RISKHANTERING

**Positionsstorlek, marginalberäkningar och validering före handel**

| Metod | Beskrivning | Dokumentation |
|--------|-------------|---------------|
| `calculate_position_size()` | Beräkna automatiskt lot-storlek efter riskprocent | [Dok](10.%20Risk_Management/calculate_position_size.md) |
| `calculate_required_margin()` | Marginal som krävs för en specifik position | [Dok](10.%20Risk_Management/calculate_required_margin.md) |
| `can_open_position()` | Fullständig validering före handel via MT5 order_check | [Dok](10.%20Risk_Management/can_open_position.md) |
| `get_max_lot_size()` | Maximal handelsbar volym för symbol | [Dok](10.%20Risk_Management/get_max_lot_size.md) |

**Exempel:**
```python
# Beräkna automatiskt lot-storlek för att riskera 2 % med 50 pip SL
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

## Vanliga användningsfall

### 1. Enkel marknadsorder
```python
ticket = await sugar.buy_market("EURUSD", volume=0.10)
print(f"Position öppnad: #{ticket}")
```

### 2. Marknadsorder med SL/TP i pips
```python
ticket = await sugar.buy_market_with_sltp(
    "EURUSD", volume=0.10,
    sl_pips=50, tp_pips=100
)
print(f"BUY #{ticket} öppnad (1:2 R:R)")
```

### 3. Riskbaserad positionsstorlek
```python
symbol = "EURUSD"
risk_percent = 2.0      # Risk 2 % av saldot
sl_pips = 50            # Stop loss på 50 pip

# Beräkna lot-storlek automatiskt
volume = await sugar.calculate_position_size(symbol, risk_percent, sl_pips)

# Validera innan handel
can_open, reason = await sugar.can_open_position(symbol, volume)
if not can_open:
    print(f"Kan inte handla: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp(symbol, volume, sl_pips=50, tp_pips=100)
    print(f"Position #{ticket} öppnad (riskerar {risk_percent}%)")
```

### 4. Komplett handelsflöde
```python
# Steg 1: Anslut
await sugar.quick_connect("FxPro-MT5 Demo")

# Steg 2: Kontrollera symbol
if not await sugar.is_symbol_available("EURUSD"):
    raise ValueError("Symbol inte tillgänglig")

# Steg 3: Beräkna positionsstorlek (risk 2 %)
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Steg 4: Validera
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    raise RuntimeError(f"Kan inte handla: {reason}")

# Steg 5: Handla
ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
print(f"Position #{ticket} öppnad")
```

### 5. Övervaka positioner och stäng vid drawdown
```python
total_profit = await sugar.get_total_profit()
print(f"Flytande P/L: ${total_profit:.2f}")

if total_profit < -500:
    print("Drawdown $500 -- stänger alla positioner")
    closed_count = await sugar.close_all_positions()
    print(f"Stängde {closed_count} positioner")
```

### 6. Daglig prestandarapport
```python
info = await sugar.get_account_info()
print(f"Konto: #{info.login}, Saldo: ${info.balance:.2f}, Equity: ${info.equity:.2f}")

stats = await sugar.get_daily_stats()
print(f"Idag -- Affärer: {stats.deals_count}, Vinst: ${stats.profit:.2f}")
```

### 7. Symbolspecifik analys
```python
symbol = "EURUSD"

has_pos = await sugar.has_open_position(symbol)
print(f"{symbol} har öppen position: {has_pos}")

if has_pos:
    profit = await sugar.get_profit_by_symbol(symbol)
    print(f"{symbol} flytande P/L: ${profit:.2f}")

    if profit < -100:
        closed = await sugar.close_all_positions(symbol)
        print(f"Stängde {closed} positioner för {symbol}")
```

### 8. Pending-order med validering
```python
symbol = "EURUSD"
volume = 0.1
limit_price = 1.08500

# Hämta aktuellt pris
price_info = await sugar.get_price_info(symbol)
print(f"Aktuellt bid: {price_info.bid}, ask: {price_info.ask}")

# Validera marginal
margin_needed = await sugar.calculate_required_margin(symbol, volume)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    raise RuntimeError("Otillräcklig marginal")

# Lägg Buy Limit under aktuellt pris
if limit_price < price_info.ask:
    ticket = await sugar.buy_limit_with_sltp(
        symbol, volume, price=limit_price,
        sl=1.08000, tp=1.09000
    )
    print(f"Buy Limit lagd: #{ticket}")
```

### 9. Veckovis prestandaspårning
```python
deals = await sugar.get_deals_this_week()
print(f"Affärer denna vecka: {len(deals)}")

if deals:
    total_profit = sum(d.profit for d in deals)
    winners = sum(1 for d in deals if d.profit > 0)
    win_rate = (winners / len(deals)) * 100

    print(f"Vinstandel: {win_rate:.1f}%")
    print(f"Total vinst: ${total_profit:.2f}")
```

### 10. Portfölj med flera symboler
```python
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

print("PORTFÖLJSTATUS")
print("=" * 40)

total_floating = 0.0

for symbol in symbols:
    positions = await sugar.get_positions_by_symbol(symbol)
    count = len(positions)
    profit = 0.0

    if count > 0:
        profit = await sugar.get_profit_by_symbol(symbol)
        total_floating += profit

    print(f"{symbol}: {count} positioner, P/L: ${profit:.2f}")

print(f"\nTotal flytande P/L: ${total_floating:.2f}")
```

---

## Relaterad dokumentation

- **MT5Account** -- gRPC/Proto-metoder på låg nivå | [MT5Account – översikt](../MT5Account/MT5Account.Master.Overview.md)
- **MT5Service** -- tjänstelager på mellannivå | [MT5Service – översikt](../MT5Service/MT5Service.Overview.md)
- **MT5Sugar** (detta dokument) -- bekvämlighetsmetoder på hög nivå

---

## Arkitektur

```
MT5Sugar (hög nivå)  <-- Du är här
    |  Förenklad handel, riskhantering, analys
    v
MT5Service (mellannivå)
    |  Typkonvertering, timeout-hantering
    v
MT5Account (låg nivå)
    |  Direkta gRPC/Protobuf-anrop
    v
MetaTrader 5 Terminal
```

**Lagerjämförelse:**

| Funktion | MT5Account | MT5Service | MT5Sugar |
|---------|------------|------------|----------|
| Komplexitet | Proto på låg nivå | Typad mellannivå | Bekvämlighet på hög nivå |
| Inlärningskurva | Brant | Måttlig | Mjuk |
| Verbositet | Hög | Medel | Låg |
| Riskhantering | Manuell | Manuell | Inbyggd |
| Positionsstorlek | Manuell | Manuell | Automatisk |
| SL/TP | Endast priser | Endast priser | Pips eller priser |
| Användningsfall | Anpassade wrappers | Standardappar | Trading-botar |

---

## Konventioner

- Alla metoder är async -- använd alltid `await`
- Priser är alltid absoluta (t.ex. 1.08500), inte relativa
- Volymer anges alltid i lots (t.ex. 0.1), inte valutaenheter
- **Points** -- minsta prisökning (för 5 siffror: 0.00001)
- **Pips** -- standardenhet för traders (för 5 siffror: 1 pip = 10 points = 0.0001)
- Parametrarna `sl_pips` / `tp_pips` accepterar pips
- `get_min_stop_level()` returnerar points (inte pips)
- Timeouts är inbyggda (vanligtvis 5 sekunder) -- behöver inte anges
- Alla tider är MT5-servertid (inte lokal tid)
- Symbolnamn är skiftlägeskänsliga -- använd versaler (t.ex. "EURUSD")
- `get_profit()` returnerar bruttovinst -- drar inte av kommission/swap. Använd `get_daily_stats()` för netto
- `get_deals()` returnerar upp till 10 000 positioner per begäran -- dela upp stora datumintervall

---

## Bästa praxis

### Riskhantering

```python
# ANVÄND ALLTID calculate_position_size för riskbaserad handel
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)  # Bra

# Använd inte fasta lot-storlekar -- skalar inte med kontostorleken
# volume = 0.1  # Dåligt
```

### Validering före handel

```python
# VALIDERA ALLTID innan handel
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    print(f"Kan inte handla: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
```

### Felhantering

```python
# KONTROLLERA ALLTID fel
try:
    ticket = await sugar.buy_market("EURUSD", volume=0.1)
    print(f"Lyckades: #{ticket}")
except RuntimeError as e:
    print(f"Affären misslyckades: {e}")
```

### Använd pip-baserade metoder

```python
# Föredra pip-baserad notation (mer intuitiv)
await sugar.buy_market_with_sltp("EURUSD", 0.1, sl_pips=50, tp_pips=100)  # Bra

# Istället för att beräkna priser manuellt (felbenäget)
# ask = await sugar.get_ask("EURUSD")
# sl = ask - 0.00050  # Dåligt -- manuell beräkning
```

### Anslutningshantering

```python
# Kontrollera anslutningen innan handel
if not sugar.is_connected():  # is_connected() är synkron (ingen await)
    await sugar.quick_connect("FxPro-MT5 Demo")

# Verifiera med ping
if not await sugar.ping():
    raise RuntimeError("Anslutningen förlorad")
```

---

## Snabbstart

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def main():
    # 1. Skapa instanser
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # 2. Anslut
    await sugar.quick_connect("FxPro-MT5 Demo")

    # 3. Beräkna positionsstorlek (risk 2 %)
    volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

    # 4. Validera
    can_open, reason = await sugar.can_open_position("EURUSD", volume)
    if not can_open:
        raise RuntimeError(f"Kan inte handla: {reason}")

    # 5. Handla med pips
    ticket = await sugar.buy_market_with_sltp(
        "EURUSD", volume,
        sl_pips=50, tp_pips=100
    )
    print(f"Position #{ticket} öppnad")
    print(f"Risk: 2% | SL: 50 pips | TP: 100 pips | R:R 1:2")
```

---

Börja med `buy_market_with_sltp()`, `calculate_position_size()` och `can_open_position()` -- dessa tre metoder täcker 80 % av handelsbehoven.

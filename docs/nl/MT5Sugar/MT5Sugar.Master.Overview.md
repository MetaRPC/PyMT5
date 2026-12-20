# MT5Sugar - Hoofdoverzicht

> Gebruiksvriendelijke methoden op hoog niveau voor MetaTrader 5-handelsautomatisering in Python

**MT5Sugar** verpakt een `MT5Service`-instantie (compositie, geen overerving) en voegt handige methoden toe voor:

- Risicogebaseerde positiegrootte (percentagerisico, pips-gebaseerde SL/TP)
- Automatische volume- en prijsnormalisatie
- Bulkbewerkingen (alle posities sluiten, meerdere transacties beheren)
- Historische analyse en statistieken
- Validatie vóór de transactie en margecontrole
- Realtime P/L-bewaking en positietracking
- Vereenvoudigd verbindingsbeheer

---

## Navigatie per categorie

### 🔌 [01] VERBINDING

**Verbind met de MT5-terminal en controleer de verbindingsstatus**

| Methode | Beschrijving | Documentatie |
|--------|-------------|---------------|
| `quick_connect()` | Verbind via clusternaam (AANBEVOLEN) | [Docs](1.%20Connection/quick_connect.md) |
| `is_connected()` | Controleer of er verbinding is met MT5 | [Docs](1.%20Connection/is_connected.md) |
| `ping()` | Verifieer dat de verbinding actief is | [Docs](1.%20Connection/ping.md) |

---

### 💰 [02] ACCOUNT-EIGENSCHAPPEN

**Snelle toegang tot accountsaldo en margemetrieken**

| Methode | Beschrijving | Documentatie |
|--------|-------------|---------------|
| `get_balance()` | Accountsaldo (alleen gerealiseerde winst) | [Docs](2.%20Account_Properties/get_balance.md) |
| `get_equity()` | Huidige equity (saldo + zwevende P/L) | [Docs](2.%20Account_Properties/get_equity.md) |
| `get_margin()` | Momenteel gebruikte marge | [Docs](2.%20Account_Properties/get_margin.md) |
| `get_free_margin()` | Beschikbare marge voor nieuwe posities | [Docs](2.%20Account_Properties/get_free_margin.md) |
| `get_margin_level()` | Margeniveau in procenten (Equity / Marge x 100) | [Docs](2.%20Account_Properties/get_margin_level.md) |
| `get_floating_profit()` | Totale zwevende winst/verlies van alle open posities | [Docs](2.%20Account_Properties/get_floating_profit.md) |
| `get_account_info()` | Volledige accountmomentopname in één aanroep | [Docs](2.%20Account_Properties/get_account_info.md) |

**Eigenschapsyntaxis:**

- `balance` -- async-eigenschap, gelijk aan `get_balance()` | [Docs](2.%20Account_Properties/balance_property.md)

**Datastructuren:**

- `AccountInfo` -- login, balance, equity, profit, margin, free_margin, margin_level, leverage, currency, company, trade_allowed, trade_expert, server_name, server_time

---

### 💹 [03] PRIJZEN EN KOERSEN

**Werken met huidige marktprijzen**

| Methode | Beschrijving | Documentatie |
|--------|-------------|---------------|
| `get_bid()` | Huidige BID-prijs voor symbool | [Docs](3.%20Prices_Quotes/get_bid.md) |
| `get_ask()` | Huidige ASK-prijs voor symbool | [Docs](3.%20Prices_Quotes/get_ask.md) |
| `get_spread()` | Huidige spread (ASK - BID) in prijseenheden | [Docs](3.%20Prices_Quotes/get_spread.md) |
| `get_price_info()` | Volledige prijsmomentopname (bid, ask, spread, time) | [Docs](3.%20Prices_Quotes/get_price_info.md) |
| `wait_for_price()` | Wacht op een geldige prijs met time-out | [Docs](3.%20Prices_Quotes/wait_for_price.md) |

**Datastructuren:**

- `PriceInfo` -- symbol, bid, ask, spread, time

---

### 📦 [04] EENVOUDIG HANDELEN

**Plaats markt- en pending orders zonder SL/TP**

#### Marktorders

| Methode | Beschrijving | Documentatie |
|--------|-------------|---------------|
| `buy_market()` | BUY tegen huidige ASK-prijs | [Docs](4.%20Simple_Trading/buy_market.md) |
| `sell_market()` | SELL tegen huidige BID-prijs | [Docs](4.%20Simple_Trading/sell_market.md) |

#### Pending orders

| Methode | Beschrijving | Documentatie |
|--------|-------------|---------------|
| `buy_limit()` | Buy Limit -- koop onder de huidige prijs | [Docs](4.%20Simple_Trading/buy_limit.md) |
| `sell_limit()` | Sell Limit -- verkoop boven de huidige prijs | [Docs](4.%20Simple_Trading/sell_limit.md) |
| `buy_stop()` | Buy Stop -- koop boven de huidige prijs (uitbraak) | [Docs](4.%20Simple_Trading/buy_stop.md) |
| `sell_stop()` | Sell Stop -- verkoop onder de huidige prijs (neerwaartse uitbraak) | [Docs](4.%20Simple_Trading/sell_stop.md) |

---

### 🎯 [05] HANDELEN MET SL/TP

**Plaats orders met Stop Loss en Take Profit in één aanroep**

Ondersteunt zowel absolute prijswaarden als pips-gebaseerde notatie via de parameters `sl_pips` / `tp_pips`.

#### Marktorders met SL/TP

| Methode | Beschrijving | Documentatie |
|--------|-------------|---------------|
| `buy_market_with_sltp()` | BUY met SL/TP (prijzen of pips) | [Docs](5.%20Trading_With_SLTP/buy_market_with_sltp.md) |
| `sell_market_with_sltp()` | SELL met SL/TP (prijzen of pips) | [Docs](5.%20Trading_With_SLTP/sell_market_with_sltp.md) |

#### Pending orders met SL/TP

| Methode | Beschrijving | Documentatie |
|--------|-------------|---------------|
| `buy_limit_with_sltp()` | Buy Limit met SL/TP | [Docs](5.%20Trading_With_SLTP/buy_limit_with_sltp.md) |
| `sell_limit_with_sltp()` | Sell Limit met SL/TP | [Docs](5.%20Trading_With_SLTP/sell_limit_with_sltp.md) |

**Voorbeeld:**
```python
# BUY EURUSD: 50 pips SL, 100 pips TP (1:2 R:R)
ticket = await sugar.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)
```

---

### ⚙️ [06] POSITIEBEHEER

**Wijzig en sluit bestaande posities**

| Methode | Beschrijving | Documentatie |
|--------|-------------|---------------|
| `close_position()` | Sluit volledige positie op ticket | [Docs](6.%20Position_Management/close_position.md) |
| `close_position_partial()` | Gedeeltelijke sluiting met opgegeven volume | [Docs](6.%20Position_Management/close_position_partial.md) |
| `close_all_positions()` | Sluit alle open posities (optioneel per symbool) | [Docs](6.%20Position_Management/close_all_positions.md) |
| `modify_position_sltp()` | Wijzig SL en/of TP (geef None om te behouden) | [Docs](6.%20Position_Management/modify_position_sltp.md) |
| `modify_position_sl()` | Wijzig alleen Stop Loss | [Docs](6.%20Position_Management/modify_position_sl.md) |
| `modify_position_tp()` | Wijzig alleen Take Profit | [Docs](6.%20Position_Management/modify_position_tp.md) |

---

### 📋 [07] POSITIE-INFORMATIE

**Open posities opvragen en analyseren**

| Methode | Beschrijving | Documentatie |
|--------|-------------|---------------|
| `get_open_positions()` | Haal alle open posities op | [Docs](7.%20Position_Information/get_open_positions.md) |
| `get_position_by_ticket()` | Haal specifieke positie op ticket op (None als niet gevonden) | [Docs](7.%20Position_Information/get_position_by_ticket.md) |
| `get_positions_by_symbol()` | Haal alle posities voor een specifiek symbool op | [Docs](7.%20Position_Information/get_positions_by_symbol.md) |
| `has_open_position()` | Controleer of er posities bestaan (optioneel per symbool) | [Docs](7.%20Position_Information/has_open_position.md) |
| `count_open_positions()` | Totaal aantal open posities | [Docs](7.%20Position_Information/count_open_positions.md) |
| `get_total_profit()` | Totale zwevende P/L over alle posities | [Docs](7.%20Position_Information/get_total_profit.md) |
| `get_profit_by_symbol()` | Zwevende P/L voor specifiek symbool | [Docs](7.%20Position_Information/get_profit_by_symbol.md) |

**Datastructuren:**

- `PositionInfo` -- ticket, symbol, volume, type, profit, sl, tp, open_price, open_time

---

### 📊 [08] GESCHIEDENIS EN STATISTIEKEN

**Handelsgeschiedenis en prestatieanalyses ophalen**

| Methode | Beschrijving | Documentatie |
|--------|-------------|---------------|
| `get_deals()` | Gesloten posities voor opgegeven periode | [Docs](8.%20History_Statistics/get_deals.md) |
| `get_profit()` | Totale gerealiseerde P/L voor opgegeven periode | [Docs](8.%20History_Statistics/get_profit.md) |
| `get_daily_stats()` | Uitgebreide dagelijkse statistieken | [Docs](8.%20History_Statistics/get_daily_stats.md) |

**Gebruiksvriendelijke wrappers voor `get_deals()`:**

- `get_deals_today()` -- Period.TODAY
- `get_deals_yesterday()` -- Period.YESTERDAY
- `get_deals_this_week()` -- Period.THIS_WEEK (maandag tot nu)
- `get_deals_this_month()` -- Period.THIS_MONTH
- `get_deals_date_range(from_date, to_date)` -- Period.CUSTOM

**Gebruiksvriendelijke wrappers voor `get_profit()`:**

- `get_profit_today()` -- Period.TODAY
- `get_profit_this_week()` -- Period.THIS_WEEK
- `get_profit_this_month()` -- Period.THIS_MONTH

**Datastructuren:**

- `DailyStats` -- date, deals_count, profit, commission, swap, volume

---

### 🏷️ [09] SYMBOOLINFORMATIE

**Symbooleigenschappen en handelsvoorwaarden**

| Methode | Beschrijving | Documentatie |
|--------|-------------|---------------|
| `get_symbol_info()` | Volledige symboolparameters in één aanroep | [Docs](9.%20Symbol_Information/get_symbol_info.md) |
| `get_all_symbols()` | Lijst van alle beschikbare symbolen bij de broker | [Docs](9.%20Symbol_Information/get_all_symbols.md) |
| `is_symbol_available()` | Controleer of symbool bestaat en beschikbaar is | [Docs](9.%20Symbol_Information/is_symbol_available.md) |
| `get_min_stop_level()` | Minimale SL/TP-afstand in points | [Docs](9.%20Symbol_Information/get_min_stop_level.md) |
| `get_symbol_digits()` | Decimale precisie voor symboolprijs | [Docs](9.%20Symbol_Information/get_symbol_digits.md) |

**Datastructuren:**

- `SymbolInfo` -- name, bid, ask, spread, digits, point, volume_min, volume_max, volume_step, contract_size

---

### 🛡️ [10] RISICOBEHEER

**Positiegrootte, margeberekeningen en validatie vóór de transactie**

| Methode | Beschrijving | Documentatie |
|--------|-------------|---------------|
| `calculate_position_size()` | Bereken automatisch de lotgrootte op percentagerisico | [Docs](10.%20Risk_Management/calculate_position_size.md) |
| `calculate_required_margin()` | Marge die nodig is voor een specifieke positie | [Docs](10.%20Risk_Management/calculate_required_margin.md) |
| `can_open_position()` | Volledige validatie vóór de transactie via MT5 order_check | [Docs](10.%20Risk_Management/can_open_position.md) |
| `get_max_lot_size()` | Maximaal verhandelbaar volume voor symbool | [Docs](10.%20Risk_Management/get_max_lot_size.md) |

**Voorbeeld:**
```python
# Bereken automatisch de lotgrootte om 2% te riskeren met 50 pips SL
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

## Veelvoorkomende use cases

### 1. Eenvoudige marktorder
```python
ticket = await sugar.buy_market("EURUSD", volume=0.10)
print(f"Positie geopend: #{ticket}")
```

### 2. Marktorder met SL/TP in pips
```python
ticket = await sugar.buy_market_with_sltp(
    "EURUSD", volume=0.10,
    sl_pips=50, tp_pips=100
)
print(f"BUY #{ticket} geopend (1:2 R:R)")
```

### 3. Risicogebaseerde positiegrootte
```python
symbol = "EURUSD"
risk_percent = 2.0      # Riskeer 2% van het saldo
sl_pips = 50            # 50 pips stop loss

# Bereken automatisch de lotgrootte
volume = await sugar.calculate_position_size(symbol, risk_percent, sl_pips)

# Valideer vóór het handelen
can_open, reason = await sugar.can_open_position(symbol, volume)
if not can_open:
    print(f"Kan niet handelen: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp(symbol, volume, sl_pips=50, tp_pips=100)
    print(f"Positie #{ticket} geopend (risico {risk_percent}%)")
```

### 4. Volledige handelsworkflow
```python
# Stap 1: Verbinden
await sugar.quick_connect("FxPro-MT5 Demo")

# Stap 2: Controleer symbool
if not await sugar.is_symbol_available("EURUSD"):
    raise ValueError("Symbool niet beschikbaar")

# Stap 3: Bereken positiegrootte (risico 2%)
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Stap 4: Valideren
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    raise RuntimeError(f"Kan niet handelen: {reason}")

# Stap 5: Handelen
ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
print(f"Positie #{ticket} geopend")
```

### 5. Posities bewaken en sluiten bij drawdown
```python
total_profit = await sugar.get_total_profit()
print(f"Zwevende P/L: ${total_profit:.2f}")

if total_profit < -500:
    print("Drawdown $500 -- alle posities worden gesloten")
    closed_count = await sugar.close_all_positions()
    print(f"{closed_count} posities gesloten")
```

### 6. Dagelijks prestatieverslag
```python
info = await sugar.get_account_info()
print(f"Account: #{info.login}, Saldo: ${info.balance:.2f}, Equity: ${info.equity:.2f}")

stats = await sugar.get_daily_stats()
print(f"Vandaag -- Deals: {stats.deals_count}, Winst: ${stats.profit:.2f}")
```

### 7. Symboolspecifieke analyse
```python
symbol = "EURUSD"

has_pos = await sugar.has_open_position(symbol)
print(f"{symbol} heeft open positie: {has_pos}")

if has_pos:
    profit = await sugar.get_profit_by_symbol(symbol)
    print(f"{symbol} zwevende P/L: ${profit:.2f}")

    if profit < -100:
        closed = await sugar.close_all_positions(symbol)
        print(f"{closed} posities gesloten voor {symbol}")
```

### 8. Pending order met validatie
```python
symbol = "EURUSD"
volume = 0.1
limit_price = 1.08500

# Haal de huidige prijs op
price_info = await sugar.get_price_info(symbol)
print(f"Huidige bid: {price_info.bid}, ask: {price_info.ask}")

# Valideer de marge
margin_needed = await sugar.calculate_required_margin(symbol, volume)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    raise RuntimeError("Onvoldoende marge")

# Plaats Buy Limit onder de huidige prijs
if limit_price < price_info.ask:
    ticket = await sugar.buy_limit_with_sltp(
        symbol, volume, price=limit_price,
        sl=1.08000, tp=1.09000
    )
    print(f"Buy Limit geplaatst: #{ticket}")
```

### 9. Wekelijkse prestatietracking
```python
deals = await sugar.get_deals_this_week()
print(f"Transacties deze week: {len(deals)}")

if deals:
    total_profit = sum(d.profit for d in deals)
    winners = sum(1 for d in deals if d.profit > 0)
    win_rate = (winners / len(deals)) * 100

    print(f"Winstpercentage: {win_rate:.1f}%")
    print(f"Totale winst: ${total_profit:.2f}")
```

### 10. Portefeuille met meerdere symbolen
```python
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

print("PORTEFEUILLESTATUS")
print("=" * 40)

total_floating = 0.0

for symbol in symbols:
    positions = await sugar.get_positions_by_symbol(symbol)
    count = len(positions)
    profit = 0.0

    if count > 0:
        profit = await sugar.get_profit_by_symbol(symbol)
        total_floating += profit

    print(f"{symbol}: {count} posities, P/L: ${profit:.2f}")

print(f"\nTotale zwevende P/L: ${total_floating:.2f}")
```

---

## Gerelateerde documentatie

- **MT5Account** -- gRPC/Proto-methoden op laag niveau | [MT5Account-overzicht](../MT5Account/MT5Account.Master.Overview.md)
- **MT5Service** -- servicelaag op middenniveau | [MT5Service-overzicht](../MT5Service/MT5Service.Overview.md)
- **MT5Sugar** (dit document) -- gebruiksvriendelijke methoden op hoog niveau

---

## Architectuur

```
MT5Sugar (hoog niveau)  <-- Je bent hier
    |  Vereenvoudigd handelen, risicobeheer, analyses
    v
MT5Service (middenniveau)
    |  Typeconversie, time-outbeheer
    v
MT5Account (laag niveau)
    |  Directe gRPC/Protobuf-aanroepen
    v
MetaTrader 5-terminal
```

**Laagvergelijking:**

| Functie | MT5Account | MT5Service | MT5Sugar |
|---------|------------|------------|----------|
| Complexiteit | Proto op laag niveau | Getypeerd op middenniveau | Gemak op hoog niveau |
| Leercurve | Steil | Matig | Zacht |
| Uitgebreidheid | Hoog | Gemiddeld | Laag |
| Risicobeheer | Handmatig | Handmatig | Ingebouwd |
| Positiegrootte | Handmatig | Handmatig | Automatisch |
| SL/TP | Alleen prijzen | Alleen prijzen | Pips of prijzen |
| Use case | Aangepaste wrappers | Standaardapps | Handelsbots |

---

## Conventies

- Alle methoden zijn async -- gebruik altijd `await`
- Prijzen zijn altijd absoluut (bijv. 1.08500), niet relatief
- Volumes zijn altijd in lots (bijv. 0.1), niet in valuta-eenheden
- **Points** -- minimale prijsstap (voor 5 cijfers: 0.00001)
- **Pips** -- standaard trader-eenheid (voor 5 cijfers: 1 pip = 10 points = 0.0001)
- De parameters `sl_pips` / `tp_pips` accepteren pips
- `get_min_stop_level()` geeft points terug (geen pips)
- Time-outs zijn ingebouwd (meestal 5 seconden) -- hoef je niet op te geven
- Alle tijden zijn MT5-servertijd (niet lokale tijd)
- Symboolnamen zijn hoofdlettergevoelig -- gebruik hoofdletters (bijv. "EURUSD")
- `get_profit()` geeft brutowinst terug -- trekt commissie/swap niet af. Gebruik `get_daily_stats()` voor netto
- `get_deals()` geeft tot 10.000 posities per verzoek terug -- splits grote datumbereiken

---

## Best practices

### Risicobeheer

```python
# Gebruik ALTIJD calculate_position_size voor risicogebaseerd handelen
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)  # Goed

# Gebruik geen vaste lotgroottes -- schaalt niet mee met de accountgrootte
# volume = 0.1  # Slecht
```

### Validatie vóór de transactie

```python
# Valideer ALTIJD vóór het handelen
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    print(f"Kan niet handelen: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
```

### Foutafhandeling

```python
# Controleer ALTIJD op fouten
try:
    ticket = await sugar.buy_market("EURUSD", volume=0.1)
    print(f"Succes: #{ticket}")
except RuntimeError as e:
    print(f"Transactie mislukt: {e}")
```

### Gebruik pips-gebaseerde methoden

```python
# Geef de voorkeur aan pips-gebaseerde notatie (intuïtiever)
await sugar.buy_market_with_sltp("EURUSD", 0.1, sl_pips=50, tp_pips=100)  # Goed

# In plaats van prijzen handmatig berekenen (foutgevoelig)
# ask = await sugar.get_ask("EURUSD")
# sl = ask - 0.00050  # Slecht -- handmatige berekening
```

### Verbindingsbeheer

```python
# Controleer de verbinding vóór het handelen
if not sugar.is_connected():  # is_connected() is synchroon (geen await)
    await sugar.quick_connect("FxPro-MT5 Demo")

# Verifieer met ping
if not await sugar.ping():
    raise RuntimeError("Verbinding verloren")
```

---

## Snelstart

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def main():
    # 1. Maak instanties
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # 2. Verbinden
    await sugar.quick_connect("FxPro-MT5 Demo")

    # 3. Bereken positiegrootte (risico 2%)
    volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

    # 4. Valideren
    can_open, reason = await sugar.can_open_position("EURUSD", volume)
    if not can_open:
        raise RuntimeError(f"Kan niet handelen: {reason}")

    # 5. Handel met pips
    ticket = await sugar.buy_market_with_sltp(
        "EURUSD", volume,
        sl_pips=50, tp_pips=100
    )
    print(f"Positie #{ticket} geopend")
    print(f"Risico: 2% | SL: 50 pips | TP: 100 pips | R:R 1:2")
```

---

Start met `buy_market_with_sltp()`, `calculate_position_size()` en `can_open_position()` -- deze drie methoden dekken 80% van de handelsbehoeften.

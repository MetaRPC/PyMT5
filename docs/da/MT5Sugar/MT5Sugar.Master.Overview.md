# MT5Sugar - Master-oversigt

> Høj-niveau hjælpemetoder til handelsautomatisering i MetaTrader 5 med Python

**MT5Sugar** indkapsler en `MT5Service`-instans (komposition, ikke nedarvning) og tilføjer praktiske metoder til:

- Risikobaseret positionsstørrelse (procentvis risiko, pip-baseret SL/TP)
- Automatisk normalisering af volumen og pris
- Bulk-operationer (luk alle positioner, håndter flere handler)
- Historisk analyse og statistik
- Validering før handel og margin-tjek
- Realtids-P/L-overvågning og positionssporing
- Forenklet forbindelseshåndtering

---

## Navigation efter kategori

### 🔌 [01] FORBINDELSE

**Opret forbindelse til MT5-terminalen og tjek forbindelsesstatus**

| Metode | Beskrivelse | Dokumentation |
|--------|-------------|---------------|
| `quick_connect()` | Opret forbindelse med cluster-navn (ANBEFALES) | [Docs](1.%20Connection/quick_connect.md) |
| `is_connected()` | Tjek, om der er forbindelse til MT5 | [Docs](1.%20Connection/is_connected.md) |
| `ping()` | Bekræft, at forbindelsen er aktiv | [Docs](1.%20Connection/ping.md) |

---

### 💰 [02] KONTOEGENSKABER

**Hurtig adgang til kontoens saldo og margin-nøgletal**

| Metode | Beskrivelse | Dokumentation |
|--------|-------------|---------------|
| `get_balance()` | Kontoens saldo (kun realiseret fortjeneste) | [Docs](2.%20Account_Properties/get_balance.md) |
| `get_equity()` | Aktuel egenkapital (saldo + flydende P/L) | [Docs](2.%20Account_Properties/get_equity.md) |
| `get_margin()` | Aktuelt anvendt margin | [Docs](2.%20Account_Properties/get_margin.md) |
| `get_free_margin()` | Tilgængelig margin til nye positioner | [Docs](2.%20Account_Properties/get_free_margin.md) |
| `get_margin_level()` | Margin-niveau i procent (egenkapital / margin x 100) | [Docs](2.%20Account_Properties/get_margin_level.md) |
| `get_floating_profit()` | Samlet flydende fortjeneste/tab fra alle åbne positioner | [Docs](2.%20Account_Properties/get_floating_profit.md) |
| `get_account_info()` | Komplet kontooverblik i ét kald | [Docs](2.%20Account_Properties/get_account_info.md) |

**Egenskabssyntaks:**

- `balance` -- async egenskab, svarer til `get_balance()` | [Docs](2.%20Account_Properties/balance_property.md)

**Datastrukturer:**

- `AccountInfo` -- login, balance, equity, profit, margin, free_margin, margin_level, leverage, currency, company, trade_allowed, trade_expert, server_name, server_time

---

### 💹 [03] PRISER OG KURSER

**Arbejde med aktuelle markedspriser**

| Metode | Beskrivelse | Dokumentation |
|--------|-------------|---------------|
| `get_bid()` | Aktuel BID-pris for symbol | [Docs](3.%20Prices_Quotes/get_bid.md) |
| `get_ask()` | Aktuel ASK-pris for symbol | [Docs](3.%20Prices_Quotes/get_ask.md) |
| `get_spread()` | Aktuel spread (ASK - BID) i prisenheder | [Docs](3.%20Prices_Quotes/get_spread.md) |
| `get_price_info()` | Komplet prisoverblik (bid, ask, spread, time) | [Docs](3.%20Prices_Quotes/get_price_info.md) |
| `wait_for_price()` | Vent på gyldig pris med timeout | [Docs](3.%20Prices_Quotes/wait_for_price.md) |

**Datastrukturer:**

- `PriceInfo` -- symbol, bid, ask, spread, time

---

### 📦 [04] ENKEL HANDEL

**Placer markeds- og afventende ordrer uden SL/TP**

#### Markedsordrer

| Metode | Beskrivelse | Dokumentation |
|--------|-------------|---------------|
| `buy_market()` | BUY til aktuel ASK-pris | [Docs](4.%20Simple_Trading/buy_market.md) |
| `sell_market()` | SELL til aktuel BID-pris | [Docs](4.%20Simple_Trading/sell_market.md) |

#### Afventende ordrer

| Metode | Beskrivelse | Dokumentation |
|--------|-------------|---------------|
| `buy_limit()` | Buy Limit -- køb under aktuel pris | [Docs](4.%20Simple_Trading/buy_limit.md) |
| `sell_limit()` | Sell Limit -- sælg over aktuel pris | [Docs](4.%20Simple_Trading/sell_limit.md) |
| `buy_stop()` | Buy Stop -- køb over aktuel pris (breakout) | [Docs](4.%20Simple_Trading/buy_stop.md) |
| `sell_stop()` | Sell Stop -- sælg under aktuel pris (breakdown) | [Docs](4.%20Simple_Trading/sell_stop.md) |

---

### 🎯 [05] HANDEL MED SL/TP

**Placer ordrer med Stop Loss og Take Profit i ét kald**

Understøtter både absolutte prisværdier og pip-baseret notation via parametrene `sl_pips` / `tp_pips`.

#### Markedsordrer med SL/TP

| Metode | Beskrivelse | Dokumentation |
|--------|-------------|---------------|
| `buy_market_with_sltp()` | BUY med SL/TP (priser eller pips) | [Docs](5.%20Trading_With_SLTP/buy_market_with_sltp.md) |
| `sell_market_with_sltp()` | SELL med SL/TP (priser eller pips) | [Docs](5.%20Trading_With_SLTP/sell_market_with_sltp.md) |

#### Afventende ordrer med SL/TP

| Metode | Beskrivelse | Dokumentation |
|--------|-------------|---------------|
| `buy_limit_with_sltp()` | Buy Limit med SL/TP | [Docs](5.%20Trading_With_SLTP/buy_limit_with_sltp.md) |
| `sell_limit_with_sltp()` | Sell Limit med SL/TP | [Docs](5.%20Trading_With_SLTP/sell_limit_with_sltp.md) |

**Eksempel:**
```python
# BUY EURUSD: 50 pip SL, 100 pip TP (1:2 R:R)
ticket = await sugar.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)
```

---

### ⚙️ [06] POSITIONSHÅNDTERING

**Rediger og luk eksisterende positioner**

| Metode | Beskrivelse | Dokumentation |
|--------|-------------|---------------|
| `close_position()` | Luk hele positionen efter ticket | [Docs](6.%20Position_Management/close_position.md) |
| `close_position_partial()` | Delvis lukning med angivet volumen | [Docs](6.%20Position_Management/close_position_partial.md) |
| `close_all_positions()` | Luk alle åbne positioner (valgfrit efter symbol) | [Docs](6.%20Position_Management/close_all_positions.md) |
| `modify_position_sltp()` | Rediger SL og/eller TP (angiv None for at bevare) | [Docs](6.%20Position_Management/modify_position_sltp.md) |
| `modify_position_sl()` | Rediger kun Stop Loss | [Docs](6.%20Position_Management/modify_position_sl.md) |
| `modify_position_tp()` | Rediger kun Take Profit | [Docs](6.%20Position_Management/modify_position_tp.md) |

---

### 📋 [07] POSITIONSINFORMATION

**Forespørg og analyser åbne positioner**

| Metode | Beskrivelse | Dokumentation |
|--------|-------------|---------------|
| `get_open_positions()` | Hent alle åbne positioner | [Docs](7.%20Position_Information/get_open_positions.md) |
| `get_position_by_ticket()` | Hent en bestemt position efter ticket (None hvis ikke fundet) | [Docs](7.%20Position_Information/get_position_by_ticket.md) |
| `get_positions_by_symbol()` | Hent alle positioner for et bestemt symbol | [Docs](7.%20Position_Information/get_positions_by_symbol.md) |
| `has_open_position()` | Tjek, om der findes positioner (valgfrit efter symbol) | [Docs](7.%20Position_Information/has_open_position.md) |
| `count_open_positions()` | Samlet antal åbne positioner | [Docs](7.%20Position_Information/count_open_positions.md) |
| `get_total_profit()` | Samlet flydende P/L på tværs af alle positioner | [Docs](7.%20Position_Information/get_total_profit.md) |
| `get_profit_by_symbol()` | Flydende P/L for et bestemt symbol | [Docs](7.%20Position_Information/get_profit_by_symbol.md) |

**Datastrukturer:**

- `PositionInfo` -- ticket, symbol, volume, type, profit, sl, tp, open_price, open_time

---

### 📊 [08] HISTORIK OG STATISTIK

**Hent handelshistorik og performance-analyser**

| Metode | Beskrivelse | Dokumentation |
|--------|-------------|---------------|
| `get_deals()` | Lukkede positioner for en angivet periode | [Docs](8.%20History_Statistics/get_deals.md) |
| `get_profit()` | Samlet realiseret P/L for en angivet periode | [Docs](8.%20History_Statistics/get_profit.md) |
| `get_daily_stats()` | Omfattende daglig statistik | [Docs](8.%20History_Statistics/get_daily_stats.md) |

**Praktiske wrappers til `get_deals()`:**

- `get_deals_today()` -- Period.TODAY
- `get_deals_yesterday()` -- Period.YESTERDAY
- `get_deals_this_week()` -- Period.THIS_WEEK (mandag til nu)
- `get_deals_this_month()` -- Period.THIS_MONTH
- `get_deals_date_range(from_date, to_date)` -- Period.CUSTOM

**Praktiske wrappers til `get_profit()`:**

- `get_profit_today()` -- Period.TODAY
- `get_profit_this_week()` -- Period.THIS_WEEK
- `get_profit_this_month()` -- Period.THIS_MONTH

**Datastrukturer:**

- `DailyStats` -- date, deals_count, profit, commission, swap, volume

---

### 🏷️ [09] SYMBOLINFORMATION

**Symbolegenskaber og handelsvilkår**

| Metode | Beskrivelse | Dokumentation |
|--------|-------------|---------------|
| `get_symbol_info()` | Komplette symbolparametre i ét kald | [Docs](9.%20Symbol_Information/get_symbol_info.md) |
| `get_all_symbols()` | Liste over alle tilgængelige symboler hos broker | [Docs](9.%20Symbol_Information/get_all_symbols.md) |
| `is_symbol_available()` | Tjek, om symbolet findes og er tilgængeligt | [Docs](9.%20Symbol_Information/is_symbol_available.md) |
| `get_min_stop_level()` | Minimal SL/TP-afstand i points | [Docs](9.%20Symbol_Information/get_min_stop_level.md) |
| `get_symbol_digits()` | Decimalpræcision for symbolets pris | [Docs](9.%20Symbol_Information/get_symbol_digits.md) |

**Datastrukturer:**

- `SymbolInfo` -- name, bid, ask, spread, digits, point, volume_min, volume_max, volume_step, contract_size

---

### 🛡️ [10] RISIKOSTYRING

**Positionsstørrelse, margin-beregninger og validering før handel**

| Metode | Beskrivelse | Dokumentation |
|--------|-------------|---------------|
| `calculate_position_size()` | Auto-beregn lot-størrelse ud fra risikoprocent | [Docs](10.%20Risk_Management/calculate_position_size.md) |
| `calculate_required_margin()` | Margin, der kræves til en bestemt position | [Docs](10.%20Risk_Management/calculate_required_margin.md) |
| `can_open_position()` | Fuld validering før handel via MT5 order_check | [Docs](10.%20Risk_Management/can_open_position.md) |
| `get_max_lot_size()` | Maksimal handelbar volumen for symbol | [Docs](10.%20Risk_Management/get_max_lot_size.md) |

**Eksempel:**
```python
# Auto-beregn lot-størrelse for at risikere 2% med 50 pip SL
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

## Almindelige anvendelsestilfælde

### 1. Enkel markedsordre
```python
ticket = await sugar.buy_market("EURUSD", volume=0.10)
print(f"Position åbnet: #{ticket}")
```

### 2. Markedsordre med SL/TP i pips
```python
ticket = await sugar.buy_market_with_sltp(
    "EURUSD", volume=0.10,
    sl_pips=50, tp_pips=100
)
print(f"BUY #{ticket} åbnet (1:2 R:R)")
```

### 3. Risikobaseret positionsstørrelse
```python
symbol = "EURUSD"
risk_percent = 2.0      # Risikér 2% af saldoen
sl_pips = 50            # 50 pip stop loss

# Beregn lot-størrelse automatisk
volume = await sugar.calculate_position_size(symbol, risk_percent, sl_pips)

# Valider før handel
can_open, reason = await sugar.can_open_position(symbol, volume)
if not can_open:
    print(f"Kan ikke handle: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp(symbol, volume, sl_pips=50, tp_pips=100)
    print(f"Position #{ticket} åbnet (risikerer {risk_percent}%)")
```

### 4. Komplet handels-workflow
```python
# Trin 1: Opret forbindelse
await sugar.quick_connect("FxPro-MT5 Demo")

# Trin 2: Tjek symbol
if not await sugar.is_symbol_available("EURUSD"):
    raise ValueError("Symbol not available")

# Trin 3: Beregn positionsstørrelse (risikér 2%)
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Trin 4: Valider
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    raise RuntimeError(f"Cannot trade: {reason}")

# Trin 5: Handl
ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
print(f"Position #{ticket} åbnet")
```

### 5. Overvåg positioner og luk ved drawdown
```python
total_profit = await sugar.get_total_profit()
print(f"Flydende P/L: ${total_profit:.2f}")

if total_profit < -500:
    print("Drawdown $500 -- lukker alle positioner")
    closed_count = await sugar.close_all_positions()
    print(f"Lukkede {closed_count} positioner")
```

### 6. Daglig performance-rapport
```python
info = await sugar.get_account_info()
print(f"Konto: #{info.login}, Saldo: ${info.balance:.2f}, Egenkapital: ${info.equity:.2f}")

stats = await sugar.get_daily_stats()
print(f"I dag -- Handler: {stats.deals_count}, Fortjeneste: ${stats.profit:.2f}")
```

### 7. Symbolspecifik analyse
```python
symbol = "EURUSD"

has_pos = await sugar.has_open_position(symbol)
print(f"{symbol} har åben position: {has_pos}")

if has_pos:
    profit = await sugar.get_profit_by_symbol(symbol)
    print(f"{symbol} flydende P/L: ${profit:.2f}")

    if profit < -100:
        closed = await sugar.close_all_positions(symbol)
        print(f"Lukkede {closed} positioner for {symbol}")
```

### 8. Afventende ordre med validering
```python
symbol = "EURUSD"
volume = 0.1
limit_price = 1.08500

# Hent aktuel pris
price_info = await sugar.get_price_info(symbol)
print(f"Aktuel bid: {price_info.bid}, ask: {price_info.ask}")

# Valider margin
margin_needed = await sugar.calculate_required_margin(symbol, volume)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    raise RuntimeError("Insufficient margin")

# Placer Buy Limit under aktuel pris
if limit_price < price_info.ask:
    ticket = await sugar.buy_limit_with_sltp(
        symbol, volume, price=limit_price,
        sl=1.08000, tp=1.09000
    )
    print(f"Buy Limit placeret: #{ticket}")
```

### 9. Ugentlig performance-sporing
```python
deals = await sugar.get_deals_this_week()
print(f"Handler denne uge: {len(deals)}")

if deals:
    total_profit = sum(d.profit for d in deals)
    winners = sum(1 for d in deals if d.profit > 0)
    win_rate = (winners / len(deals)) * 100

    print(f"Gevinstrate: {win_rate:.1f}%")
    print(f"Samlet fortjeneste: ${total_profit:.2f}")
```

### 10. Portefølje med flere symboler
```python
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

print("PORTEFØLJESTATUS")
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

print(f"\nSamlet flydende P/L: ${total_floating:.2f}")
```

---

## Relateret dokumentation

- **MT5Account** -- Lav-niveau gRPC/Proto-metoder | [MT5Account-oversigt](../MT5Account/MT5Account.Master.Overview.md)
- **MT5Service** -- Mellemniveau-servicelag | [MT5Service-oversigt](../MT5Service/MT5Service.Overview.md)
- **MT5Sugar** (dette dokument) -- Høj-niveau hjælpemetoder

---

## Arkitektur

```
MT5Sugar (Høj-niveau)  <-- Du er her
    |  Forenklet handel, risikostyring, analyser
    v
MT5Service (Mellemniveau)
    |  Typekonvertering, timeout-håndtering
    v
MT5Account (Lav-niveau)
    |  Direkte gRPC/Protobuf-kald
    v
MetaTrader 5-terminal
```

**Sammenligning af lag:**

| Funktion | MT5Account | MT5Service | MT5Sugar |
|---------|------------|------------|----------|
| Kompleksitet | Lav-niveau Proto | Mellemniveau typet | Høj-niveau bekvemmelighed |
| Indlæringskurve | Stejl | Moderat | Blid |
| Omstændelighed | Høj | Middel | Lav |
| Risikostyring | Manuel | Manuel | Indbygget |
| Positionsstørrelse | Manuel | Manuel | Automatisk |
| SL/TP | Kun priser | Kun priser | Pips eller priser |
| Anvendelse | Brugerdefinerede wrappers | Standard-apps | Trading-bots |

---

## Konventioner

- Alle metoder er async -- brug altid `await`
- Priser er altid absolutte (f.eks. 1.08500), ikke relative
- Volumener er altid i lots (f.eks. 0.1), ikke valutaenheder
- **Points** -- mindste prisinterval (for 5-cifret: 0.00001)
- **Pips** -- standard trader-enhed (for 5-cifret: 1 pip = 10 points = 0.0001)
- Parametrene `sl_pips` / `tp_pips` accepterer pips
- `get_min_stop_level()` returnerer points (ikke pips)
- Timeouts er indbyggede (typisk 5 sekunder) -- behøver ikke angives
- Alle tidspunkter er MT5-servertid (ikke lokal tid)
- Symbolnavne skelner mellem store og små bogstaver -- brug store bogstaver (f.eks. "EURUSD")
- `get_profit()` returnerer bruttofortjeneste -- fratrækker ikke commission/swap. Brug `get_daily_stats()` for netto
- `get_deals()` returnerer op til 10.000 positioner pr. anmodning -- opdel store datointervaller

---

## Bedste praksis

### Risikostyring

```python
# BRUG ALTID calculate_position_size til risikobaseret handel
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)  # Godt

# Brug ikke faste lot-størrelser -- skalerer ikke med kontostørrelsen
# volume = 0.1  # Dårligt
```

### Validering før handel

```python
# VALIDER ALTID før handel
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    print(f"Kan ikke handle: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
```

### Fejlhåndtering

```python
# TJEK ALTID for fejl
try:
    ticket = await sugar.buy_market("EURUSD", volume=0.1)
    print(f"Succes: #{ticket}")
except RuntimeError as e:
    print(f"Handel mislykkedes: {e}")
```

### Brug pip-baserede metoder

```python
# Foretræk pip-baseret notation (mere intuitivt)
await sugar.buy_market_with_sltp("EURUSD", 0.1, sl_pips=50, tp_pips=100)  # Godt

# I stedet for at beregne priser manuelt (fejlbehæftet)
# ask = await sugar.get_ask("EURUSD")
# sl = ask - 0.00050  # Dårligt -- manuel beregning
```

### Forbindelseshåndtering

```python
# Tjek forbindelse før handel
if not sugar.is_connected():  # is_connected() er synkron (ingen await)
    await sugar.quick_connect("FxPro-MT5 Demo")

# Bekræft med ping
if not await sugar.ping():
    raise RuntimeError("Connection lost")
```

---

## Hurtig start

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def main():
    # 1. Opret instanser
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # 2. Opret forbindelse
    await sugar.quick_connect("FxPro-MT5 Demo")

    # 3. Beregn positionsstørrelse (risikér 2%)
    volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

    # 4. Valider
    can_open, reason = await sugar.can_open_position("EURUSD", volume)
    if not can_open:
        raise RuntimeError(f"Cannot trade: {reason}")

    # 5. Handl med pips
    ticket = await sugar.buy_market_with_sltp(
        "EURUSD", volume,
        sl_pips=50, tp_pips=100
    )
    print(f"Position #{ticket} åbnet")
    print(f"Risiko: 2% | SL: 50 pips | TP: 100 pips | R:R 1:2")
```

---

Start med `buy_market_with_sltp()`, `calculate_position_size()` og `can_open_position()` -- disse tre metoder dækker 80% af handelsbehovene.

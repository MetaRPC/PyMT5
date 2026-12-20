# MT5Sugar - Oversikt

> Høynivåmetoder for automatisering av MetaTrader 5-handel i Python

**MT5Sugar** pakker inn en `MT5Service`-instans (komposisjon, ikke arv) og legger til praktiske metoder for:

- Posisjonsstørrelse ut fra risiko (prosentrisiko, SL/TP i pip)
- Automatisk normalisering av volum og pris
- Masseoperasjoner (lukk alle posisjoner, håndter flere handler)
- Historisk analyse og statistikk
- Validering før handel og marginsjekk
- Sanntidsovervåking av P/L og posisjonssporing
- Forenklet tilkoblingshåndtering

---

## Navigasjon etter kategori

### 🔌 [01] TILKOBLING

**Koble til MT5-terminalen og sjekk tilkoblingsstatus**

| Metode | Beskrivelse | Dokumentasjon |
|--------|-------------|---------------|
| `quick_connect()` | Koble til med klyngenavn (ANBEFALT) | [Dok.](1.%20Connection/quick_connect.md) |
| `is_connected()` | Sjekk om du er tilkoblet MT5 | [Dok.](1.%20Connection/is_connected.md) |
| `ping()` | Verifiser at tilkoblingen er aktiv | [Dok.](1.%20Connection/ping.md) |

---

### 💰 [02] KONTOEGENSKAPER

**Rask tilgang til kontosaldo og marginmål**

| Metode | Beskrivelse | Dokumentasjon |
|--------|-------------|---------------|
| `get_balance()` | Kontosaldo (bare realisert gevinst) | [Dok.](2.%20Account_Properties/get_balance.md) |
| `get_equity()` | Gjeldende egenkapital (saldo + flytende P/L) | [Dok.](2.%20Account_Properties/get_equity.md) |
| `get_margin()` | Margin som er i bruk nå | [Dok.](2.%20Account_Properties/get_margin.md) |
| `get_free_margin()` | Tilgjengelig margin for nye posisjoner | [Dok.](2.%20Account_Properties/get_free_margin.md) |
| `get_margin_level()` | Marginnivå i prosent (egenkapital / margin x 100) | [Dok.](2.%20Account_Properties/get_margin_level.md) |
| `get_floating_profit()` | Samlet flytende gevinst/tap fra alle åpne posisjoner | [Dok.](2.%20Account_Properties/get_floating_profit.md) |
| `get_account_info()` | Fullstendig kontoøyeblikksbilde i ett kall | [Dok.](2.%20Account_Properties/get_account_info.md) |

**Egenskapssyntaks:**

- `balance` -- asynkron egenskap, tilsvarer `get_balance()` | [Dok.](2.%20Account_Properties/balance_property.md)

**Datastrukturer:**

- `AccountInfo` -- login, balance, equity, profit, margin, free_margin, margin_level, leverage, currency, company, trade_allowed, trade_expert, server_name, server_time

---

### 💹 [03] PRISER OG KURSER

**Arbeid med gjeldende markedspriser**

| Metode | Beskrivelse | Dokumentasjon |
|--------|-------------|---------------|
| `get_bid()` | Gjeldende BID-pris for symbolet | [Dok.](3.%20Prices_Quotes/get_bid.md) |
| `get_ask()` | Gjeldende ASK-pris for symbolet | [Dok.](3.%20Prices_Quotes/get_ask.md) |
| `get_spread()` | Gjeldende spread (ASK - BID) i prisenheter | [Dok.](3.%20Prices_Quotes/get_spread.md) |
| `get_price_info()` | Fullstendig prisøyeblikksbilde (bid, ask, spread, tid) | [Dok.](3.%20Prices_Quotes/get_price_info.md) |
| `wait_for_price()` | Vent på gyldig pris med tidsavbrudd | [Dok.](3.%20Prices_Quotes/wait_for_price.md) |

**Datastrukturer:**

- `PriceInfo` -- symbol, bid, ask, spread, time

---

### 📦 [04] ENKEL HANDEL

**Legg inn markedsordre og ventende ordre uten SL/TP**

#### Markedsordre

| Metode | Beskrivelse | Dokumentasjon |
|--------|-------------|---------------|
| `buy_market()` | BUY til gjeldende ASK-pris | [Dok.](4.%20Simple_Trading/buy_market.md) |
| `sell_market()` | SELL til gjeldende BID-pris | [Dok.](4.%20Simple_Trading/sell_market.md) |

#### Ventende ordre

| Metode | Beskrivelse | Dokumentasjon |
|--------|-------------|---------------|
| `buy_limit()` | Buy Limit -- kjøp under gjeldende pris | [Dok.](4.%20Simple_Trading/buy_limit.md) |
| `sell_limit()` | Sell Limit -- selg over gjeldende pris | [Dok.](4.%20Simple_Trading/sell_limit.md) |
| `buy_stop()` | Buy Stop -- kjøp over gjeldende pris (utbrudd) | [Dok.](4.%20Simple_Trading/buy_stop.md) |
| `sell_stop()` | Sell Stop -- selg under gjeldende pris (nedbrudd) | [Dok.](4.%20Simple_Trading/sell_stop.md) |

---

### 🎯 [05] HANDEL MED SL/TP

**Legg inn ordre med Stop Loss og Take Profit i ett kall**

Støtter både absolutte prisverdier og pip-notasjon via parametrene `sl_pips` / `tp_pips`.

#### Markedsordre med SL/TP

| Metode | Beskrivelse | Dokumentasjon |
|--------|-------------|---------------|
| `buy_market_with_sltp()` | BUY med SL/TP (priser eller pip) | [Dok.](5.%20Trading_With_SLTP/buy_market_with_sltp.md) |
| `sell_market_with_sltp()` | SELL med SL/TP (priser eller pip) | [Dok.](5.%20Trading_With_SLTP/sell_market_with_sltp.md) |

#### Ventende ordre med SL/TP

| Metode | Beskrivelse | Dokumentasjon |
|--------|-------------|---------------|
| `buy_limit_with_sltp()` | Buy Limit med SL/TP | [Dok.](5.%20Trading_With_SLTP/buy_limit_with_sltp.md) |
| `sell_limit_with_sltp()` | Sell Limit med SL/TP | [Dok.](5.%20Trading_With_SLTP/sell_limit_with_sltp.md) |

**Eksempel:**
```python
# BUY EURUSD: 50 pip SL, 100 pip TP (1:2 R:R)
ticket = await sugar.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)
```

---

### ⚙️ [06] POSISJONSHÅNDTERING

**Endre og lukk eksisterende posisjoner**

| Metode | Beskrivelse | Dokumentasjon |
|--------|-------------|---------------|
| `close_position()` | Lukk hele posisjonen etter ticket | [Dok.](6.%20Position_Management/close_position.md) |
| `close_position_partial()` | Delvis lukking med angitt volum | [Dok.](6.%20Position_Management/close_position_partial.md) |
| `close_all_positions()` | Lukk alle åpne posisjoner (valgfritt etter symbol) | [Dok.](6.%20Position_Management/close_all_positions.md) |
| `modify_position_sltp()` | Endre SL og/eller TP (send None for å beholde) | [Dok.](6.%20Position_Management/modify_position_sltp.md) |
| `modify_position_sl()` | Endre bare Stop Loss | [Dok.](6.%20Position_Management/modify_position_sl.md) |
| `modify_position_tp()` | Endre bare Take Profit | [Dok.](6.%20Position_Management/modify_position_tp.md) |

---

### 📋 [07] POSISJONSINFORMASJON

**Spør etter og analyser åpne posisjoner**

| Metode | Beskrivelse | Dokumentasjon |
|--------|-------------|---------------|
| `get_open_positions()` | Hent alle åpne posisjoner | [Dok.](7.%20Position_Information/get_open_positions.md) |
| `get_position_by_ticket()` | Hent bestemt posisjon etter ticket (None hvis den ikke finnes) | [Dok.](7.%20Position_Information/get_position_by_ticket.md) |
| `get_positions_by_symbol()` | Hent alle posisjoner for et bestemt symbol | [Dok.](7.%20Position_Information/get_positions_by_symbol.md) |
| `has_open_position()` | Sjekk om det finnes posisjoner (valgfritt etter symbol) | [Dok.](7.%20Position_Information/has_open_position.md) |
| `count_open_positions()` | Totalt antall åpne posisjoner | [Dok.](7.%20Position_Information/count_open_positions.md) |
| `get_total_profit()` | Samlet flytende P/L på tvers av alle posisjoner | [Dok.](7.%20Position_Information/get_total_profit.md) |
| `get_profit_by_symbol()` | Flytende P/L for et bestemt symbol | [Dok.](7.%20Position_Information/get_profit_by_symbol.md) |

**Datastrukturer:**

- `PositionInfo` -- ticket, symbol, volume, type, profit, sl, tp, open_price, open_time

---

### 📊 [08] HISTORIKK OG STATISTIKK

**Hent handelshistorikk og resultatanalyse**

| Metode | Beskrivelse | Dokumentasjon |
|--------|-------------|---------------|
| `get_deals()` | Lukkede posisjoner for angitt periode | [Dok.](8.%20History_Statistics/get_deals.md) |
| `get_profit()` | Samlet realisert P/L for angitt periode | [Dok.](8.%20History_Statistics/get_profit.md) |
| `get_daily_stats()` | Fullstendig dagsstatistikk | [Dok.](8.%20History_Statistics/get_daily_stats.md) |

**Praktiske innpakninger for `get_deals()`:**

- `get_deals_today()` -- Period.TODAY
- `get_deals_yesterday()` -- Period.YESTERDAY
- `get_deals_this_week()` -- Period.THIS_WEEK (mandag til nå)
- `get_deals_this_month()` -- Period.THIS_MONTH
- `get_deals_date_range(from_date, to_date)` -- Period.CUSTOM

**Praktiske innpakninger for `get_profit()`:**

- `get_profit_today()` -- Period.TODAY
- `get_profit_this_week()` -- Period.THIS_WEEK
- `get_profit_this_month()` -- Period.THIS_MONTH

**Datastrukturer:**

- `DailyStats` -- date, deals_count, profit, commission, swap, volume

---

### 🏷️ [09] SYMBOLINFORMASJON

**Symbolegenskaper og handelsvilkår**

| Metode | Beskrivelse | Dokumentasjon |
|--------|-------------|---------------|
| `get_symbol_info()` | Fullstendige symbolparametere i ett kall | [Dok.](9.%20Symbol_Information/get_symbol_info.md) |
| `get_all_symbols()` | Liste over alle tilgjengelige symboler hos broker | [Dok.](9.%20Symbol_Information/get_all_symbols.md) |
| `is_symbol_available()` | Sjekk om symbolet finnes og er tilgjengelig | [Dok.](9.%20Symbol_Information/is_symbol_available.md) |
| `get_min_stop_level()` | Minste SL/TP-avstand i punkter | [Dok.](9.%20Symbol_Information/get_min_stop_level.md) |
| `get_symbol_digits()` | Desimalpresisjon for symbolprisen | [Dok.](9.%20Symbol_Information/get_symbol_digits.md) |

**Datastrukturer:**

- `SymbolInfo` -- name, bid, ask, spread, digits, point, volume_min, volume_max, volume_step, contract_size

---

### 🛡️ [10] RISIKOSTYRING

**Posisjonsstørrelse, marginberegninger og validering før handel**

| Metode | Beskrivelse | Dokumentasjon |
|--------|-------------|---------------|
| `calculate_position_size()` | Beregn lot-størrelse automatisk ut fra risikoprosent | [Dok.](10.%20Risk_Management/calculate_position_size.md) |
| `calculate_required_margin()` | Margin som trengs for en bestemt posisjon | [Dok.](10.%20Risk_Management/calculate_required_margin.md) |
| `can_open_position()` | Full validering før handel via MT5 order_check | [Dok.](10.%20Risk_Management/can_open_position.md) |
| `get_max_lot_size()` | Største volum som kan handles for symbolet | [Dok.](10.%20Risk_Management/get_max_lot_size.md) |

**Eksempel:**
```python
# Beregn lot-størrelse automatisk for å risikere 2 % med 50 pip SL
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

## Vanlige brukstilfeller

### 1. Enkel markedsordre
```python
ticket = await sugar.buy_market("EURUSD", volume=0.10)
print(f"Posisjon åpnet: #{ticket}")
```

### 2. Markedsordre med SL/TP i pip
```python
ticket = await sugar.buy_market_with_sltp(
    "EURUSD", volume=0.10,
    sl_pips=50, tp_pips=100
)
print(f"BUY #{ticket} åpnet (1:2 R:R)")
```

### 3. Posisjonsstørrelse ut fra risiko
```python
symbol = "EURUSD"
risk_percent = 2.0      # Risiker 2 % av saldo
sl_pips = 50            # 50 pip stop loss

# Beregn lot-størrelse automatisk
volume = await sugar.calculate_position_size(symbol, risk_percent, sl_pips)

# Valider før handel
can_open, reason = await sugar.can_open_position(symbol, volume)
if not can_open:
    print(f"Kan ikke handle: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp(symbol, volume, sl_pips=50, tp_pips=100)
    print(f"Posisjon #{ticket} åpnet (risikerer {risk_percent}%)")
```

### 4. Fullstendig handelsflyt
```python
# Steg 1: Koble til
await sugar.quick_connect("FxPro-MT5 Demo")

# Steg 2: Sjekk symbol
if not await sugar.is_symbol_available("EURUSD"):
    raise ValueError("Symbolet er ikke tilgjengelig")

# Steg 3: Beregn posisjonsstørrelse (risiko 2 %)
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Steg 4: Valider
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    raise RuntimeError(f"Kan ikke handle: {reason}")

# Steg 5: Handle
ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
print(f"Posisjon #{ticket} åpnet")
```

### 5. Overvåk posisjoner og lukk ved nedgang
```python
total_profit = await sugar.get_total_profit()
print(f"Flytende P/L: ${total_profit:.2f}")

if total_profit < -500:
    print("Nedgang $500 -- lukker alle posisjoner")
    closed_count = await sugar.close_all_positions()
    print(f"Lukket {closed_count} posisjoner")
```

### 6. Daglig resultatrapport
```python
info = await sugar.get_account_info()
print(f"Konto: #{info.login}, Saldo: ${info.balance:.2f}, Egenkapital: ${info.equity:.2f}")

stats = await sugar.get_daily_stats()
print(f"I dag -- Handler: {stats.deals_count}, Gevinst: ${stats.profit:.2f}")
```

### 7. Analyse per symbol
```python
symbol = "EURUSD"

has_pos = await sugar.has_open_position(symbol)
print(f"{symbol} har åpen posisjon: {has_pos}")

if has_pos:
    profit = await sugar.get_profit_by_symbol(symbol)
    print(f"{symbol} flytende P/L: ${profit:.2f}")

    if profit < -100:
        closed = await sugar.close_all_positions(symbol)
        print(f"Lukket {closed} posisjoner for {symbol}")
```

### 8. Ventende ordre med validering
```python
symbol = "EURUSD"
volume = 0.1
limit_price = 1.08500

# Hent gjeldende pris
price_info = await sugar.get_price_info(symbol)
print(f"Gjeldende bid: {price_info.bid}, ask: {price_info.ask}")

# Valider margin
margin_needed = await sugar.calculate_required_margin(symbol, volume)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    raise RuntimeError("Utilstrekkelig margin")

# Legg inn Buy Limit under gjeldende pris
if limit_price < price_info.ask:
    ticket = await sugar.buy_limit_with_sltp(
        symbol, volume, price=limit_price,
        sl=1.08000, tp=1.09000
    )
    print(f"Buy Limit lagt inn: #{ticket}")
```

### 9. Ukentlig resultatoppfølging
```python
deals = await sugar.get_deals_this_week()
print(f"Handler denne uken: {len(deals)}")

if deals:
    total_profit = sum(d.profit for d in deals)
    winners = sum(1 for d in deals if d.profit > 0)
    win_rate = (winners / len(deals)) * 100

    print(f"Treffrate: {win_rate:.1f}%")
    print(f"Samlet gevinst: ${total_profit:.2f}")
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

    print(f"{symbol}: {count} posisjoner, P/L: ${profit:.2f}")

print(f"\nSamlet flytende P/L: ${total_floating:.2f}")
```

---

## Relatert dokumentasjon

- **MT5Account** -- Lavnivå gRPC/Proto-metoder | [MT5Account-oversikt](../MT5Account/MT5Account.Master.Overview.md)
- **MT5Service** -- Mellomnivå tjenestelag | [MT5Service-oversikt](../MT5Service/MT5Service.Overview.md)
- **MT5Sugar** (dette dokumentet) -- Høynivå praktiske metoder

---

## Arkitektur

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

**Sammenligning av lag:**

| Funksjon | MT5Account | MT5Service | MT5Sugar |
|---------|------------|------------|----------|
| Kompleksitet | Lavnivå Proto | Mellomnivå typet | Høynivå praktisk |
| Læringskurve | Bratt | Moderat | Mild |
| Omfang | Høyt | Middels | Lavt |
| Risikostyring | Manuell | Manuell | Innebygd |
| Posisjonsstørrelse | Manuell | Manuell | Automatisk |
| SL/TP | Bare priser | Bare priser | Pip eller priser |
| Brukstilfelle | Egne innpakninger | Standardapper | Handelsroboter |

---

## Konvensjoner

- Alle metoder er asynkrone -- bruk alltid `await`
- Priser er alltid absolutte (f.eks. 1.08500), ikke relative
- Volum er alltid i lot (f.eks. 0.1), ikke valutaenheter
- **Punkter** -- minste prisøkning (for 5 siffer: 0.00001)
- **Pip** -- standard handelsenhet (for 5 siffer: 1 pip = 10 punkter = 0.0001)
- Parametrene `sl_pips` / `tp_pips` tar pip
- `get_min_stop_level()` returnerer punkter (ikke pip)
- Tidsavbrudd er innebygd (vanligvis 5 sekunder) -- du trenger ikke angi dem
- Alle tider er MT5-servertid (ikke lokal tid)
- Symbolnavn skiller mellom store og små bokstaver -- bruk store bokstaver (f.eks. "EURUSD")
- `get_profit()` returnerer brutto gevinst -- trekker ikke fra provisjon/swap. Bruk `get_daily_stats()` for netto
- `get_deals()` returnerer opptil 10 000 posisjoner per forespørsel -- del opp store datointervaller

---

## Beste praksis

### Risikostyring

```python
# Bruk ALLTID calculate_position_size for risikobasert handel
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)  # Bra

# Ikke bruk faste lot-størrelser -- de skalerer ikke med kontostørrelsen
# volume = 0.1  # Dårlig
```

### Validering før handel

```python
# Valider ALLTID før handel
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    print(f"Kan ikke handle: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
```

### Feilhåndtering

```python
# Sjekk ALLTID feil
try:
    ticket = await sugar.buy_market("EURUSD", volume=0.1)
    print(f"Suksess: #{ticket}")
except RuntimeError as e:
    print(f"Handelen feilet: {e}")
```

### Bruk pip-baserte metoder

```python
# Foretrekk pip-notasjon (mer intuitivt)
await sugar.buy_market_with_sltp("EURUSD", 0.1, sl_pips=50, tp_pips=100)  # Bra

# I stedet for å beregne priser manuelt (lett å gjøre feil)
# ask = await sugar.get_ask("EURUSD")
# sl = ask - 0.00050  # Dårlig -- manuell beregning
```

### Tilkoblingshåndtering

```python
# Sjekk tilkoblingen før handel
if not sugar.is_connected():  # is_connected() er synkron (uten await)
    await sugar.quick_connect("FxPro-MT5 Demo")

# Verifiser med ping
if not await sugar.ping():
    raise RuntimeError("Tilkoblingen er tapt")
```

---

## Hurtigstart

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def main():
    # 1. Opprett instanser
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # 2. Koble til
    await sugar.quick_connect("FxPro-MT5 Demo")

    # 3. Beregn posisjonsstørrelse (risiko 2 %)
    volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

    # 4. Valider
    can_open, reason = await sugar.can_open_position("EURUSD", volume)
    if not can_open:
        raise RuntimeError(f"Kan ikke handle: {reason}")

    # 5. Handle med pip
    ticket = await sugar.buy_market_with_sltp(
        "EURUSD", volume,
        sl_pips=50, tp_pips=100
    )
    print(f"Posisjon #{ticket} åpnet")
    print(f"Risiko: 2% | SL: 50 pip | TP: 100 pip | R:R 1:2")
```

---

Start med `buy_market_with_sltp()`, `calculate_position_size()` og `can_open_position()` -- disse tre metodene dekker 80 % av handelsbehovene.

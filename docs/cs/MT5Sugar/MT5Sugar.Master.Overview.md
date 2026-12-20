# MT5Sugar - Hlavní přehled

> Vysokoúrovňové pomocné metody pro automatizaci obchodování na MetaTraderu 5 v Pythonu

**MT5Sugar** obaluje instanci `MT5Service` (kompozice, nikoli dědičnost) a přidává pohodlné metody pro:

- Dimenzování pozice podle rizika (procentní riziko, SL/TP v pipech)
- Automatickou normalizaci objemu a ceny
- Hromadné operace (uzavření všech pozic, správa více obchodů)
- Historickou analýzu a statistiky
- Předobchodní validaci a kontrolu marže
- Sledování P/L a pozic v reálném čase
- Zjednodušenou správu připojení

---

## Navigace podle kategorie

### 🔌 [01] PŘIPOJENÍ

**Připojení k terminálu MT5 a kontrola stavu připojení**

| Metoda | Popis | Dokumentace |
|--------|-------------|---------------|
| `quick_connect()` | Připojení pomocí názvu clusteru (DOPORUČENO) | [Docs](1.%20Connection/quick_connect.md) |
| `is_connected()` | Zjištění, zda je spojení s MT5 navázáno | [Docs](1.%20Connection/is_connected.md) |
| `ping()` | Ověření, že spojení je živé | [Docs](1.%20Connection/ping.md) |

---

### 💰 [02] VLASTNOSTI ÚČTU

**Rychlý přístup k zůstatku účtu a metrikám marže**

| Metoda | Popis | Dokumentace |
|--------|-------------|---------------|
| `get_balance()` | Zůstatek účtu (pouze realizovaný zisk) | [Docs](2.%20Account_Properties/get_balance.md) |
| `get_equity()` | Aktuální vlastní kapitál (zůstatek + plovoucí P/L) | [Docs](2.%20Account_Properties/get_equity.md) |
| `get_margin()` | Aktuálně využitá marže | [Docs](2.%20Account_Properties/get_margin.md) |
| `get_free_margin()` | Volná marže pro nové pozice | [Docs](2.%20Account_Properties/get_free_margin.md) |
| `get_margin_level()` | Úroveň marže v procentech (vlastní kapitál / marže × 100) | [Docs](2.%20Account_Properties/get_margin_level.md) |
| `get_floating_profit()` | Celkový plovoucí zisk/ztráta ze všech otevřených pozic | [Docs](2.%20Account_Properties/get_floating_profit.md) |
| `get_account_info()` | Kompletní snímek účtu jedním voláním | [Docs](2.%20Account_Properties/get_account_info.md) |

**Syntaxe vlastnosti:**

- `balance` -- async vlastnost, ekvivalent `get_balance()` | [Docs](2.%20Account_Properties/balance_property.md)

**Datové struktury:**

- `AccountInfo` -- login, balance, equity, profit, margin, free_margin, margin_level, leverage, currency, company, trade_allowed, trade_expert, server_name, server_time

---

### 💹 [03] CENY A KOTACE

**Práce s aktuálními tržními cenami**

| Metoda | Popis | Dokumentace |
|--------|-------------|---------------|
| `get_bid()` | Aktuální cena BID pro symbol | [Docs](3.%20Prices_Quotes/get_bid.md) |
| `get_ask()` | Aktuální cena ASK pro symbol | [Docs](3.%20Prices_Quotes/get_ask.md) |
| `get_spread()` | Aktuální spread (ASK - BID) v cenových jednotkách | [Docs](3.%20Prices_Quotes/get_spread.md) |
| `get_price_info()` | Kompletní snímek ceny (bid, ask, spread, čas) | [Docs](3.%20Prices_Quotes/get_price_info.md) |
| `wait_for_price()` | Čekání na platnou cenu s timeoutem | [Docs](3.%20Prices_Quotes/wait_for_price.md) |

**Datové struktury:**

- `PriceInfo` -- symbol, bid, ask, spread, time

---

### 📦 [04] JEDNODUCHÉ OBCHODOVÁNÍ

**Zadávání tržních a čekajících pokynů bez SL/TP**

#### Tržní pokyny

| Metoda | Popis | Dokumentace |
|--------|-------------|---------------|
| `buy_market()` | BUY za aktuální cenu ASK | [Docs](4.%20Simple_Trading/buy_market.md) |
| `sell_market()` | SELL za aktuální cenu BID | [Docs](4.%20Simple_Trading/sell_market.md) |

#### Čekající pokyny

| Metoda | Popis | Dokumentace |
|--------|-------------|---------------|
| `buy_limit()` | Buy Limit -- nákup pod aktuální cenou | [Docs](4.%20Simple_Trading/buy_limit.md) |
| `sell_limit()` | Sell Limit -- prodej nad aktuální cenou | [Docs](4.%20Simple_Trading/sell_limit.md) |
| `buy_stop()` | Buy Stop -- nákup nad aktuální cenou (breakout) | [Docs](4.%20Simple_Trading/buy_stop.md) |
| `sell_stop()` | Sell Stop -- prodej pod aktuální cenou (breakdown) | [Docs](4.%20Simple_Trading/sell_stop.md) |

---

### 🎯 [05] OBCHODOVÁNÍ SE SL/TP

**Zadávání pokynů se Stop Loss a Take Profit jedním voláním**

Podporuje jak absolutní cenové hodnoty, tak zápis v pipech přes parametry `sl_pips` / `tp_pips`.

#### Tržní pokyny se SL/TP

| Metoda | Popis | Dokumentace |
|--------|-------------|---------------|
| `buy_market_with_sltp()` | BUY se SL/TP (ceny nebo pipy) | [Docs](5.%20Trading_With_SLTP/buy_market_with_sltp.md) |
| `sell_market_with_sltp()` | SELL se SL/TP (ceny nebo pipy) | [Docs](5.%20Trading_With_SLTP/sell_market_with_sltp.md) |

#### Čekající pokyny se SL/TP

| Metoda | Popis | Dokumentace |
|--------|-------------|---------------|
| `buy_limit_with_sltp()` | Buy Limit se SL/TP | [Docs](5.%20Trading_With_SLTP/buy_limit_with_sltp.md) |
| `sell_limit_with_sltp()` | Sell Limit se SL/TP | [Docs](5.%20Trading_With_SLTP/sell_limit_with_sltp.md) |

**Příklad:**
```python
# BUY EURUSD: SL 50 pipů, TP 100 pipů (R:R 1:2)
ticket = await sugar.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)
```

---

### ⚙️ [06] SPRÁVA POZIC

**Úprava a uzavírání existujících pozic**

| Metoda | Popis | Dokumentace |
|--------|-------------|---------------|
| `close_position()` | Uzavření celé pozice podle ticketu | [Docs](6.%20Position_Management/close_position.md) |
| `close_position_partial()` | Částečné uzavření se zadaným objemem | [Docs](6.%20Position_Management/close_position_partial.md) |
| `close_all_positions()` | Uzavření všech otevřených pozic (volitelně podle symbolu) | [Docs](6.%20Position_Management/close_all_positions.md) |
| `modify_position_sltp()` | Úprava SL a/nebo TP (předáním None se hodnota zachová) | [Docs](6.%20Position_Management/modify_position_sltp.md) |
| `modify_position_sl()` | Úprava pouze Stop Loss | [Docs](6.%20Position_Management/modify_position_sl.md) |
| `modify_position_tp()` | Úprava pouze Take Profit | [Docs](6.%20Position_Management/modify_position_tp.md) |

---

### 📋 [07] INFORMACE O POZICÍCH

**Dotazování a analýza otevřených pozic**

| Metoda | Popis | Dokumentace |
|--------|-------------|---------------|
| `get_open_positions()` | Získání všech otevřených pozic | [Docs](7.%20Position_Information/get_open_positions.md) |
| `get_position_by_ticket()` | Získání konkrétní pozice podle ticketu (None, pokud nenalezena) | [Docs](7.%20Position_Information/get_position_by_ticket.md) |
| `get_positions_by_symbol()` | Získání všech pozic pro konkrétní symbol | [Docs](7.%20Position_Information/get_positions_by_symbol.md) |
| `has_open_position()` | Zjištění, zda existují pozice (volitelně podle symbolu) | [Docs](7.%20Position_Information/has_open_position.md) |
| `count_open_positions()` | Celkový počet otevřených pozic | [Docs](7.%20Position_Information/count_open_positions.md) |
| `get_total_profit()` | Celkové plovoucí P/L napříč všemi pozicemi | [Docs](7.%20Position_Information/get_total_profit.md) |
| `get_profit_by_symbol()` | Plovoucí P/L pro konkrétní symbol | [Docs](7.%20Position_Information/get_profit_by_symbol.md) |

**Datové struktury:**

- `PositionInfo` -- ticket, symbol, volume, type, profit, sl, tp, open_price, open_time

---

### 📊 [08] HISTORIE A STATISTIKY

**Načítání historie obchodování a analytiky výkonnosti**

| Metoda | Popis | Dokumentace |
|--------|-------------|---------------|
| `get_deals()` | Uzavřené pozice za zadané období | [Docs](8.%20History_Statistics/get_deals.md) |
| `get_profit()` | Celkové realizované P/L za zadané období | [Docs](8.%20History_Statistics/get_profit.md) |
| `get_daily_stats()` | Komplexní denní statistiky | [Docs](8.%20History_Statistics/get_daily_stats.md) |

**Pohodlné wrappery pro `get_deals()`:**

- `get_deals_today()` -- Period.TODAY
- `get_deals_yesterday()` -- Period.YESTERDAY
- `get_deals_this_week()` -- Period.THIS_WEEK (od pondělí do teď)
- `get_deals_this_month()` -- Period.THIS_MONTH
- `get_deals_date_range(from_date, to_date)` -- Period.CUSTOM

**Pohodlné wrappery pro `get_profit()`:**

- `get_profit_today()` -- Period.TODAY
- `get_profit_this_week()` -- Period.THIS_WEEK
- `get_profit_this_month()` -- Period.THIS_MONTH

**Datové struktury:**

- `DailyStats` -- date, deals_count, profit, commission, swap, volume

---

### 🏷️ [09] INFORMACE O SYMBOLU

**Vlastnosti symbolu a obchodní podmínky**

| Metoda | Popis | Dokumentace |
|--------|-------------|---------------|
| `get_symbol_info()` | Kompletní parametry symbolu jedním voláním | [Docs](9.%20Symbol_Information/get_symbol_info.md) |
| `get_all_symbols()` | Seznam všech dostupných symbolů u brokera | [Docs](9.%20Symbol_Information/get_all_symbols.md) |
| `is_symbol_available()` | Zjištění, zda symbol existuje a je dostupný | [Docs](9.%20Symbol_Information/is_symbol_available.md) |
| `get_min_stop_level()` | Minimální vzdálenost SL/TP v points | [Docs](9.%20Symbol_Information/get_min_stop_level.md) |
| `get_symbol_digits()` | Desetinná přesnost ceny symbolu | [Docs](9.%20Symbol_Information/get_symbol_digits.md) |

**Datové struktury:**

- `SymbolInfo` -- name, bid, ask, spread, digits, point, volume_min, volume_max, volume_step, contract_size

---

### 🛡️ [10] ŘÍZENÍ RIZIKA

**Dimenzování pozice, výpočty marže a předobchodní validace**

| Metoda | Popis | Dokumentace |
|--------|-------------|---------------|
| `calculate_position_size()` | Automatický výpočet velikosti lotu podle procentního rizika | [Docs](10.%20Risk_Management/calculate_position_size.md) |
| `calculate_required_margin()` | Marže potřebná pro konkrétní pozici | [Docs](10.%20Risk_Management/calculate_required_margin.md) |
| `can_open_position()` | Plná předobchodní validace přes MT5 order_check | [Docs](10.%20Risk_Management/can_open_position.md) |
| `get_max_lot_size()` | Maximální obchodovatelný objem pro symbol | [Docs](10.%20Risk_Management/get_max_lot_size.md) |

**Příklad:**
```python
# Automatický výpočet velikosti lotu pro riziko 2 % s SL 50 pipů
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

## Běžné případy použití

### 1. Jednoduchý tržní pokyn
```python
ticket = await sugar.buy_market("EURUSD", volume=0.10)
print(f"Pozice otevřena: #{ticket}")
```

### 2. Tržní pokyn se SL/TP v pipech
```python
ticket = await sugar.buy_market_with_sltp(
    "EURUSD", volume=0.10,
    sl_pips=50, tp_pips=100
)
print(f"BUY #{ticket} otevřen (R:R 1:2)")
```

### 3. Dimenzování pozice podle rizika
```python
symbol = "EURUSD"
risk_percent = 2.0      # Riziko 2 % ze zůstatku
sl_pips = 50            # stop loss 50 pipů

# Automatický výpočet velikosti lotu
volume = await sugar.calculate_position_size(symbol, risk_percent, sl_pips)

# Validace před obchodováním
can_open, reason = await sugar.can_open_position(symbol, volume)
if not can_open:
    print(f"Nelze obchodovat: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp(symbol, volume, sl_pips=50, tp_pips=100)
    print(f"Pozice #{ticket} otevřena (riziko {risk_percent} %)")
```

### 4. Kompletní obchodní workflow
```python
# Krok 1: Připojení
await sugar.quick_connect("FxPro-MT5 Demo")

# Krok 2: Kontrola symbolu
if not await sugar.is_symbol_available("EURUSD"):
    raise ValueError("Symbol není dostupný")

# Krok 3: Výpočet velikosti pozice (riziko 2 %)
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Krok 4: Validace
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    raise RuntimeError(f"Nelze obchodovat: {reason}")

# Krok 5: Obchod
ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
print(f"Pozice #{ticket} otevřena")
```

### 5. Sledování pozic a uzavření při poklesu
```python
total_profit = await sugar.get_total_profit()
print(f"Plovoucí P/L: ${total_profit:.2f}")

if total_profit < -500:
    print("Pokles $500 -- uzavírám všechny pozice")
    closed_count = await sugar.close_all_positions()
    print(f"Uzavřeno {closed_count} pozic")
```

### 6. Denní report výkonnosti
```python
info = await sugar.get_account_info()
print(f"Účet: #{info.login}, Zůstatek: ${info.balance:.2f}, Vlastní kapitál: ${info.equity:.2f}")

stats = await sugar.get_daily_stats()
print(f"Dnes -- Obchody: {stats.deals_count}, Zisk: ${stats.profit:.2f}")
```

### 7. Analýza konkrétního symbolu
```python
symbol = "EURUSD"

has_pos = await sugar.has_open_position(symbol)
print(f"{symbol} má otevřenou pozici: {has_pos}")

if has_pos:
    profit = await sugar.get_profit_by_symbol(symbol)
    print(f"{symbol} plovoucí P/L: ${profit:.2f}")

    if profit < -100:
        closed = await sugar.close_all_positions(symbol)
        print(f"Uzavřeno {closed} pozic pro {symbol}")
```

### 8. Čekající pokyn s validací
```python
symbol = "EURUSD"
volume = 0.1
limit_price = 1.08500

# Získání aktuální ceny
price_info = await sugar.get_price_info(symbol)
print(f"Aktuální bid: {price_info.bid}, ask: {price_info.ask}")

# Validace marže
margin_needed = await sugar.calculate_required_margin(symbol, volume)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    raise RuntimeError("Nedostatečná marže")

# Zadání Buy Limit pod aktuální cenou
if limit_price < price_info.ask:
    ticket = await sugar.buy_limit_with_sltp(
        symbol, volume, price=limit_price,
        sl=1.08000, tp=1.09000
    )
    print(f"Buy Limit zadán: #{ticket}")
```

### 9. Týdenní sledování výkonnosti
```python
deals = await sugar.get_deals_this_week()
print(f"Obchody tento týden: {len(deals)}")

if deals:
    total_profit = sum(d.profit for d in deals)
    winners = sum(1 for d in deals if d.profit > 0)
    win_rate = (winners / len(deals)) * 100

    print(f"Úspěšnost: {win_rate:.1f}%")
    print(f"Celkový zisk: ${total_profit:.2f}")
```

### 10. Portfolio s více symboly
```python
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

print("STAV PORTFOLIA")
print("=" * 40)

total_floating = 0.0

for symbol in symbols:
    positions = await sugar.get_positions_by_symbol(symbol)
    count = len(positions)
    profit = 0.0

    if count > 0:
        profit = await sugar.get_profit_by_symbol(symbol)
        total_floating += profit

    print(f"{symbol}: {count} pozic, P/L: ${profit:.2f}")

print(f"\nCelkové plovoucí P/L: ${total_floating:.2f}")
```

---

## Související dokumentace

- **MT5Account** -- Nízkoúrovňové metody gRPC/Proto | [Přehled MT5Account](../MT5Account/MT5Account.Master.Overview.md)
- **MT5Service** -- Střední servisní vrstva | [Přehled MT5Service](../MT5Service/MT5Service.Overview.md)
- **MT5Sugar** (tento dokument) -- Vysokoúrovňové pomocné metody

---

## Architektura

```
MT5Sugar (vysoká úroveň)  <-- Jste zde
    |  Zjednodušené obchodování, řízení rizika, analytika
    v
MT5Service (střední úroveň)
    |  Převod typů, správa timeoutů
    v
MT5Account (nízká úroveň)
    |  Přímá volání gRPC/Protobuf
    v
Terminál MetaTrader 5
```

**Porovnání vrstev:**

| Vlastnost | MT5Account | MT5Service | MT5Sugar |
|---------|------------|------------|----------|
| Složitost | Nízkoúrovňové Proto | Středně typované | Vysokoúrovňové pohodlí |
| Křivka učení | Strmá | Střední | Mírná |
| Upovídanost | Vysoká | Střední | Nízká |
| Řízení rizika | Ruční | Ruční | Vestavěné |
| Dimenzování pozice | Ruční | Ruční | Automatické |
| SL/TP | Pouze ceny | Pouze ceny | Pipy nebo ceny |
| Případ použití | Vlastní wrappery | Standardní aplikace | Obchodní boti |

---

## Konvence

- Všechny metody jsou async -- vždy používejte `await`
- Ceny jsou vždy absolutní (např. 1.08500), nikoli relativní
- Objemy jsou vždy v lots (např. 0.1), nikoli v jednotkách měny
- **Points** -- minimální cenový krok (pro 5místné: 0.00001)
- **Pips** -- standardní traderská jednotka (pro 5místné: 1 pip = 10 points = 0.0001)
- Parametry `sl_pips` / `tp_pips` přijímají pipy
- `get_min_stop_level()` vrací points (ne pipy)
- Timeouty jsou vestavěné (typicky 5 sekund) -- není třeba je zadávat
- Všechny časy jsou serverovým časem MT5 (ne lokálním časem)
- Názvy symbolů rozlišují velikost písmen -- používejte velká písmena (např. "EURUSD")
- `get_profit()` vrací hrubý zisk -- neodečítá commission/swap. Pro čistý zisk použijte `get_daily_stats()`
- `get_deals()` vrací až 10 000 pozic na požadavek -- velká časová rozmezí rozdělte

---

## Osvědčené postupy

### Řízení rizika

```python
# VŽDY používejte calculate_position_size pro obchodování podle rizika
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)  # Dobře

# Nepoužívejte pevné velikosti lotů -- neškálují se podle velikosti účtu
# volume = 0.1  # Špatně
```

### Předobchodní validace

```python
# VŽDY validujte před obchodováním
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    print(f"Nelze obchodovat: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
```

### Ošetření chyb

```python
# VŽDY kontrolujte chyby
try:
    ticket = await sugar.buy_market("EURUSD", volume=0.1)
    print(f"Úspěch: #{ticket}")
except RuntimeError as e:
    print(f"Obchod selhal: {e}")
```

### Používejte metody založené na pipech

```python
# Preferujte zápis v pipech (intuitivnější)
await sugar.buy_market_with_sltp("EURUSD", 0.1, sl_pips=50, tp_pips=100)  # Dobře

# Namísto ručního výpočtu cen (náchylné k chybám)
# ask = await sugar.get_ask("EURUSD")
# sl = ask - 0.00050  # Špatně -- ruční výpočet
```

### Správa připojení

```python
# Zkontrolujte připojení před obchodováním
if not sugar.is_connected():  # is_connected() je synchronní (bez await)
    await sugar.quick_connect("FxPro-MT5 Demo")

# Ověřte pomocí ping
if not await sugar.ping():
    raise RuntimeError("Spojení ztraceno")
```

---

## Rychlý start

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def main():
    # 1. Vytvoření instancí
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # 2. Připojení
    await sugar.quick_connect("FxPro-MT5 Demo")

    # 3. Výpočet velikosti pozice (riziko 2 %)
    volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

    # 4. Validace
    can_open, reason = await sugar.can_open_position("EURUSD", volume)
    if not can_open:
        raise RuntimeError(f"Nelze obchodovat: {reason}")

    # 5. Obchod s pipy
    ticket = await sugar.buy_market_with_sltp(
        "EURUSD", volume,
        sl_pips=50, tp_pips=100
    )
    print(f"Pozice #{ticket} otevřena")
    print(f"Riziko: 2 % | SL: 50 pipů | TP: 100 pipů | R:R 1:2")
```

---

Začněte s `buy_market_with_sltp()`, `calculate_position_size()` a `can_open_position()` -- tyto tři metody pokrývají 80 % obchodních potřeb.

# Slovníček pojmů PyMT5

> Pojmy a koncepty specifické pro tento projekt. Tento slovníček pokrývá architekturu PyMT5, komponenty a terminologii automatizace obchodování používanou napříč celým kódem.

---

## 🏗️ Architektonické pojmy

### Three-Tier Architecture

Základní návrhový vzor PyMT5 se třemi úrovněmi abstrakce:

- **Tier 1 (MT5Account):** Nízkoúrovňová komunikace gRPC s terminálem MT5
- **Tier 2 (MT5Service):** Metody wrapperu s dataclasses a typy Pythonu
- **Tier 3 (MT5Sugar):** Vysokoúrovňové pomocné metody s hotovými vzory

---

### MT5Account

**🔹 Tier 1 - nízkoúrovňové API**

Základní vrstva poskytující přímý přístup k terminálu MT5 přes protokol gRPC.

**Klíčové vlastnosti:**

- Surová volání gRPC na terminál MT5
- Vestavěná odolnost připojení s automatickým opětovným připojením
- Pracuje s objekty protobuf Request/Response
- Plná kontrola, maximální složitost
- **43 asynchronních metod**, pokrývajících všechny operace MT5
- Vrací objekty protobuf Data
- Automatické opětovné připojení s exponenciálním backoffem
- Správa relací se sledováním UUID

**Kdy použít:** Pokročilí uživatelé, kteří potřebují granulární kontrolu, vlastní integrace, stavbu vlastních wrapperů.

**Umístění:** `package/MetaRpcMT5/mt5_account.py` (~1900 řádků) — třída exportovaná z `MetaRpcMT5`

**Dokumentace:** [MT5Account.Master.Overview.md](../MT5Account/MT5Account.Master.Overview.md)


---

### MT5Service
**🔸 Tier 2 - API wrapperů**

Prostřední vrstva poskytující zjednodušené signatury metod bez složitosti proto.

**Klíčové vlastnosti:**

- Vrací čisté typy Pythonu (float, int, str, datetime)
- Automaticky rozbaluje wrappery protobuf .data
- Převádí Timestamp na objekty datetime
- Převod typů (proto na primitiva/dataclasses Pythonu)
- Zjednodušené názvy metod
- Žádná automatická normalizace (přesnost řídíte vy)
- **37 metod** pro běžné scénáře
- Hlavní účel: Architektonická mezivrstva pro MT5Sugar

**Rozdělení hodnoty:**

- ✅ **11 metod s VYSOKOU/VELMI VYSOKOU hodnotou** - Agregují více volání RPC, složité rozbalování protobufu, převody datetime

- ⚪ **25 metod s ŽÁDNOU/NÍZKOU hodnotou** - Přímé předání nebo jednoduchá extrakce jednoho pole

**Kdy použít:** Stavba vlastních strategií, které potřebují více kontroly než Sugar, ale méně složitosti než MT5Account.

**Umístění:** `src/pymt5/mt5_service.py` (1200+ řádků)

**Dokumentace:** [MT5Service.Overview.md](../MT5Service/MT5Service.Overview.md)


---

### MT5Sugar
**🔺 Tier 3 - pohodlné API**

Vysokoúrovňové API pro běžné obchodní operace.

**Klíčové vlastnosti:**

- Vlastnosti pro okamžitý přístup (`await sugar.balance`)
- Podpora context manageru (`async with MT5Sugar(service) as sugar`)
- Enumy místo magických čísel (`Period.TODAY`, `OrderType.BUY`)
- Jednotné metody s chytrými výchozími hodnotami
- Jednořádkové operace
- Type hints všude
- Nejjednodušší API, zvládá okrajové případy
- **Nejlepší výchozí bod** pro 95 % případů použití
- **62 metod + 7 vlastností = 69 celkem**

**Klíčové funkce:**

- `buy_market(symbol, volume)` - jeden řádek pro otevření pozice
- `calculate_position_size(symbol, risk_percent, sl_pips)` - automatický výpočet objemu podle rizika
- `buy_market_with_pips(symbol, volume, sl_pips, tp_pips)` - otevření se SL/TP v pips
- `get_balance()`, `get_equity()` - asynchronní metody pro informace o účtu
- `close_all_positions()` - nouzové uzavření

**Kdy použít:** Rychlý vývoj, prototypování, jednoduché strategie, rychlé skripty.

**Umístění:** `src/pymt5/mt5_sugar.py` (2100+ řádků)

**Dokumentace:** [MT5Sugar Overview](../MT5Sugar/MT5Sugar.Master.Overview.md)


---

## 🧩 Koncepty specifické pro Python

### Async/Await Pattern
Vestavěný model asynchronního programování v Pythonu.

**Všechny metody v PyMT5 jsou asynchronní:**
```python
import asyncio
from MetaRpcMT5 import MT5Account
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # Vytvoření a připojení
    account = MT5Account(user=591129415, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="FxPro-MT5 Demo", base_chart_symbol="EURUSD")

    # U všech asynchronních operací je nutné použít 'await'
    balance = await account.account_info_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )
    positions = await account.positions_total()

    await account.disconnect()

# Spuštění asynchronní funkce
asyncio.run(main())
```

**Proč async?**

- Neblokující I/O pro volání gRPC
- Lepší výkon při více operacích
- Dokáže efektivně zpracovat streamovaná data
- Standardní vzor Pythonu pro síťové operace

**Dokumentace:** [Python asyncio](https://docs.python.org/3/library/asyncio.html)

---

### Dataclasses
Strukturované datové kontejnery Pythonu.

**MT5Service používá dataclasses pro přehledné datové struktury:**
```python
from dataclasses import dataclass
from datetime import datetime

@dataclass
class AccountSummary:
    login: int                                      # Přihlašovací číslo účtu
    balance: float                                  # Zůstatek účtu
    equity: float                                   # Vlastní kapitál (zůstatek + plovoucí P&L)
    user_name: str                                  # Jméno klienta
    leverage: int                                   # Páka účtu (např. 100)
    trade_mode: Any                                 # Režim obchodování (demo/real/contest)
    company_name: str                               # Název brokerské společnosti
    currency: str                                   # Měna vkladu
    server_time: Optional[datetime]                 # Čas serveru
    utc_timezone_shift_minutes: int                 # Posun časového pásma UTC
    credit: float                                   # Úvěrový rámec
    margin: float                                   # Použitá marže
    free_margin: float                              # Volná marže
    margin_level: float                             # Úroveň marže %
    profit: float                                   # Plovoucí P&L

# Použití
summary = await service.get_account_summary()
print(f"Zůstatek: {summary.balance}")  # Čistý přístup k atributu
print(f"Čas: {summary.server_time}")  # Už jako objekt datetime
```

**Výhody:**

- Type hints pro automatické doplňování v IDE
- Čistý přístup k atributům (bez klíčů slovníku)
- Automatické __repr__ a __eq__
- Neměnné s frozen=True

---

### Async Generators
Způsob, jak v Pythonu asynchronně streamovat data.

**Metody streamování vracejí asynchronní generátory:**
```python
# Streamování vrací asynchronní generátor
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    tick = tick_data.symbol_tick
    print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    print(f"Čas: {tick.time}")

    # Lze kdykoli přerušit
    if some_condition:
        break

# Automatické uvolnění při ukončení smyčky
```

**Zásadní pravidla:**

- Pro konzumaci dat použijte `async for`
- Generátor se při přerušení automaticky zastaví
- Není potřeba ruční uvolnění
- Pro streamování v daném rozsahu lze použít `async with`

**Příklad s timeoutem:**
```python
import asyncio

try:
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        await asyncio.wait_for(process_tick(tick), timeout=5.0)
except asyncio.TimeoutError:
    print("Timeout zpracování")
```

---

### ➕ Properties
Vypočítané atributy Pythonu, které vypadají jako jednoduchá pole.

**MT5Sugar používá vlastnosti pro okamžitý přístup:**

```python
# Vlastnosti - nejsou potřeba závorky!
balance = await sugar.balance       # Nikoli sugar.get_balance()
equity = await sugar.equity         # Nikoli sugar.get_equity()
margin = await sugar.margin         # Nikoli sugar.get_margin()
free_margin = await sugar.free_margin
margin_level = await sugar.margin_level
profit = await sugar.profit

# Všechny jsou asynchronní vlastnosti
@property
async def balance(self) -> float:
    return await self.get_balance()
```

**Výhody:**

- Čistší syntaxe
- Vypadá jako přístup k atributu
- Pod kapotou stále asynchronní
- Lepší pro rychlé skripty

---

### Context Managers
Vzor Pythonu pro automatické uvolnění prostředků.

**MT5Sugar podporuje async with:**
```python
# Vytvoření celého zásobníku
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="FxPro-MT5 Demo",
    base_chart_symbol="EURUSD"
)

service = MT5Service(account)

# Použití sugar s context managerem
async with MT5Sugar(service) as sugar:
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

# Uvolnění po dokončení
await account.disconnect()
```

**Proč context managery?**

- Čistší struktura kódu
- Standardní vzor Pythonu
- Používání prostředků v daném rozsahu

**Důležité: nutné ruční uvolnění**

Po dokončení zavolejte `await account.disconnect()`. Uzavře trvalé připojení gRPC (`account.channel`) a uvolní prostředky:

- Uzavře trvalé připojení gRPC
- Uvolní síťové prostředky
- Zabrání únikům připojení
- Zabrání chybám DEADLINE_EXCEEDED při ukončení

Bez `disconnect()` zůstane připojení otevřené a může způsobit úniky prostředků nebo chyby při vypnutí programu.

**Doporučený vzor se správným uvolněním:**

```python
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )

    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Zde pracujte
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

finally:
    await account.disconnect()  # Vždy uvolněte
```

---

## 📦 Technické koncepty

### Auto-Normalization
Automatické přizpůsobení obchodních parametrů požadavkům brokera.

**Co se normalizuje:**

- **Objemy:** Zaokrouhleny na krok objemu brokera (např. 0.01 lot)
- **Ceny:** Zaokrouhleny na tick size/počet desetinných míst symbolu (např. 5 desetinných míst pro EURUSD)
- **Stop Loss / Take Profit:** Přizpůsobeny přesnosti symbolu

**Kde:** Normalizaci provádí samotný terminál MT5 (prospěch mají MT5Service i MT5Sugar)

**Příklad:**
```python
# Předáte: volume=0.0234
# Terminál normalizuje na: volume=0.02 (pokud je krok brokera 0.01)
ticket = await sugar.buy_market("EURUSD", 0.0234)
```

**Ruční normalizace v případě potřeby:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# Získání kroku objemu
volume_step = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP
)

# Zaokrouhlení na krok
volume = 0.0234
normalized_volume = round(volume / volume_step) * volume_step
# Výsledek: 0.02

# Získání počtu míst symbolu pro normalizaci ceny
digits = await service.get_symbol_integer(
    "EURUSD",
    market_info_pb2.SymbolInfoIntegerProperty.SYMBOL_DIGITS
)

# Zaokrouhlení ceny na počet míst
price = 1.09876543
normalized_price = round(price, digits)
# Výsledek: 1.09877 (pro 5místného brokera)
```

---

### Risk-Based Volume Calculation

Výpočet velikosti pozice na základě dolarového rizika namísto pevné velikosti lotu.

**Vzorec:** `volume = risk_amount / (stop_loss_pips * pip_value)`

**Parametry:**

- `risk_amount` - Dolarová částka, kterou jste ochotni riskovat (např. $50)
- `stop_loss_pips` - Vzdálenost k SL v pips (např. 20 pips)
- Výsledek: Velikost lotu, která riskuje přesně $50, pokud se SL spustí

**Metody (MT5Sugar):**

```python
# Výpočet objemu pro dané riziko
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
# 2% riziko s 50pip SL

# Nákup s výpočtem podle rizika
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

**Případ použití:** Konzistentní řízení rizika u všech obchodů.

---

### Points vs Pips
**Point:** Nejmenší pohyb ceny u symbolu (1 tick).

**Pip:** Tradiční jednotka forexu (0.0001 pro většinu párů).

**Vztah:**

- **5místní brokeři:** 1 pip = 10 points (EURUSD: 1.10000 až 1.10010 = 1 pip)
- **3místní brokeři:** 1 pip = 1 point (USDJPY: 110.00 až 110.01 = 1 pip)

**V PyMT5:** Všechna API používají kvůli konzistenci **points**.

**Převod:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# Získání velikosti pointu
point = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)
# point = 0.00001 pro 5místného brokera

# Převod pips na points
pips = 20
points = pips * 10  # Pro 5místné páry
```

**Proč points?** Univerzální napříč všemi instrumenty (forex, kovy, indexy, krypto).

---

### Pip-Based Methods
Pomocné metody, které pro forexové obchodníky pracují s pips místo points.

**Metody (MT5Sugar):**

```python
# Market pokyny se SL/TP v pips
ticket = await sugar.buy_market_with_sltp("EURUSD", 0.01, sl_pips=20, tp_pips=30)
# Nebo použijte alias:
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

ticket = await sugar.sell_market_with_sltp("GBPUSD", 0.01, sl_pips=20, tp_pips=30)
# Nebo použijte alias:
ticket = await sugar.sell_market_with_pips("GBPUSD", 0.01, sl_pips=20, tp_pips=30)

# Čekající pokyny se SL/TP v pips (vyžaduje absolutní cenu)
current_ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=current_ask - 0.0020, sl_pips=15, tp_pips=30)

current_bid = await sugar.get_bid("EURUSD")
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=current_bid + 0.0020, sl_pips=15, tp_pips=30)
```

**Výhody:**

- SL/TP zadané v pips (známé forexovým obchodníkům)
- Automatický převod na ceny
- Méně chyb než při ručních výpočtech

---

### Trailing Stop

Dynamický Stop Loss, který následuje cenu ve směru zisku.

**Jak to funguje:**

1. Pozice se otevře s počátečním SL
2. Když zisk dosáhne prahu (např. +40 pips)
3. SL se posune na breakeven nebo lépe
4. SL pokračuje ve sledování ceny v pevné vzdálenosti
5. Fixuje zisk, jak se cena pohybuje příznivě

**Příklad implementace:**

```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def trailing_stop_logic(sugar, ticket, symbol):
    # Získání pozice pro kontrolu zisku
    position = await sugar.get_position_by_ticket(ticket)
    if not position:
        return

    current_profit = position.profit
    trailing_threshold = 40.0  # dolary
    trailing_distance_pips = 20  # 20 pips

    point = await sugar.service.get_symbol_double(
        symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT
    )
    trailing_distance = trailing_distance_pips * 10 * point  # Pro 5místné

    if current_profit >= trailing_threshold:
        current_price = await sugar.get_bid(symbol)
        new_sl = current_price - trailing_distance

        # SL posouvejte pouze nahoru (pro pozici BUY)
        if new_sl > position.sl:
            await sugar.modify_position_sltp(ticket, sl=new_sl, tp=position.tp)
```

**Případ použití:** Fixace zisku na trendujících trzích.

---

### Hedging
Otevření opačné pozice pro zafixování aktuální úrovně zisku/ztráty.

**Jak to funguje:**

1. Otevřená hlavní pozice (např. BUY EURUSD 0.1 lot)
2. Cena se pohne proti vám (-50 pips)
3. Spuštěn hedge: SELL EURUSD 0.1 lot
4. Čistá pozice = 0 (ztráta zafixována na -50 pips)

**Účel:**

- Zafixovat ztráty místo uzavření na stop-loss
- Chránit pozici během volatility/zpráv
- Počkat na lepší příležitost k ukončení

**Implementace:**
```python
# Hlavní pozice
buy_ticket = await sugar.buy_market("EURUSD", 0.1)

# ... cena se pohne proti vám ...

# Hedge
sell_ticket = await sugar.sell_market("EURUSD", 0.1)
# Čistá pozice = 0, ztráta zafixována
```

**VAROVÁNÍ:** Ne všichni brokeři/regulace hedging umožňují. Brokeři v USA hedging obvykle nepodporují.

---

### Pending Order
Pokyn, který se provede automaticky, jakmile cena dosáhne zadané úrovně.

**Typy:**

- **BUY LIMIT:** Nákup za cenu POD aktuální (očekává se pokles, pak růst)
- **SELL LIMIT:** Prodej za cenu NAD aktuální (očekává se růst, pak pokles)
- **BUY STOP:** Nákup za cenu NAD aktuální (proražení nahoru)
- **SELL STOP:** Prodej za cenu POD aktuální (proražení dolů)

**Metody (MT5Sugar):**

```python
# Buy limit bez SL/TP
ticket = await sugar.buy_limit("EURUSD", 0.01, price=1.09950)

# Buy limit se SL/TP
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.09950, sl=1.09900, tp=1.10050)

# Sell stop bez SL/TP
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)

# Sell stop se SL/TP (není vyhrazená metoda, použijte sell_stop + modify)
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)
await sugar.modify_position_sltp(ticket, sl=1.10000, tp=1.09900)
```

---

## 🔌 Pojmy gRPC a protokolu

### gRPC

Vysoce výkonný framework RPC (Remote Procedure Call) využívající HTTP/2.

**V PyMT5:**

- Vrstva MT5Account posílá požadavky gRPC na terminál MT5
- Terminál provozuje server gRPC (konfigurovaný přes bránu)
- Vzor Request/Response pro všechny operace
- Async/await pro neblokující volání

**Nastavení připojení:**
```python
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="FxPro-MT5 Demo",
    base_chart_symbol="EURUSD"
)
```

**Dokumentace:** [gRPC Python](https://grpc.io/docs/languages/python/)

---

### Protobuf

Protocol Buffers - jazykově neutrální formát serializace dat od Googlu.

**V PyMT5:**

- Všechny metody MT5Account používají protobuf Request/Response
- Generováno ze souborů .proto
- Efektivní binární serializace
- Typově bezpečné struktury zpráv

**Příklad:**

```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# Úroveň MT5Account - interně už rozbaluje odpověď protobuf
balance = await account.account_info_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# Vrací: float (např. 10000.0)
# POZNÁMKA: Metoda před návratem interně extrahuje res.data.requested_value

# Úroveň MT5Service - stejný výsledek, jen jiný název metody
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# Vrací: float (např. 10000.0)
```

**MT5Account i MT5Service vracejí čisté typy Pythonu (float, int, str), nikoli objekty protobuf.**

---

### ℹ️ Return Codes

Návratové kódy protobuf označující úspěch/selhání operace.

**Běžné kódy:**

- **10009** = Úspěch (TRADE_RETCODE_DONE)
- **10008** = Čekající pokyn zadán (TRADE_RETCODE_PLACED)
- **10004** = Requote
- **10006** = Požadavek zamítnut
- **10013** = Neplatný požadavek
- **10014** = Neplatný objem
- **10015** = Neplatná cena
- **10016** = Neplatné stopy
- **10018** = Trh uzavřen
- **10019** = Nedostatek prostředků
- **10031** = Žádné připojení k obchodnímu serveru

**V obchodních operacích vždy kontrolujte returned_code.**

**Příklad:**

```python
result = await account.order_send(request)

if result.returned_code == 10009:  # TRADE_RETCODE_DONE
    print(f"Obchod úspěšný! Ticket: {result.order}")
elif result.returned_code == 10019:
    print("Nedostatek prostředků")
else:
    print(f"Obchod selhal: kód {result.returned_code}")
```

**Dokumentace:** [Return Codes Reference](RETURN_CODES_REFERENCE.md)

---

### 📡 Streaming Pattern
Datové streamy v reálném čase využívající asynchronní generátory.

**Metody streamování:**
```python
# Stream tick dat
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    if tick_data.symbol_tick:
        tick = tick_data.symbol_tick
        print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    if should_stop:
        break  # Automatické uvolnění

# Stream obchodních událostí
async for trade_data in account.on_trade():
    print(f"Typ: {trade_data.type}")
    if trade_data.event_data:
        print(f"Nové pokyny: {len(trade_data.event_data.new_orders)}")

# Stream zisku pozic (dotaz každých 500 ms)
async for profit_data in account.on_position_profit(interval_ms=500):
    for pos in profit_data.updated_positions:
        print(f"Ticket {pos.ticket}: ${pos.profit}")
```

**Zásadní pravidla:**

- Pro konzumaci streamu použijte `async for`
- Přerušením stream zastavíte (automatické uvolnění)
- Není potřeba ruční uvolnění
- Pro časové limity lze použít asyncio.timeout (Python 3.11+)

**S timeoutem:**
```python
import asyncio

# Python 3.11+
async with asyncio.timeout(60):  # max 60 sekund
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        process(tick)

# Python 3.10 a starší - místo toho použijte asyncio.wait_for
try:
    await asyncio.wait_for(stream_processing(), timeout=60)
except asyncio.TimeoutError:
    pass
```

**Dokumentace:** [gRPC Stream Management](GRPC_STREAM_MANAGEMENT.md)

---

## 🏛️ Obchodní pojmy

### Basic Trading Terms

Základní obchodní koncepty, které musí každý obchodník pochopit, než začne pracovat s MT5.

| Termín | Popis | Příklad / podrobnosti |
|------|-------------|-------------------|
| **Bid** | Cena, za kterou od vás broker **nakupuje** (vy **prodáváte** za Bid) | EURUSD Bid: 1.10000 |
| **Ask** | Cena, za kterou vám broker **prodává** (vy **nakupujete** za Ask) | EURUSD Ask: 1.10002 |
| **Spread** | Rozdíl mezi Ask a Bid (provize brokera) | Ask 1.10002 - Bid 1.10000 = 2 pips spread |
| **Long / Buy** | Otevření pozice BUY (zisk, když cena roste) | Nákup EURUSD za 1.10000, uzavření na 1.10050 = +50 pips zisk |
| **Short / Sell** | Otevření pozice SELL (zisk, když cena klesá) | Prodej EURUSD za 1.10000, uzavření na 1.09950 = +50 pips zisk |
| **Position** | Otevřený obchod (BUY nebo SELL), který může skončit ziskem nebo ztrátou | BUY 0.1 lot EURUSD za 1.10000 (aktuálně v zisku +$50) |
| **Order** | Příkaz k otevření pozice | Market Order (okamžitý), Pending Order (za konkrétní cenu) |
| **Market Order** | Pokyn, který se provede okamžitě za aktuální cenu | BUY EURUSD za aktuální cenu Ask |
| **Pending Order** | Pokyn, který se spustí automaticky, jakmile cena dosáhne úrovně | BUY LIMIT za 1.09950 (když cena klesne na tuto úroveň) |
| **Lot / Volume** | Velikost pozice (1 lot = 100 000 jednotek základní měny) | 0.01 lot = 1 000 jednotek (mikrolot) |
| **Stop Loss (SL)** | Cenová úroveň pro automatické ukončení omezující ztrátu | SL na 1.09950 omezuje ztrátu na 50 pips |
| **Take Profit (TP)** | Cenová úroveň pro automatické ukončení s výběrem zisku | TP na 1.10050 zafixuje zisk 50 pips |
| **Pip** | Standardní jednotka pohybu ceny (0.0001 pro většinu forexu) | EURUSD: 1.10000 až 1.10001 = 1 pip |
| **Point** | Nejmenší pohyb ceny (1 tick) | Pro 5místného brokera: 1 pip = 10 points |
| **Leverage** | Vypůjčený kapitál od brokera (např. 1:100) | Při 1:100 ovládáte $100,000 s marží $1,000 |
| **Margin** | Prostředky zablokované jako zajištění otevřených pozic | Otevření 1 lot EURUSD s pákou 1:100 = marže $1,000 |
| **Free Margin** | Dostupné prostředky pro otevírání nových pozic | Zůstatek $10,000 - Marže $1,000 = Volná marže $9,000 |
| **Balance** | Prostředky na účtu bez ohledu na otevřené pozice | Počáteční vklad + zisk/ztráta z uzavřených obchodů |
| **Equity** | Aktuální hodnota účtu (zůstatek +/- plovoucí zisk/ztráta) | Zůstatek $10,000 + plovoucí zisk $500 = Vlastní kapitál $10,500 |
| **Floating P/L** | Nerealizovaný zisk/ztráta otevřených pozic | Pozice aktuálně v zisku +$50 (zatím neuzavřena) |
| **Margin Level** | Poměr vlastního kapitálu k marži (%) | Vlastní kapitál $10,500 / Marže $1,000 = 1050% |
| **Margin Call** | Varování, když úroveň marže klesne pod práh | Broker varuje při úrovni marže 100% |
| **Stop Out** | Vynucené uzavření pozic, když je úroveň marže kriticky nízká | Broker uzavře pozice při úrovni marže 50% |
| **Drawdown** | Pokles z maxima zůstatku/vlastního kapitálu | Maximum $11,000 na aktuálních $10,000 = $1,000 drawdown (9,09%) |
| **Slippage** | Rozdíl mezi očekávanou a provedenou cenou | Požadováno 1.10000, provedeno za 1.10003 = 3 pips slippage |

**Zásadní pro použití API:**

```python
# Získání cen
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")

# Získání stavu účtu
balance = await sugar.balance
equity = await sugar.equity
margin = await sugar.margin
free_margin = await sugar.free_margin

# Otevření pozic
buy_ticket = await sugar.buy_market("EURUSD", 0.01)
sell_ticket = await sugar.sell_market("EURUSD", 0.01)

# Uzavření pozic
await sugar.close_position(buy_ticket)

# Úprava SL/TP
await sugar.modify_position_sltp(buy_ticket, sl=1.09950, tp=1.10050)
```

---

### Risk Amount
Dolarová částka, kterou jste ochotni riskovat, pokud se spustí Stop Loss.

**Příklad:** Riziko $50 na obchod znamená, že pokud se SL spustí, ztratíte přesně $50.

**Použito v:**

```python
# Výpočet objemu pro 2% riziko s 50pip SL
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)

# Otevření s výpočtem podle rizika
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market("EURUSD", lot_size, sl_pips=50, tp_pips=100)
# Riskuje přesně 2 % zůstatku
```

---

### Breakeven
Posunutí Stop Loss na vstupní cenu pro eliminaci rizika.

**Příklad:**

- Vstup: BUY na 1.10000
- Cena roste na 1.10050 (+50 pips zisk)
- Posun SL z 1.09950 na 1.10000 (breakeven)
- Nyní bez rizika: nejhorší případ = breakeven

**Implementace:**
```python
position = await sugar.get_position_by_ticket(ticket)
entry_price = position.price_open
breakeven_threshold = 40.0  # pips

current_profit = position.profit
if current_profit >= breakeven_threshold:
    await sugar.modify_position_sltp(ticket, sl=entry_price, tp=position.tp)
```

---

### Grid Trading
Strategie umisťující více čekajících pokynů v rovnoměrných intervalech nad a pod aktuální cenou.

**Jak to funguje:**

1. Umístěte pokyny Buy Limit pod aktuální cenu (např. každých 20 pips)
2. Umístěte pokyny Sell Limit nad aktuální cenu (např. každých 20 pips)
3. Jak cena osciluje, pokyny se spouštějí a uzavírají na TP
4. Nejlépe funguje na trzích v pásmu

**Příklad:**
```
Cena: 1.10000
Buy Limits:  1.09980 (-20 pips), 1.09960 (-40 pips), 1.09940 (-60 pips)
Sell Limits: 1.10020 (+20 pips), 1.10040 (+40 pips), 1.10060 (+60 pips)
```

**Implementace:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

grid_step_pips = 20
levels = 5

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

for i in range(1, levels + 1):
    offset = i * grid_step_pips * 10 * point  # Převod pips na points

    # Buy Limit pod Ask
    buy_price = ask - offset
    await sugar.buy_limit("EURUSD", 0.01, price=buy_price, sl=buy_price - 15*10*point, tp=buy_price + 30*10*point)

    # Sell Limit nad Bid
    sell_price = bid + offset
    await sugar.sell_limit("EURUSD", 0.01, price=sell_price, sl=sell_price + 15*10*point, tp=sell_price - 30*10*point)
```

**VAROVÁNÍ:** Vysoká volatilita může spustit mnoho pokynů a zvýšit expozici.

---

### Scalping
Rychlá obchodní strategie s malými zisky (5-25 pips) a těsnými stopy (10-20 pips).

**Vlastnosti:**

- Velmi krátké doby držení (sekundy-minuty)
- Vysoká úspěšnost, malý zisk na obchod
- Risk:Reward obvykle 1:1 až 1:2
- Vyžaduje nízké spready

**Implementace:**
```python
# Scalp s 10pip SL, 15pip TP
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=10, tp_pips=15)
```

---

### News Trading
Umístění pokynů na obě strany ceny před významnými zprávami.

**Jak to funguje:**

1. Před zprávami: Umístěte Buy Stop nad + Sell Stop pod
2. Zveřejnění zpráv: Cena prorazí jedním směrem
3. Jeden pokyn se spustí, druhý zrušte
4. Zachyťte volatilní výkyv

**Příklad:**
```
Aktuální cena: 1.10000
Buy Stop:  1.10030 (+30 pips)
Sell Stop: 1.09970 (-30 pips)
Zprávy -> Cena vyskočí na 1.10050 -> Buy Stop se spustí -> Zrušit Sell Stop
```

**Implementace:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

offset = 30 * 10 * point  # 30 pips

buy_ticket = await sugar.buy_stop("EURUSD", 0.01, price=ask + offset)
sell_ticket = await sugar.sell_stop("EURUSD", 0.01, price=bid - offset)

# ... čekání na zprávy ...

# POZNÁMKA: MT5Sugar nemá metodu delete_order
# Pro zrušení čekajících pokynů použijte metody úrovně MT5Service nebo MT5Account
```

**VAROVÁNÍ:** Slippage během zpráv může spustit oba pokyny.

---

### Volume Limits
Omezení brokera na velikost pozice.

**Získáte přes:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

min_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
max_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
step_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)
```

**Používá se pro:** Validaci objemu.

**Validace:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def validate_volume(service, symbol, volume):
    min_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
    max_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
    step_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)

    if volume < min_vol:
        volume = min_vol
    if volume > max_vol:
        volume = max_vol

    # Zaokrouhlení na krok
    volume = round(volume / step_vol) * step_vol
    return volume
```

---

## 🔑 Konfigurační pojmy

### settings.json

Příklady čtou svou konfiguraci z **`examples/0_common/settings.json`** — prostý JSON načítaný funkcí `load_settings()` v `examples/0_common/demo_helpers.py`. V tomto projektu není žádná vrstva `.env` / proměnných prostředí.

**Pole:**
```json
{
  "user": 591129415,
  "password": "YourPassword",
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "FxPro-MT5 Demo",
  "test_symbol": "EURUSD",
  "api_key": "TRIAL",
  "host": "mt5.mrpc.pro",
  "port": 443,
  "test_volume": 0.01
}
```

- **Povinné** (validováno funkcí `load_settings()`): `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`.
- **Volitelné:** `api_key` — záložně použije proměnnou prostředí `MRPC_API_KEY`, poté `"TRIAL"`.
- `host`, `port` a `test_volume` jsou ponechány pro referenci, ale `load_settings()` / `create_and_connect_mt5()` je **nečtou**.

`grpc_server` je adresa brány MetaRPC; `mt_cluster` je název serveru MT5 předávaný do `connect_by_server_name()`.

**Použití:**
```python
from demo_helpers import load_settings, create_and_connect_mt5

config = load_settings()                        # čte settings.json
account = await create_and_connect_mt5(config)  # sestaví MT5Account, poté connect_by_server_name(server_name=config["mt_cluster"])
```

**VAROVÁNÍ:** `settings.json` obsahuje skutečné přihlašovací údaje — udržujte jej mimo git (přidejte jej do `.gitignore`).

---

## Pojmy napříč komponentami

### Batch Operations
Provedení akce na více pozicích/pokynech najednou.

**Metody (MT5Sugar):**
```python
# Uzavřít všechny pozice
count = await sugar.close_all_positions()          # Všechny pozice
count = await sugar.close_all_positions("EURUSD")  # Pouze podle symbolu
```

**Poznámka:** Pro smazání čekajících pokynů použijte metody úrovně MT5Service nebo MT5Account.

**Případ použití:** Nouzová uzavření, úklid na konci relace, resety strategie.

---

### 📝 History Queries
Získávání minulých pokynů a pozic pro analýzu.

**Metody (MT5Account):**
```python
from datetime import datetime, timedelta
from MetaRpcMT5 import mt5_term_api_account_helper_pb2 as account_helper_pb2

# Získání historie pokynů
end_date = datetime.now()
start_date = end_date - timedelta(days=30)

history = await account.order_history(
    from_dt=start_date,
    to_dt=end_date,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_OPEN_TIME_ASC,
    page_number=0,
    items_per_page=100
)

# Získání historie pozic
positions = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=start_date,
    open_to=end_date,
    page=0,
    size=100
)
```

**Případ použití:** Analýza výkonnosti, obchodní logy, validace strategie.

---

### Educational Project

Příklady a pomocné nástroje PyMT5 jsou vzdělávací materiály a ukázky API, NIKOLI produkční obchodní systémy.

**Důsledky:**

- Studovat kód a vzory (ANO)
- Upravit podle svých potřeb (ANO)
- Testovat na demo účtech (ANO)
- Použít jako šablony pro stavbu svých strategií (ANO)
- Nepoužívat tak, jak jsou, s reálnými penězi (NE)
- Neočekávat řízení rizika na produkční úrovni (NE)
- Neočekávat řádné ošetření chyb pro všechny okrajové případy (NE)

**Pamatujte:** Toto jsou vzdělávací příklady, nikoli v praxi prověřené produkční systémy.

---

## Vzory specifické pro Python

### Exception Handling
Mechanismus Pythonu pro ošetření chyb API.

**Vlastní výjimky:**
```python
from MetaRpcMT5 import ConnectExceptionMT5, ApiExceptionMT5

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )
except ConnectExceptionMT5 as e:
    print(f"Připojení selhalo: {e}")
except ApiExceptionMT5 as e:
    print(f"Chyba API: {e}")
```

**Chyby obchodních operací:**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Pozice otevřena: ticket {ticket}")
except RuntimeError as e:
    # MT5Sugar vyvolá RuntimeError, pokud returned_code != 10009
    print(f"Obchod selhal: {e}")
except Exception as e:
    print(f"Neočekávaná chyba: {e}")
```

---

### Type Hints
Volitelné statické typování Pythonu pro lepší podporu v IDE.

**Veškerý kód PyMT5 používá type hints:**
```python
from typing import Optional, List
from datetime import datetime

async def get_balance(self) -> float:
    """Získá zůstatek účtu."""
    from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2
    return await self.service.get_account_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )

async def buy_market(
    self,
    symbol: str,
    volume: float,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> int:
    """Otevře pozici BUY za tržní cenu.

    Returns:
        int: Číslo ticketu
    """
    pass
```

**Výhody:**

- Automatické doplňování v IDE
- Statická kontrola typů (mypy)
- Lepší dokumentace
- Zachycení chyb před během programu

---

### 🧱 Enums
Výčtové typy Pythonu pro pojmenované konstanty.

**PyMT5 používá enumy místo magických čísel:**
```python
# Enumy MT5Sugar
from pymt5.mt5_sugar import OrderType, Period

# Enumy protobuf
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# Místo magických čísel
order_type = OrderType.BUY  # Nikoli 0
period = Period.TODAY       # Nikoli 0

# Vlastnosti symbolu
bid = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_BID  # Nikoli 1
)

# Vlastnosti účtu
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # Nikoli 0
)
```

**Dokumentace:** [Enums Usage Reference](ENUMS_USAGE_REFERENCE.md)

---

## Viz také

- **[MT5Account Master Overview](../MT5Account/MT5Account.Master.Overview.md)** - Kompletní reference nízkoúrovňového API
- **[MT5Service API Overview](../MT5Service/MT5Service.Overview.md)** - API wrapperů střední úrovně
- **[MT5Sugar API Reference](../MT5Sugar/MT5Sugar.Master.Overview.md)** - Vysokoúrovňové Sugar API
- **[gRPC Stream Management](GRPC_STREAM_MANAGEMENT.md)** - Průvodce odběry streamování
- **[Return Codes Reference](RETURN_CODES_REFERENCE.md)** - Kompletní reference návratových kódů
- **[User Code Sandbox Guide](USERCODE_SANDBOX_GUIDE.md)** - Jak psát vlastní kód
- **[Your First Project](Your_First_Project.md)** - Průvodce nastavením a rychlým startem
- **[Enums Usage Reference](ENUMS_USAGE_REFERENCE.md)** - Všechny dostupné enumy
- **[Protobuf Inspector Guide](PROTOBUF_INSPECTOR_GUIDE.md)** - Prozkoumejte typy protobuf

---

"Obchodujte bezpečně, pište čistý kód a ať vaše asynchronní funkce vždy elegantně awaitují."

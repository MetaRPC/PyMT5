# PyMT5 szószedet

> Projekt-specifikus kifejezések és fogalmak. Ez a szószedet a PyMT5 architektúráját, komponenseit és a kódbázisban használt kereskedés-automatizálási terminológiát fedi le.

---

## 🏗️ Architektúra-kifejezések

### Háromrétegű architektúra

A PyMT5 alapvető tervezési mintája, három absztrakciós szinttel:

- **1. réteg (MT5Account):** alacsony szintű gRPC kommunikáció az MT5 terminállal
- **2. réteg (MT5Service):** wrapper metódusok dataclassokkal és Python típusokkal
- **3. réteg (MT5Sugar):** magas szintű kényelmi metódusok kész mintákkal

---

### MT5Account

**🔹 1. réteg – alacsony szintű API**

Az alapréteg, amely gRPC protokollon közvetlen hozzáférést ad az MT5 terminálhoz.

**Főbb jellemzők:**

- Nyers gRPC hívások az MT5 terminál felé
- Beépített kapcsolat-ellenállóság automatikus újracsatlakozással
- Protobuf Request/Response objektumokkal dolgozik
- Teljes kontroll, maximális komplexitás
- **43 async metódus**, az összes MT5 műveletre
- Protobuf Data objektumokat ad vissza
- Automatikus újracsatlakozás exponenciális backofffal
- Munkamenet-kezelés UUID követéssel

**Mikor használd:** haladó felhasználóknak, akik finom kontrollt, egyedi integrációt vagy saját wrappereket akarnak.

**Helye:** `package/MetaRpcMT5/mt5_account.py` (~1900 sor) — a `MetaRpcMT5` által exportált osztály

**Dokumentáció:** [MT5Account.Master.Overview.md](../MT5Account/MT5Account.Master.Overview.md)


---

### MT5Service
**🔸 2. réteg – wrapper API**

A középső réteg: egyszerűsített metódus-aláírások, proto-komplexitás nélkül.

**Főbb jellemzők:**

- Tiszta Python típusokat ad vissza (float, int, str, datetime)
- Automatikusan kicsomagolja a protobuf `.data` wrappereket
- A Timestamp mezőket datetime objektumokká alakítja
- Típuskonverzió (proto → Python primitívek / dataclassok)
- Egyszerűsített metódusnevek
- Nincs automatikus normalizálás (a pontosságot te szabályozod)
- **37 metódus** a gyakori esetekre
- Elsődleges szerep: architekturális köztes réteg az MT5Sugar számára

**Érték-eloszlás:**

- ✅ **11 MAGAS / NAGYON MAGAS értékű metódus** – több RPC hívást aggregál, bonyolult protobuf-kicsomagolás, datetime konverzió

- ⚪ **25 NINCS / ALACSONY értékű metódus** – közvetlen átadás, vagy egyetlen mező egyszerű kiolvasása

**Mikor használd:** saját stratégiákhoz, ahol több kontroll kell, mint a Sugarnál, de kevesebb komplexitás, mint az MT5Accountnál.

**Helye:** `src/pymt5/mt5_service.py` (1200+ sor)

**Dokumentáció:** [MT5Service.Overview.md](../MT5Service/MT5Service.Overview.md)


---

### MT5Sugar
**🔺 3. réteg – kényelmi API**

Magas szintű API a gyakori kereskedési műveletekhez.

**Főbb jellemzők:**

- Property-k azonnali eléréshez (`await sugar.balance`)
- Context manager támogatás (`async with MT5Sugar(service) as sugar`)
- Enumok mágikus számok helyett (`Period.TODAY`, `OrderType.BUY`)
- Egységes metódusok okos alapértékekkel
- Egysoros műveletek
- Típusannotáció mindenhol
- A legegyszerűbb API, a szélső eseteket is kezeli
- **A legjobb kiindulópont** a használati esetek 95%-ában
- **62 metódus + 7 property = 69 összesen**

**Főbb képességek:**

- `buy_market(symbol, volume)` – egy sor egy pozíció nyitásához
- `calculate_position_size(symbol, risk_percent, sl_pips)` – automatikus volumenszámítás kockázat alapján
- `buy_market_with_pips(symbol, volume, sl_pips, tp_pips)` – nyitás SL/TP-vel, pipben
- `get_balance()`, `get_equity()` – async metódusok a számlaadatokhoz
- `close_all_positions()` – vészhelyzeti kilépés

**Mikor használd:** gyors fejlesztés, prototípus, egyszerű stratégiák, rövid szkriptek.

**Helye:** `src/pymt5/mt5_sugar.py` (2100+ sor)

**Dokumentáció:** [MT5Sugar áttekintés](../MT5Sugar/MT5Sugar.Master.Overview.md)


---

## 🧩 Python-specifikus fogalmak

### Async/await minta
A Python beépített aszinkron programozási modellje.

**A PyMT5 minden metódusa async:**
```python
import asyncio
from MetaRpcMT5 import MT5Account
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # Létrehozás és csatlakozás
    account = MT5Account(user=591129415, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="FxPro-MT5 Demo", base_chart_symbol="EURUSD")

    # Minden async művelethez 'await' kell
    balance = await account.account_info_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )
    positions = await account.positions_total()

    await account.disconnect()

# Az async függvény futtatása
asyncio.run(main())
```

**Miért async?**

- Nem blokkoló I/O a gRPC hívásokhoz
- Jobb teljesítmény több műveletnél
- A streaming adatot hatékonyan kezeli
- A hálózati műveletek szokásos Python mintája

**Dokumentáció:** [Python asyncio](https://docs.python.org/3/library/asyncio.html)

---

### Dataclassok
A Python strukturált adattárolói.

**Az MT5Service dataclassokat használ tiszta adatszerkezetekhez:**
```python
from dataclasses import dataclass
from datetime import datetime

@dataclass
class AccountSummary:
    login: int                                      # Számla login száma
    balance: float                                  # Számlaegyenleg
    equity: float                                   # Equity (egyenleg + lebegő P&L)
    user_name: str                                  # Ügyfél neve
    leverage: int                                   # Számla tőkeáttétele (pl. 100)
    trade_mode: Any                                 # Kereskedési mód (demo/real/contest)
    company_name: str                               # Bróker cégneve
    currency: str                                   # Befizetési deviza
    server_time: Optional[datetime]                 # Szerveridő
    utc_timezone_shift_minutes: int                 # UTC időzóna-eltolás
    credit: float                                   # Hitelkeret
    margin: float                                   # Felhasznált margin
    free_margin: float                              # Szabad margin
    margin_level: float                             # Margin szint %
    profit: float                                   # Lebegő P&L

# Használat
summary = await service.get_account_summary()
print(f"Balance: {summary.balance}")  # Tiszta attribútum-elérés
print(f"Time: {summary.server_time}")  # Már datetime objektum
```

**Előnyök:**

- Típusannotáció az IDE automatikus kiegészítéséhez
- Tiszta attribútum-elérés (nincs dict-kulcs)
- Automatikus `__repr__` és `__eq__`
- Változtathatatlan a `frozen=True` beállítással

---

### Async generátorok
A Python módja az adatok aszinkron streamelésére.

**A streaming metódusok async generátort adnak vissza:**
```python
# A stream async generátort ad
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    tick = tick_data.symbol_tick
    print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    print(f"Time: {tick.time}")

    # Bármikor ki lehet lépni
    if some_condition:
        break

# A ciklus kilépésekor automatikus takarítás
```

**Kritikus szabályok:**

- Az adatot `async for`-ral fogyaszd
- A generátor magától leáll, ha `break`-elsz
- Kézi takarítás nem kell
- Hatáskörös streameléshez használható az `async with`

**Példa időtúllépéssel:**
```python
import asyncio

try:
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        await asyncio.wait_for(process_tick(tick), timeout=5.0)
except asyncio.TimeoutError:
    print("Processing timeout")
```

---

### ➕ Property-k
A Python számított attribútumai, amelyek egyszerű mezőnek látszanak.

**Az MT5Sugar property-ket használ azonnali eléréshez:**

```python
# Property-k – zárójel nem kell
balance = await sugar.balance       # Nem sugar.get_balance()
equity = await sugar.equity         # Nem sugar.get_equity()
margin = await sugar.margin         # Nem sugar.get_margin()
free_margin = await sugar.free_margin
margin_level = await sugar.margin_level
profit = await sugar.profit

# Mind async property
@property
async def balance(self) -> float:
    return await self.get_balance()
```

**Előnyök:**

- Tisztább szintaxis
- Attribútum-elérésnek látszik
- A motorháztető alatt továbbra is async
- Rövid szkriptekhez kényelmesebb

---

### Context managerek
A Python mintája az erőforrások automatikus felszabadítására.

**Az MT5Sugar támogatja az `async with`-et:**
```python
# A teljes stack létrehozása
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

# Sugar context managerrel
async with MT5Sugar(service) as sugar:
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

# Takarítás, ha végeztél
await account.disconnect()
```

**Miért context manager?**

- Tisztább kódszerkezet
- Szokásos Python minta
- Hatáskörhöz kötött erőforrás-használat

**Fontos: kézi takarítás kell**

Ha végeztél, hívd az `await account.disconnect()`-et. Ez lezárja a tartós gRPC kapcsolatot (`account.channel`), és felszabadítja az erőforrásokat:

- A tartós gRPC kapcsolat lezárása
- A hálózati erőforrások felszabadítása
- Kapcsolat-szivárgás elkerülése
- `DEADLINE_EXCEEDED` hibák elkerülése kilépéskor

`disconnect()` nélkül a kapcsolat nyitva marad, és erőforrás-szivárgást vagy hibát okozhat a program leállításakor.

**Ajánlott minta rendes takarítással:**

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

    # Itt dolgozol
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

finally:
    await account.disconnect()  # Mindig takaríts
```

---

## 📦 Technikai fogalmak

### Automatikus normalizálás
A kereskedési paraméterek automatikus igazítása a bróker követelményeihez.

**Mi normalizálódik:**

- **Volume:** kerekítés a bróker volume-lépésére (pl. 0,01 lot)
- **Árak:** kerekítés a szimbólum tickméretére / tizedesjegyeire (pl. 5 tizedes az EURUSD-nél)
- **Stop Loss / Take Profit:** igazítás a szimbólum pontosságához

**Hol:** magában az MT5 terminálban (az MT5Service és az MT5Sugar is profitál belőle)

**Példa:**
```python
# Te ezt adod: volume=0.0234
# A terminál erre normalizál: volume=0.02 (ha a bróker lépése 0.01)
ticket = await sugar.buy_market("EURUSD", 0.0234)
```

**Kézi normalizálás, ha kell:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# Volume-lépés lekérése
volume_step = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP
)

# Kerekítés a lépésre
volume = 0.0234
normalized_volume = round(volume / volume_step) * volume_step
# Eredmény: 0.02

# A szimbólum tizedesjegyei az ár normalizálásához
digits = await service.get_symbol_integer(
    "EURUSD",
    market_info_pb2.SymbolInfoIntegerProperty.SYMBOL_DIGITS
)

# Ár kerekítése a tizedesjegyekre
price = 1.09876543
normalized_price = round(price, digits)
# Eredmény: 1.09877 (5 tizedes brókernél)
```

---

### Kockázatalapú volumenszámítás

A pozícióméret számítása dollárkockázat alapján, nem rögzített lotméret szerint.

**Képlet:** `volume = risk_amount / (stop_loss_pips * pip_value)`

**Paraméterek:**

- `risk_amount` – a dollárösszeg, amit kockáztatni vagy hajlandó (pl. 50 USD)
- `stop_loss_pips` – a távolság az SL-ig pipben (pl. 20 pip)
- Eredmény: az a lotméret, amely pontosan 50 USD-t kockáztat, ha az SL teljesül

**Metódusok (MT5Sugar):**

```python
# Volume számítása adott kockázatra
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
# 2% kockázat 50 pip SL-lel

# Vétel kockázatalapú számítással
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

**Használati eset:** következetes kockázatkezelés minden ügyletnél.

---

### Pont és pip
**Pont:** a szimbólum legkisebb ármozgása (1 tick).

**Pip:** a hagyományos forex egység (a legtöbb párnál 0,0001).

**Összefüggés:**

- **5 tizedes bróker:** 1 pip = 10 pont (EURUSD: 1,10000 → 1,10010 = 1 pip)
- **3 tizedes bróker:** 1 pip = 1 pont (USDJPY: 110,00 → 110,01 = 1 pip)

**A PyMT5-ben:** minden API **pontot** használ, a következetesség miatt.

**Átváltás:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# Pontméret lekérése
point = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)
# point = 0.00001 egy 5 tizedes brókernél

# Pip átváltása pontra
pips = 20
points = pips * 10  # 5 tizedes pároknál
```

**Miért pont?** Minden instrumentumra univerzális (forex, fémek, indexek, kripto).

---

### Pip-alapú metódusok
Kényelmi metódusok, amelyek pont helyett pippel dolgoznak, forex kereskedőknek.

**Metódusok (MT5Sugar):**

```python
# Piaci megbízások SL/TP-vel, pipben
ticket = await sugar.buy_market_with_sltp("EURUSD", 0.01, sl_pips=20, tp_pips=30)
# Vagy az alias:
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

ticket = await sugar.sell_market_with_sltp("GBPUSD", 0.01, sl_pips=20, tp_pips=30)
# Vagy az alias:
ticket = await sugar.sell_market_with_pips("GBPUSD", 0.01, sl_pips=20, tp_pips=30)

# Függő megbízások SL/TP-vel, pipben (abszolút ár kell)
current_ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=current_ask - 0.0020, sl_pips=15, tp_pips=30)

current_bid = await sugar.get_bid("EURUSD")
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=current_bid + 0.0020, sl_pips=15, tp_pips=30)
```

**Előnyök:**

- Az SL/TP pipben van megadva (ismerős a forex kereskedőknek)
- Automatikus átváltás árra
- Kevesebb hiba, mint a kézi számításnál

---

### Trailing stop

Dinamikus Stop Loss, amely az árfolyamot követi a profit irányában.

**Hogyan működik:**

1. A pozíció kezdeti SL-lel nyílik
2. Amikor a profit eléri a küszöböt (pl. +40 pip)
3. Az SL a breakevenre vagy annál jobb szintre lép
4. Az SL rögzített távolságban tovább követi az árat
5. Rögzíti a profitot, ahogy az ár kedvezően mozog

**Megvalósítási példa:**

```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def trailing_stop_logic(sugar, ticket, symbol):
    # Pozíció lekérése a profit ellenőrzéséhez
    position = await sugar.get_position_by_ticket(ticket)
    if not position:
        return

    current_profit = position.profit
    trailing_threshold = 40.0  # dollár
    trailing_distance_pips = 20  # 20 pip

    point = await sugar.service.get_symbol_double(
        symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT
    )
    trailing_distance = trailing_distance_pips * 10 * point  # 5 tizedeshez

    if current_profit >= trailing_threshold:
        current_price = await sugar.get_bid(symbol)
        new_sl = current_price - trailing_distance

        # Az SL csak felfelé mozoghat (BUY pozíciónál)
        if new_sl > position.sl:
            await sugar.modify_position_sltp(ticket, sl=new_sl, tp=position.tp)
```

**Használati eset:** profit rögzítése trendelő piacon.

---

### Hedging
Ellentétes pozíció nyitása, hogy a pillanatnyi profit/veszteség szintje rögzüljön.

**Hogyan működik:**

1. A fő pozíció nyitva van (pl. BUY EURUSD 0,1 lot)
2. Az ár ellened megy (−50 pip)
3. A hedge aktiválódik: SELL EURUSD 0,1 lot
4. A nettó pozíció = 0 (a veszteség −50 pipen rögzül)

**Cél:**

- A veszteség rögzítése a stop-lossos zárás helyett
- A pozíció védelme volatilitás / hír alatt
- Jobb kilépési alkalomra várni

**Megvalósítás:**
```python
# Fő pozíció
buy_ticket = await sugar.buy_market("EURUSD", 0.1)

# ... az ár ellened megy ...

# Hedge
sell_ticket = await sugar.sell_market("EURUSD", 0.1)
# Nettó pozíció = 0, a veszteség rögzül
```

**FIGYELMEZTETÉS:** Nem minden bróker és szabályozás engedi a hedginget. Az amerikai brókerek jellemzően nem támogatják.

---

### Függő megbízás
Megbízás, amely automatikusan teljesül, amikor az ár eléri a megadott szintet.

**Típusok:**

- **BUY LIMIT:** vétel az aktuális ár ALATT (visszahúzásra számítasz, aztán emelkedésre)
- **SELL LIMIT:** eladás az aktuális ár FELETT (emelkedésre számítasz, aztán esésre)
- **BUY STOP:** vétel az aktuális ár FELETT (felfelé kitörés)
- **SELL STOP:** eladás az aktuális ár ALATT (lefelé kitörés)

**Metódusok (MT5Sugar):**

```python
# Buy limit SL/TP nélkül
ticket = await sugar.buy_limit("EURUSD", 0.01, price=1.09950)

# Buy limit SL/TP-vel
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.09950, sl=1.09900, tp=1.10050)

# Sell stop SL/TP nélkül
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)

# Sell stop SL/TP-vel (nincs dedikált metódus: sell_stop + módosítás)
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)
await sugar.modify_position_sltp(ticket, sl=1.10000, tp=1.09900)
```

---

## 🔌 gRPC és protokoll kifejezések

### gRPC

Nagy teljesítményű RPC (Remote Procedure Call) keretrendszer, HTTP/2-n.

**A PyMT5-ben:**

- Az MT5Account réteg gRPC kéréseket küld az MT5 terminálnak
- A terminál gRPC szervert futtat (a gateway-en keresztül beállítva)
- Request/Response minta minden művelethez
- Async/await a nem blokkoló hívásokhoz

**Kapcsolat felépítése:**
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

**Dokumentáció:** [gRPC Python](https://grpc.io/docs/languages/python/)

---

### Protobuf

Protocol Buffers – a Google nyelvfüggetlen adatszerializációs formátuma.

**A PyMT5-ben:**

- Minden MT5Account metódus protobuf Request/Response-t használ
- `.proto` fájlokból generálódik
- Hatékony bináris szerializáció
- Típusbiztos üzenetstruktúrák

**Példa:**

```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# MT5Account szint – a protobuf választ belül már kicsomagolja
balance = await account.account_info_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# Visszaadott érték: float (pl. 10000.0)
# MEGJEGYZÉS: a metódus a visszaadás előtt kiveszi a res.data.requested_value mezőt

# MT5Service szint – ugyanaz az eredmény, más metódusnév
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# Visszaadott érték: float (pl. 10000.0)
```

**Az MT5Account és az MT5Service is tiszta Python típusokat ad vissza (float, int, str), nem protobuf objektumokat.**

---

### ℹ️ Visszatérési kódok

Protobuf visszatérési kódok, amelyek a művelet sikerét vagy kudarcát jelzik.

**Gyakori kódok:**

- **10009** = siker (`TRADE_RETCODE_DONE`)
- **10008** = függő megbízás elhelyezve (`TRADE_RETCODE_PLACED`)
- **10004** = requote
- **10006** = a kérés elutasítva
- **10013** = érvénytelen kérés
- **10014** = érvénytelen volume
- **10015** = érvénytelen ár
- **10016** = érvénytelen stopok
- **10018** = a piac zárva
- **10019** = nincs elég pénz
- **10031** = nincs kapcsolat a kereskedési szerverrel

**Kereskedési műveleteknél mindig ellenőrizd a `returned_code` mezőt.**

**Példa:**

```python
result = await account.order_send(request)

if result.returned_code == 10009:  # TRADE_RETCODE_DONE
    print(f"Trade successful! Ticket: {result.order}")
elif result.returned_code == 10019:
    print("Not enough money")
else:
    print(f"Trade failed: code {result.returned_code}")
```

**Dokumentáció:** [Visszatérési kódok referenciája](RETURN_CODES_REFERENCE.md)

---

### 📡 Streaming minta
Valós idejű adatstreamek async generátorokkal.

**Streaming metódusok:**
```python
# Tick adatok streamelése
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    if tick_data.symbol_tick:
        tick = tick_data.symbol_tick
        print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    if should_stop:
        break  # Automatikus takarítás

# Kereskedési események streamelése
async for trade_data in account.on_trade():
    print(f"Type: {trade_data.type}")
    if trade_data.event_data:
        print(f"New orders: {len(trade_data.event_data.new_orders)}")

# Pozícióprofit streamelése (500 ms-enkénti poll)
async for profit_data in account.on_position_profit(interval_ms=500):
    for pos in profit_data.updated_positions:
        print(f"Ticket {pos.ticket}: ${pos.profit}")
```

**Kritikus szabályok:**

- A streamet `async for`-ral fogyaszd
- `break` leállítja a streamet (automatikus takarítás)
- Kézi takarítás nem kell
- Időkorláthoz használható az `asyncio.timeout` (Python 3.11+)

**Időtúllépéssel:**
```python
import asyncio

# Python 3.11+
async with asyncio.timeout(60):  # legfeljebb 60 másodperc
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        process(tick)

# Python 3.10 és korábbi – helyette asyncio.wait_for
try:
    await asyncio.wait_for(stream_processing(), timeout=60)
except asyncio.TimeoutError:
    pass
```

**Dokumentáció:** [gRPC streamkezelés](GRPC_STREAM_MANAGEMENT.md)

---

## 🏛️ Kereskedési kifejezések

### Alap kereskedési kifejezések

Azok az alapfogalmak, amelyeket minden kereskedőnek értenie kell, mielőtt MT5-tel dolgozik.

| Kifejezés | Leírás | Példa / részletek |
|------|-------------|-------------------|
| **Bid** | Az ár, amelyen a bróker **tőled vesz** (te a Biden **adsz el**) | EURUSD Bid: 1.10000 |
| **Ask** | Az ár, amelyen a bróker **neked ad el** (te az Askon **veszel**) | EURUSD Ask: 1.10002 |
| **Spread** | Az Ask és a Bid különbsége (a bróker jutaléka) | Ask 1.10002 − Bid 1.10000 = 2 pip spread |
| **Long / Buy** | BUY pozíció nyitása (profit, ha az ár emelkedik) | EURUSD vétel 1.10000-n, zárás 1.10050-n = +50 pip profit |
| **Short / Sell** | SELL pozíció nyitása (profit, ha az ár esik) | EURUSD eladás 1.10000-n, zárás 1.09950-n = +50 pip profit |
| **Pozíció** | Nyitott ügylet (BUY vagy SELL), amely profitot vagy veszteséget hozhat | BUY 0,1 lot EURUSD 1.10000-n (jelenleg +50 USD profitban) |
| **Megbízás** | Parancs egy pozíció nyitására | Piaci megbízás (azonnal), függő megbízás (adott áron) |
| **Piaci megbízás** | Megbízás, amely azonnal teljesül az aktuális áron | EURUSD vétel az aktuális Ask áron |
| **Függő megbízás** | Megbízás, amely automatikusan aktiválódik, amikor az ár eléri a szintet | BUY LIMIT 1.09950-n (amikor az ár odáig esik) |
| **Lot / volume** | A pozíció mérete (1 lot = 100 000 egység az alapdevizából) | 0,01 lot = 1 000 egység (mikro lot) |
| **Stop Loss (SL)** | Árszint az automatikus, veszteséget korlátozó kilépéshez | SL 1.09950-n 50 pipre korlátozza a veszteséget |
| **Take Profit (TP)** | Árszint az automatikus profitrealizáláshoz | TP 1.10050-n 50 pip profitot rögzít |
| **Pip** | Az ármozgás szokásos egysége (a legtöbb forexnél 0,0001) | EURUSD: 1.10000 → 1.10001 = 1 pip |
| **Pont** | A legkisebb ármozgás (1 tick) | 5 tizedes brókernél: 1 pip = 10 pont |
| **Tőkeáttétel** | A brókertől kölcsönzött tőke (pl. 1:100) | 1:100-zal 1 000 USD marginnal 100 000 USD-t kontrollálsz |
| **Margin** | A nyitott pozíciók fedezeteként zárolt pénz | 1 lot EURUSD nyitása 1:100 tőkeáttétellel = 1 000 USD margin |
| **Szabad margin** | Új pozíciók nyitására rendelkezésre álló pénz | 10 000 USD egyenleg − 1 000 USD margin = 9 000 USD szabad margin |
| **Egyenleg** | A számla pénze a nyitott pozíciók figyelembevétele nélkül | Kezdő befizetés + a lezárt ügyletek profitja/vesztesége |
| **Equity** | A számla pillanatnyi értéke (egyenleg +/− lebegő profit/veszteség) | 10 000 USD egyenleg + 500 USD lebegő profit = 10 500 USD equity |
| **Lebegő P/L** | A nyitott pozíciók nem realizált profitja/vesztesége | A pozíció jelenleg +50 USD profitban van (még nincs zárva) |
| **Margin szint** | Az equity és a margin aránya (%) | 10 500 USD equity / 1 000 USD margin = 1050% |
| **Margin call** | Figyelmeztetés, amikor a margin szint a küszöb alá esik | A bróker 100%-os margin szintnél figyelmeztet |
| **Stop out** | A pozíciók kényszerzárása, ha a margin szint kritikusan alacsony | A bróker 50%-os margin szintnél zárja a pozíciókat |
| **Drawdown** | Visszaesés a csúcs egyenlegtől / equitytől | Csúcs 11 000 USD → aktuális 10 000 USD = 1 000 USD drawdown (9,09%) |
| **Slippage** | A várt és a ténylegesen teljesült ár különbsége | Kért ár 1.10000, teljesült 1.10003 = 3 pip slippage |

**Az API használatához kritikus:**

```python
# Árak lekérése
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")

# Számlaállapot
balance = await sugar.balance
equity = await sugar.equity
margin = await sugar.margin
free_margin = await sugar.free_margin

# Pozíciók nyitása
buy_ticket = await sugar.buy_market("EURUSD", 0.01)
sell_ticket = await sugar.sell_market("EURUSD", 0.01)

# Pozíciók zárása
await sugar.close_position(buy_ticket)

# SL/TP módosítása
await sugar.modify_position_sltp(buy_ticket, sl=1.09950, tp=1.10050)
```

---

### Kockáztatott összeg
Az a dollárösszeg, amit elveszíteni vagy hajlandó, ha a Stop Loss teljesül.

**Példa:** 50 USD kockázat ügyletenként azt jelenti, hogy ha az SL teljesül, pontosan 50 USD-t veszítesz.

**Itt használt:**

```python
# Volume számítása 2% kockázatra, 50 pip SL-lel
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)

# Nyitás kockázatalapú számítással
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market("EURUSD", lot_size, sl_pips=50, tp_pips=100)
# Pontosan az egyenleg 2%-át kockáztatod
```

---

### Breakeven
A Stop Loss áthelyezése a belépési árra, hogy a kockázat megszűnjön.

**Példa:**

- Belépés: BUY 1.10000-n
- Az ár 1.10050-re emelkedik (+50 pip profit)
- Az SL áthelyezése 1.09950-ről 1.10000-re (breakeven)
- Innentől kockázatmentes: a legrosszabb eset a breakeven

**Megvalósítás:**
```python
position = await sugar.get_position_by_ticket(ticket)
entry_price = position.price_open
breakeven_threshold = 40.0  # pip

current_profit = position.profit
if current_profit >= breakeven_threshold:
    await sugar.modify_position_sltp(ticket, sl=entry_price, tp=position.tp)
```

---

### Grid kereskedés
Stratégia, amely több függő megbízást helyez egyenlő közönként az aktuális ár fölé és alá.

**Hogyan működik:**

1. Buy Limit megbízások az aktuális ár alá (pl. 20 pipenként)
2. Sell Limit megbízások az aktuális ár fölé (pl. 20 pipenként)
3. Ahogy az ár ingadozik, a megbízások aktiválódnak, és TP-n zárulnak
4. Sávos piacon működik a legjobban

**Példa:**
```
Ár: 1.10000
Buy Limitek:  1.09980 (−20 pip), 1.09960 (−40 pip), 1.09940 (−60 pip)
Sell Limitek: 1.10020 (+20 pip), 1.10040 (+40 pip), 1.10060 (+60 pip)
```

**Megvalósítás:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

grid_step_pips = 20
levels = 5

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

for i in range(1, levels + 1):
    offset = i * grid_step_pips * 10 * point  # Pip átváltása pontra

    # Buy Limit az Ask alatt
    buy_price = ask - offset
    await sugar.buy_limit("EURUSD", 0.01, price=buy_price, sl=buy_price - 15*10*point, tp=buy_price + 30*10*point)

    # Sell Limit a Bid fölött
    sell_price = bid + offset
    await sugar.sell_limit("EURUSD", 0.01, price=sell_price, sl=sell_price + 15*10*point, tp=sell_price - 30*10*point)
```

**FIGYELMEZTETÉS:** Erős volatilitás sok megbízást aktiválhat, és növeli a kitettséget.

---

### Skalpolás
Gyors kereskedési stratégia kis profittal (5–25 pip) és szűk stopokkal (10–20 pip).

**Jellemzők:**

- Nagyon rövid tartási idő (másodpercek–percek)
- Magas találati arány, kis profit ügyletenként
- A kockázat:hozam tipikusan 1:1 és 1:2 között
- Alacsony spread kell hozzá

**Megvalósítás:**
```python
# Skalp 10 pip SL-lel és 15 pip TP-vel
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=10, tp_pips=15)
```

---

### Hírkereskedés
Megbízások mindkét oldalra, nagy hír esemény előtt.

**Hogyan működik:**

1. A hír előtt: Buy Stop felülre + Sell Stop alulra
2. A hír megjelenik: az ár az egyik irányba kitör
3. Az egyik megbízás aktiválódik, a másikat törlöd
4. Elkapod a volatilitási tüskét

**Példa:**
```
Aktuális ár: 1.10000
Buy Stop:  1.10030 (+30 pip)
Sell Stop: 1.09970 (−30 pip)
Hír → az ár 1.10050-re ugrik → a Buy Stop aktiválódik → a Sell Stop törlése
```

**Megvalósítás:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

offset = 30 * 10 * point  # 30 pip

buy_ticket = await sugar.buy_stop("EURUSD", 0.01, price=ask + offset)
sell_ticket = await sugar.sell_stop("EURUSD", 0.01, price=bid - offset)

# ... várakozás a hírre ...

# MEGJEGYZÉS: az MT5Sugarnak nincs delete_order metódusa
# Függő megbízás törléséhez az MT5Service vagy az MT5Account szintű metódusait használd
```

**FIGYELMEZTETÉS:** Hír alatti slippage mindkét megbízást aktiválhatja.

---

### Volume-korlátok
A bróker korlátai a pozícióméretre.

**Lekérés:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

min_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
max_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
step_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)
```

**Mire való:** volume ellenőrzés.

**Ellenőrzés:**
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

    # Kerekítés a lépésre
    volume = round(volume / step_vol) * step_vol
    return volume
```

---

## 🔑 Konfigurációs kifejezések

### settings.json

A példák a konfigurációt az **`examples/0_common/settings.json`** fájlból olvassák — sima JSON, amelyet a `load_settings()` tölt be az `examples/0_common/demo_helpers.py`-ból. Ebben a projektben nincs `.env` / környezeti változó réteg.

**Mezők:**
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

- **Kötelező** (a `load_settings()` ellenőrzi): `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`.
- **Opcionális:** `api_key` — ha hiányzik, az `MRPC_API_KEY` környezeti változóra esik vissza, majd a `"TRIAL"` értékre.
- A `host`, a `port` és a `test_volume` referenciának megmarad, de a `load_settings()` / `create_and_connect_mt5()` **nem** olvassa őket.

A `grpc_server` a MetaRPC gateway címe; az `mt_cluster` az MT5 szerver neve, amelyet a `connect_by_server_name()` kap.

**Használat:**
```python
from demo_helpers import load_settings, create_and_connect_mt5

config = load_settings()                        # beolvassa a settings.json-t
account = await create_and_connect_mt5(config)  # MT5Account, majd connect_by_server_name(server_name=config["mt_cluster"])
```

**FIGYELMEZTETÉS:** a `settings.json` valódi hitelesítő adatokat tartalmaz — tartsd ki a gitből (add hozzá a `.gitignore`-hoz).

---

## Komponensek közötti kifejezések

### Kötegelt műveletek
Egy művelet végrehajtása egyszerre több pozíción vagy megbízáson.

**Metódusok (MT5Sugar):**
```python
# Minden pozíció zárása
count = await sugar.close_all_positions()          # Minden pozíció
count = await sugar.close_all_positions("EURUSD")  # Csak egy szimbólum
```

**Megjegyzés:** Függő megbízások törléséhez az MT5Service vagy az MT5Account szintű metódusait használd.

**Használati eset:** vészhelyzeti kilépés, munkamenet végi takarítás, stratégia visszaállítása.

---

### 📝 Előzmény-lekérdezések
Korábbi megbízások és pozíciók lekérése elemzéshez.

**Metódusok (MT5Account):**
```python
from datetime import datetime, timedelta
from MetaRpcMT5 import mt5_term_api_account_helper_pb2 as account_helper_pb2

# Megbízás-előzmény
end_date = datetime.now()
start_date = end_date - timedelta(days=30)

history = await account.order_history(
    from_dt=start_date,
    to_dt=end_date,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_OPEN_TIME_ASC,
    page_number=0,
    items_per_page=100
)

# Pozíció-előzmény
positions = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=start_date,
    open_to=end_date,
    page=0,
    size=100
)
```

**Használati eset:** teljesítményelemzés, ügyletnapló, stratégia ellenőrzése.

---

### Oktatási projekt

A PyMT5 példái és helperei oktatási anyagok és API-bemutatók, NEM éles kereskedési rendszerek.

**Következmények:**

- A kód és a minták tanulmányozása (IGEN)
- Átalakítás a saját igényeidre (IGEN)
- Tesztelés demo számlán (IGEN)
- Sablonként használni a saját stratégiáidhoz (IGEN)
- Változtatás nélkül valódi pénzzel használni (NEM)
- Éles szintű kockázatkezelést várni (NEM)
- Minden szélső esetre kész hibakezelést várni (NEM)

**Ne feledd:** ezek oktatási példák, nem csatában tesztelt éles rendszerek.

---

## Python-specifikus minták

### Kivételkezelés
A Python hibakezelése az API-hibákhoz.

**Saját kivételek:**
```python
from MetaRpcMT5 import ConnectExceptionMT5, ApiExceptionMT5

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )
except ConnectExceptionMT5 as e:
    print(f"Connection failed: {e}")
except ApiExceptionMT5 as e:
    print(f"API error: {e}")
```

**Kereskedési műveletek hibái:**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Position opened: ticket {ticket}")
except RuntimeError as e:
    # Az MT5Sugar RuntimeError-t dob, ha returned_code != 10009
    print(f"Trade failed: {e}")
except Exception as e:
    print(f"Unexpected error: {e}")
```

---

### Típusannotációk
A Python opcionális statikus típusossága, jobb IDE-támogatáshoz.

**A PyMT5 teljes kódja típusannotációt használ:**
```python
from typing import Optional, List
from datetime import datetime

async def get_balance(self) -> float:
    """Számlaegyenleg lekérése."""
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
    """BUY pozíció nyitása piaci áron.

    Visszaadott érték:
        int: a ticket száma
    """
    pass
```

**Előnyök:**

- IDE automatikus kiegészítés
- Statikus típusellenőrzés (mypy)
- Jobb dokumentáció
- Hibák elkapása futás előtt

---

### 🧱 Enumok
A Python felsorolás-típusai elnevezett konstansokhoz.

**A PyMT5 enumokat használ mágikus számok helyett:**
```python
# MT5Sugar enumok
from pymt5.mt5_sugar import OrderType, Period

# Protobuf enumok
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# Mágikus számok helyett
order_type = OrderType.BUY  # Nem 0
period = Period.TODAY       # Nem 0

# Szimbólum-tulajdonságok
bid = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_BID  # Nem 1
)

# Számla-tulajdonságok
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # Nem 0
)
```

**Dokumentáció:** [Enum-használati referencia](ENUMS_USAGE_REFERENCE.md)

---

## Lásd még

- **[MT5Account fő áttekintés](../MT5Account/MT5Account.Master.Overview.md)** – a teljes alacsony szintű API referencia
- **[MT5Service API áttekintés](../MT5Service/MT5Service.Overview.md)** – középszintű wrapper API
- **[MT5Sugar API referencia](../MT5Sugar/MT5Sugar.Master.Overview.md)** – magas szintű Sugar API
- **[gRPC streamkezelés](GRPC_STREAM_MANAGEMENT.md)** – útmutató a streaming feliratkozásokhoz
- **[Visszatérési kódok referenciája](RETURN_CODES_REFERENCE.md)** – a visszatérési kódok teljes referenciája
- **[User Code Sandbox útmutató](USERCODE_SANDBOX_GUIDE.md)** – hogyan írj saját kódot
- **[Az első projekted](Your_First_Project.md)** – beállítás és gyors kezdés
- **[Enum-használati referencia](ENUMS_USAGE_REFERENCE.md)** – az összes elérhető enum
- **[Protobuf Inspector útmutató](PROTOBUF_INSPECTOR_GUIDE.md)** – protobuf típusok böngészése

---

„Kereskedj biztonságosan, kódolj tisztán, és az async függvényeid mindig szépen await-elődjenek.”

# Glosar PyMT5

> Termeni folosiți în cod și în documentație pentru a descrie arhitectura PyMT5, componentele sale și automatizarea tranzacționării.

---

## 🏗️ Arhitectura PyMT5

### Arhitectură pe trei niveluri

PyMT5 este organizat pe trei niveluri de abstractizare:

- **Nivelul 1 (MT5Account)** asigură comunicarea de nivel jos cu terminalul MT5 prin gRPC.
- **Nivelul 2 (MT5Service)** oferă metode care folosesc clase de date și tipuri Python.
- **Nivelul 3 (MT5Sugar)** oferă metode de nivel înalt pentru operațiuni uzuale.

---

### MT5Account

**🔹 Nivelul 1 — API de nivel jos**

Acest nivel asigură accesul direct la terminalul MT5 prin protocolul gRPC.

**Caracteristici:**

- Apelează direct terminalul MT5 prin gRPC.
- Restabilește automat conexiunea, mărind exponențial intervalul dintre încercări.
- Folosește obiecte Protobuf de tip Request și Response și returnează obiecte Data.
- Oferă control detaliat asupra operațiunilor, cu prețul unei complexități mai mari.
- Are **43 de metode asincrone**, care acoperă toate operațiunile MT5.
- Identifică și urmărește sesiunile prin UUID.

**Când să îl folosești:** pentru integrări personalizate, construirea unei interfețe proprii peste API sau control detaliat asupra apelurilor.

**Unde găsești codul:** `package/MetaRpcMT5/mt5_account.py` (aproximativ 1.900 de linii). Clasa este exportată de `MetaRpcMT5`.

**Documentație:** [Prezentare MT5Account](../MT5Account/MT5Account.Master.Overview.md)

---

### MT5Service

**🔸 Nivelul 2 — interfață simplificată**

Nivelul intermediar oferă metode cu semnături mai simple și preia lucrul cu răspunsurile Protobuf.

**Caracteristici:**

- Returnează valori cu tipuri Python precum `float`, `int`, `str` și `datetime`.
- Extrage automat conținutul câmpului `.data` din răspunsurile Protobuf.
- Convertește valorile `Timestamp` în obiecte `datetime`.
- Convertește datele Protobuf în tipuri de bază sau clase de date Python.
- Oferă metode cu nume mai simple.
- Îți lasă controlul asupra preciziei, fără normalizare automată.
- Are **37 de metode** pentru operațiuni uzuale.
- Servește în primul rând drept interfață între MT5Account și MT5Sugar.

**Ce simplifică metodele:**

- ✅ **11 metode aduc un avantaj mare sau foarte mare.** Ele grupează mai multe apeluri RPC, extrag date din răspunsuri Protobuf complexe sau convertesc date și ore.
- ⚪ **25 de metode sunt simple adaptări.** Ele transmit apelul direct mai departe sau extrag un singur câmp.

**Când să îl folosești:** când scrii o strategie care cere mai mult control decât oferă MT5Sugar și vrei să lucrezi cu direct cu tipuri Python.

**Unde găsești codul:** `src/pymt5/mt5_service.py` (peste 1.200 de linii).

**Documentație:** [Prezentare MT5Service](../MT5Service/MT5Service.Overview.md)

---

### MT5Sugar

**🔺 Nivelul 3 — API de nivel înalt**

Acest nivel simplifică operațiunile uzuale de tranzacționare.

**Caracteristici:**

- Proprietăți pentru acces direct la valori, de exemplu `await sugar.balance`.
- Suport pentru gestionari de context, de exemplu `async with MT5Sugar(service) as sugar`.
- Enumerări cu nume explicite, de exemplu `Period.TODAY` și `OrderType.BUY`.
- Metode unificate, cu valori implicite pentru cazurile frecvente.
- Operațiuni care se pot scrie pe o singură linie.
- Adnotări de tip în tot API-ul.
- Interfață simplă, care tratează și cazurile-limită.
- Cel mai potrivit punct de pornire în 95% dintre situații.
- **62 de metode și 7 proprietăți, 69 în total.**

**Operațiuni uzuale:**

- `buy_market(symbol, volume)` — deschide o poziție de cumpărare printr-un singur apel.
- `calculate_position_size(symbol, risk_percent, sl_pips)` — calculează automat volumul în funcție de riscul ales.
- `buy_market_with_pips(symbol, volume, sl_pips, tp_pips)` — deschide o poziție cu SL și TP exprimate în pips.
- `get_balance()` și `get_equity()` — citesc asincron soldul și capitalul propriu al contului.
- `close_all_positions()` — închide toate pozițiile în caz de urgență.

**Când să îl folosești:** pentru prototipuri, strategii simple și scripturi pe care vrei să le scrii rapid.

**Unde găsești codul:** `src/pymt5/mt5_sugar.py` (peste 2.100 de linii).

**Documentație:** [Prezentare MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)

---


## 🧩 Noțiuni specifice limbajului Python

### Modelul async/await
Modelul de programare asincronă oferit de Python.

**Metodele PyMT5 sunt asincrone:**
```python
import asyncio
from MetaRpcMT5 import MT5Account
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # Creează obiectul de cont și conectează-te
    account = MT5Account(user=591129415, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="FxPro-MT5 Demo", base_chart_symbol="EURUSD")

    # Folosește await pentru fiecare operațiune asincronă
    balance = await account.account_info_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )
    positions = await account.positions_total()

    await account.disconnect()

# Rulează funcția asincronă
asyncio.run(main())
```

**De ce să folosești operațiuni asincrone?**

- Apelurile gRPC nu blochează operațiunile de intrare și ieșire.
- Mai multe operațiuni pot avansa cât timp altele așteaptă răspunsul.
- Fluxurile de date pot fi prelucrate eficient.
- Este modelul standard în Python pentru operațiuni de rețea.

**Documentație:** [Python asyncio](https://docs.python.org/3/library/asyncio.html)

---

### Clase de date (dataclasses)
Clase Python care grupează câmpuri de date într-o structură.

**MT5Service folosește clase de date pentru a structura rezultatele:**
```python
from dataclasses import dataclass
from datetime import datetime

@dataclass
class AccountSummary:
    login: int                                      # Numărul contului
    balance: float                                  # Soldul contului
    equity: float                                   # Capitalul propriu (sold + profit/pierdere nerealizată)
    user_name: str                                  # Numele clientului
    leverage: int                                   # Efectul de levier (de exemplu, 100)
    trade_mode: Any                                 # Tipul contului (demo, real sau concurs)
    company_name: str                               # Numele brokerului
    currency: str                                   # Moneda depozitului
    server_time: Optional[datetime]                 # Ora serverului
    utc_timezone_shift_minutes: int                 # Diferența față de UTC, în minute
    credit: float                                   # Creditul acordat
    margin: float                                   # Marja utilizată
    free_margin: float                              # Marja disponibilă
    margin_level: float                             # Nivelul marjei, în procente
    profit: float                                   # Profitul sau pierderea nerealizată

# Exemplu de utilizare
summary = await service.get_account_summary()
print(f"Sold: {summary.balance}")  # Acces direct prin atribut
print(f"Ora serverului: {summary.server_time}")  # Valoarea este deja un obiect datetime
```

**Avantaje:**

- Adnotările de tip permit completarea automată în IDE.
- Valorile se accesează prin atribute, fără chei de dicționar.
- Metodele `__repr__` și `__eq__` se generează automat.
- Instanțele pot fi făcute imuabile cu `frozen=True`.

---

### Generatoare asincrone
În Python, generatoarele asincrone permit prelucrarea datelor pe măsură ce sosesc.

**Metodele de streaming returnează generatoare asincrone:**
```python
# Citește datele din generatorul asincron
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    tick = tick_data.symbol_tick
    print(f"Preț de vânzare (Bid): {tick.bid}, preț de cumpărare (Ask): {tick.ask}")
    print(f"Ora cotației: {tick.time}")

    # Poți ieși din buclă oricând
    if some_condition:
        break

# Ieșirea din buclă eliberează automat resursele fluxului
```

**Reguli de utilizare:**

- Parcurge datele cu `async for`.
- În acest API, fluxul se oprește automat când ieși cu `break`.
- Resursele fluxului se eliberează automat.
- Poți folosi `async with` pentru a delimita durata de viață a fluxului.

**Exemplu cu limită de timp:**
```python
import asyncio

try:
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        await asyncio.wait_for(process_tick(tick), timeout=5.0)
except asyncio.TimeoutError:
    print("Timpul alocat procesării a expirat")
```

---

### ➕ Proprietăți
Atribute Python a căror valoare este calculată la accesare.

**MT5Sugar oferă proprietăți pentru acces direct la valori:**

```python
# Proprietățile se accesează fără paranteze
balance = await sugar.balance       # Echivalent cu await sugar.get_balance()
equity = await sugar.equity         # Echivalent cu await sugar.get_equity()
margin = await sugar.margin         # Echivalent cu await sugar.get_margin()
free_margin = await sugar.free_margin
margin_level = await sugar.margin_level
profit = await sugar.profit

# Toate proprietățile din exemplu sunt asincrone
@property
async def balance(self) -> float:
    return await self.get_balance()
```

**Avantaje:**

- Sintaxă mai concisă.
- Acces la fel ca pentru un atribut.
- Operațiunea rămâne asincronă.
- Utile în scripturi scurte.

---

### Gestionari de context
Mecanism Python care permite eliberarea automată a resurselor la ieșirea dintr-un bloc.

**MT5Sugar acceptă sintaxa `async with`:**
```python
# Creează componentele celor trei niveluri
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

# Folosește MT5Sugar într-un gestionar de context
async with MT5Sugar(service) as sugar:
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

# Închide conexiunea când ai terminat
await account.disconnect()
```

**De ce să folosești gestionari de context?**

- Codul este mai ușor de urmărit.
- Este o convenție standard în Python.
- Utilizarea resurselor este delimitată de bloc.

**Important: închide explicit conexiunea**

La final, apelează `await account.disconnect()`. Apelul închide conexiunea gRPC persistentă (`account.channel`) și:

- închide canalul gRPC persistent (ccount.channel)
- eliberează resursele de rețea
- împiedică acumularea conexiunilor rămase deschise
- ajută la evitarea erorilor `DEADLINE_EXCEEDED` la ieșire

Fără `disconnect()`, conexiunea rămâne deschisă. Resursele pot rămâne ocupate sau pot apărea erori la închiderea programului.

**Exemplu de închidere sigură a conexiunii:**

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

    # Execută operațiunile aici
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

finally:
    await account.disconnect()  # Închide conexiunea și dacă apare o excepție
```

---

## 📦 Concepte tehnice

### Normalizare automată
Ajustarea automată a parametrilor de tranzacționare la cerințele brokerului.

**Ce se ajustează:**

- **Volumele** se rotunjesc la pasul de volum permis de broker (de exemplu, 0,01 lot).
- **Prețurile** se rotunjesc conform pasului de cotație sau preciziei instrumentului (de exemplu, cinci zecimale la EURUSD).
- **Stop Loss și Take Profit** se ajustează la precizia instrumentului.

Terminalul MT5 efectuează normalizarea atât pentru MT5Service, cât și pentru MT5Sugar.

**Exemplu:**
```python
# Trimiți volume=0.0234
# Terminalul ajustează la volume=0.02 dacă pasul brokerului este 0.01
ticket = await sugar.buy_market("EURUSD", 0.0234)
```

**Normalizare manuală, dacă este necesară:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# Citește pasul de volum
volume_step = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP
)

# Rotunjește la pasul permis
volume = 0.0234
normalized_volume = round(volume / volume_step) * volume_step
# Rezultat: 0.02

# Citește numărul de zecimale al instrumentului
digits = await service.get_symbol_integer(
    "EURUSD",
    market_info_pb2.SymbolInfoIntegerProperty.SYMBOL_DIGITS
)

# Rotunjește prețul la precizia instrumentului
price = 1.09876543
normalized_price = round(price, digits)
# Rezultat: 1.09877 pentru o cotație cu cinci zecimale
```

---

### Calculul volumului în funcție de risc

Volumul poziției se calculează în funcție de suma pe care vrei să o riști.

**Formula:** `volume = risk_amount / (stop_loss_pips * pip_value)`

**Parametri și rezultat:**

- `risk_amount` — suma pe care ești dispus să o riști, de exemplu 50 USD.
- `stop_loss_pips` — distanța până la SL, de exemplu 20 de pips.
- Rezultatul este volumul în loturi corespunzător unei pierderi teoretice de 50 USD la nivelul SL.

**Metode din MT5Sugar:**

```python
# Calculează volumul pentru riscul ales
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
# Risc de 2%, cu SL la 50 de pips

# Cumpără cu volumul calculat în funcție de risc
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

**Utilizare:** aplicarea consecventă a aceleiași reguli de risc la toate tranzacțiile.

---

### Puncte și pips
**Punct:** unitatea corespunzătoare ultimei zecimale din cotația instrumentului.

**Pip:** unitate convențională pe piața valutară (0,0001 pentru majoritatea perechilor).

**Relația dintre ele:**

- **Cotații cu cinci zecimale:** 1 pip = 10 puncte (EURUSD de la 1,10000 la 1,10010).
- **Cotații JPY cu două zecimale:** 1 pip = 1 punct (USDJPY de la 110,00 la 110,01). La trei zecimale, 1 pip = 10 puncte.

În PyMT5, interfețele care primesc distanțe în puncte folosesc această unitate indiferent de instrument. Metodele descrise mai jos acceptă explicit pips.

**Conversie:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# Citește valoarea unui punct
point = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)
# Pentru cinci zecimale, point = 0.00001

# Convertește pips în puncte
pips = 20
points = pips * 10  # Pentru perechi cotate cu cinci zecimale
```

Punctele se pot folosi pentru toate instrumentele, inclusiv perechi valutare, metale, indici și criptomonede.

---

### Metode care acceptă pips
Aceste metode permit exprimarea distanțelor în pips, o unitate familiară traderilor de pe piața valutară.

**Metode din MT5Sugar:**

```python
# Ordine la piață cu SL și TP în pips
ticket = await sugar.buy_market_with_sltp("EURUSD", 0.01, sl_pips=20, tp_pips=30)
# Poți folosi și aliasul:
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

ticket = await sugar.sell_market_with_sltp("GBPUSD", 0.01, sl_pips=20, tp_pips=30)
# Poți folosi și aliasul:
ticket = await sugar.sell_market_with_pips("GBPUSD", 0.01, sl_pips=20, tp_pips=30)

# Ordine în așteptare cu SL și TP în pips (prețul de intrare se dă ca valoare absolută)
current_ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=current_ask - 0.0020, sl_pips=15, tp_pips=30)

current_bid = await sugar.get_bid("EURUSD")
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=current_bid + 0.0020, sl_pips=15, tp_pips=30)
```

**Avantaje:**

- Specifici SL și TP în pips.
- Metoda calculează automat nivelurile de preț.
- Reduci riscul de erori de calcul manual.

---

### Trailing Stop

Stop Loss dinamic, care urmărește prețul când acesta evoluează în favoarea poziției.

**Cum funcționează:**

1. Poziția se deschide cu un SL inițial.
2. Profitul atinge pragul ales, de exemplu +40 de pips.
3. SL se mută la prețul de intrare sau la un nivel mai avantajos.
4. SL urmărește în continuare prețul la o distanță fixă.
5. Pe măsură ce mișcarea favorabilă continuă, SL poate proteja o parte din profit.

**Exemplu de implementare:**

```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def trailing_stop_logic(sugar, ticket, symbol):
    # Citește poziția pentru a-i verifica profitul
    position = await sugar.get_position_by_ticket(ticket)
    if not position:
        return

    current_profit = position.profit
    trailing_threshold = 40.0  # Dolari
    trailing_distance_pips = 20  # 20 de pips

    point = await sugar.service.get_symbol_double(
        symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT
    )
    trailing_distance = trailing_distance_pips * 10 * point  # Pentru cinci zecimale

    if current_profit >= trailing_threshold:
        current_price = await sugar.get_bid(symbol)
        new_sl = current_price - trailing_distance

        # Pentru poziția BUY, mută SL doar în sus
        if new_sl > position.sl:
            await sugar.modify_position_sltp(ticket, sl=new_sl, tp=position.tp)
```

**Utilizare:** protejarea unei părți din profit pe o piață cu tendință clară.

---

### Acoperirea riscului (hedging)
Deschiderea unei poziții în sens opus pentru a stabiliza profitul sau pierderea curentă.

**Cum funcționează:**

1. Deschizi o poziție principală, de exemplu BUY EURUSD de 0,1 lot.
2. Prețul evoluează împotriva poziției cu 50 de pips.
3. Deschizi poziția de acoperire, SELL EURUSD de 0,1 lot.
4. Expunerea direcțională netă ajunge la zero, iar pierderea din mișcarea prețului rămâne la circa 50 de pips.

**Scop:**

- Limitezi variația pierderii fără a închide imediat poziția principală prin SL.
- Acoperi expunerea în perioade de volatilitate sau la publicarea știrilor.
- Aștepți un moment mai potrivit pentru ieșire.

**Implementare:**
```python
# Poziția principală
buy_ticket = await sugar.buy_market("EURUSD", 0.1)

# ... prețul evoluează împotriva poziției ...

# Poziția de acoperire
sell_ticket = await sugar.sell_market("EURUSD", 0.1)
# Expunerea netă este zero, iar pierderea din variația prețului este fixată
```

**Atenție:** disponibilitatea hedgingului depinde de broker și de reglementările aplicabile. Brokerii din SUA nu îl oferă de obicei.

---

### Ordin în așteptare
Ordin care se declanșează automat când prețul atinge nivelul specificat.

**Tipuri:**

- **BUY LIMIT:** cumpărare sub prețul curent, dacă te aștepți la o scădere urmată de o revenire.
- **SELL LIMIT:** vânzare peste prețul curent, dacă te aștepți la o creștere urmată de o scădere.
- **BUY STOP:** cumpărare peste prețul curent, la depășirea unui prag în sus.
- **SELL STOP:** vânzare sub prețul curent, la străpungerea unui prag în jos.

**Metode din MT5Sugar:**

```python
# BUY LIMIT fără SL și TP
ticket = await sugar.buy_limit("EURUSD", 0.01, price=1.09950)

# BUY LIMIT cu SL și TP
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.09950, sl=1.09900, tp=1.10050)

# SELL STOP fără SL și TP
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)

# Pentru SELL STOP cu SL și TP, folosește sell_stop și apoi metoda de modificare
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)
await sugar.modify_position_sltp(ticket, sl=1.10000, tp=1.09900)
```

---

## 🔌 gRPC și protocoale

### gRPC

Cadru pentru apeluri de proceduri la distanță (RPC), bazat pe HTTP/2 și optimizat pentru performanță.

**În PyMT5:**

- Nivelul MT5Account trimite prin gRPC cereri către terminalul MT5.
- Serverul gRPC al terminalului este accesibil prin gateway.
- Operațiunile folosesc modelul cerere–răspuns.
- Sintaxa `async`/`await` permite apeluri fără blocare.

**Configurarea conexiunii:**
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

**Documentație:** [gRPC pentru Python](https://grpc.io/docs/languages/python/)

---

### Protobuf

Protocol Buffers este formatul Google de serializare a datelor, independent de limbajul de programare.

**În PyMT5:**

- Metodele MT5Account folosesc mesaje Protobuf de cerere și de răspuns.
- Tipurile mesajelor se generează din fișiere `.proto`.
- Serializarea se face în format binar, eficient.
- Câmpurile mesajelor au tipuri definite.

**Exemplu:**

```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# La nivelul MT5Account, metoda extrage deja valoarea din răspunsul Protobuf
balance = await account.account_info_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# Returnează un float, de exemplu 10000.0
# Metoda extrage res.data.requested_value înainte de a returna rezultatul

# La nivelul MT5Service, rezultatul este același, iar metoda are alt nume
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# Returnează un float, de exemplu 10000.0
```

**În acest exemplu, ambele niveluri returnează direct o valoare Python extrasă din răspunsul Protobuf.**

---

### ℹ️ Coduri de rezultat

Aceste coduri Protobuf arată dacă operațiunea a reușit sau din ce motiv a eșuat.

**Coduri frecvente:**

- **10009** — operațiune finalizată (`TRADE_RETCODE_DONE`)
- **10008** — ordin în așteptare plasat (`TRADE_RETCODE_PLACED`)
- **10004** — recotare
- **10006** — cerere respinsă
- **10013** — cerere nevalidă
- **10014** — volum nevalid
- **10015** — preț nevalid
- **10016** — niveluri Stop Loss sau Take Profit nevalide
- **10018** — piață închisă
- **10019** — fonduri insuficiente
- **10031** — conexiune indisponibilă la serverul de tranzacționare

**Verifică întotdeauna `returned_code` după o operațiune de tranzacționare.**

**Exemplu:**

```python
result = await account.order_send(request)

if result.returned_code == 10009:  # Operațiune finalizată (TRADE_RETCODE_DONE)
    print(f"Tranzacție reușită. Numărul ordinului: {result.order}")
elif result.returned_code == 10019:
    print("Fonduri insuficiente")
else:
    print(f"Tranzacția a eșuat. Cod: {result.returned_code}")
```

**Documentație:** [Referința codurilor de rezultat](RETURN_CODES_REFERENCE.md)

---

### 📡 Fluxuri de date
Generatoarele asincrone permit citirea datelor în timp real.

**Metode de streaming:**
```python
# Urmărește fluxul de cotații
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    if tick_data.symbol_tick:
        tick = tick_data.symbol_tick
        print(f"Preț de vânzare (Bid): {tick.bid}, preț de cumpărare (Ask): {tick.ask}")
    if should_stop:
        break  # Resursele fluxului se eliberează automat

# Urmărește evenimentele de tranzacționare
async for trade_data in account.on_trade():
    print(f"Tip: {trade_data.type}")
    if trade_data.event_data:
        print(f"Ordine noi: {len(trade_data.event_data.new_orders)}")

# Urmărește profitul pozițiilor, cu verificare la fiecare 500 ms
async for profit_data in account.on_position_profit(interval_ms=500):
    for pos in profit_data.updated_positions:
        print(f"Poziția {pos.ticket}: {pos.profit} USD")
```

**Reguli de utilizare:**

- Citește fluxul cu `async for`.
- Ieși cu `break` pentru a opri fluxul și a elibera automat resursele.
- Resursele fluxului nu trebuie eliberate manual.
- Poți stabili o limită de timp cu `asyncio.timeout` în Python 3.11 sau ulterior.

**Exemplu cu limită de timp:**
```python
import asyncio

# Pentru Python 3.11 și versiunile ulterioare
async with asyncio.timeout(60):  # Cel mult 60 de secunde
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        process(tick)

# Pentru Python 3.10 și versiunile anterioare, folosește asyncio.wait_for
try:
    await asyncio.wait_for(stream_processing(), timeout=60)
except asyncio.TimeoutError:
    pass
```

**Documentație:** [Gestionarea fluxurilor gRPC](GRPC_STREAM_MANAGEMENT.md)

---

## 🏛️ Termeni de tranzacționare

### Noțiuni de bază

Acești termeni descriu prețurile, ordinele și valorile contului pe care le întâlnești în MT5.

| Termen | Descriere | Exemplu |
|------|-------------|-------------------|
| **Bid** | Prețul la care brokerul cumpără de la tine și tu vinzi. | Bid EURUSD: 1,10000 |
| **Ask** | Prețul la care brokerul îți vinde și tu cumperi. | Ask EURUSD: 1,10002 |
| **Spread** | Diferența dintre Ask și Bid, care face parte din costul tranzacției. | 1,10002 − 1,10000 = 2 puncte (0,2 pips) |
| **Long / Buy** | Poziție de cumpărare, care câștigă dacă prețul crește. | Cumperi EURUSD la 1,10000 și închizi la 1,10050: +5 pips. |
| **Short / Sell** | Poziție de vânzare, care câștigă dacă prețul scade. | Vinzi EURUSD la 1,10000 și închizi la 1,09950: +5 pips. |
| **Poziție** | Expunere deschisă (BUY sau SELL) care poate produce profit sau pierdere. | Poziție BUY de 0,1 lot EURUSD la 1,10000, cu profit nerealizat de 50 USD. |
| **Ordin** | Instrucțiune de tranzacționare. | Ordin la piață sau ordin în așteptare. |
| **Ordin la piață** | Ordin care urmărește executarea imediată la prețul disponibil. | Cumpărare EURUSD la prețul Ask disponibil. |
| **Ordin în așteptare** | Ordin care se declanșează când cotația atinge un nivel stabilit. | BUY LIMIT la 1,09950, dacă prețul scade până acolo. |
| **Lot / Volum** | Mărimea poziției. În Forex, un lot standard reprezintă de obicei 100.000 de unități din moneda de bază. | 0,01 lot = 1.000 de unități (un microlot). |
| **Stop Loss (SL)** | Nivel de preț care declanșează închiderea pentru a limita pierderea. | De la 1,10000 până la SL la 1,09950 sunt 5 pips. |
| **Take Profit (TP)** | Nivel de preț care declanșează închiderea pentru a încasa profitul. | De la 1,10000 până la TP la 1,10050 sunt 5 pips. |
| **Pip** | Unitate convențională de variație a prețului (0,0001 pentru majoritatea perechilor valutare). | EURUSD de la 1,10000 la 1,10010 = 1 pip. |
| **Punct** | Unitatea corespunzătoare ultimei zecimale din cotație. | La o pereche precum EURUSD, cotată cu cinci zecimale, 1 pip = 10 puncte. |
| **Efect de levier** | Raportul dintre expunerea controlată și marja necesară. | La 1:100, o marjă de 1.000 USD permite o expunere de 100.000 USD. |
| **Marjă** | Suma rezervată drept garanție pentru pozițiile deschise. | O expunere de 100.000 USD la un levier de 1:100 necesită o marjă de 1.000 USD. |
| **Marjă disponibilă** | Capitalul propriu rămas după scăderea marjei utilizate. | 10.000 USD capital propriu − 1.000 USD marjă = 9.000 USD disponibili. |
| **Sold** | Fondurile din cont după înregistrarea operațiunilor finalizate. | Depozitul inițial plus rezultatul tranzacțiilor închise. |
| **Capital propriu (Equity)** | Valoarea curentă a contului, ajustată cu rezultatul pozițiilor deschise. | 10.000 USD sold + 500 USD profit nerealizat = 10.500 USD capital propriu. |
| **Profit sau pierdere nerealizată (Floating P/L)** | Rezultatul curent al pozițiilor încă deschise. | O poziție deschisă are un profit de 50 USD la cotația curentă. |
| **Nivelul marjei** | Raportul procentual dintre capitalul propriu și marja utilizată. | 10.500 USD ÷ 1.000 USD × 100 = 1.050%. |
| **Apel în marjă (Margin Call)** | Avertisment emis când nivelul marjei scade sub un prag. | Brokerul emite un avertisment la un nivel al marjei de 100%. |
| **Stop Out** | Închiderea forțată a pozițiilor dacă nivelul marjei scade sub pragul critic. | Brokerul închide poziții la un nivel al marjei de 50%. |
| **Drawdown** | Scăderea soldului sau a capitalului propriu față de un maxim anterior. | De la 11.000 USD la 10.000 USD: o scădere de 1.000 USD (9,09%). |
| **Slippage** | Diferența dintre prețul așteptat și prețul de execuție. | Ceri 1,10000, execuția are loc la 1,10003: 3 puncte (0,3 pips). |

**Exemple de utilizare în API:**

```python
# Citește prețurile
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")

# Citește starea contului
balance = await sugar.balance
equity = await sugar.equity
margin = await sugar.margin
free_margin = await sugar.free_margin

# Deschide poziții
buy_ticket = await sugar.buy_market("EURUSD", 0.01)
sell_ticket = await sugar.sell_market("EURUSD", 0.01)

# Închide pozițiile
await sugar.close_position(buy_ticket)

# Modifică SL și TP
await sugar.modify_position_sltp(buy_ticket, sl=1.09950, tp=1.10050)
```

---

### Suma riscată
Suma pe care ești dispus să o pierzi dacă poziția ajunge la Stop Loss.

**Exemplu:** la un risc de 50 USD pe tranzacție, pierderea estimată la nivelul SL este de 50 USD.

**Exemple de utilizare:**

```python
# Calculează volumul pentru un risc de 2% și un SL la 50 de pips
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)

# Deschide poziția cu volumul calculat în funcție de risc
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market("EURUSD", lot_size, sl_pips=50, tp_pips=100)
# Calculează volumul pentru un risc de 2% din sold
```

---

### Pragul de rentabilitate (breakeven)
Mutarea Stop Loss la prețul de intrare pentru a reduce riscul unei pierderi din mișcarea prețului.

**Exemplu:**

- Deschizi o poziție BUY la 1,10000.
- Prețul urcă la 1,10050 (+5 pips).
- Muți SL de la 1,09950 la 1,10000, prețul de intrare.
- Dacă ieșirea se execută la acel nivel, rezultatul înainte de costuri este zero.

**Implementare:**
```python
position = await sugar.get_position_by_ticket(ticket)
entry_price = position.price_open
breakeven_threshold = 40.0  # Pips

current_profit = position.profit
if current_profit >= breakeven_threshold:
    await sugar.modify_position_sltp(ticket, sl=entry_price, tp=position.tp)
```

---

### Tranzacționare în grilă (grid trading)
Strategie care plasează ordine în așteptare la intervale egale deasupra și sub prețul curent.

**Cum funcționează:**

1. Plasezi ordine Buy Limit sub prețul curent, de exemplu din 20 în 20 de pips.
2. Plasezi ordine Sell Limit deasupra prețului curent, la același interval.
3. Pe măsură ce prețul oscilează, ordinele se declanșează, iar pozițiile se pot închide la TP.
4. Strategia este mai potrivită pentru piețe în care prețul oscilează într-un interval.

**Exemplu:**
```
Preț: 1.10000
Ordine Buy Limit:  1.09800 (-20 de pips), 1.09600 (-40 de pips), 1.09400 (-60 de pips)
Ordine Sell Limit: 1.10200 (+20 de pips), 1.10400 (+40 de pips), 1.10600 (+60 de pips)
```

**Implementare:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

grid_step_pips = 20
levels = 5

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

for i in range(1, levels + 1):
    offset = i * grid_step_pips * 10 * point  # Convertește distanța din pips în puncte

    # Plasează Buy Limit sub Ask
    buy_price = ask - offset
    await sugar.buy_limit("EURUSD", 0.01, price=buy_price, sl=buy_price - 15*10*point, tp=buy_price + 30*10*point)

    # Plasează Sell Limit deasupra Bid
    sell_price = bid + offset
    await sugar.sell_limit("EURUSD", 0.01, price=sell_price, sl=sell_price + 15*10*point, tp=sell_price - 30*10*point)
```

**Atenție:** volatilitatea ridicată poate declanșa multe ordine și poate crește expunerea.

---

### Scalping
Strategie rapidă care urmărește profituri mici (5–25 de pips) și folosește distanțe scurte până la SL (10–20 de pips).

**Caracteristici:**

- Pozițiile se țin deschise câteva secunde sau minute.
- Rata tranzacțiilor câștigătoare este mare, iar profitul pe tranzacție este mic.
- Raportul risc–câștig este de obicei între 1:1 și 1:2.
- Strategia necesită spread-uri mici.

**Implementare:**
```python
# Deschide o poziție pentru scalping cu SL la 10 pips și TP la 15 pips
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=10, tp_pips=15)
```

---

### Tranzacționare la publicarea știrilor
Plasarea de ordine de ambele părți ale prețului curent înainte de publicarea unor știri importante.

**Cum funcționează:**

1. Înainte de publicare, plasezi un Buy Stop deasupra prețului și un Sell Stop sub el.
2. La publicare, prețul depășește unul dintre praguri.
3. Un ordin se declanșează, apoi îl anulezi pe celălalt.
4. Strategia urmărește să prindă mișcarea rapidă a prețului.

**Exemplu:**
```
Preț curent: 1.10000
Buy Stop:  1.10300 (+30 de pips)
Sell Stop: 1.09700 (-30 de pips)
Se publică știrea → prețul urcă la 1.10500 → se declanșează Buy Stop → anulezi Sell Stop.
```

**Implementare:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

offset = 30 * 10 * point  # 30 de pips

buy_ticket = await sugar.buy_stop("EURUSD", 0.01, price=ask + offset)
sell_ticket = await sugar.sell_stop("EURUSD", 0.01, price=bid - offset)

# ... așteaptă publicarea știrii ...

# Metoda delete_order nu este disponibilă în MT5Sugar
# Anulează ordinele în așteptare prin MT5Service sau MT5Account
```

**Atenție:** în perioade de volatilitate, ambele ordine se pot declanșa, iar execuția se poate face la un preț diferit de cel cerut.

---

### Limite de volum
Restricții impuse de broker asupra mărimii poziției.

**Citirea limitelor:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

min_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
max_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
step_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)
```

**Utilizare:** verificarea volumului înainte de trimiterea ordinului.

**Validare:**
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

    # Rotunjește la pasul permis
    volume = round(volume / step_vol) * step_vol
    return volume
```

---

## 🔑 Configurare

### settings.json

Exemplele își citesc configurația din **`examples/0_common/settings.json`**. Funcția `load_settings()` din `examples/0_common/demo_helpers.py` încarcă fișierul JSON direct, fără un fișier `.env`.

**Câmpuri:**
```json
{
  "user": 591129415,
  "password": "ParolaTa",
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "FxPro-MT5 Demo",
  "test_symbol": "EURUSD",
  "api_key": "TRIAL",
  "host": "mt5.mrpc.pro",
  "port": 443,
  "test_volume": 0.01
}
```

- **Obligatorii**, verificate de `load_settings()`: `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`.
- **Opțional:** `api_key`. Dacă lipsește, se folosește variabila de mediu `MRPC_API_KEY`, apoi valoarea `"TRIAL"`.
- `host`, `port` și `test_volume` sunt păstrate ca referință. Funcțiile `load_settings()` și `create_and_connect_mt5()` nu le citesc.

`grpc_server` este adresa gateway-ului MetaRPC, iar `mt_cluster` este numele serverului MT5 transmis funcției `connect_by_server_name()`.

**Utilizare:**
```python
from demo_helpers import load_settings, create_and_connect_mt5

config = load_settings()                        # Citește settings.json
account = await create_and_connect_mt5(config)  # Creează MT5Account și se conectează la serverul din config["mt_cluster"]
```

**Atenție:** `settings.json` conține date de conectare. Adaugă-l în `.gitignore` ca să nu ajungă în Git.

---

## Concepte comune mai multor componente

### Operațiuni în lot
Aplicarea aceleiași acțiuni mai multor poziții sau ordine dintr-un singur apel.

**Metode din MT5Sugar:**
```python
# Închide poziții în lot
count = await sugar.close_all_positions()          # Toate pozițiile
count = await sugar.close_all_positions("EURUSD")  # Doar pozițiile pe EURUSD
```

**Notă:** folosește metodele din MT5Service sau MT5Account pentru anularea ordinelor în așteptare.

**Utilizare:** ieșire de urgență, închiderea pozițiilor la finalul sesiunii sau resetarea unei strategii.

---

### 📝 Interogarea istoricului
Consultarea istoricului ordinelor și pozițiilor pentru analiză.

**Metode din MT5Account:**
```python
from datetime import datetime, timedelta
from MetaRpcMT5 import mt5_term_api_account_helper_pb2 as account_helper_pb2

# Citește istoricul ordinelor
end_date = datetime.now()
start_date = end_date - timedelta(days=30)

history = await account.order_history(
    from_dt=start_date,
    to_dt=end_date,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_OPEN_TIME_ASC,
    page_number=0,
    items_per_page=100
)

# Citește istoricul pozițiilor
positions = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=start_date,
    open_to=end_date,
    page=0,
    size=100
)
```

**Utilizare:** analiza performanței, întocmirea jurnalului de tranzacții și validarea strategiilor.

---

### Proiect educațional

Exemplele și funcțiile auxiliare din PyMT5 sunt materiale didactice care ilustrează utilizarea API-ului.

**Cum să folosești exemplele:**

- Studiază codul și tehnicile ilustrate.
- Adaptează exemplele la nevoile tale.
- Testează-le pe conturi demo.
- Folosește-le ca punct de pornire pentru propriile strategii.
- Evită rularea lor ca atare pe un cont real.
- Implementează și testează propriile reguli de gestionare a riscului.
- Verifică explicit tratarea erorilor în cazurile-limită.

**Reține:** exemplele sunt concepute pentru învățare și au nevoie de verificări suplimentare înainte de utilizarea în producție.

---

## Tehnici de programare în Python

### Tratarea excepțiilor
Mecanismul Python prin care poți trata erorile semnalate de API.

**Excepții specifice bibliotecii:**
```python
from MetaRpcMT5 import ConnectExceptionMT5, ApiExceptionMT5

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )
except ConnectExceptionMT5 as e:
    print(f"Conectarea a eșuat: {e}")
except ApiExceptionMT5 as e:
    print(f"Eroare API: {e}")
```

**Erori la operațiunile de tranzacționare:**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Poziție deschisă. Identificator: {ticket}")
except RuntimeError as e:
    # MT5Sugar ridică RuntimeError dacă returned_code diferă de 10009
    print(f"Tranzacția a eșuat: {e}")
except Exception as e:
    print(f"Eroare neașteptată: {e}")
```

---

### Adnotări de tip
Adnotări opționale în Python, utile pentru verificarea statică a tipurilor și pentru integrarea cu IDE-ul.

**Codul PyMT5 folosește adnotări de tip:**
```python
from typing import Optional, List
from datetime import datetime

async def get_balance(self) -> float:
    """Citește soldul contului."""
    from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2
    return await self.service.get_account_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )

async def buy_market_with_sltp(
    self,
    symbol: str,
    volume: float,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> int:
    """Trimite un ordin de cumpărare la piață.

    Rezultat:
        int: Identificatorul ordinului
    """
    pass
```

**Avantaje:**

- Completare automată în IDE.
- Verificare statică a tipurilor cu mypy.
- Semnături care documentează mai clar argumentele și rezultatele.
- Depistarea erorilor înainte de rulare.

---

### 🧱 Enumerări
Tipuri Python care grupează constante cu nume explicite.

**PyMT5 folosește enumerări pentru a face codul numeric mai ușor de înțeles:**
```python
# Enumerări din MT5Sugar
from pymt5.mt5_sugar import OrderType, Period

# Enumerări din Protobuf
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# Folosește membrii cu nume explicite ai enumerărilor
order_type = OrderType.BUY  # Valoarea numerică este 0
period = Period.TODAY       # Valoarea numerică este 0

# Proprietățile instrumentului
bid = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_BID  # Valoarea numerică este 1
)

# Proprietățile contului
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # Valoarea numerică este 0
)
```

**Documentație:** [Referință pentru utilizarea enumerărilor](ENUMS_USAGE_REFERENCE.md)

---

## Vezi și

- **[Prezentare MT5Account](../MT5Account/MT5Account.Master.Overview.md)** — referința completă pentru API-ul de nivel jos.
- **[Prezentare MT5Service](../MT5Service/MT5Service.Overview.md)** — API-ul intermediar cu metode simplificate.
- **[Referință API MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** — API-ul de nivel înalt.
- **[Gestionarea fluxurilor gRPC](GRPC_STREAM_MANAGEMENT.md)** — ghid pentru abonarea la fluxuri.
- **[Referința codurilor de rezultat](RETURN_CODES_REFERENCE.md)** — lista completă a codurilor de rezultat.
- **[Ghid pentru mediul izolat de rulare](USERCODE_SANDBOX_GUIDE.md)** — cum să scrii cod personalizat.
- **[Primul tău proiect](Your_First_Project.md)** — configurare și primii pași.
- **[Referință pentru utilizarea enumerărilor](ENUMS_USAGE_REFERENCE.md)** — enumerările disponibile.
- **[Ghid Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md)** — explorarea tipurilor Protobuf.

---

„Tranzacționează prudent, scrie cod clar și nu uita de `await`.”

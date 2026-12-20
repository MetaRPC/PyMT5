# MT5Service — Prezentarea API-ului de nivel intermediar

---

## Rolul MT5Service

**MT5Service este stratul intermediar** dintre MT5Account, care comunică prin gRPC și Protobuf, și MT5Sugar, care implementează operațiuni de nivel înalt.

### Arhitectura pe trei niveluri

```text
┌──────────────────────────────────────────────────────────┐
│ MT5Sugar — nivel înalt                                   │
│ Reguli și operațiuni de tranzacționare gata de folosit   │
└────────────────────┬─────────────────────────────────────┘
                     │  apelează metodele MT5Service
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Service — nivel intermediar                           │
│ Transformă datele Protobuf în clase de date              │
│ sau transmite apelurile către MT5Account                 │
└────────────────────┬─────────────────────────────────────┘
                     │  apelează metodele MT5Account
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Account — nivel jos                                   │
│ Apelează gRPC și returnează obiecte Protobuf             │
└────────────────────┬─────────────────────────────────────┘
                     │  gRPC
                     ▼
                     Terminalul MT5
```

### Cât prelucrează fiecare metodă

Metodele MT5Service diferă prin cât de mult prelucrează răspunsul:

- ✅ **Mult / foarte mult** — extrag câmpuri din structuri Protobuf și le reunesc în clase de date.

- ⚪ **Moderat / puțin** — extrag valori sau liste din răspunsul Protobuf.

- ⚪ **Apel direct** — transmit apelul sau actualizarea prin `return await account.method()` ori `yield data`.

MT5Service oferă interfața intermediară folosită de MT5Sugar. La apelul direct, alege metoda în funcție de prelucrarea de care ai nevoie.

---

## Navigare rapidă

### [1. Informații despre cont](./1.%20Account_Information.md)

**4 metode** — sold, capital propriu, marjă și levier

- ✅ `get_account_summary()` reunește rezultatele a cinci apeluri RPC și convertește ora serverului în `datetime`.

- ⚪ Celelalte trei metode transmit apelurile către MT5Account.

### [2. Informații despre simboluri](./2.%20Symbol_Information.md)

**13 metode** — proprietăți ale simbolurilor, cotații și condiții de tranzacționare

- ✅ 9 metode prelucrează datele Protobuf returnate de MT5Account.
- ⚪ 4 metode transmit apelurile direct.

### [3. Poziții și ordine](./3.%20Positions_Orders.md)

**5 metode** — poziții deschise, ordine în așteptare și istoric

- ✅ `get_opened_tickets()` transformă câmpurile repetate Protobuf în liste Python.

- ⚪ `get_positions_total()` extrage numărul de poziții.

- ⚪ 3 metode transmit apelurile direct.

### [4. Adâncimea pieței](./4.%20Market_Depth.md)

**3 metode** — cotații de nivel II și registrul de ordine (DOM)

- ✅ `get_market_depth()` transformă un câmp repetat Protobuf într-o listă de obiecte `BookInfo`.

- ⚪ 2 metode extrag indicatori de succes de tip `bool`.

### [5. Operațiuni de tranzacționare](./5.%20Trading_Operations.md)

**6 metode** — executarea ordinelor și calcule de marjă și profit

- ✅ `check_order()` extrage datele verificării dintr-o structură Protobuf cu mai multe niveluri.

- ✅ `place_order()` și `modify_order()` reunesc zece câmpuri într-un obiect `OrderResult`.

- ⚪ 3 metode extrag câte o valoare din răspuns.

### [6. Metode de streaming](./6.%20Streaming_Methods.md)

**5 generatoare asincrone** — tickuri, tranzacții și actualizări ale profitului

- ✅ `stream_ticks()` convertește ora în `datetime` și creează obiecte dintr-o clasă de date.

- ⚪ 4 metode transmit direct datele fluxului prin `yield data`.

---

## Cele 36 de metode după nivelul de prelucrare

### ✅ Metode care prelucrează răspunsul

**Prelucrare amplă, cu extragerea unui rezultat imbricat (1 metodă)**

- `check_order()` extrage `mql_trade_check_result` din răspuns și creează un obiect `OrderCheckResult`.

**Conversii de tipuri sau reunirea mai multor câmpuri (9 metode)**

- `get_account_summary()` reunește rezultatele a cinci apeluri RPC și convertește ora în `datetime`.
- `get_symbol_params_many()` extrage 17 câmpuri per simbol și transformă lista Protobuf.
- `get_symbol_tick()` extrage opt câmpuri și convertește marcajul temporal Unix în `datetime`.
- `get_symbol_session_quote()` convertește două valori Protobuf `Timestamp` în `datetime`.
- `get_symbol_session_trade()` convertește două valori Protobuf `Timestamp` în `datetime`.
- `place_order()` preia zece câmpuri Protobuf într-un obiect `OrderResult`.
- `modify_order()` preia zece câmpuri Protobuf într-un obiect `OrderResult`.
- `get_market_depth()` transformă câmpul repetat Protobuf într-o listă de obiecte `BookInfo`.
- `stream_ticks()` convertește `Timestamp` în `datetime` și creează obiecte `SymbolTick`.

**Extragerea sau conversia listelor și a indicatorilor (4 metode)**

- `get_symbol_margin_rate()` extrage câmpurile Protobuf într-o clasă de date.
- `get_opened_tickets()` convertește câmpurile repetate Protobuf în liste Python.
- `subscribe_market_depth()` extrage `data.opened_successfully`.
- `unsubscribe_market_depth()` extrage `data.closed_successfully`.

### ⚪ Extragerea unei valori și transmiterea apelurilor

**Extragerea unui singur câmp (8 metode)**

- `get_symbols_total()` extrage `data.total`.
- `get_symbol_double()` extrage `data.value`.
- `get_symbol_integer()` extrage `data.value`.
- `get_symbol_string()` extrage `data.value`.
- `get_positions_total()` extrage `data.total_positions`.
- `close_order()` extrage `data.returned_code`.
- `calculate_margin()` extrage `data.margin`.
- `calculate_profit()` extrage `data.profit`.

**Transmitere directă (14 metode)**

- `get_account_double()` apelează direct `account.account_info_double()`.
- `get_account_integer()` apelează direct `account.account_info_integer()`.
- `get_account_string()` apelează direct `account.account_info_string()`.
- `symbol_exist()` apelează direct `account.symbol_exist()`.
- `get_symbol_name()` apelează direct `account.symbol_name()`.
- `symbol_select()` apelează direct `account.symbol_select()`.
- `is_symbol_synchronized()` apelează direct `account.symbol_is_synchronized()`.
- `get_opened_orders()` apelează direct `account.opened_orders()`.
- `get_order_history()` apelează direct `account.order_history()`.
- `get_positions_history()` apelează direct `account.positions_history()`.
- `stream_trade_updates()` transmite fiecare actualizare prin `yield data`.
- `stream_position_profits()` transmite fiecare actualizare prin `yield data`.
- `stream_opened_tickets()` transmite fiecare actualizare prin `yield data`.
- `stream_transactions()` transmite fiecare actualizare prin `yield data`.

---

## Alegerea între MT5Service și MT5Account

### Când să folosești MT5Service

- ✅ Ai nevoie de prelucrarea descrisă în lista de mai sus.
- ✅ Vrei date sub formă de clase de date Python și valori `datetime`.
- ✅ Folosești MT5Sugar, care apelează stratul MT5Service.

### Când să apelezi MT5Account direct

- Metoda intermediară transmite apelul sau extrage doar un câmp.
- Ai nevoie de control asupra întregii structuri Protobuf.
- Vrei să eviți prelucrarea suplimentară din aplicație.
- Metoda de care ai nevoie este disponibilă în stratul de nivel jos.

**Acces la MT5Account din MT5Service**

```python
account = service.get_account()
# Poți apela acum direct metodele de nivel jos
```

---

## Exemplu de utilizare

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account  # Clientul gRPC de nivel jos
from pymt5.mt5_service import MT5Service  # Interfața de nivel intermediar
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # 1. Creează clientul gRPC MT5Account
    account = MT5Account(
        user=12345678,  # Numărul contului MT5
        password="password",
        grpc_server="mt5.mrpc.pro:443",  # Adresa implicită a serverului gRPC
        id_=uuid4()  # Identificator opțional pentru instanța terminalului
    )

    # 2. Conectează-te la serverul MT5
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",  # Numele serverului sau al clusterului brokerului
        base_chart_symbol="EURUSD",  # Simbolul folosit la inițializarea graficului
        timeout_seconds=120
    )

    # 3. Creează interfața MT5Service peste clientul MT5Account
    service = MT5Service(account)

    # 4. Citește rezumatul contului
    summary = await service.get_account_summary()
    print(f"Sold: ${summary.balance:.2f}, Capital propriu: ${summary.equity:.2f}")

    # 5. Pentru o proprietate individuală, poți apela direct MT5Account
    # Apel prin MT5Service: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
    # Apel direct: balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)

    # 6. Închide conexiunea
    await account.disconnect()

asyncio.run(main())
```

---

## Indexul metodelor

### 1. Informații despre cont (4 metode)

**Secțiune:** [Account_Information.md](./1.%20Account_Information.md)

| Metodă | Nivel de prelucrare | Ce face |
|--------|-------|--------------|
| `get_account_summary()` | ✅ Mult | Reunește rezultatele a cinci apeluri RPC și convertește ora în `datetime` |
| `get_account_double()` | ⚪ Direct | `return await account.account_info_double()` |
| `get_account_integer()` | ⚪ Direct | `return await account.account_info_integer()` |
| `get_account_string()` | ⚪ Direct | `return await account.account_info_string()` |

---

### 2. Informații despre simboluri (13 metode)

**Secțiune:** [Symbol_Information.md](./2.%20Symbol_Information.md)

| Metodă | Nivel de prelucrare | Ce face |
|--------|-------|--------------|
| `get_symbol_params_many()` | ✅ Mult | Extrage 17 câmpuri per simbol și transformă lista Protobuf |
| `get_symbol_tick()` | ✅ Mult | Extrage opt câmpuri și convertește marcajul temporal Unix în `datetime` |
| `get_symbol_session_quote()` | ✅ Mult | Convertește două valori Protobuf `Timestamp` în `datetime` |
| `get_symbol_session_trade()` | ✅ Mult | Convertește două valori Protobuf `Timestamp` în `datetime` |
| `get_symbol_margin_rate()` | ⚪ Moderat | Extrage câmpurile Protobuf într-o clasă de date |
| `get_symbols_total()` | ⚪ Puțin | Extrage `data.total` |
| `get_symbol_double()` | ⚪ Puțin | Extrage `data.value` |
| `get_symbol_integer()` | ⚪ Puțin | Extrage `data.value` |
| `get_symbol_string()` | ⚪ Puțin | Extrage `data.value` |
| `symbol_exist()` | ⚪ Direct | `return await account.symbol_exist()` |
| `get_symbol_name()` | ⚪ Direct | `return await account.symbol_name()` |
| `symbol_select()` | ⚪ Direct | `return await account.symbol_select()` |
| `is_symbol_synchronized()` | ⚪ Direct | `return await account.symbol_is_synchronized()` |

---

### 3. Poziții și ordine (5 metode)

**Secțiune:** [Positions_Orders.md](./3.%20Positions_Orders.md)

| Metodă | Nivel de prelucrare | Ce face |
|--------|-------|--------------|
| `get_opened_tickets()` | ⚪ Moderat | Convertește câmpurile repetate Protobuf în liste Python |
| `get_positions_total()` | ⚪ Puțin | Extrage `data.total_positions` |
| `get_opened_orders()` | ⚪ Direct | `return await account.opened_orders()` |
| `get_order_history()` | ⚪ Direct | `return await account.order_history()` |
| `get_positions_history()` | ⚪ Direct | `return await account.positions_history()` |

---

### 4. Adâncimea pieței (3 metode)

**Secțiune:** [Market_Depth.md](./4.%20Market_Depth.md)

| Metodă | Nivel de prelucrare | Ce face |
|--------|-------|--------------|
| `get_market_depth()` | ✅ Mult | Transformă câmpul repetat Protobuf într-o listă de obiecte `BookInfo` |
| `subscribe_market_depth()` | ⚪ Moderat | Extrage `data.opened_successfully` |
| `unsubscribe_market_depth()` | ⚪ Moderat | Extrage `data.closed_successfully` |

---

### 5. Operațiuni de tranzacționare (6 metode)

**Secțiune:** [Trading_Operations.md](./5.%20Trading_Operations.md)

| Metodă | Nivel de prelucrare | Ce face |
|--------|-------|--------------|
| `check_order()` | ✅ Foarte mult | Extrage `mql_trade_check_result` din răspuns și creează un obiect `OrderCheckResult` |
| `place_order()` | ✅ Mult | Preia zece câmpuri Protobuf într-un obiect `OrderResult` |
| `modify_order()` | ✅ Mult | Preia zece câmpuri Protobuf într-un obiect `OrderResult` |
| `close_order()` | ⚪ Puțin | Extrage `data.returned_code` |
| `calculate_margin()` | ⚪ Puțin | Extrage `data.margin` |
| `calculate_profit()` | ⚪ Puțin | Extrage `data.profit` |

---

### 6. Metode de streaming (5 generatoare asincrone)

**Secțiune:** [Streaming_Methods.md](./6.%20Streaming_Methods.md)

| Metodă | Nivel de prelucrare | Ce face |
|--------|-------|--------------|
| `stream_ticks()` | ✅ Mult | Convertește `Timestamp` în `datetime` și creează obiecte `SymbolTick` |
| `stream_trade_updates()` | ⚪ Direct | `async for data in account.on_trade(): yield data` |
| `stream_position_profits()` | ⚪ Direct | `async for data in account.on_position_profit(): yield data` |
| `stream_opened_tickets()` | ⚪ Direct | `async for data in account.on_positions_and_pending_orders_tickets(): yield data` |
| `stream_transactions()` | ⚪ Direct | `async for data in account.on_trade_transaction(): yield data` |

---

## Recomandări de utilizare

### 1. Folosește metodele care pregătesc datele pentru aplicație

```python
# Folosește metodele care reunesc sau convertesc datele
summary = await service.get_account_summary()  # Reunește rezultatele a cinci apeluri RPC
symbols, _ = await service.get_symbol_params_many("EURUSD")  # Extrage 17 câmpuri per simbol
result = await service.check_order(request)  # Extrage rezultatul verificării din structura Protobuf

# Pentru o proprietate simplă, poți apela MT5Account direct
balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)
# Apelul echivalent prin MT5Service: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
```

### 2. Verifică cererea înainte de a trimite ordinul

```python
# Verifică cererea cu check_order() înainte de a apela place_order()
check = await service.check_order(request)
if check.returned_code == 0:
    result = await service.place_order(request)
    if result.returned_code == 10009:
        print(f"Ordin executat: {result.order}")
```

### 3. Tratează erorile

```python
try:
    summary = await service.get_account_summary()
except Exception as e:
    print(f"Eroare: {e}")
```

### 4. Folosește un eveniment de anulare pentru fluxuri

```python
import asyncio

cancel_event = asyncio.Event()

# Pornește fluxul de tickuri
async for tick in service.stream_ticks(["EURUSD"], cancel_event):
    print(f"{tick.time}: {tick.bid:.5f}")  # Ora tickului este deja de tip datetime
    if should_stop:
        cancel_event.set()
```

---


**Alege metoda în funcție de datele și conversiile de care are nevoie aplicația.**

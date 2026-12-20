# Citirea ordinelor și pozițiilor active

> Obține într-un singur răspuns detaliile ordinelor în așteptare și ale pozițiilor deschise.

**Date despre API:**

* **API de nivel jos:** `MT5Account.opened_orders(...)` (definit în `package/MetaRpcMT5/mt5_account.py`)
* **Serviciu gRPC:** `mt5_term_api.AccountHelper`
* **Definiție Protobuf:** `OpenedOrders` (definit în `mt5-term-api-account-helper.proto`)

### RPC

* **Serviciu:** `mt5_term_api.AccountHelper`
* **Metodă:** `OpenedOrders(OpenedOrdersRequest) -> OpenedOrdersReply`
* **Client generat de nivel jos:** `AccountHelperStub.OpenedOrders(request, metadata, timeout)`

## 💬 Pe scurt

* **Ce face.** Returnează detaliile ordinelor în așteptare și ale pozițiilor deschise.
* **De ce e utilă.** Poți vedea starea curentă a tranzacționării și câmpurile fiecărui ordin sau ale fiecărei poziții.
* **Când o folosești.** Pentru detalii complete. Pentru total, alege `positions_total()`, iar pentru identificatori, `opened_orders_tickets()`.

---

## 🎯 Scop

Poți folosi metoda pentru a:

* citi ordinele în așteptare (Buy Limit, Sell Stop etc.);
* citi pozițiile Buy și Sell și rezultatul lor nerealizat;
* monitoriza starea contului;
* implementa logica de gestionare a pozițiilor;
* afișa ordinele și pozițiile în interfață;
* calcula expunerea totală.

---

## 📚 Tutorial

Tutorialul explică fiecare linie și include exemple:
**-> [opened_orders— cum funcționează](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**

---

## Semnătura metodei

```python
async def opened_orders(
    self,
    sort_mode: account_helper_pb2.BMT5_ENUM_OPENED_ORDER_SORT_TYPE = account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersData
```

**Mesajul cererii:**

```protobuf
message OpenedOrdersRequest {
  BMT5_ENUM_OPENED_ORDER_SORT_TYPE inputSortMode = 1;
}
```

**Mesajul răspunsului:**

```protobuf
message OpenedOrdersReply {
  oneof response {
    OpenedOrdersData data = 1;
    Error error = 2;
  }
}

message OpenedOrdersData {
  repeated OpenedOrderInfo opened_orders = 1;
  repeated PositionInfo position_infos = 2;
}
```

---

## 🔽 Parametri

| Parametru     | Tip                               | Descriere                                             |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `sort_mode` | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (enumerare) | Sortare după oră sau după identificator |
| `deadline`    | `datetime` (opțional)             | Termen-limită pentru apelul gRPC (dată și oră în UTC)              |
| `cancellation_event` | `asyncio.Event` (opțional) | Eveniment pentru anularea operațiunii                    |

**Opțiuni pentru sortare și termen-limită:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Cu sortare și termen-limită
deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

# Sortarea implicită: după ora de deschidere, de la cea mai veche
data = await account.opened_orders()
```

---

## ⬆️ Rezultat - `OpenedOrdersData`

| Câmp              | Tip                         | Tip în Python               | Descriere                              |
| ----------------- | --------------------------- | ------------------------- | ---------------------------------------- |
| `opened_orders`   | `repeated OpenedOrderInfo`  | `list[OpenedOrderInfo]`   | Lista ordinelor în așteptare |
| `position_infos`  | `repeated PositionInfo`     | `list[PositionInfo]`      | Lista pozițiilor deschise |

**Valoare returnată:** Obiectul `OpenedOrdersData` conține ambele liste, accesibile ca atribute.

### `OpenedOrderInfo`: un ordin în așteptare din `opened_orders`

| Câmp                   | Tip                           | Descriere                                            |
| ---------------------- | ----------------------------- | ------------------------------------------------------ |
| `index`                | `uint32`                      | Indexul în lista de rezultate, de la 0 |
| `ticket`               | `uint64`                      | Identificatorul unic al ordinului |
| `price_current`        | `double`                      | Prețul curent al pieței |
| `price_open`           | `double`                      | Prețul cerut la plasarea ordinului |
| `stop_limit`           | `double`                      | Prețul de declanșare Stop Limit |
| `stop_loss`            | `double`                      | Prețul Stop Loss |
| `take_profit`          | `double`                      | Prețul Take Profit |
| `volume_current`       | `double`                      | Volumul rămas de executat, în loturi |
| `volume_initial`       | `double`                      | Volumul inițial, în loturi |
| `magic_number`         | `int64`                       | Numărul magic al robotului Expert Advisor |
| `reason`               | `int32`                       | Codul motivului creării ordinului |
| `type`                 | `BMT5_ENUM_ORDER_TYPE`        | Tipul ordinului (Buy, Sell, Limit, Stop etc.) |
| `state`                | `BMT5_ENUM_ORDER_STATE`       | Starea ordinului (plasat, executat etc.) |
| `time_expiration`      | `Timestamp`                   | Ora expirării, în fusul serverului |
| `time_setup`           | `Timestamp`                   | Ora plasării, în fusul serverului |
| `time_done`            | `Timestamp`                   | Ora execuției sau a anulării, în fusul serverului |
| `type_filling`         | `BMT5_ENUM_ORDER_TYPE_FILLING`| Politica de executare |
| `type_time`            | `BMT5_ENUM_ORDER_TYPE_TIME`   | Politica de expirare |
| `position_id`          | `int64`                       | Identificatorul poziției asociate |
| `position_by_id`       | `int64`                       | Identificatorul poziției opuse pentru închiderea Close By |
| `symbol`               | `string`                      | Simbolul instrumentului |
| `external_id`          | `string`                      | Identificatorul extern al brokerului |
| `comment`              | `string`                      | Comentariul ordinului |
| `account_login`        | `int64`                       | Numărul contului titularului |
| `time_expiration_utc`  | `Timestamp`                   | Ora expirării, în UTC |
| `time_setup_utc`       | `Timestamp`                   | Ora plasării, în UTC |
| `time_done_utc`        | `Timestamp`                   | Ora execuției sau a anulării, în UTC |

### `PositionInfo`: o poziție deschisă din `position_infos`

| Câmp                    | Tip                         | Descriere                                 |
| ----------------------- | --------------------------- | ------------------------------------------- |
| `index`                 | `uint32`                    | Indexul în lista de rezultate, de la 0 |
| `ticket`                | `uint64`                    | Identificatorul unic al poziției |
| `open_time`             | `Timestamp`                 | Ora deschiderii, în fusul serverului |
| `volume`                | `double`                    | Volumul poziției, în loturi |
| `price_open`            | `double`                    | Prețul de deschidere |
| `stop_loss`             | `double`                    | Prețul Stop Loss |
| `take_profit`           | `double`                    | Prețul Take Profit |
| `price_current`         | `double`                    | Prețul curent al pieței |
| `swap`                  | `double`                    | Swap acumulat |
| `profit`                | `double`                    | Profitul sau pierderea nerealizată |
| `last_update_time`      | `Timestamp`                 | Ora ultimei actualizări, în fusul serverului |
| `type`                  | `BMT5_ENUM_POSITION_TYPE`   | Tipul poziției (Buy sau Sell) |
| `magic_number`          | `int64`                     | Numărul magic al robotului Expert Advisor |
| `identifier`            | `int64`                     | Identificatorul poziției |
| `reason`                | `BMT5_ENUM_POSITION_REASON` | Motivul deschiderii poziției |
| `symbol`                | `string`                    | Simbolul instrumentului |
| `comment`               | `string`                    | Comentariul poziției |
| `external_id`           | `string`                    | Identificatorul extern al brokerului |
| `position_commission`   | `double`                    | Comisionul poziției |
| `account_login`         | `int64`                     | Numărul contului titularului |
| `open_time_utc`         | `Timestamp`                 | Ora deschiderii, în UTC |
| `last_update_time_utc`  | `Timestamp`                 | Ora ultimei actualizări, în UTC |

---

## 🧱 Enumerări din definițiile Protobuf

> În Python, enumerările sunt disponibile în modulul `account_helper_pb2`. Metoda folosește 7 enumerări cu 40 de constante în total.

### `BMT5_ENUM_OPENED_ORDER_SORT_TYPE`

Definiție în `mt5-term-api-account-helper.proto`.

| Constantă | Valoare | Descriere |
|----------|-------|-------------|
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC` | 0 | De la cea mai veche la cea mai recentă deschidere |
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_DESC` | 1 | De la cea mai recentă la cea mai veche deschidere |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_ASC` | 2 | După identificator, în ordine crescătoare |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_DESC` | 3 | După identificator, în ordine descrescătoare |

**Utilizare:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.opened_orders(
    sort_mode=pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
)
```

### `BMT5_ENUM_ORDER_TYPE` (pentru câmpul `OpenedOrderInfo.type`)

Definiție în `mt5-term-api-account-helper.proto`.

| Constantă | Valoare | Descriere |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Ordin de cumpărare la piață (poziție long) |
| `BMT5_ORDER_TYPE_SELL` | 1 | Ordin de vânzare la piață (poziție short) |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Ordin în așteptare Buy Limit |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Ordin în așteptare Sell Limit |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Ordin în așteptare Buy Stop |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Ordin în așteptare Sell Stop |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Ordin Buy Stop Limit |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Ordin Sell Stop Limit |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Ordin de închidere prin poziție opusă |

**Utilizare:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Verifică tipul ordinului
for order in data.opened_orders:
    if order.type == pb2.BMT5_ORDER_TYPE_BUY_LIMIT:
        print(f"Ordin Buy Limit: {order.ticket}")
```

### `BMT5_ENUM_ORDER_STATE` (pentru câmpul `OpenedOrderInfo.state`)

Definiție în `mt5-term-api-account-helper.proto`.

| Constantă | Valoare | Descriere |
|----------|-------|-------------|
| `BMT5_ORDER_STATE_STARTED` | 0 | Ordin verificat, în așteptarea acceptării de către broker |
| `BMT5_ORDER_STATE_PLACED` | 1 | Ordin acceptat |
| `BMT5_ORDER_STATE_CANCELED` | 2 | Ordin anulat de client |
| `BMT5_ORDER_STATE_PARTIAL` | 3 | Ordin executat parțial |
| `BMT5_ORDER_STATE_FILLED` | 4 | Ordin executat integral |
| `BMT5_ORDER_STATE_REJECTED` | 5 | Ordin respins |
| `BMT5_ORDER_STATE_EXPIRED` | 6 | Ordin expirat |
| `BMT5_ORDER_STATE_REQUEST_ADD` | 7 | Ordin în curs de înregistrare |
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | Ordin în curs de modificare |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | Ordin în curs de anulare |

**Utilizare:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Verifică starea ordinului
for order in data.opened_orders:
    if order.state == pb2.BMT5_ORDER_STATE_PLACED:
        print(f"Ordinul {order.ticket} este activ")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING` (pentru câmpul `OpenedOrderInfo.type_filling`)

Definiție în `mt5-term-api-account-helper.proto`.

| Constantă | Valoare | Descriere |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill: execută integral sau anulează |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel: execută imediat volumul disponibil |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Return: păstrează pentru procesare volumul rămas |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel: înscrie ordinul pasiv în registru |

**Utilizare:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Verifică politica de executare
for order in data.opened_orders:
    if order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"Ordinul {order.ticket} folosește politica Fill or Kill")
```

### `BMT5_ENUM_ORDER_TYPE_TIME` (pentru câmpul `OpenedOrderInfo.type_time`)

Definiție în `mt5-term-api-account-helper.proto`.

| Constantă | Valoare | Descriere |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | Valabil până la anulare |
| `BMT5_ORDER_TIME_DAY` | 1 | Valabil până la sfârșitul zilei |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | Valabil până la ora specificată |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | Valabil până la sfârșitul zilei specificate |

**Utilizare:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Verifică valabilitatea ordinului
for order in data.opened_orders:
    if order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"Ordinul {order.ticket} este valabil până la anulare")
```

### `BMT5_ENUM_POSITION_TYPE` (pentru câmpul `PositionInfo.type`)

Definiție în `mt5-term-api-account-helper.proto`.

| Constantă | Valoare | Descriere |
|----------|-------|-------------|
| `BMT5_POSITION_TYPE_BUY` | 0 | Poziție de cumpărare (long) |
| `BMT5_POSITION_TYPE_SELL` | 1 | Poziție de vânzare (short) |

**Utilizare:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Verifică tipul poziției
for pos in data.position_infos:
    if pos.type == pb2.BMT5_POSITION_TYPE_BUY:
        print(f"Poziție long: {pos.ticket}")
```

### `BMT5_ENUM_POSITION_REASON` (pentru câmpul `PositionInfo.reason`)

Definiție în `mt5-term-api-account-helper.proto`.

| Constantă | Valoare | Descriere |
|----------|-------|-------------|
| `BMT5_POSITION_REASON_CLIENT` | 0 | Poziție deschisă manual de client |
| `BMT5_POSITION_REASON_MOBILE` | 1 | Poziție deschisă din aplicația mobilă |
| `BMT5_POSITION_REASON_WEB` | 2 | Poziție deschisă din platforma web |
| `BMT5_POSITION_REASON_EXPERT` | 3 | Poziție deschisă de un robot Expert Advisor |
| `ORDER_REASON_SL` | 4 | Poziție închisă prin Stop Loss |
| `ORDER_REASON_TP` | 5 | Poziție închisă prin Take Profit |
| `ORDER_REASON_SO` | 6 | Poziție închisă prin Stop Out |

**Utilizare:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Verifică motivul deschiderii poziției
for pos in data.position_infos:
    if pos.reason == pb2.BMT5_POSITION_REASON_EXPERT:
        print(f"Poziția {pos.ticket} a fost deschisă de un robot Expert Advisor")
```

---

## 🧩 Detalii de utilizare

* **Reconectare automată:** `execute_with_reconnect` poate restabili conexiunea după erori gRPC temporare.
* **Limită de timp:** Dacă `deadline` este `None`, apelul poate aștepta până la limita impusă de server, dacă există.
* **Liste separate:** Consultă atât lista ordinelor, cât și lista pozițiilor.
* **Conectare:** Apelează mai întâi `connect_by_host_port()` sau `connect_by_server_name()`.
* **Detalii complete:** Dacă ai nevoie doar de identificatori, `opened_orders_tickets()` oferă un răspuns mai mic.
* **Concurență:** Metoda poate fi apelată simultan din mai multe sarcini `asyncio`.
* **UUID:** Serverul generează identificatorul terminalului dacă nu îl transmiți. Pentru a-l stabili explicit, transmite `id_=uuid4()` constructorului.

---

## 🔗 Exemple de utilizare

### 1) Citește toate ordinele și pozițiile active

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def main():
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

        data = await account.opened_orders(
            sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
            deadline=deadline
        )

        print(f"Ordine în așteptare: {len(data.opened_orders)}")
        print(f"Poziții deschise: {len(data.position_infos)}")

        # Afișează pozițiile
        for pos in data.position_infos:
            print(f"Poziția nr. {pos.ticket}, {pos.symbol}: "
                  f"{pos.volume} loturi la {pos.price_open}, rezultat: ${pos.profit:.2f}")

        # Afișează ordinele
        for order in data.opened_orders:
            print(f"Ordinul nr. {order.ticket}, {order.symbol}: "
                  f"{order.volume_initial} loturi la {order.price_open}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Numără separat ordinele și pozițiile

```python
async def get_opened_summary(account: MT5Account) -> dict:
    """Calculează totalurile pentru ordinele și pozițiile active."""
    data = await account.opened_orders()

    summary = {
        "orders_count": len(data.opened_orders),
        "positions_count": len(data.position_infos),
        "total_count": len(data.opened_orders) + len(data.position_infos)
    }

    print(f"[OK] Ordine în așteptare: {summary['orders_count']}")
    print(f"[OK] Poziții deschise: {summary['positions_count']}")
    print(f"[OK] Total: {summary['total_count']}")

    return summary

# Exemplu de utilizare:
summary = await get_opened_summary(account)
```

### 3) Calculează rezultatul nerealizat total

```python
async def get_total_profit(account: MT5Account) -> float:
    """Calculează profitul sau pierderea nerealizată pentru toate pozițiile."""
    data = await account.opened_orders()

    total_profit = sum(pos.profit for pos in data.position_infos)

    print(f"Rezultat nerealizat total: ${total_profit:+.2f}")
    return total_profit

# Exemplu de utilizare:
profit = await get_total_profit(account)
if profit < 0:
    print(f"[ATENȚIE] Rezultatul nerealizat este negativ: ${profit:.2f}")
```

### 4) Caută poziții după instrument

```python
async def get_positions_by_symbol(
    account: MT5Account,
    symbol: str
) -> list:
    """Citește toate pozițiile deschise pentru instrumentul ales."""
    data = await account.opened_orders()

    positions = [
        pos for pos in data.position_infos
        if pos.symbol == symbol
    ]

    print(f"[OK] Am găsit {len(positions)} poziții pentru {symbol}")
    return positions

# Exemplu de utilizare:
eurusd_positions = await get_positions_by_symbol(account, "EURUSD")
for pos in eurusd_positions:
    print(f"  Nr. {pos.ticket}: {pos.volume} loturi, rezultat: ${pos.profit:.2f}")
```

### 5) Afișează detaliile pozițiilor

```python
async def display_positions(account: MT5Account):
    """Afișează toate pozițiile într-un tabel."""
    data = await account.opened_orders()

    if not data.position_infos:
        print("[INFO] Nu există poziții deschise")
        return

    print(f"\n{'='*80}")
    print(f"POZIȚII DESCHISE ({len(data.position_infos)})")
    print(f"{'='*80}")
    print(f"{'Nr.':<12} {'Simbol':<10} {'Volum':<8} {'Deschidere':<10} {'Curent':<10} {'Profit':<12}")
    print(f"{'-'*80}")

    for pos in data.position_infos:
        type_str = "BUY" if pos.type == 0 else "SELL"
        print(f"{pos.ticket:<12} {pos.symbol:<10} {pos.volume:<8.2f} "
              f"{pos.price_open:<10.5f} {pos.price_current:<10.5f} ${pos.profit:+11.2f}")

    total = sum(pos.profit for pos in data.position_infos)
    print(f"{'-'*80}")
    print(f"{'TOTAL:':<62} ${total:+11.2f}")
    print(f"{'='*80}\n")

# Exemplu de utilizare:
await display_positions(account)
```

### 6) Urmărește ordinele și pozițiile noi

```python
async def monitor_opened(account: MT5Account, interval: float = 5.0):
    """Urmărește modificările listei de ordine și poziții."""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders()

            # Colectează identificatorii curenți
            current_tickets = set()
            for order in data.opened_orders:
                current_tickets.add(("Ordin", order.ticket))
            for pos in data.position_infos:
                current_tickets.add(("Poziție", pos.ticket))

            # Compară cu lista anterioară
            if previous_tickets:
                new_items = current_tickets - previous_tickets
                closed_items = previous_tickets - current_tickets

                for item_type, ticket in new_items:
                    print(f"[+] Element adăugat ({item_type}): nr. {ticket}")

                for item_type, ticket in closed_items:
                    print(f"[-] Element scos din listă ({item_type}): nr. {ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[EROARE] {e}")

        await asyncio.sleep(interval)

# Exemplu de utilizare:
# await monitor_opened(account, interval=5.0)
```

### 7) Sortează pozițiile după profit

```python
async def get_worst_positions(account: MT5Account, limit: int = 5):
    """Citește pozițiile cu cele mai slabe rezultate."""
    data = await account.opened_orders()

    # Sortează crescător după profit
    sorted_positions = sorted(
        data.position_infos,
        key=lambda p: p.profit
    )

    worst = sorted_positions[:limit]

    print(f"\nPrimele {limit} poziții cu cele mai slabe rezultate:")
    for i, pos in enumerate(worst, 1):
        print(f"{i}. #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return worst

# Exemplu de utilizare:
worst = await get_worst_positions(account, limit=5)
```

### 8) Verifică dacă un instrument are o poziție deschisă

```python
async def has_position_for_symbol(
    account: MT5Account,
    symbol: str
) -> bool:
    """Verifică dacă există o poziție deschisă pentru instrument."""
    data = await account.opened_orders()

    has_pos = any(pos.symbol == symbol for pos in data.position_infos)

    if has_pos:
        print(f"[OK] Am găsit o poziție pentru {symbol}")
    else:
        print(f"[INFO] Nu există o poziție pentru {symbol}")

    return has_pos

# Exemplu de utilizare:
if not await has_position_for_symbol(account, "EURUSD"):
    print("Poți deschide o poziție nouă pe EURUSD")
```

---

## Situații frecvente

### Căutare rapidă după identificator

```python
async def get_position_by_ticket(account: MT5Account, ticket: int):
    """Caută o poziție după identificator."""
    data = await account.opened_orders()
    for pos in data.position_infos:
        if pos.ticket == ticket:
            return pos
    return None
```

### Calculul expunerii pe instrument

```python
async def get_symbol_exposure(account: MT5Account) -> dict:
    """Calculează volumul total pentru fiecare instrument."""
    data = await account.opened_orders()

    exposure = {}
    for pos in data.position_infos:
        exposure[pos.symbol] = exposure.get(pos.symbol, 0) + pos.volume

    return exposure
```

---

## 📚 Vezi și

* [positions_total](./positions_total.md) — numără pozițiile deschise.
* [opened_orders_tickets](./opened_orders_tickets.md) — citește doar identificatorii.
* [positions_history](./positions_history.md) — consultă pozițiile închise.
* [order_history](./order_history.md) — consultă istoricul ordinelor.

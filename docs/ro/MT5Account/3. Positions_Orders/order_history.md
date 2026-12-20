# Istoricul ordinelor și execuțiilor

> Consultă ordinele și execuțiile din intervalul ales, cu opțiuni de paginare.

**Date despre API:**

* **API de nivel jos:** `MT5Account.order_history(...)` (definit în `package/MetaRpcMT5/mt5_account.py`)
* **Serviciu gRPC:** `mt5_term_api.AccountHelper`
* **Definiție Protobuf:** `OrderHistory` (definit în `mt5-term-api-account-helper.proto`)
* **Enumerări:** Opt enumerări cu 66 de constante în total (una în cerere și șapte în răspuns).

### RPC

* **Serviciu:** `mt5_term_api.AccountHelper`
* **Metodă:** `OrderHistory(OrderHistoryRequest) -> OrderHistoryReply`
* **Client generat de nivel jos:** `AccountHelperStub.OrderHistory(request, metadata, timeout)`

## 💬 Pe scurt

* **Ce face.** Returnează istoricul ordinelor și al execuțiilor dintr-un interval, cu sortare și paginare.
* **De ce e utilă.** Poți analiza istoricul, calcula statistici și verifica ordinele.
* **Când o folosești.** Pentru ordine și execuții. Pentru pozițiile închise, folosește `positions_history()`.

---

## 🎯 Scop

Poți folosi metoda pentru a:

* obține ordinele și execuțiile din intervalul ales;
* analiza performanța tranzacțiilor;
* calcula statistici de profit și pierdere;
* verifica activitatea de tranzacționare;
* exporta istoricul;
* pagina rezultatele când istoricul este mare.

---

## 📚 Tutorial

Tutorialul explică fiecare linie și include exemple:
**-> [order_history— cum funcționează](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**

---

## Semnătura metodei

```python
async def order_history(
    self,
    from_dt: datetime,
    to_dt: datetime,
    sort_mode: account_helper_pb2.BMT5_ENUM_ORDER_HISTORY_SORT_TYPE = account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_ASC,
    page_number: int = 0,
    items_per_page: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OrdersHistoryData
```

**Mesajul cererii:**

```protobuf
message OrderHistoryRequest {
  google.protobuf.Timestamp inputFrom = 1;
  google.protobuf.Timestamp inputTo = 2;
  BMT5_ENUM_ORDER_HISTORY_SORT_TYPE inputSortMode = 3;
  int32 pageNumber = 4;
  int32 itemsPerPage = 5;
}
```

**Mesajul răspunsului:**

```protobuf
message OrderHistoryReply {
  oneof response {
    OrdersHistoryData data = 1;
    Error error = 2;
  }
}

message OrdersHistoryData {
  int32 arrayTotal = 1;
  int32 pageNumber = 2;
  int32 itemsPerPage = 3;
  repeated HistoryData history_data = 4;
}
```

---

## 🔽 Parametri

| Parametru       | Tip                                  | Descriere                                          |
| --------------- | ------------------------------------ | ---------------------------------------------------- |
| `from_dt` | `datetime` (obligatoriu) | Începutul intervalului, în fusul serverului |
| `to_dt` | `datetime` (obligatoriu) | Sfârșitul intervalului, în fusul serverului |
| `sort_mode` | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (enumerare) | Sortare după oră sau identificator |
| `page_number` | `int` (opțional) | Numărul paginii (implicit 0) |
| `items_per_page` | `int` (opțional) | Numărul de elemente pe pagină (implicit 0, pentru toate rezultatele) |
| `deadline`      | `datetime` (opțional)                | Termen-limită pentru apelul gRPC (dată și oră în UTC)            |
| `cancellation_event` | `asyncio.Event` (opțional)      | Eveniment pentru anularea operațiunii                        |

**Utilizare:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Citește istoricul din ultimele 7 zile
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
    page_number=0,
    items_per_page=100
)
```

---

## ⬆️ Rezultat - `OrdersHistoryData`

| Câmp            | Tip                     | Tip în Python           | Descriere                              |
| --------------- | ----------------------- | --------------------- | ---------------------------------------- |
| `arrayTotal`    | `int32`                 | `int`                 | Numărul total de înregistrări, pe toate paginile |
| `pageNumber`    | `int32`                 | `int`                 | Numărul paginii curente |
| `itemsPerPage`  | `int32`                 | `int`                 | Numărul de elemente pe pagină |
| `history_data`  | `repeated HistoryData`  | `list[HistoryData]`   | Lista ordinelor și execuțiilor din istoric |
| `next_page_token` | `string`              | `str`                 | Cursorul paginii următoare, gol la ultima pagină |

**Câmpurile fiecărei înregistrări HistoryData:**

| Câmp            | Tip                | Descriere                                          |
| --------------- | ------------------ | ---------------------------------------------------- |
| `index`         | `uint32`           | Indexul în lista de rezultate |
| `history_order` | `OrderHistoryData` | Detaliile ordinului, dacă este cazul |
| `history_deal`  | `DealHistoryData`  | Detaliile execuției, dacă este cazul |

**Câmpurile obiectului OrderHistoryData:**

- `ticket` (uint64) — identificatorul ordinului.
- `setup_time` (Timestamp) — ora plasării ordinului.
- `done_time` (Timestamp) — ora execuției ordinului.
- `state` (BMT5_ENUM_ORDER_STATE) — starea ordinului.
- `price_current` (double) — prețul curent.
- `price_open` (double) — prețul de deschidere al ordinului.
- `stop_limit` (double) — prețul Stop Limit.
- `stop_loss` (double) — nivelul Stop Loss.
- `take_profit` (double) — nivelul Take Profit.
- `volume_current` (double) — volumul rămas.
- `volume_initial` (double) — volumul inițial.
- `magic_number` (int64) — numărul magic al robotului Expert Advisor.
- `type` (BMT5_ENUM_ORDER_TYPE) — tipul ordinului.
- `time_expiration` (Timestamp) — ora expirării ordinului.
- `type_filling` (BMT5_ENUM_ORDER_TYPE_FILLING) — politica de executare.
- `type_time` (BMT5_ENUM_ORDER_TYPE_TIME) — regimul de valabilitate al ordinului.
- `position_id` (uint64) — identificatorul poziției.
- `symbol` (string) — numele instrumentului.
- `external_id` (string) — identificatorul extern.
- `comment` (string) — comentariul ordinului.
- `account_login` (int64) — numărul contului.
- `setup_time_utc` (Timestamp) — ora plasării ordinului, în UTC.
- `done_time_utc` (Timestamp) — ora execuției ordinului, în UTC.
- `time_expiration_utc` (Timestamp) — ora expirării ordinului, în UTC.

**Câmpurile obiectului DealHistoryData:**

- `ticket` (uint64) — identificatorul execuției.
- `profit` (double) — rezultatul execuției.
- `commission` (double) — comisionul.
- `fee` (double) — taxa suplimentară.
- `price` (double) — prețul de execuție.
- `stop_loss` (double) — nivelul Stop Loss la momentul execuției.
- `take_profit` (double) — nivelul Take Profit la momentul execuției.
- `swap` (double) — swap-ul.
- `volume` (double) — volumul executat.
- `entry_type` (BMT5_ENUM_DEAL_ENTRY_TYPE) — felul în care execuția afectează poziția.
- `time` (Timestamp) — ora execuției.
- `type` (BMT5_ENUM_DEAL_TYPE) — tipul execuției.
- `reason` (BMT5_ENUM_DEAL_REASON) — motivul execuției.
- `position_id` (uint64) — identificatorul poziției.
- `comment` (string) — comentariul execuției.
- `symbol` (string) — numele instrumentului.
- `external_id` (string) — identificatorul extern.
- `account_login` (int64) — numărul contului.
- `time_utc` (Timestamp) — ora execuției, în UTC.
- `order` (uint64) — identificatorul ordinului care a generat execuția.
- `magic` (int64) — numărul magic al robotului Expert Advisor.

---

## 🧱 Enumerări din definițiile Protobuf

### `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE`

Definiție în `mt5-term-api-account-helper.proto`.

| Constantă | Valoare | Descriere |
|----------|-------|-------------|
| `BMT5_SORT_BY_OPEN_TIME_ASC` | 0 | După ora deschiderii, de la cea mai veche |
| `BMT5_SORT_BY_OPEN_TIME_DESC` | 1 | După ora deschiderii, de la cea mai recentă |
| `BMT5_SORT_BY_CLOSE_TIME_ASC` | 2 | După ora închiderii, de la cea mai veche |
| `BMT5_SORT_BY_CLOSE_TIME_DESC` | 3 | După ora închiderii, de la cea mai recentă |
| `BMT5_SORT_BY_ORDER_TICKET_ID_ASC` | 4 | După identificator, în ordine crescătoare |
| `BMT5_SORT_BY_ORDER_TICKET_ID_DESC` | 5 | După identificator, în ordine descrescătoare |

**Utilizare:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
)
```

### `BMT5_ENUM_ORDER_STATE`

Definiție în `mt5-term-api-account-helper.proto`. În `OrderHistoryData` indică starea ordinului.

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

# Verifică starea ordinului din istoric
for item in data.history_data:
    if item.history_order.state == pb2.BMT5_ORDER_STATE_FILLED:
        print(f"Ordinul {item.history_order.ticket} a fost executat integral")
```

### `BMT5_ENUM_ORDER_TYPE`

Definiție în `mt5-term-api-account-helper.proto`. În `OrderHistoryData` indică tipul ordinului.

| Constantă | Valoare | Descriere |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Ordin de cumpărare la piață |
| `BMT5_ORDER_TYPE_SELL` | 1 | Ordin de vânzare la piață |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Ordin în așteptare Buy Limit |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Ordin în așteptare Sell Limit |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Ordin în așteptare Buy Stop |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Ordin în așteptare Sell Stop |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Ordin în așteptare Buy Stop Limit |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Ordin în așteptare Sell Stop Limit |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Închidere prin poziție opusă |

**Utilizare:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Selectează ordinele de cumpărare
for item in data.history_data:
    if item.history_order.type == pb2.BMT5_ORDER_TYPE_BUY:
        print(f"Ordin de cumpărare: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING`

Definiție în `mt5-term-api-account-helper.proto`. În `OrderHistoryData` indică politica de executare.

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
for item in data.history_data:
    if item.history_order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"Ordin cu politica FOK: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_TIME`

Definiție în `mt5-term-api-account-helper.proto`. În `OrderHistoryData` indică regimul de valabilitate.

| Constantă | Valoare | Descriere |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | Valabil până la anulare |
| `BMT5_ORDER_TIME_DAY` | 1 | Valabil până la sfârșitul zilei de tranzacționare |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | Valabil până la data și ora specificate |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | Valabil până la sfârșitul zilei specificate |

**Utilizare:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Verifică valabilitatea ordinului
for item in data.history_data:
    if item.history_order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"Ordin valabil până la anulare: {item.history_order.ticket}")
```

### `BMT5_ENUM_DEAL_ENTRY_TYPE`

Definiție în `mt5-term-api-account-helper.proto`. În `DealHistoryData` indică felul în care execuția afectează poziția.

| Constantă | Valoare | Descriere |
|----------|-------|-------------|
| `BMT5_DEAL_ENTRY_IN` | 0 | Deschidere sau mărire a poziției |
| `BMT5_DEAL_ENTRY_OUT` | 1 | Închidere sau reducere a poziției |
| `BMT5_DEAL_ENTRY_INOUT` | 2 | Inversarea poziției |
| `BMT5_DEAL_ENTRY_OUT_BY` | 3 | Închidere prin poziție opusă |

**Utilizare:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Verifică dacă execuția deschide sau mărește poziția
for item in data.history_data:
    if item.history_deal.entry_type == pb2.BMT5_DEAL_ENTRY_IN:
        print(f"Execuție de intrare: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_TYPE`

Definiție în `mt5-term-api-account-helper.proto`. În `DealHistoryData` indică tipul execuției.

| Constantă | Valoare | Descriere |
|----------|-------|-------------|
| `BMT5_DEAL_TYPE_BUY` | 0 | Cumpărare |
| `BMT5_DEAL_TYPE_SELL` | 1 | Vânzare |
| `BMT5_DEAL_TYPE_BALANCE` | 2 | Operațiune de sold |
| `BMT5_DEAL_TYPE_CREDIT` | 3 | Credit |
| `BMT5_DEAL_TYPE_CHARGE` | 4 | Taxă suplimentară |
| `BMT5_DEAL_TYPE_CORRECTION` | 5 | Corecție |
| `BMT5_DEAL_TYPE_BONUS` | 6 | Bonus |
| `BMT5_DEAL_TYPE_COMMISSION` | 7 | Comision suplimentar |
| `BMT5_DEAL_TYPE_COMMISSION_DAILY` | 8 | Comision zilnic |
| `BMT5_DEAL_TYPE_COMMISSION_MONTHLY` | 9 | Comision lunar |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_DAILY` | 10 | Comision zilnic al agentului |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_MONTHLY` | 11 | Comision lunar al agentului |
| `BMT5_DEAL_TYPE_INTEREST` | 12 | Dobândă |
| `BMT5_DEAL_TYPE_BUY_CANCELED` | 13 | Execuție de cumpărare anulată |
| `BMT5_DEAL_TYPE_SELL_CANCELED` | 14 | Execuție de vânzare anulată |
| `BMT5_DEAL_DIVIDEND` | 15 | Dividend |
| `BMT5_DEAL_DIVIDEND_FRANKED` | 16 | Dividend cu credit fiscal |
| `BMT5_DEAL_TAX` | 17 | Impozit |

**Utilizare:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Selectează execuțiile de cumpărare și operațiunile de sold
for item in data.history_data:
    if item.history_deal.type == pb2.BMT5_DEAL_TYPE_BUY:
        print(f"Execuție de cumpărare: {item.history_deal.ticket}")
    elif item.history_deal.type == pb2.BMT5_DEAL_TYPE_BALANCE:
        print(f"Operațiune de sold: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_REASON`

Definiție în `mt5-term-api-account-helper.proto`. În `DealHistoryData` indică motivul execuției.

| Constantă | Valoare | Descriere |
|----------|-------|-------------|
| `BMT5_DEAL_REASON_CLIENT` | 0 | Execuție inițiată manual |
| `BMT5_DEAL_REASON_MOBILE` | 1 | Execuție inițiată din aplicația mobilă |
| `BMT5_DEAL_REASON_WEB` | 2 | Execuție inițiată din platforma web |
| `BMT5_DEAL_REASON_EXPERT` | 3 | Execuție inițiată de un robot Expert Advisor |
| `BMT5_DEAL_REASON_SL` | 4 | Execuție declanșată de Stop Loss |
| `BMT5_DEAL_REASON_TP` | 5 | Execuție declanșată de Take Profit |
| `BMT5_DEAL_REASON_SO` | 6 | Execuție declanșată de Stop Out |
| `BMT5_DEAL_REASON_ROLLOVER` | 7 | Execuție rezultată din reportarea poziției |
| `BMT5_DEAL_REASON_VMARGIN` | 8 | Execuție determinată de marja de variație |
| `BMT5_DEAL_REASON_SPLIT` | 9 | Execuție rezultată dintr-o divizare a acțiunilor |
| `BMT5_DEAL_REASON_CORPORATE_ACTION` | 10 | Execuție determinată de o acțiune corporativă |

**Utilizare:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Verifică motivul execuției
for item in data.history_data:
    if item.history_deal.reason == pb2.BMT5_DEAL_REASON_SL:
        print(f"Execuție prin Stop Loss: {item.history_deal.ticket}")
    elif item.history_deal.reason == pb2.BMT5_DEAL_REASON_EXPERT:
        print(f"Execuție inițiată de un robot Expert Advisor: {item.history_deal.ticket}")
```

---

## 🧩 Detalii de utilizare

* **Ora serverului:** Transmite `from_dt` și `to_dt` în fusul serverului.
* **Paginare:** Folosește `page_number` și `items_per_page` când istoricul este mare. Setează `items_per_page=0` pentru toate rezultatele.
* **Total:** Câmpul `arrayTotal` indică numărul de înregistrări de pe toate paginile.
* **Reconectare automată:** Clientul poate restabili conexiunea după erori gRPC temporare.
* **Conectare:** Apelează mai întâi `connect_by_host_port()` sau `connect_by_server_name()`.
* **Concurență:** Metoda poate fi apelată simultan din mai multe sarcini `asyncio`.
* **UUID:** Serverul generează identificatorul terminalului dacă nu îl transmiți.
  Pentru a-l stabili explicit, transmite `id_=uuid4()` constructorului.
  
---

## 🔗 Exemple de utilizare

### 1) Citește istoricul din ultimele 7 zile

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
        # Intervalul ultimelor 7 zile
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=7)

        data = await account.order_history(
            from_dt=from_dt,
            to_dt=to_dt,
            sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
            items_per_page=100
        )

        print(f"Număr total de înregistrări: {data.arrayTotal}")
        print(f"Înregistrări primite: {len(data.history_data)}")

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                print(f"Execuția nr. {deal.ticket}: ${deal.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Parcurge istoricul pe pagini

```python
async def get_all_history_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """Citește toate paginile din istoric."""
    all_records = []
    page = 0

    while True:
        data = await account.order_history(
            from_dt=from_dt,
            to_dt=to_dt,
            sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_ASC,
            page_number=page,
            items_per_page=page_size
        )

        print(f"[OK] Pagina {page + 1}: {len(data.history_data)} înregistrări")

        all_records.extend(data.history_data)

        # Verifică dacă ai citit toate înregistrările
        if len(all_records) >= data.arrayTotal:
            break

        page += 1

    print(f"[OK] Număr total de înregistrări citite: {len(all_records)}")
    return all_records

# Exemplu de utilizare:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
history = await get_all_history_paginated(account, from_dt, to_dt)
```

### 3) Calculează profitul total dintr-un interval

```python
async def calculate_period_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """Calculează profitul total pentru intervalul ales."""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0  # Citește toate înregistrările
    )

    total_profit = 0.0
    for item in data.history_data:
        if item.history_deal:
            total_profit += item.history_deal.profit

    print(f"Profit total ({from_dt.date()} – {to_dt.date()}): ${total_profit:+.2f}")
    return total_profit

# Exemplu de utilizare:
from_dt = datetime(2024, 1, 1)
to_dt = datetime(2024, 1, 31)
profit = await calculate_period_profit(account, from_dt, to_dt)
```

### 4) Citește istoricul de astăzi

```python
async def get_today_history(account: MT5Account):
    """Citește execuțiile din ziua curentă."""
    now = datetime.now(timezone.utc)
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)

    data = await account.order_history(
        from_dt=today_start,
        to_dt=now,
        sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
    )

    print(f"\nActivitatea de tranzacționare de astăzi:")
    print(f"Număr total de înregistrări: {data.arrayTotal}")

    for item in data.history_data:
        if item.history_deal:
            deal = item.history_deal
            time = deal.time.ToDatetime()
            print(f"  {time.strftime('%H:%M:%S')} - "
                  f"#{deal.ticket} {deal.symbol}: ${deal.profit:+.2f}")

    return data

# Exemplu de utilizare:
await get_today_history(account)
```

### 5) Exportă istoricul în format CSV

```python
import csv

async def export_history_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "order_history.csv"
):
    """Exportă istoricul ordinelor într-un fișier CSV."""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Nr. execuție', 'Oră', 'Simbol', 'Tip', 'Volum',
            'Preț', 'Profit', 'Comision', 'Swap'
        ])

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                time = deal.time.ToDatetime()
                writer.writerow([
                    deal.ticket,
                    time.strftime('%Y-%m-%d %H:%M:%S'),
                    deal.symbol,
                    deal.type,
                    deal.volume,
                    deal.price,
                    deal.profit,
                    deal.commission,
                    deal.swap
                ])

    print(f"[OK] Am exportat {data.arrayTotal} înregistrări în {filename}")

# Exemplu de utilizare:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_history_to_csv(account, from_dt, to_dt)
```

### 6) Compară tranzacțiile câștigătoare cu cele în pierdere

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Analizează tranzacțiile câștigătoare și pe cele în pierdere."""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for item in data.history_data:
        if item.history_deal:
            profit = item.history_deal.profit
            if profit > 0:
                wins += 1
                total_win_profit += profit
            elif profit < 0:
                losses += 1
                total_loss_profit += profit

    total_trades = wins + losses
    win_rate = (wins / total_trades * 100) if total_trades > 0 else 0

    result = {
        "total_trades": total_trades,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "total_win_profit": total_win_profit,
        "total_loss_profit": total_loss_profit,
        "net_profit": total_win_profit + total_loss_profit
    }

    print(f"\nStatistici de tranzacționare:")
    print(f"  Număr total de tranzacții: {total_trades}")
    print(f"  Câștigătoare: {wins} ({win_rate:.1f}%)")
    print(f"  Cu pierdere: {losses}")
    print(f"  Câștig total: ${total_win_profit:.2f}")
    print(f"  Pierdere totală: ${total_loss_profit:.2f}")
    print(f"  Profit net: ${result['net_profit']:+.2f}")

    return result

# Exemplu de utilizare:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_win_loss(account, from_dt, to_dt)
```

---

## Situații frecvente

### Filtrarea istoricului după instrument

```python
async def get_symbol_history(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """Filtrează istoricul după instrument."""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt)

    symbol_deals = [
        item for item in data.history_data
        if item.history_deal and item.history_deal.symbol == symbol
    ]

    return symbol_deals
```

### Calculul profitului pe zile

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """Calculează profitul pe zile."""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt, items_per_page=0)

    daily_profit = defaultdict(float)

    for item in data.history_data:
        if item.history_deal:
            deal = item.history_deal
            date = deal.time.ToDatetime().date()
            daily_profit[date] += deal.profit

    return dict(daily_profit)
```

---

## 📚 Vezi și

* [positions_history](./positions_history.md) — consultă pozițiile închise.
* [opened_orders](./opened_orders.md) — consultă ordinele active.
* [positions_total](./positions_total.md) — numără pozițiile deschise.

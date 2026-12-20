# Získání historických pokynů

> **Požadavek:** historická data pokynů v zadaném časovém rozsahu s podporou stránkování.

**Informace o API:**

* **Nízkoúrovňové API:** `MT5Account.order_history(...)` (definováno v `package/MetaRpcMT5/mt5_account.py`)
* **gRPC služba:** `mt5_term_api.AccountHelper`
* **Definice proto:** `OrderHistory` (definováno v `mt5-term-api-account-helper.proto`)
* **Enumy v této metodě:** 8 enumů s celkem 66 konstantami (1 vstupní, 7 výstupních)

### RPC

* **Služba:** `mt5_term_api.AccountHelper`
* **Metoda:** `OrderHistory(OrderHistoryRequest) -> OrderHistoryReply`
* **Nízkoúrovňový klient (generovaný):** `AccountHelperStub.OrderHistory(request, metadata, timeout)`

## 💬 Jen to podstatné

* **Co to je.** Získání historických pokynů a obchodů v časovém rozsahu s řazením a stránkováním.
* **Proč to potřebujete.** Analýza obchodní historie, výpočet statistik, audit pokynů.
* **Kdy to použít.** Použijte pro historii pokynů. Pro uzavřené pozice použijte `positions_history()`.

---

## 🎯 Účel

Použijte to pro získání historických obchodních dat:

* Získání minulých pokynů a obchodů v rozsahu dat
* Analýza obchodní výkonnosti
* Výpočet statistik zisku/ztráty
* Audit obchodní aktivity
* Export obchodní historie
* Podpora stránkování pro velké datové sady

---

## 📚 Návod

Podrobné vysvětlení řádek po řádku s příklady najdete zde:
**-> [order_history - Jak to funguje](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**

---

## Signatura metody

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

**Zpráva požadavku:**

```protobuf
message OrderHistoryRequest {
  google.protobuf.Timestamp inputFrom = 1;
  google.protobuf.Timestamp inputTo = 2;
  BMT5_ENUM_ORDER_HISTORY_SORT_TYPE inputSortMode = 3;
  int32 pageNumber = 4;
  int32 itemsPerPage = 5;
}
```

**Zpráva odpovědi:**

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

## 🔽 Vstup

| Parametr        | Typ                                  | Popis                                                |
| --------------- | ------------------------------------ | ---------------------------------------------------- |
| `from_dt`       | `datetime` (povinný)                 | Počáteční čas dotazu historie (čas serveru)          |
| `to_dt`         | `datetime` (povinný)                 | Koncový čas dotazu historie (čas serveru)            |
| `sort_mode`     | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (enum) | Režim řazení (podle času nebo ID ticketu)      |
| `page_number`   | `int` (volitelný)                    | Číslo stránky pro stránkování (výchozí 0)            |
| `items_per_page`| `int` (volitelný)                    | Položek na stránku (výchozí 0 = vše)                 |
| `deadline`      | `datetime` (volitelný)               | Deadline pro volání gRPC (datetime v UTC)            |
| `cancellation_event` | `asyncio.Event` (volitelný)     | Událost pro zrušení operace                          |

**Použití:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Získání historie za posledních 7 dní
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

## ⬆️ Výstup - `OrdersHistoryData`

| Pole            | Typ                     | Python typ            | Popis                                    |
| --------------- | ----------------------- | --------------------- | ---------------------------------------- |
| `arrayTotal`    | `int32`                 | `int`                 | Celkový počet záznamů (všechny stránky)  |
| `pageNumber`    | `int32`                 | `int`                 | Číslo aktuální stránky                   |
| `itemsPerPage`  | `int32`                 | `int`                 | Položek na stránku                       |
| `history_data`  | `repeated HistoryData`  | `list[HistoryData]`   | Seznam historických záznamů pokynů/obchodů |
| `next_page_token` | `string`              | `str`                 | Kurzor pro další stránku (prázdný, pokud poslední) |

**Každý HistoryData obsahuje:**

| Pole            | Typ                | Popis                                                |
| --------------- | ------------------ | ---------------------------------------------------- |
| `index`         | `uint32`           | Index v sadě výsledků                                |
| `history_order` | `OrderHistoryData` | Detaily pokynu (pokud se uplatní)                    |
| `history_deal`  | `DealHistoryData`  | Detaily obchodu (pokud se uplatní)                   |

**Pole OrderHistoryData:**

- `ticket` (uint64) - Číslo ticketu pokynu
- `setup_time` (Timestamp) - Čas zadání pokynu
- `done_time` (Timestamp) - Čas provedení pokynu
- `state` (BMT5_ENUM_ORDER_STATE) - Stav pokynu
- `price_current` (double) - Aktuální cena
- `price_open` (double) - Otevírací cena pokynu
- `stop_limit` (double) - Cena stop limit
- `stop_loss` (double) - Úroveň stop loss
- `take_profit` (double) - Úroveň take profit
- `volume_current` (double) - Aktuální objem
- `volume_initial` (double) - Počáteční objem
- `magic_number` (int64) - ID Expert Advisoru
- `type` (BMT5_ENUM_ORDER_TYPE) - Typ pokynu
- `time_expiration` (Timestamp) - Čas expirace pokynu
- `type_filling` (BMT5_ENUM_ORDER_TYPE_FILLING) - Typ vyplnění
- `type_time` (BMT5_ENUM_ORDER_TYPE_TIME) - Doba platnosti pokynu
- `position_id` (uint64) - Ticket pozice
- `symbol` (string) - Název symbolu
- `external_id` (string) - Externí ID
- `comment` (string) - Komentář pokynu
- `account_login` (int64) - Login účtu
- `setup_time_utc` (Timestamp) - Čas zadání pokynu (UTC)
- `done_time_utc` (Timestamp) - Čas provedení pokynu (UTC)
- `time_expiration_utc` (Timestamp) - Čas expirace pokynu (UTC)

**Pole DealHistoryData:**

- `ticket` (uint64) - Číslo ticketu obchodu
- `profit` (double) - Zisk obchodu
- `commission` (double) - Provize
- `fee` (double) - Dodatečný poplatek
- `price` (double) - Cena obchodu
- `stop_loss` (double) - Úroveň stop loss v době obchodu
- `take_profit` (double) - Úroveň take profit v době obchodu
- `swap` (double) - Swap
- `volume` (double) - Objem obchodu
- `entry_type` (BMT5_ENUM_DEAL_ENTRY_TYPE) - Typ vstupu
- `time` (Timestamp) - Čas obchodu
- `type` (BMT5_ENUM_DEAL_TYPE) - Typ obchodu
- `reason` (BMT5_ENUM_DEAL_REASON) - Důvod obchodu
- `position_id` (uint64) - ID pozice
- `comment` (string) - Komentář obchodu
- `symbol` (string) - Název symbolu
- `external_id` (string) - Externí ID
- `account_login` (int64) - Login účtu
- `time_utc` (Timestamp) - Čas obchodu (UTC)
- `order` (uint64) - Ticket pokynu, který obchod vygeneroval
- `magic` (int64) - Magic number Expert Advisoru

---

## 🧱 Související enumy (z proto)

### `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE`

Definováno v `mt5-term-api-account-helper.proto`.

| Konstanta | Hodnota | Popis |
|----------|-------|-------------|
| `BMT5_SORT_BY_OPEN_TIME_ASC` | 0 | Řadit podle času otevření vzestupně |
| `BMT5_SORT_BY_OPEN_TIME_DESC` | 1 | Řadit podle času otevření sestupně |
| `BMT5_SORT_BY_CLOSE_TIME_ASC` | 2 | Řadit podle času uzavření vzestupně |
| `BMT5_SORT_BY_CLOSE_TIME_DESC` | 3 | Řadit podle času uzavření sestupně |
| `BMT5_SORT_BY_ORDER_TICKET_ID_ASC` | 4 | Řadit podle ID ticketu vzestupně |
| `BMT5_SORT_BY_ORDER_TICKET_ID_DESC` | 5 | Řadit podle ID ticketu sestupně |

**Použití:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
)
```

### `BMT5_ENUM_ORDER_STATE`

Definováno v `mt5-term-api-account-helper.proto`. Používá se v `OrderHistoryData` k označení stavu pokynu.

| Konstanta | Hodnota | Popis |
|----------|-------|-------------|
| `BMT5_ORDER_STATE_STARTED` | 0 | Pokyn zkontrolován, ale brokerem dosud nepřijat |
| `BMT5_ORDER_STATE_PLACED` | 1 | Pokyn přijat |
| `BMT5_ORDER_STATE_CANCELED` | 2 | Pokyn zrušen klientem |
| `BMT5_ORDER_STATE_PARTIAL` | 3 | Pokyn částečně proveden |
| `BMT5_ORDER_STATE_FILLED` | 4 | Pokyn plně proveden |
| `BMT5_ORDER_STATE_REJECTED` | 5 | Pokyn zamítnut |
| `BMT5_ORDER_STATE_EXPIRED` | 6 | Pokyn vypršel |
| `BMT5_ORDER_STATE_REQUEST_ADD` | 7 | Pokyn se registruje (zadávání do obchodního systému) |
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | Pokyn se upravuje (změna jeho parametrů) |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | Pokyn se maže (mazání z obchodního systému) |

**Použití:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Kontrola stavu pokynu v historii
for item in data.history_data:
    if item.history_order.state == pb2.BMT5_ORDER_STATE_FILLED:
        print(f"Pokyn {item.history_order.ticket} byl vyplněn")
```

### `BMT5_ENUM_ORDER_TYPE`

Definováno v `mt5-term-api-account-helper.proto`. Používá se v `OrderHistoryData` k označení typu pokynu.

| Konstanta | Hodnota | Popis |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Tržní pokyn Buy |
| `BMT5_ORDER_TYPE_SELL` | 1 | Tržní pokyn Sell |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Čekající pokyn Buy Limit |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Čekající pokyn Sell Limit |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Čekající pokyn Buy Stop |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Čekající pokyn Sell Stop |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Čekající pokyn Buy Stop Limit |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Čekající pokyn Sell Stop Limit |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Uzavření opačnou pozicí |

**Použití:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Filtrování nákupních pokynů
for item in data.history_data:
    if item.history_order.type == pb2.BMT5_ORDER_TYPE_BUY:
        print(f"Pokyn Buy: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING`

Definováno v `mt5-term-api-account-helper.proto`. Používá se v `OrderHistoryData` k označení typu vyplnění pokynu.

| Konstanta | Hodnota | Popis |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel |

**Použití:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Kontrola typu vyplnění
for item in data.history_data:
    if item.history_order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"Pokyn FOK: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_TIME`

Definováno v `mt5-term-api-account-helper.proto`. Používá se v `OrderHistoryData` k označení doby platnosti pokynu.

| Konstanta | Hodnota | Popis |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | Good till cancel |
| `BMT5_ORDER_TIME_DAY` | 1 | Good till current trade day |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | Good till specified date |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | Good till specified day |

**Použití:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Kontrola typu času
for item in data.history_data:
    if item.history_order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"Pokyn GTC: {item.history_order.ticket}")
```

### `BMT5_ENUM_DEAL_ENTRY_TYPE`

Definováno v `mt5-term-api-account-helper.proto`. Používá se v `DealHistoryData` k označení typu vstupu obchodu.

| Konstanta | Hodnota | Popis |
|----------|-------|-------------|
| `BMT5_DEAL_ENTRY_IN` | 0 | Vstup dovnitř |
| `BMT5_DEAL_ENTRY_OUT` | 1 | Vstup ven |
| `BMT5_DEAL_ENTRY_INOUT` | 2 | Obrat |
| `BMT5_DEAL_ENTRY_OUT_BY` | 3 | Uzavření opačnou pozicí |

**Použití:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Kontrola typu vstupu obchodu
for item in data.history_data:
    if item.history_deal.entry_type == pb2.BMT5_DEAL_ENTRY_IN:
        print(f"Obchod vstup dovnitř: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_TYPE`

Definováno v `mt5-term-api-account-helper.proto`. Používá se v `DealHistoryData` k označení typu obchodu.

| Konstanta | Hodnota | Popis |
|----------|-------|-------------|
| `BMT5_DEAL_TYPE_BUY` | 0 | Buy |
| `BMT5_DEAL_TYPE_SELL` | 1 | Sell |
| `BMT5_DEAL_TYPE_BALANCE` | 2 | Zůstatek |
| `BMT5_DEAL_TYPE_CREDIT` | 3 | Kredit |
| `BMT5_DEAL_TYPE_CHARGE` | 4 | Dodatečný poplatek |
| `BMT5_DEAL_TYPE_CORRECTION` | 5 | Korekce |
| `BMT5_DEAL_TYPE_BONUS` | 6 | Bonus |
| `BMT5_DEAL_TYPE_COMMISSION` | 7 | Dodatečná provize |
| `BMT5_DEAL_TYPE_COMMISSION_DAILY` | 8 | Denní provize |
| `BMT5_DEAL_TYPE_COMMISSION_MONTHLY` | 9 | Měsíční provize |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_DAILY` | 10 | Denní provize agenta |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_MONTHLY` | 11 | Měsíční provize agenta |
| `BMT5_DEAL_TYPE_INTEREST` | 12 | Úroková sazba |
| `BMT5_DEAL_TYPE_BUY_CANCELED` | 13 | Zrušený nákupní obchod |
| `BMT5_DEAL_TYPE_SELL_CANCELED` | 14 | Zrušený prodejní obchod |
| `BMT5_DEAL_DIVIDEND` | 15 | Dividenda |
| `BMT5_DEAL_DIVIDEND_FRANKED` | 16 | Franked dividenda |
| `BMT5_DEAL_TAX` | 17 | Daň |

**Použití:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Filtrování nákupních/prodejních obchodů
for item in data.history_data:
    if item.history_deal.type == pb2.BMT5_DEAL_TYPE_BUY:
        print(f"Nákupní obchod: {item.history_deal.ticket}")
    elif item.history_deal.type == pb2.BMT5_DEAL_TYPE_BALANCE:
        print(f"Operace se zůstatkem: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_REASON`

Definováno v `mt5-term-api-account-helper.proto`. Používá se v `DealHistoryData` k označení důvodu obchodu.

| Konstanta | Hodnota | Popis |
|----------|-------|-------------|
| `BMT5_DEAL_REASON_CLIENT` | 0 | Obchod zadán ručně |
| `BMT5_DEAL_REASON_MOBILE` | 1 | Obchod zadán z mobilu |
| `BMT5_DEAL_REASON_WEB` | 2 | Obchod zadán z webu |
| `BMT5_DEAL_REASON_EXPERT` | 3 | Obchod zadán expertem |
| `BMT5_DEAL_REASON_SL` | 4 | Obchod zadán kvůli Stop Loss |
| `BMT5_DEAL_REASON_TP` | 5 | Obchod zadán kvůli Take Profit |
| `BMT5_DEAL_REASON_SO` | 6 | Obchod zadán kvůli Stop Out |
| `BMT5_DEAL_REASON_ROLLOVER` | 7 | Obchod kvůli rolloveru |
| `BMT5_DEAL_REASON_VMARGIN` | 8 | Obchod kvůli variační marži |
| `BMT5_DEAL_REASON_SPLIT` | 9 | Obchod kvůli splitu |
| `BMT5_DEAL_REASON_CORPORATE_ACTION` | 10 | Obchod kvůli korporátní akci |

**Použití:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Kontrola důvodu obchodu
for item in data.history_data:
    if item.history_deal.reason == pb2.BMT5_DEAL_REASON_SL:
        print(f"Obchod Stop Loss: {item.history_deal.ticket}")
    elif item.history_deal.reason == pb2.BMT5_DEAL_REASON_EXPERT:
        print(f"Obchod EA: {item.history_deal.ticket}")
```

---

## 🧩 Poznámky a tipy

* **Čas serveru:** Parametry `from_dt` a `to_dt` používají čas serveru, nikoli UTC.
* **Stránkování:** Pro velké datové sady použijte `page_number` a `items_per_page`. Nastavte `items_per_page=0` pro získání všech výsledků.
* **Celkový počet:** Pole `arrayTotal` ukazuje celkový počet záznamů napříč všemi stránkami.
* **Automatické opětovné připojení:** Vestavěná ochrana proti přechodným chybám gRPC.
* **Vyžadováno připojení:** Nejprve zavolejte `connect_by_host_port()` nebo `connect_by_server_name()`.
* **Bezpečnost pro vlákna:** Lze bezpečně volat souběžně z více asyncio úloh.
* **Zacházení s UUID:** UUID instance terminálu je automaticky generováno serverem, pokud není zadáno.
  Pro explicitní kontrolu (např. ve streamovacích scénářích) předejte konstruktoru `id_=uuid4()`.
  
---

## 🔗 Příklady použití

### 1) Získání historie za posledních 7 dní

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
        # Posledních 7 dní
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=7)

        data = await account.order_history(
            from_dt=from_dt,
            to_dt=to_dt,
            sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
            items_per_page=100
        )

        print(f"Celkem záznamů: {data.arrayTotal}")
        print(f"Vráceno: {len(data.history_data)} záznamů")

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                print(f"Obchod #{deal.ticket}: ${deal.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Získání historie se stránkováním

```python
async def get_all_history_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """Získání všech záznamů historie pomocí stránkování"""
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

        print(f"[OK] Stránka {page + 1}: {len(data.history_data)} záznamů")

        all_records.extend(data.history_data)

        # Kontrola, zda máme všechny záznamy
        if len(all_records) >= data.arrayTotal:
            break

        page += 1

    print(f"[OK] Celkem získaných záznamů: {len(all_records)}")
    return all_records

# Použití:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
history = await get_all_history_paginated(account, from_dt, to_dt)
```

### 3) Výpočet celkového zisku za období

```python
async def calculate_period_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """Výpočet celkového zisku za časové období"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0  # Získat vše
    )

    total_profit = 0.0
    for item in data.history_data:
        if item.history_deal:
            total_profit += item.history_deal.profit

    print(f"Celkový zisk ({from_dt.date()} až {to_dt.date()}): ${total_profit:+.2f}")
    return total_profit

# Použití:
from_dt = datetime(2024, 1, 1)
to_dt = datetime(2024, 1, 31)
profit = await calculate_period_profit(account, from_dt, to_dt)
```

### 4) Získání dnešní obchodní historie

```python
async def get_today_history(account: MT5Account):
    """Získání všech dnešních obchodů"""
    now = datetime.now(timezone.utc)
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)

    data = await account.order_history(
        from_dt=today_start,
        to_dt=now,
        sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
    )

    print(f"\nDnešní obchodní aktivita:")
    print(f"Celkem záznamů: {data.arrayTotal}")

    for item in data.history_data:
        if item.history_deal:
            deal = item.history_deal
            time = deal.time.ToDatetime()
            print(f"  {time.strftime('%H:%M:%S')} - "
                  f"#{deal.ticket} {deal.symbol}: ${deal.profit:+.2f}")

    return data

# Použití:
await get_today_history(account)
```

### 5) Export historie do CSV

```python
import csv

async def export_history_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "order_history.csv"
):
    """Export historie pokynů do souboru CSV"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Time', 'Symbol', 'Type', 'Volume',
            'Price', 'Profit', 'Commission', 'Swap'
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

    print(f"[OK] Exportováno {data.arrayTotal} záznamů do {filename}")

# Použití:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_history_to_csv(account, from_dt, to_dt)
```

### 6) Získání ziskových vs. ztrátových obchodů

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Analýza ziskových vs. ztrátových obchodů"""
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

    print(f"\nObchodní statistiky:")
    print(f"  Celkem obchodů: {total_trades}")
    print(f"  Výhry: {wins} ({win_rate:.1f}%)")
    print(f"  Ztráty: {losses}")
    print(f"  Zisk z výher: ${total_win_profit:.2f}")
    print(f"  Zisk ze ztrát: ${total_loss_profit:.2f}")
    print(f"  Čistý zisk: ${result['net_profit']:+.2f}")

    return result

# Použití:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_win_loss(account, from_dt, to_dt)
```

---

## Běžné vzory

### Získání historie pro konkrétní symbol

```python
async def get_symbol_history(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """Filtrování historie podle symbolu"""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt)

    symbol_deals = [
        item for item in data.history_data
        if item.history_deal and item.history_deal.symbol == symbol
    ]

    return symbol_deals
```

### Výpočet denního zisku

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """Výpočet zisku za den"""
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

## 📚 Viz také

* [positions_history](./positions_history.md) - Získání historických uzavřených pozic
* [opened_orders](./opened_orders.md) - Získání aktuálně otevřených pokynů
* [positions_total](./positions_total.md) - Získání počtu otevřených pozic

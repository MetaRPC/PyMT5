# Získání aktuálně otevřených pokynů a pozic

> **Požadavek:** kompletní snímek všech aktuálně otevřených pokynů a pozic s úplnými detaily.

**Informace o API:**

* **Nízkoúrovňové API:** `MT5Account.opened_orders(...)` (definováno v `package/MetaRpcMT5/mt5_account.py`)
* **gRPC služba:** `mt5_term_api.AccountHelper`
* **Definice proto:** `OpenedOrders` (definováno v `mt5-term-api-account-helper.proto`)

### RPC

* **Služba:** `mt5_term_api.AccountHelper`
* **Metoda:** `OpenedOrders(OpenedOrdersRequest) -> OpenedOrdersReply`
* **Nízkoúrovňový klient (generovaný):** `AccountHelperStub.OpenedOrders(request, metadata, timeout)`

## 💬 Jen to podstatné

* **Co to je.** Získání vyčerpávajících detailů všech čekajících pokynů a otevřených pozic.
* **Proč to potřebujete.** Kompletní přehled o aktuálním obchodním stavu s úplnými detaily pokynů/pozic.
* **Kdy to použít.** Použijte pro úplné detaily. Pro pouhé počty použijte `positions_total()`, pro samotná ID ticketů `opened_orders_tickets()`.

---

## 🎯 Účel

Použijte to pro získání podrobných informací o aktuálních pokynech a pozicích:

* Získání všech čekajících pokynů (Buy Limit, Sell Stop atd.)
* Získání všech otevřených pozic (Buy/Sell s P/L)
* Sledování aktuálního obchodního stavu
* Implementace logiky správy pozic
* Zobrazení aktuálních pokynů/pozic v UI
* Výpočet celkové expozice

---

## 📚 Návod

Podrobné vysvětlení řádek po řádku s příklady najdete zde:
**-> [opened_orders - Jak to funguje](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**

---

## Signatura metody

```python
async def opened_orders(
    self,
    sort_mode: account_helper_pb2.BMT5_ENUM_OPENED_ORDER_SORT_TYPE = account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersData
```

**Zpráva požadavku:**

```protobuf
message OpenedOrdersRequest {
  BMT5_ENUM_OPENED_ORDER_SORT_TYPE inputSortMode = 1;
}
```

**Zpráva odpovědi:**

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

## 🔽 Vstup

| Parametr      | Typ                               | Popis                                                   |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `sort_mode`   | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (enum) | Režim řazení pokynů (podle času nebo ID ticketu) |
| `deadline`    | `datetime` (volitelný)            | Deadline pro volání gRPC (datetime v UTC)              |
| `cancellation_event` | `asyncio.Event` (volitelný) | Událost pro zrušení operace                      |

**Možnosti deadline:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# S režimem řazení a deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

# Výchozí řazení (podle času otevření vzestupně)
data = await account.opened_orders()
```

---

## ⬆️ Výstup - `OpenedOrdersData`

| Pole              | Typ                         | Python typ                | Popis                                    |
| ----------------- | --------------------------- | ------------------------- | ---------------------------------------- |
| `opened_orders`   | `repeated OpenedOrderInfo`  | `list[OpenedOrderInfo]`   | Seznam čekajících pokynů                 |
| `position_infos`  | `repeated PositionInfo`     | `list[PositionInfo]`      | Seznam otevřených pozic                  |

**Návratová hodnota:** Metoda vrací objekt `OpenedOrdersData` s oběma seznamy přístupnými jako atributy.

### `OpenedOrderInfo` (položka `opened_orders`) — čekající pokyn

| Pole                   | Typ                           | Popis                                                  |
| ---------------------- | ----------------------------- | ------------------------------------------------------ |
| `index`                | `uint32`                      | Index v seznamu výsledků (od nuly)                     |
| `ticket`               | `uint64`                      | Ticket pokynu (unikátní id)                            |
| `price_current`        | `double`                      | Aktuální tržní cena                                    |
| `price_open`           | `double`                      | Požadovaná/otevírací cena pokynu                       |
| `stop_limit`           | `double`                      | Spouštěcí cena stop-limit                              |
| `stop_loss`            | `double`                      | Cena Stop Loss                                         |
| `take_profit`          | `double`                      | Cena Take Profit                                       |
| `volume_current`       | `double`                      | Zbývající (nevyplněný) objem v lotech                  |
| `volume_initial`       | `double`                      | Počáteční objem v lotech                               |
| `magic_number`         | `int64`                       | Magic number Expert Advisoru                           |
| `reason`               | `int32`                       | Kód důvodu vytvoření pokynu                            |
| `type`                 | `BMT5_ENUM_ORDER_TYPE`        | Typ pokynu (buy/sell/limit/stop/…)                     |
| `state`                | `BMT5_ENUM_ORDER_STATE`       | Stav pokynu (placed/filled/…)                          |
| `time_expiration`      | `Timestamp`                   | Čas expirace (čas serveru)                             |
| `time_setup`           | `Timestamp`                   | Čas zadání (čas serveru)                               |
| `time_done`            | `Timestamp`                   | Čas provedení/zrušení (čas serveru)                    |
| `type_filling`         | `BMT5_ENUM_ORDER_TYPE_FILLING`| Politika vyplnění                                      |
| `type_time`            | `BMT5_ENUM_ORDER_TYPE_TIME`   | Politika expirace                                      |
| `position_id`          | `int64`                       | Id pozice, ke které pokyn patří                        |
| `position_by_id`       | `int64`                       | Id opačné pozice (pro close-by)                        |
| `symbol`               | `string`                      | Obchodní symbol                                        |
| `external_id`          | `string`                      | Externí id na straně brokera                           |
| `comment`              | `string`                      | Komentář pokynu                                        |
| `account_login`        | `int64`                       | Login účtu (vlastník)                                  |
| `time_expiration_utc`  | `Timestamp`                   | Čas expirace (UTC)                                     |
| `time_setup_utc`       | `Timestamp`                   | Čas zadání (UTC)                                       |
| `time_done_utc`        | `Timestamp`                   | Čas provedení/zrušení (UTC)                            |

### `PositionInfo` (položka `position_infos`) — otevřená pozice

| Pole                    | Typ                         | Popis                                       |
| ----------------------- | --------------------------- | ------------------------------------------- |
| `index`                 | `uint32`                    | Index v seznamu výsledků (od nuly)          |
| `ticket`                | `uint64`                    | Ticket pozice (unikátní id)                 |
| `open_time`             | `Timestamp`                 | Čas otevření pozice (čas serveru)           |
| `volume`                | `double`                    | Objem pozice v lotech                       |
| `price_open`            | `double`                    | Otevírací cena                              |
| `stop_loss`             | `double`                    | Cena Stop Loss                              |
| `take_profit`           | `double`                    | Cena Take Profit                            |
| `price_current`         | `double`                    | Aktuální tržní cena                         |
| `swap`                  | `double`                    | Nahromaděný swap                            |
| `profit`                | `double`                    | Aktuální plovoucí zisk/ztráta               |
| `last_update_time`      | `Timestamp`                 | Čas poslední aktualizace (čas serveru)      |
| `type`                  | `BMT5_ENUM_POSITION_TYPE`   | Typ pozice (buy/sell)                       |
| `magic_number`          | `int64`                     | Magic number Expert Advisoru                |
| `identifier`            | `int64`                     | Identifikátor pozice                        |
| `reason`                | `BMT5_ENUM_POSITION_REASON` | Důvod otevření pozice                       |
| `symbol`                | `string`                    | Obchodní symbol                             |
| `comment`               | `string`                    | Komentář pozice                             |
| `external_id`           | `string`                    | Externí id na straně brokera                |
| `position_commission`   | `double`                    | Provize za pozici                           |
| `account_login`         | `int64`                     | Login účtu (vlastník)                       |
| `open_time_utc`         | `Timestamp`                 | Čas otevření pozice (UTC)                   |
| `last_update_time_utc`  | `Timestamp`                 | Čas poslední aktualizace (UTC)              |

---

## 🧱 Související enumy (z proto)

> **Poznámka:** V Python kódu můžete použít enum z modulu account_helper_pb2. Tato metoda používá **7 enumů** s celkem **40 konstantami**.

### `BMT5_ENUM_OPENED_ORDER_SORT_TYPE`

Definováno v `mt5-term-api-account-helper.proto`.

| Konstanta | Hodnota | Popis |
|----------|-------|-------------|
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC` | 0 | Řadit podle času otevření (nejstarší první) |
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_DESC` | 1 | Řadit podle času otevření (nejnovější první) |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_ASC` | 2 | Řadit podle ID ticketu (vzestupně) |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_DESC` | 3 | Řadit podle ID ticketu (sestupně) |

**Použití:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.opened_orders(
    sort_mode=pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
)
```

### `BMT5_ENUM_ORDER_TYPE` (pro pole `OpenedOrderInfo.type`)

Definováno v `mt5-term-api-account-helper.proto`.

| Konstanta | Hodnota | Popis |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Tržní pokyn Buy (dlouhá pozice) |
| `BMT5_ORDER_TYPE_SELL` | 1 | Tržní pokyn Sell (krátká pozice) |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Čekající pokyn Buy Limit |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Čekající pokyn Sell Limit |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Čekající pokyn Buy Stop |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Čekající pokyn Sell Stop |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Pokyn Buy Stop Limit |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Pokyn Sell Stop Limit |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Pokyn k uzavření opačnou pozicí |

**Použití:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Kontrola typu pokynu
for order in data.opened_orders:
    if order.type == pb2.BMT5_ORDER_TYPE_BUY_LIMIT:
        print(f"Pokyn Buy Limit: {order.ticket}")
```

### `BMT5_ENUM_ORDER_STATE` (pro pole `OpenedOrderInfo.state`)

Definováno v `mt5-term-api-account-helper.proto`.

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
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | Pokyn se upravuje (změna parametrů) |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | Pokyn se maže (mazání z obchodního systému) |

**Použití:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Kontrola stavu pokynu
for order in data.opened_orders:
    if order.state == pb2.BMT5_ORDER_STATE_PLACED:
        print(f"Pokyn {order.ticket} je aktivní")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING` (pro pole `OpenedOrderInfo.type_filling`)

Definováno v `mt5-term-api-account-helper.proto`.

| Konstanta | Hodnota | Popis |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill - vyplnit úplně nebo zrušit |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel - vyplnit dostupný objem |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Režim provedení Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel - umístit pokyn do knihy |

**Použití:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Kontrola typu vyplnění
for order in data.opened_orders:
    if order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"Pokyn {order.ticket} používá Fill-or-Kill")
```

### `BMT5_ENUM_ORDER_TYPE_TIME` (pro pole `OpenedOrderInfo.type_time`)

Definováno v `mt5-term-api-account-helper.proto`.

| Konstanta | Hodnota | Popis |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | Good Till Cancelled |
| `BMT5_ORDER_TIME_DAY` | 1 | Good Till Day (do konce dne) |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | Good Till Specified time |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | Good Till Specified day (do konce určeného dne) |

**Použití:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Kontrola typu času
for order in data.opened_orders:
    if order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"Pokyn {order.ticket} je GTC")
```

### `BMT5_ENUM_POSITION_TYPE` (pro pole `PositionInfo.type`)

Definováno v `mt5-term-api-account-helper.proto`.

| Konstanta | Hodnota | Popis |
|----------|-------|-------------|
| `BMT5_POSITION_TYPE_BUY` | 0 | Pozice Buy (dlouhá) |
| `BMT5_POSITION_TYPE_SELL` | 1 | Pozice Sell (krátká) |

**Použití:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Kontrola typu pozice
for pos in data.position_infos:
    if pos.type == pb2.BMT5_POSITION_TYPE_BUY:
        print(f"Dlouhá pozice: {pos.ticket}")
```

### `BMT5_ENUM_POSITION_REASON` (pro pole `PositionInfo.reason`)

Definováno v `mt5-term-api-account-helper.proto`.

| Konstanta | Hodnota | Popis |
|----------|-------|-------------|
| `BMT5_POSITION_REASON_CLIENT` | 0 | Pozice otevřena ručně klientem |
| `BMT5_POSITION_REASON_MOBILE` | 1 | Pozice otevřena přes mobilní aplikaci |
| `BMT5_POSITION_REASON_WEB` | 2 | Pozice otevřena přes webovou platformu |
| `BMT5_POSITION_REASON_EXPERT` | 3 | Pozice otevřena Expert Advisorem |
| `ORDER_REASON_SL` | 4 | Pozice uzavřena přes Stop Loss |
| `ORDER_REASON_TP` | 5 | Pozice uzavřena přes Take Profit |
| `ORDER_REASON_SO` | 6 | Pozice uzavřena přes Stop Out |

**Použití:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Kontrola důvodu pozice
for pos in data.position_infos:
    if pos.reason == pb2.BMT5_POSITION_REASON_EXPERT:
        print(f"Pozice {pos.ticket} otevřena EA")
```

---

## 🧩 Poznámky a tipy

* **Automatické opětovné připojení:** Všechny metody `MT5Account` mají vestavěnou ochranu proti přechodným chybám gRPC s automatickým opětovným připojením přes `execute_with_reconnect`.
* **Výchozí timeout:** Pokud je `deadline` `None`, metoda bude čekat neomezeně (nebo do timeoutu serveru).
* **Dva oddělené seznamy:** Pokyny a pozice se vracejí v oddělených seznamech - zkontrolujte oba.
* **Vyžadováno připojení:** Před použitím této metody musíte zavolat `connect_by_host_port()` nebo `connect_by_server_name()`.
* **Úplné detaily:** Tato metoda vrací kompletní informace o pokynech/pozicích - pro menší zátěž použijte `opened_orders_tickets()`.
* **Bezpečnost pro vlákna:** Všechny async metody lze bezpečně volat souběžně z více asyncio úloh.
* **Zacházení s UUID:** UUID instance terminálu je automaticky generováno serverem, pokud není zadáno. Pro explicitní kontrolu (např. ve streamovacích scénářích) předejte konstruktoru `id_=uuid4()`.

---

## 🔗 Příklady použití

### 1) Získání všech otevřených pokynů a pozic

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

        print(f"Čekající pokyny: {len(data.opened_orders)}")
        print(f"Otevřené pozice: {len(data.position_infos)}")

        # Zobrazení pozic
        for pos in data.position_infos:
            print(f"Pozice #{pos.ticket} {pos.symbol}: "
                  f"{pos.volume} lots @ {pos.price_open}, P/L: ${pos.profit:.2f}")

        # Zobrazení pokynů
        for order in data.opened_orders:
            print(f"Pokyn #{order.ticket} {order.symbol}: "
                  f"{order.volume_initial} lots @ {order.price_open}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Oddělený počet pokynů a pozic

```python
async def get_opened_summary(account: MT5Account) -> dict:
    """Získání souhrnu otevřených pokynů a pozic"""
    data = await account.opened_orders()

    summary = {
        "orders_count": len(data.opened_orders),
        "positions_count": len(data.position_infos),
        "total_count": len(data.opened_orders) + len(data.position_infos)
    }

    print(f"[OK] Čekající pokyny: {summary['orders_count']}")
    print(f"[OK] Otevřené pozice: {summary['positions_count']}")
    print(f"[OK] Celkem: {summary['total_count']}")

    return summary

# Použití:
summary = await get_opened_summary(account)
```

### 3) Výpočet celkového plovoucího P/L

```python
async def get_total_profit(account: MT5Account) -> float:
    """Výpočet celkového plovoucího zisku/ztráty ze všech pozic"""
    data = await account.opened_orders()

    total_profit = sum(pos.profit for pos in data.position_infos)

    print(f"Celkové plovoucí P/L: ${total_profit:+.2f}")
    return total_profit

# Použití:
profit = await get_total_profit(account)
if profit < 0:
    print(f"[WARNING] Účet ve ztrátě: ${profit:.2f}")
```

### 4) Vyhledání pozic podle symbolu

```python
async def get_positions_by_symbol(
    account: MT5Account,
    symbol: str
) -> list:
    """Získání všech otevřených pozic pro konkrétní symbol"""
    data = await account.opened_orders()

    positions = [
        pos for pos in data.position_infos
        if pos.symbol == symbol
    ]

    print(f"[OK] Nalezeno {len(positions)} pozic pro {symbol}")
    return positions

# Použití:
eurusd_positions = await get_positions_by_symbol(account, "EURUSD")
for pos in eurusd_positions:
    print(f"  #{pos.ticket}: {pos.volume} lots, P/L: ${pos.profit:.2f}")
```

### 5) Zobrazení pozic s detaily

```python
async def display_positions(account: MT5Account):
    """Zobrazení všech pozic s formátovaným výstupem"""
    data = await account.opened_orders()

    if not data.position_infos:
        print("[INFO] Žádné otevřené pozice")
        return

    print(f"\n{'='*80}")
    print(f"OTEVŘENÉ POZICE ({len(data.position_infos)})")
    print(f"{'='*80}")
    print(f"{'Ticket':<12} {'Symbol':<10} {'Objem':<8} {'Cena':<10} {'Aktuální':<10} {'Zisk':<12}")
    print(f"{'-'*80}")

    for pos in data.position_infos:
        type_str = "BUY" if pos.type == 0 else "SELL"
        print(f"{pos.ticket:<12} {pos.symbol:<10} {pos.volume:<8.2f} "
              f"{pos.price_open:<10.5f} {pos.price_current:<10.5f} ${pos.profit:+11.2f}")

    total = sum(pos.profit for pos in data.position_infos)
    print(f"{'-'*80}")
    print(f"{'CELKEM:':<62} ${total:+11.2f}")
    print(f"{'='*80}\n")

# Použití:
await display_positions(account)
```

### 6) Sledování nových pokynů/pozic

```python
async def monitor_opened(account: MT5Account, interval: float = 5.0):
    """Sledování změn v pokynech/pozicích"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders()

            # Shromáždění všech aktuálních ticketů
            current_tickets = set()
            for order in data.opened_orders:
                current_tickets.add(("ORDER", order.ticket))
            for pos in data.position_infos:
                current_tickets.add(("POSITION", pos.ticket))

            # Detekce nových položek
            if previous_tickets:
                new_items = current_tickets - previous_tickets
                closed_items = previous_tickets - current_tickets

                for item_type, ticket in new_items:
                    print(f"[+] Nový {item_type}: #{ticket}")

                for item_type, ticket in closed_items:
                    print(f"[-] Uzavřený {item_type}: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Použití:
# await monitor_opened(account, interval=5.0)
```

### 7) Získání pozic seřazených podle zisku

```python
async def get_worst_positions(account: MT5Account, limit: int = 5):
    """Získání pozic s nejhorší výkonností"""
    data = await account.opened_orders()

    # Řazení podle zisku (nejhorší první)
    sorted_positions = sorted(
        data.position_infos,
        key=lambda p: p.profit
    )

    worst = sorted_positions[:limit]

    print(f"\nNejhorších {limit} pozic:")
    for i, pos in enumerate(worst, 1):
        print(f"{i}. #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return worst

# Použití:
worst = await get_worst_positions(account, limit=5)
```

### 8) Kontrola, zda má symbol otevřenou pozici

```python
async def has_position_for_symbol(
    account: MT5Account,
    symbol: str
) -> bool:
    """Kontrola, zda má symbol otevřenou pozici"""
    data = await account.opened_orders()

    has_pos = any(pos.symbol == symbol for pos in data.position_infos)

    if has_pos:
        print(f"[OK] Pozice nalezena pro {symbol}")
    else:
        print(f"[INFO] Žádná pozice pro {symbol}")

    return has_pos

# Použití:
if not await has_position_for_symbol(account, "EURUSD"):
    print("Lze otevřít novou pozici EURUSD")
```

---

## Běžné vzory

### Rychlé vyhledání pozice

```python
async def get_position_by_ticket(account: MT5Account, ticket: int):
    """Nalezení konkrétní pozice podle ticketu"""
    data = await account.opened_orders()
    for pos in data.position_infos:
        if pos.ticket == ticket:
            return pos
    return None
```

### Výpočet expozice podle symbolu

```python
async def get_symbol_exposure(account: MT5Account) -> dict:
    """Výpočet celkového objemu na symbol"""
    data = await account.opened_orders()

    exposure = {}
    for pos in data.position_infos:
        exposure[pos.symbol] = exposure.get(pos.symbol, 0) + pos.volume

    return exposure
```

---

## 📚 Viz také

* [positions_total](./positions_total.md) - Získání pouze počtu (rychlejší)
* [opened_orders_tickets](./opened_orders_tickets.md) - Získání pouze ID ticketů
* [positions_history](./positions_history.md) - Získání historických uzavřených pozic
* [order_history](./order_history.md) - Získání historických pokynů

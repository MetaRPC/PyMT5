# Získání ID ticketů otevřených pokynů a pozic

> **Požadavek:** ID ticketů všech aktuálně otevřených pokynů a pozic (odlehčená alternativa k úplným detailům).

**Informace o API:**

* **Nízkoúrovňové API:** `MT5Account.opened_orders_tickets(...)` (definováno v `package/MetaRpcMT5/mt5_account.py`)
* **gRPC služba:** `mt5_term_api.AccountHelper`
* **Definice proto:** `OpenedOrdersTickets` (definováno v `mt5-term-api-account-helper.proto`)

### RPC

* **Služba:** `mt5_term_api.AccountHelper`
* **Metoda:** `OpenedOrdersTickets(OpenedOrdersTicketsRequest) -> OpenedOrdersTicketsReply`
* **Nízkoúrovňový klient (generovaný):** `AccountHelperStub.OpenedOrdersTickets(request, metadata, timeout)`

## 💬 Jen to podstatné

* **Co to je.** Získání pouze ID ticketů otevřených pokynů a pozic bez úplných detailů.
* **Proč to potřebujete.** Odlehčená kontrola toho, jaké pokyny/pozice existují. Efektivnější než `opened_orders()`.
* **Kdy to použít.** Použijte, když potřebujete pouze ID ticketů. Pro úplné detaily použijte `opened_orders()`.

---

## 🎯 Účel

Použijte to pro získání pouze ID ticketů:

* Zjištění, které pokyny/pozice jsou aktuálně otevřené
* Sledování ID ticketů pro pozdější dotazy
* Efektivní sledování nových/uzavřených pokynů
* Menší zátěž než úplné `opened_orders()`
* Rychlá kontrola existence před načtením úplných detailů

---

## 📚 Návod

Podrobné vysvětlení řádek po řádku s příklady najdete zde:
**-> [opened_orders_tickets - Jak to funguje](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**

---

## Signatura metody

```python
async def opened_orders_tickets(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersTicketsData
```

**Zpráva požadavku:**

```protobuf
message OpenedOrdersTicketsRequest {
  // Empty - no parameters needed
}
```

**Zpráva odpovědi:**

```protobuf
message OpenedOrdersTicketsReply {
  oneof response {
    OpenedOrdersTicketsData data = 1;
    Error error = 2;
  }
}

message OpenedOrdersTicketsData {
  repeated int64 opened_orders_tickets = 1;
  repeated int64 opened_position_tickets = 2;
}
```

---

## 🔽 Vstup

| Parametr      | Typ                     | Popis                                                   |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (volitelný)  | Deadline pro volání gRPC (datetime v UTC)              |
| `cancellation_event` | `asyncio.Event` (volitelný) | Událost pro zrušení operace                    |

**Žádné další parametry** - tato metoda vrací pouze ID ticketů.

**Možnosti deadline:**

```python
from datetime import datetime, timedelta, timezone

# S deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
data = await account.opened_orders_tickets(deadline=deadline)

# Bez deadline
data = await account.opened_orders_tickets()
```

---

## ⬆️ Výstup - `OpenedOrdersTicketsData`

| Pole                        | Typ                 | Python typ     | Popis                                            |
| --------------------------- | ------------------- | -------------- | ------------------------------------------------ |
| `opened_orders_tickets`     | `repeated int64`    | `list[int]`    | Seznam ID ticketů čekajících pokynů              |
| `opened_position_tickets`   | `repeated int64`    | `list[int]`    | Seznam ID ticketů otevřených pozic               |

**Návratová hodnota:** Metoda vrací objekt `OpenedOrdersTicketsData` s oběma seznamy přístupnými jako atributy.

---

## 🧱 Související enumy (z proto)

Tato metoda nepoužívá žádné enumy.

---

## 🧩 Poznámky a tipy

* **Automatické opětovné připojení:** Všechny metody `MT5Account` mají vestavěnou ochranu proti přechodným chybám gRPC.
* **Odlehčené:** Vracejí se pouze ID ticketů - mnohem menší zátěž než `opened_orders()`.
* **Dva oddělené seznamy:** Tickety pokynů a tickety pozic jsou v oddělených seznamech.
* **Vyžadováno připojení:** Nejprve musíte zavolat `connect_by_host_port()` nebo `connect_by_server_name()`.
* **Bezpečnost pro vlákna:** Lze bezpečně volat souběžně z více asyncio úloh.
* **Zacházení s UUID:** UUID instance terminálu je automaticky generováno serverem, pokud není zadáno. Pro explicitní kontrolu (např. ve streamovacích scénářích) předejte konstruktoru `id_=uuid4()`.

---

## 🔗 Příklady použití

### 1) Získání všech ID ticketů

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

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
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
        data = await account.opened_orders_tickets(deadline=deadline)

        print(f"Tickety pokynů: {data.opened_orders_tickets}")
        print(f"Tickety pozic: {data.opened_position_tickets}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Kontrola, zda ticket existuje

```python
async def ticket_exists(account: MT5Account, ticket: int) -> bool:
    """Kontrola, zda ID ticketu existuje mezi otevřenými pokyny/pozicemi"""
    data = await account.opened_orders_tickets()

    exists = (
        ticket in data.opened_orders_tickets or
        ticket in data.opened_position_tickets
    )

    if exists:
        print(f"[OK] Ticket #{ticket} nalezen")
    else:
        print(f"[INFO] Ticket #{ticket} nenalezen")

    return exists

# Použití:
if await ticket_exists(account, 123456):
    print("Pokyn/pozice stále otevřeny")
```

### 3) Sledování změn ticketů

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    """Sledování změn v ID ticketů"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(data.opened_orders_tickets + data.opened_position_tickets)

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] Nový ticket: #{ticket}")
                for ticket in closed:
                    print(f"[-] Uzavřený ticket: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Použití:
# await monitor_tickets(account, interval=5.0)
```

### 4) Získání všech ticketů dohromady

```python
async def get_all_tickets(account: MT5Account) -> list[int]:
    """Získání všech ticketů pokynů a pozic dohromady"""
    data = await account.opened_orders_tickets()

    all_tickets = list(data.opened_orders_tickets) + list(data.opened_position_tickets)

    print(f"[OK] Celkem ticketů: {len(all_tickets)}")
    return all_tickets

# Použití:
tickets = await get_all_tickets(account)
print(f"Všechny tickety: {tickets}")
```

### 5) Porovnání s předchozím snímkem

```python
async def compare_tickets(
    account: MT5Account,
    previous_orders: list[int],
    previous_positions: list[int]
) -> dict:
    """Porovnání aktuálních ticketů s předchozím snímkem"""
    data = await account.opened_orders_tickets()

    result = {
        "new_orders": list(set(data.opened_orders_tickets) - set(previous_orders)),
        "closed_orders": list(set(previous_orders) - set(data.opened_orders_tickets)),
        "new_positions": list(set(data.opened_position_tickets) - set(previous_positions)),
        "closed_positions": list(set(previous_positions) - set(data.opened_position_tickets))
    }

    if result["new_orders"]:
        print(f"[+] Nové pokyny: {result['new_orders']}")
    if result["closed_orders"]:
        print(f"[-] Uzavřené pokyny: {result['closed_orders']}")
    if result["new_positions"]:
        print(f"[+] Nové pozice: {result['new_positions']}")
    if result["closed_positions"]:
        print(f"[-] Uzavřené pozice: {result['closed_positions']}")

    return result

# Použití:
# prev_orders = [12345, 12346]
# prev_positions = [12347]
# changes = await compare_tickets(account, prev_orders, prev_positions)
```

---

## Běžné vzory

### Rychlá kontrola počtu

```python
async def get_tickets_count(account: MT5Account) -> dict:
    """Získání počtu pokynů a pozic"""
    data = await account.opened_orders_tickets()
    return {
        "orders": len(data.opened_orders_tickets),
        "positions": len(data.opened_position_tickets),
        "total": len(data.opened_orders_tickets) + len(data.opened_position_tickets)
    }
```

### Množinové operace s tickety

```python
async def get_ticket_sets(account: MT5Account) -> tuple:
    """Získání ID ticketů jako množin pro snadné porovnání"""
    data = await account.opened_orders_tickets()
    return (
        set(data.opened_orders_tickets),
        set(data.opened_position_tickets)
    )
```

---

## 📚 Viz také

* [opened_orders](./opened_orders.md) - Získání úplných detailů pokynů a pozic
* [positions_total](./positions_total.md) - Získání pouze počtu (ještě lehčí)
* [positions_history](./positions_history.md) - Získání historických uzavřených pozic

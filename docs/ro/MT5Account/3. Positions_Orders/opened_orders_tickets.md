# Citirea identificatorilor ordinelor și pozițiilor active

> Citește identificatorii tuturor ordinelor în așteptare și ai pozițiilor deschise, într-un răspuns mai mic decât cel cu detalii complete.

**Date despre API:**

* **API de nivel jos:** `MT5Account.opened_orders_tickets(...)` (definit în `package/MetaRpcMT5/mt5_account.py`)
* **Serviciu gRPC:** `mt5_term_api.AccountHelper`
* **Definiție Protobuf:** `OpenedOrdersTickets` (definit în `mt5-term-api-account-helper.proto`)

### RPC

* **Serviciu:** `mt5_term_api.AccountHelper`
* **Metodă:** `OpenedOrdersTickets(OpenedOrdersTicketsRequest) -> OpenedOrdersTicketsReply`
* **Client generat de nivel jos:** `AccountHelperStub.OpenedOrdersTickets(request, metadata, timeout)`

## 💬 Pe scurt

* **Ce face.** Returnează identificatorii ordinelor active și ai pozițiilor deschise.
* **De ce e utilă.** Verifici rapid ce ordine și poziții sunt active, cu mai puține date decât la `opened_orders()`.
* **Când o folosești.** Alege această metodă dacă ai nevoie doar de identificatori. Pentru detalii, folosește `opened_orders()`.

---

## 🎯 Scop

Poți folosi metoda pentru a:

* verifica ce ordine și poziții sunt active;
* păstra identificatorii pentru interogări ulterioare;
* urmări eficient ordinele noi sau închise;
* reduce dimensiunea răspunsului față de `opened_orders()`;
* verifica rapid existența unui ordin sau a unei poziții înainte de a cere detaliile.

---

## 📚 Tutorial

Tutorialul explică fiecare linie și include exemple:
**-> [opened_orders_tickets— cum funcționează](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**

---

## Semnătura metodei

```python
async def opened_orders_tickets(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersTicketsData
```

**Mesajul cererii:**

```protobuf
message OpenedOrdersTicketsRequest {
  // Mesaj gol: cererea nu are parametri
}
```

**Mesajul răspunsului:**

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

## 🔽 Parametri

| Parametru     | Tip                     | Descriere                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (opțional)   | Termen-limită pentru apelul gRPC (dată și oră în UTC)              |
| `cancellation_event` | `asyncio.Event` (opțional) | Eveniment pentru anularea operațiunii                    |

Metoda returnează identificatorii și nu cere parametri suplimentari.

**Opțiuni pentru termenul-limită:**

```python
from datetime import datetime, timedelta, timezone

# Cu termen-limită
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
data = await account.opened_orders_tickets(deadline=deadline)

# Fără termen-limită
data = await account.opened_orders_tickets()
```

---

## ⬆️ Rezultat - `OpenedOrdersTicketsData`

| Câmp                        | Tip                 | Tip în Python    | Descriere                                      |
| --------------------------- | ------------------- | -------------- | ------------------------------------------------ |
| `opened_orders_tickets` | `repeated int64` | `list[int]` | Identificatorii ordinelor în așteptare |
| `opened_position_tickets` | `repeated int64` | `list[int]` | Identificatorii pozițiilor deschise |

**Valoare returnată:** Obiectul `OpenedOrdersTicketsData` conține ambele liste, accesibile ca atribute.

---

## 🧱 Enumerări din definițiile Protobuf

Metoda nu folosește enumerări.

---

## 🧩 Detalii de utilizare

* **Reconectare automată:** Clientul poate restabili conexiunea după erori gRPC temporare.
* **Răspuns compact:** Metoda returnează doar identificatorii.
* **Liste separate:** Identificatorii ordinelor și cei ai pozițiilor apar în liste diferite.
* **Conectare:** Apelează mai întâi `connect_by_host_port()` sau `connect_by_server_name()`.
* **Concurență:** Metoda poate fi apelată simultan din mai multe sarcini `asyncio`.
* **UUID:** Serverul generează identificatorul terminalului dacă nu îl transmiți. Pentru a-l stabili explicit, de exemplu la lucrul cu fluxuri de date, transmite `id_=uuid4()` constructorului.

---

## 🔗 Exemple de utilizare

### 1) Citește toți identificatorii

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

        print(f"Identificatorii ordinelor: {data.opened_orders_tickets}")
        print(f"Identificatorii pozițiilor: {data.opened_position_tickets}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Verifică dacă un identificator apare în liste

```python
async def ticket_exists(account: MT5Account, ticket: int) -> bool:
    """Caută identificatorul printre ordinele și pozițiile active."""
    data = await account.opened_orders_tickets()

    exists = (
        ticket in data.opened_orders_tickets or
        ticket in data.opened_position_tickets
    )

    if exists:
        print(f"[OK] Am găsit identificatorul {ticket}")
    else:
        print(f"[INFO] Identificatorul {ticket} nu a fost găsit")

    return exists

# Exemplu de utilizare:
if await ticket_exists(account, 123456):
    print("Ordinul sau poziția este încă activă")
```

### 3) Urmărește modificările listei de identificatori

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    """Urmărește apariția și dispariția identificatorilor."""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(data.opened_orders_tickets + data.opened_position_tickets)

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] Identificator nou: {ticket}")
                for ticket in closed:
                    print(f"[-] Identificator dispărut din listă: {ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[EROARE] {e}")

        await asyncio.sleep(interval)

# Exemplu de utilizare:
# await monitor_tickets(account, interval=5.0)
```

### 4) Reunește cele două liste

```python
async def get_all_tickets(account: MT5Account) -> list[int]:
    """Reunește identificatorii ordinelor și ai pozițiilor."""
    data = await account.opened_orders_tickets()

    all_tickets = list(data.opened_orders_tickets) + list(data.opened_position_tickets)

    print(f"[OK] Număr total de identificatori: {len(all_tickets)}")
    return all_tickets

# Exemplu de utilizare:
tickets = await get_all_tickets(account)
print(f"Toți identificatorii: {tickets}")
```

### 5) Compară rezultatul cu starea anterioară

```python
async def compare_tickets(
    account: MT5Account,
    previous_orders: list[int],
    previous_positions: list[int]
) -> dict:
    """Compară identificatorii curenți cu lista anterioară."""
    data = await account.opened_orders_tickets()

    result = {
        "new_orders": list(set(data.opened_orders_tickets) - set(previous_orders)),
        "closed_orders": list(set(previous_orders) - set(data.opened_orders_tickets)),
        "new_positions": list(set(data.opened_position_tickets) - set(previous_positions)),
        "closed_positions": list(set(previous_positions) - set(data.opened_position_tickets))
    }

    if result["new_orders"]:
        print(f"[+] Ordine noi: {result['new_orders']}")
    if result["closed_orders"]:
        print(f"[-] Ordine închise: {result['closed_orders']}")
    if result["new_positions"]:
        print(f"[+] Poziții noi: {result['new_positions']}")
    if result["closed_positions"]:
        print(f"[-] Poziții închise: {result['closed_positions']}")

    return result

# Exemplu de utilizare:
# prev_orders = [12345, 12346]
# prev_positions = [12347]
# changes = await compare_tickets(account, prev_orders, prev_positions)
```

---

## Situații frecvente

### Numărarea ordinelor și pozițiilor

```python
async def get_tickets_count(account: MT5Account) -> dict:
    """Numără ordinele și pozițiile active."""
    data = await account.opened_orders_tickets()
    return {
        "orders": len(data.opened_orders_tickets),
        "positions": len(data.opened_position_tickets),
        "total": len(data.opened_orders_tickets) + len(data.opened_position_tickets)
    }
```

### Compararea mulțimilor de identificatori

```python
async def get_ticket_sets(account: MT5Account) -> tuple:
    """Returnează identificatorii ca mulțimi pentru a-i compara ușor."""
    data = await account.opened_orders_tickets()
    return (
        set(data.opened_orders_tickets),
        set(data.opened_position_tickets)
    )
```

---

## 📚 Vezi și

* [opened_orders](./opened_orders.md) — citește detaliile ordinelor și pozițiilor.
* [positions_total](./positions_total.md) — citește doar numărul pozițiilor deschise.
* [positions_history](./positions_history.md) — consultă istoricul pozițiilor închise.

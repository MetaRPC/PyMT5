# Hae avattujen toimeksiantojen ja positioiden ticket-tunnukset

> **Pyyntö:** kaikkien tällä hetkellä avattujen toimeksiantojen ja positioiden ticket-tunnukset (kevyt vaihtoehto täysille tiedoille).

**API-tiedot:**

* **Matalan tason API:** `MT5Account.opened_orders_tickets(...)` (määritelty tiedostossa `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-palvelu:** `mt5_term_api.AccountHelper`
* **Proto-määritelmä:** `OpenedOrdersTickets` (määritelty tiedostossa `mt5-term-api-account-helper.proto`)

### RPC

* **Palvelu:** `mt5_term_api.AccountHelper`
* **Metodi:** `OpenedOrdersTickets(OpenedOrdersTicketsRequest) -> OpenedOrdersTicketsReply`
* **Matalan tason asiakas (generoitu):** `AccountHelperStub.OpenedOrdersTickets(request, metadata, timeout)`

## 💬 Vain olennainen

* **Mikä se on.** Hae vain avattujen toimeksiantojen ja positioiden ticket-tunnukset ilman täysiä tietoja.
* **Miksi tarvitset sitä.** Kevyt tarkistus siitä, mitä toimeksiantoja/positioita on olemassa. Tehokkaampi kuin `opened_orders()`.
* **Milloin käyttää.** Käytä tätä, kun tarvitset vain ticket-tunnukset. Käytä `opened_orders()`-metodia täysiin tietoihin.

---

## 🎯 Tarkoitus

Käytä sitä vain ticket-tunnusten hakemiseen:

* Tarkista, mitkä toimeksiannot/positiot ovat tällä hetkellä avoinna
* Seuraa ticket-tunnuksia myöhempiä kyselyitä varten
* Seuraa uusia/suljettuja toimeksiantoja tehokkaasti
* Kevyempi vastaus kuin täysi `opened_orders()`
* Nopea olemassaolon tarkistus ennen täysien tietojen hakemista

---

## 📚 Opetusohjelma

Yksityiskohtaisen rivi riviltä -selityksen ja esimerkkien osalta katso:
**-> [opened_orders_tickets - Näin se toimii](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**

---

## Metodin signatuuri

```python
async def opened_orders_tickets(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersTicketsData
```

**Pyyntöviesti:**

```protobuf
message OpenedOrdersTicketsRequest {
  // Empty - no parameters needed
}
```

**Vastausviesti:**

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

## 🔽 Syöte

| Parametri     | Tyyppi                  | Kuvaus                                                  |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (valinnainen)   | Määräaika gRPC-kutsulle (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (valinnainen) | Tapahtuma operaation peruuttamiseksi             |

**Ei lisäparametreja** - tämä metodi palauttaa vain ticket-tunnukset.

**Määräaikavaihtoehdot:**

```python
from datetime import datetime, timedelta, timezone

# Määräajan kanssa
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
data = await account.opened_orders_tickets(deadline=deadline)

# Ilman määräaikaa
data = await account.opened_orders_tickets()
```

---

## ⬆️ Tuloste - `OpenedOrdersTicketsData`

| Kenttä                      | Tyyppi              | Python-tyyppi  | Kuvaus                                           |
| --------------------------- | ------------------- | -------------- | ------------------------------------------------ |
| `opened_orders_tickets`     | `repeated int64`    | `list[int]`    | Lista odottavien toimeksiantojen ticket-tunnuksista |
| `opened_position_tickets`   | `repeated int64`    | `list[int]`    | Lista avoimien positioiden ticket-tunnuksista    |

**Paluuarvo:** Metodi palauttaa `OpenedOrdersTicketsData`-olion, jossa molemmat listat ovat käytettävissä attribuutteina.

---

## 🧱 Liittyvät enumit (protosta)

Tämä metodi ei käytä enumeja.

---

## 🧩 Huomioita ja vinkkejä

* **Automaattinen uudelleenyhdistäminen:** Kaikilla `MT5Account`-metodeilla on sisäänrakennettu suojaus ohimeneviä gRPC-virheitä vastaan.
* **Kevyt:** Vain ticket-tunnukset palautetaan - paljon pienempi vastaus kuin `opened_orders()`.
* **Kaksi erillistä listaa:** Toimeksiantojen ticketit ja positioiden ticketit ovat erillisissä listoissa.
* **Yhteys vaaditaan:** Sinun on kutsuttava ensin `connect_by_host_port()` tai `connect_by_server_name()`.
* **Säieturvallisuus:** Turvallista kutsua samanaikaisesti useista asyncio-tehtävistä.
* **UUID:n käsittely:** Palvelin generoi terminaali-instanssin UUID:n automaattisesti, jos sitä ei anneta. Eksplisiittistä hallintaa varten (esim. streaming-skenaarioissa) välitä `id_=uuid4()` konstruktorille.

---

## 🔗 Käyttöesimerkit

### 1) Hae kaikki ticket-tunnukset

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

        print(f"Toimeksiantojen ticketit: {data.opened_orders_tickets}")
        print(f"Positioiden ticketit: {data.opened_position_tickets}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Tarkista, onko ticket olemassa

```python
async def ticket_exists(account: MT5Account, ticket: int) -> bool:
    """Tarkista, onko ticket-tunnus olemassa avatuissa toimeksiannoissa/positioissa"""
    data = await account.opened_orders_tickets()

    exists = (
        ticket in data.opened_orders_tickets or
        ticket in data.opened_position_tickets
    )

    if exists:
        print(f"[OK] Ticket #{ticket} löytyi")
    else:
        print(f"[INFO] Ticket #{ticket} ei löytynyt")

    return exists

# Käyttö:
if await ticket_exists(account, 123456):
    print("Toimeksianto/positio edelleen avoinna")
```

### 3) Seuraa ticket-muutoksia

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    """Seuraa ticket-tunnusten muutoksia"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(data.opened_orders_tickets + data.opened_position_tickets)

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] Uusi ticket: #{ticket}")
                for ticket in closed:
                    print(f"[-] Suljettu ticket: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Käyttö:
# await monitor_tickets(account, interval=5.0)
```

### 4) Hae kaikki ticketit yhdistettynä

```python
async def get_all_tickets(account: MT5Account) -> list[int]:
    """Hae kaikki toimeksiantojen ja positioiden ticketit yhdistettynä"""
    data = await account.opened_orders_tickets()

    all_tickets = list(data.opened_orders_tickets) + list(data.opened_position_tickets)

    print(f"[OK] Tickettejä yhteensä: {len(all_tickets)}")
    return all_tickets

# Käyttö:
tickets = await get_all_tickets(account)
print(f"Kaikki ticketit: {tickets}")
```

### 5) Vertaa aiempaan tilannekuvaan

```python
async def compare_tickets(
    account: MT5Account,
    previous_orders: list[int],
    previous_positions: list[int]
) -> dict:
    """Vertaa nykyisiä tickettejä aiempaan tilannekuvaan"""
    data = await account.opened_orders_tickets()

    result = {
        "new_orders": list(set(data.opened_orders_tickets) - set(previous_orders)),
        "closed_orders": list(set(previous_orders) - set(data.opened_orders_tickets)),
        "new_positions": list(set(data.opened_position_tickets) - set(previous_positions)),
        "closed_positions": list(set(previous_positions) - set(data.opened_position_tickets))
    }

    if result["new_orders"]:
        print(f"[+] Uudet toimeksiannot: {result['new_orders']}")
    if result["closed_orders"]:
        print(f"[-] Suljetut toimeksiannot: {result['closed_orders']}")
    if result["new_positions"]:
        print(f"[+] Uudet positiot: {result['new_positions']}")
    if result["closed_positions"]:
        print(f"[-] Suljetut positiot: {result['closed_positions']}")

    return result

# Käyttö:
# prev_orders = [12345, 12346]
# prev_positions = [12347]
# changes = await compare_tickets(account, prev_orders, prev_positions)
```

---

## Yleiset mallit

### Nopea lukumäärän tarkistus

```python
async def get_tickets_count(account: MT5Account) -> dict:
    """Hae toimeksiantojen ja positioiden lukumäärä"""
    data = await account.opened_orders_tickets()
    return {
        "orders": len(data.opened_orders_tickets),
        "positions": len(data.opened_position_tickets),
        "total": len(data.opened_orders_tickets) + len(data.opened_position_tickets)
    }
```

### Ticket-joukko-operaatiot

```python
async def get_ticket_sets(account: MT5Account) -> tuple:
    """Hae ticket-tunnukset joukkoina helppoa vertailua varten"""
    data = await account.opened_orders_tickets()
    return (
        set(data.opened_orders_tickets),
        set(data.opened_position_tickets)
    )
```

---

## 📚 Katso myös

* [opened_orders](./opened_orders.md) - Hae toimeksiantojen ja positioiden täydet tiedot
* [positions_total](./positions_total.md) - Hae vain lukumäärä (vielä kevyempi)
* [positions_history](./positions_history.md) - Hae historialliset suljetut positiot

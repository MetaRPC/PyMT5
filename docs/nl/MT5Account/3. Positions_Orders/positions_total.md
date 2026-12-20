# Totaal aantal open posities ophalen

> **Verzoek:** totaal aantal op dit moment open posities op het handelsaccount.

**API-informatie:**

* **Low-level API:** `MT5Account.positions_total(...)` (gedefinieerd in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.TradeFunctions`
* **Proto-definitie:** `PositionsTotal` (gedefinieerd in `mt5-term-api-trade-functions.proto`)
* **Enums in deze methode:** 0 enums (alleen een eenvoudig aantal)

### RPC

* **Service:** `mt5_term_api.TradeFunctions`
* **Methode:** `PositionsTotal(Empty) -> PositionsTotalReply`
* **Low-level client (gegenereerd):** `TradeFunctionsStub.PositionsTotal(request, metadata, timeout)`

## 💬 Alleen het essentiële

* **Wat het is.** Vraag het totale aantal open posities op zonder gedetailleerde positiegegevens op te halen.
* **Waarom je het nodig hebt.** Snelle controle op open posities. Handig voor risicobeheer en handelslogica.
* **Wanneer te gebruiken.** Gebruik dit wanneer je alleen het aantal nodig hebt. Gebruik `opened_orders()` voor volledige positiedetails.

---

## 🎯 Doel

Gebruik het om een eenvoudig aantal open posities op te halen:

* Controleren of er open posities zijn
* Het aantal posities monitoren voordat je nieuwe trades plaatst
* Positielimieten implementeren (max. gelijktijdige posities)
* Snelle statuscontrole zonder de volledige positiegegevens te laden
* Efficiënt - minimale gegevensoverdracht

---

## 📚 Tutorial

Voor een gedetailleerde regel-voor-regel uitleg met voorbeelden, zie:
**-> [positions_total - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**

---

## Methodehandtekening

```python
async def positions_total(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> trade_functions_pb2.PositionsTotalData
```

**Verzoekbericht:**

```protobuf
message Empty {
  // No parameters needed
}
```

**Antwoordbericht:**

```protobuf
message PositionsTotalReply {
  oneof response {
    PositionsTotalData data = 1;
    Error error = 2;
  }
}

message PositionsTotalData {
  int32 total_positions = 1;
}
```

---

## 🔽 Invoer

| Parameter     | Type                    | Beschrijving                                            |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (optioneel)  | Deadline voor de gRPC-aanroep (UTC-datetime)           |
| `cancellation_event` | `asyncio.Event` (optioneel) | Event om de operatie te annuleren                 |

**Geen aanvullende parameters** - deze methode geeft alleen het totale aantal terug.

**Deadline-opties:**

```python
from datetime import datetime, timedelta, timezone

# 1. Met deadline (aanbevolen)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
result = await account.positions_total(deadline=deadline)

# 2. Met een cancellation event
cancel_event = asyncio.Event()
result = await account.positions_total(cancellation_event=cancel_event)

# 3. Zonder deadline (gebruikt de standaard-timeout indien geconfigureerd)
result = await account.positions_total()
```

---

## ⬆️ Uitvoer - `PositionsTotalData`

| Veld              | Type    | Python-type | Beschrijving                                     |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `total_positions` | `int32` | `int`       | Totaal aantal op dit moment open posities        |

**Retourwaarde:** de methode geeft een `PositionsTotalData`-object terug, waarbij het veld `total_positions` toegankelijk is als attribuut.

**Het aantal opvragen:**

```python
data = await account.positions_total()
count = data.total_positions
print(f"Open posities: {count}")
```

---

## 🧩 Opmerkingen & tips

* **Automatische herverbinding:** alle `MT5Account`-methoden hebben ingebouwde bescherming tegen tijdelijke gRPC-fouten met automatische herverbinding via `execute_with_reconnect`.
* **Standaard-timeout:** als `deadline` `None` is, wacht de methode onbeperkt (of tot de server-timeout).
* **Lichtgewicht:** deze methode geeft alleen een aantal terug - gebruik `opened_orders()` voor volledige positiedetails.
* **Verbinding vereist:** je moet `connect_by_host_port()` of `connect_by_server_name()` aanroepen voordat je deze methode gebruikt.
* **Realtime aantal:** het aantal weerspiegelt de huidige status op het moment van de aanroep.
* **Thread-veiligheid:** alle async-methoden kunnen veilig gelijktijdig worden aangeroepen vanuit meerdere asyncio-taken.
* **UUID-afhandeling:** de UUID van de terminalinstantie wordt automatisch door de server gegenereerd als die niet wordt opgegeven. Voor expliciete controle (bijv. in streaming-scenario's) geef je `id_=uuid4()` door aan de constructor.

---

## 🔗 Gebruiksvoorbeelden

### 1) Het totale aantal open posities ophalen

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    # Account-instantie aanmaken
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    # Eerst verbinden
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # De deadline instellen
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Het totale aantal posities ophalen
        data = await account.positions_total(deadline=deadline)

        print(f"Totaal aantal open posities: {data.total_positions}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Controleren of er posities open zijn

```python
async def has_open_positions(account: MT5Account) -> bool:
    """
    Controleren of er open posities zijn.

    Returns:
        True als er open posities zijn
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    data = await account.positions_total(deadline=deadline)

    has_positions = data.total_positions > 0

    if has_positions:
        print(f"[OK] {data.total_positions} positie(s) open")
    else:
        print("[OK] Geen open posities")

    return has_positions

# Gebruik:
if await has_open_positions(account):
    print("Account heeft actieve posities")
else:
    print("Account is flat")
```

### 3) Controle van de positielimiet

```python
async def check_position_limit(account: MT5Account, max_positions: int = 5) -> bool:
    """
    Controleren of het huidige aantal posities onder de limiet ligt.

    Args:
        account: MT5Account-instantie
        max_positions: Maximaal toegestaan aantal open posities

    Returns:
        True als er meer posities kunnen worden geopend
    """
    data = await account.positions_total()

    current = data.total_positions

    if current >= max_positions:
        print(f"[WARNING] Positielimiet bereikt: {current}/{max_positions}")
        return False

    remaining = max_positions - current
    print(f"[OK] Er kunnen nog {remaining} positie(s) worden geopend")
    return True

# Gebruik:
if await check_position_limit(account, max_positions=5):
    # Een nieuwe order plaatsen
    pass
else:
    print("Kan geen nieuwe positie openen - limiet bereikt")
```

### 4) Het aantal posities monitoren

```python
async def monitor_positions(account: MT5Account, interval: float = 5.0):
    """
    Het aantal posities elke N seconden monitoren.

    Args:
        account: MT5Account-instantie
        interval: Update-interval in seconden
    """
    previous_count = None

    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
            data = await account.positions_total(deadline=deadline)

            count = data.total_positions

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] Positie geopend: {count} in totaal")
                else:
                    print(f"[-] Positie gesloten: {count} in totaal")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Posities: {count}")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Gebruik:
# await monitor_positions(account, interval=5.0)  # Elke 5 seconden updaten
```

### 5) Validatie vóór de trade

```python
async def validate_can_trade(account: MT5Account, max_positions: int = 10) -> bool:
    """
    Valideren of het account nieuwe posities kan accepteren.

    Args:
        account: MT5Account-instantie
        max_positions: Maximaal aantal toegestane gelijktijdige posities

    Returns:
        True als handelen is toegestaan
    """
    # Het aantal posities ophalen
    data = await account.positions_total()
    count = data.total_positions

    # De positielimiet controleren
    if count >= max_positions:
        print(f"[ERROR] Positielimiet overschreden: {count}/{max_positions}")
        return False

    print(f"[OK] Huidige posities: {count}/{max_positions}")
    return True

# Gebruik:
if await validate_can_trade(account, max_positions=10):
    # Een order plaatsen
    pass
else:
    print("Handelen geblokkeerd - te veel posities")
```

### 6) Wachten tot alle posities gesloten zijn

```python
async def wait_for_all_closed(
    account: MT5Account,
    timeout_seconds: int = 300,
    check_interval: float = 2.0
):
    """
    Wachten tot alle posities gesloten zijn.

    Args:
        account: MT5Account-instantie
        timeout_seconds: Maximale wachttijd
        check_interval: Hoe vaak er wordt gecontroleerd

    Raises:
        TimeoutError: Als de posities niet binnen de timeout sluiten
    """
    import time
    start_time = time.time()

    print("Wachten tot alle posities gesloten zijn...")

    while True:
        # De timeout controleren
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            data = await account.positions_total()
            raise TimeoutError(
                f"Timeout: nog {data.total_positions} positie(s) open na {timeout_seconds}s"
            )

        # Het aantal posities ophalen
        data = await account.positions_total()
        count = data.total_positions

        if count == 0:
            print("[OK] Alle posities gesloten")
            return

        print(f"[INFO] Wachten... nog {count} positie(s) open")
        await asyncio.sleep(check_interval)

# Gebruik:
try:
    await wait_for_all_closed(account, timeout_seconds=300)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 7) Waarschuwingssysteem voor het aantal posities

```python
async def position_alert_system(
    account: MT5Account,
    warning_threshold: int = 8,
    critical_threshold: int = 10,
    interval: float = 10.0
):
    """
    Waarschuwen wanneer het aantal posities bepaalde drempels bereikt.

    Args:
        account: MT5Account-instantie
        warning_threshold: Waarschuwen bij dit aantal
        critical_threshold: Kritiek bij dit aantal
        interval: Controle-interval in seconden
    """
    while True:
        try:
            data = await account.positions_total()
            count = data.total_positions

            if count >= critical_threshold:
                print(f"[CRITICAL] {count} posities - op de limiet!")
            elif count >= warning_threshold:
                print(f"[WARNING] {count} posities - limiet in zicht")
            else:
                print(f"[OK] {count} posities")

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Gebruik:
# await position_alert_system(account, warning_threshold=8, critical_threshold=10)
```

### 8) Het aantal posities met een doel vergelijken

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    """
    Het huidige aantal posities met een doel vergelijken.

    Args:
        account: MT5Account-instantie
        target_positions: Beoogd aantal posities

    Returns:
        Dictionary met de vergelijkingsgegevens
    """
    data = await account.positions_total()
    current = data.total_positions

    difference = current - target_positions

    result = {
        "current": current,
        "target": target_positions,
        "difference": difference,
        "status": "exact" if difference == 0 else "above" if difference > 0 else "below"
    }

    if difference == 0:
        print(f"[OK] Exact op het doel: {current} posities")
    elif difference > 0:
        print(f"[INFO] {abs(difference)} boven het doel ({current}/{target_positions})")
    else:
        print(f"[INFO] {abs(difference)} onder het doel ({current}/{target_positions})")

    return result

# Gebruik:
result = await compare_with_target(account, target_positions=5)
print(f"Status: {result['status']}")
```

---

## Veelvoorkomende patronen

### Snelle positiecontrole

```python
async def is_flat(account: MT5Account) -> bool:
    """Controleren of het account geen open posities heeft"""
    data = await account.positions_total()
    return data.total_positions == 0
```

### Bescherming van de positielimiet

```python
async def can_open_position(
    account: MT5Account,
    max_concurrent: int = 10
) -> bool:
    """Controleren of er nog een positie kan worden geopend"""
    data = await account.positions_total()
    return data.total_positions < max_concurrent
```

### Risicocontrole vóór het handelen

```python
async def pre_trade_risk_check(account: MT5Account) -> bool:
    """Uitgebreide risicocontrole vóór het handelen"""
    data = await account.positions_total()

    # Niet meer dan 10 gelijktijdige posities
    if data.total_positions >= 10:
        print("[ERROR] Te veel open posities")
        return False

    print(f"[OK] Risicocontrole geslaagd ({data.total_positions} posities)")
    return True
```

---

## 📚 Zie ook

* [opened_orders](./opened_orders.md) - Volledige details van alle open orders en posities ophalen
* [opened_orders_tickets](./opened_orders_tickets.md) - Alleen de ticket-ID's ophalen (lichter dan opened_orders)
* [positions_history](./positions_history.md) - Historische gesloten posities ophalen

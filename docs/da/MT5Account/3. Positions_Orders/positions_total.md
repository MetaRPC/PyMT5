# Hent samlet antal åbne positioner

> **Anmodning:** samlet antal aktuelt åbne positioner på handelskontoen.

**API-oplysninger:**

* **Lav-niveau-API:** `MT5Account.positions_total(...)` (defineret i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.TradeFunctions`
* **Proto-definition:** `PositionsTotal` (defineret i `mt5-term-api-trade-functions.proto`)
* **Enums i denne metode:** 0 enums (kun simpelt antal)

### RPC

* **Service:** `mt5_term_api.TradeFunctions`
* **Method:** `PositionsTotal(Empty) -> PositionsTotalReply`
* **Lav-niveau-klient (genereret):** `TradeFunctionsStub.PositionsTotal(request, metadata, timeout)`

## 💬 Kun det væsentlige

* **Hvad det er.** Hent det samlede antal åbne positioner uden at hente detaljerede positionsdata.
* **Hvorfor du har brug for det.** Hurtigt tjek af åbne positioner. Nyttigt til risikostyring og handelslogik.
* **Hvornår det skal bruges.** Brug dette, når du kun har brug for antallet. Brug `opened_orders()` til fulde positionsdetaljer.

---

## 🎯 Formål

Brug det til at hente et simpelt antal åbne positioner:

* Tjek, om der er nogen åbne positioner
* Overvåg positionsantallet, før du placerer nye handler
* Implementer positionsgrænser (maks. samtidige positioner)
* Hurtigt statustjek uden at indlæse fulde positionsdata
* Effektivt - minimal dataoverførsel

---

## 📚 Tutorial

For en detaljeret linje-for-linje-forklaring med eksempler, se:
**-> [positions_total - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**

---

## Metodesignatur

```python
async def positions_total(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> trade_functions_pb2.PositionsTotalData
```

**Anmodningsbesked:**

```protobuf
message Empty {
  // No parameters needed
}
```

**Svarbesked:**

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

## 🔽 Input

| Parameter     | Type                    | Beskrivelse                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (valgfri)    | Deadline for gRPC-kaldet (UTC-datetime)                |
| `cancellation_event` | `asyncio.Event` (valgfri) | Event til at annullere operationen             |

**Ingen yderligere parametre** - denne metode returnerer kun det samlede antal.

**Deadline-muligheder:**

```python
from datetime import datetime, timedelta, timezone

# 1. Med deadline (anbefales)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
result = await account.positions_total(deadline=deadline)

# 2. Med cancellation event
cancel_event = asyncio.Event()
result = await account.positions_total(cancellation_event=cancel_event)

# 3. Ingen deadline (bruger standard-timeout, hvis konfigureret)
result = await account.positions_total()
```

---

## ⬆️ Output - `PositionsTotalData`

| Felt              | Type    | Python-type | Beskrivelse                                      |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `total_positions` | `int32` | `int`       | Samlet antal aktuelt åbne positioner             |

**Returværdi:** Metoden returnerer et `PositionsTotalData`-objekt med feltet `total_positions` tilgængeligt som attribut.

**Hent antallet:**

```python
data = await account.positions_total()
count = data.total_positions
print(f"Åbne positioner: {count}")
```

---

## 🧩 Noter og tips

* **Automatisk genopkobling:** Alle `MT5Account`-metoder har indbygget beskyttelse mod forbigående gRPC-fejl med automatisk genopkobling via `execute_with_reconnect`.
* **Standard-timeout:** Hvis `deadline` er `None`, venter metoden i det uendelige (eller indtil server-timeout).
* **Letvægt:** Denne metode returnerer kun et antal - brug `opened_orders()` for at hente fulde positionsdetaljer.
* **Forbindelse påkrævet:** Du skal kalde `connect_by_host_port()` eller `connect_by_server_name()`, før du bruger denne metode.
* **Realtidsantal:** Antallet afspejler den aktuelle tilstand på kaldstidspunktet.
* **Trådsikkerhed:** Alle async-metoder er sikre at kalde samtidigt fra flere asyncio-opgaver.
* **UUID-håndtering:** Terminalinstansens UUID genereres automatisk af serveren, hvis den ikke angives. For eksplicit kontrol (f.eks. i streaming-scenarier) kan du sende `id_=uuid4()` til konstruktøren.

---

## 🔗 Brugseksempler

### 1) Hent samlet antal åbne positioner

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    # Opret account-instans
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    # Opret forbindelse først
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Sæt deadline
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Hent samlet antal positioner
        data = await account.positions_total(deadline=deadline)

        print(f"Samlet antal åbne positioner: {data.total_positions}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Tjek, om der er nogen åbne positioner

```python
async def has_open_positions(account: MT5Account) -> bool:
    """
    Tjek, om der er nogen åbne positioner.

    Returns:
        True hvis der er åbne positioner
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    data = await account.positions_total(deadline=deadline)

    has_positions = data.total_positions > 0

    if has_positions:
        print(f"[OK] {data.total_positions} position(er) åbne")
    else:
        print("[OK] Ingen åbne positioner")

    return has_positions

# Brug:
if await has_open_positions(account):
    print("Kontoen har aktive positioner")
else:
    print("Kontoen er flad")
```

### 3) Kontrol af positionsgrænse

```python
async def check_position_limit(account: MT5Account, max_positions: int = 5) -> bool:
    """
    Tjek, om det aktuelle positionsantal er under grænsen.

    Args:
        account: MT5Account-instans
        max_positions: Maksimalt tilladte åbne positioner

    Returns:
        True hvis der kan åbnes flere positioner
    """
    data = await account.positions_total()

    current = data.total_positions

    if current >= max_positions:
        print(f"[WARNING] Positionsgrænse nået: {current}/{max_positions}")
        return False

    remaining = max_positions - current
    print(f"[OK] Kan åbne {remaining} position(er) mere")
    return True

# Brug:
if await check_position_limit(account, max_positions=5):
    # Placer ny ordre
    pass
else:
    print("Kan ikke åbne ny position - grænse nået")
```

### 4) Overvåg positionsantal

```python
async def monitor_positions(account: MT5Account, interval: float = 5.0):
    """
    Overvåg positionsantal hvert N. sekund.

    Args:
        account: MT5Account-instans
        interval: Opdateringsinterval i sekunder
    """
    previous_count = None

    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
            data = await account.positions_total(deadline=deadline)

            count = data.total_positions

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] Position åbnet: {count} i alt")
                else:
                    print(f"[-] Position lukket: {count} i alt")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Positioner: {count}")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Brug:
# await monitor_positions(account, interval=5.0)  # Opdater hvert 5. sekund
```

### 5) Validering før handel

```python
async def validate_can_trade(account: MT5Account, max_positions: int = 10) -> bool:
    """
    Valider, at kontoen kan acceptere nye positioner.

    Args:
        account: MT5Account-instans
        max_positions: Maksimalt tilladte samtidige positioner

    Returns:
        True hvis handel er tilladt
    """
    # Hent positionsantal
    data = await account.positions_total()
    count = data.total_positions

    # Tjek positionsgrænse
    if count >= max_positions:
        print(f"[ERROR] Positionsgrænse overskredet: {count}/{max_positions}")
        return False

    print(f"[OK] Aktuelle positioner: {count}/{max_positions}")
    return True

# Brug:
if await validate_can_trade(account, max_positions=10):
    # Placer ordre
    pass
else:
    print("Handel blokeret - for mange positioner")
```

### 6) Vent på, at positioner lukkes

```python
async def wait_for_all_closed(
    account: MT5Account,
    timeout_seconds: int = 300,
    check_interval: float = 2.0
):
    """
    Vent, indtil alle positioner er lukket.

    Args:
        account: MT5Account-instans
        timeout_seconds: Maksimal ventetid
        check_interval: Hvor ofte der tjekkes

    Raises:
        TimeoutError: Hvis positioner ikke lukkes inden for timeout
    """
    import time
    start_time = time.time()

    print("Venter på, at alle positioner lukkes...")

    while True:
        # Tjek timeout
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            data = await account.positions_total()
            raise TimeoutError(
                f"Timeout: {data.total_positions} position(er) stadig åbne efter {timeout_seconds}s"
            )

        # Hent positionsantal
        data = await account.positions_total()
        count = data.total_positions

        if count == 0:
            print("[OK] Alle positioner lukket")
            return

        print(f"[INFO] Venter... {count} position(er) stadig åbne")
        await asyncio.sleep(check_interval)

# Brug:
try:
    await wait_for_all_closed(account, timeout_seconds=300)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 7) Alarmsystem for positionsantal

```python
async def position_alert_system(
    account: MT5Account,
    warning_threshold: int = 8,
    critical_threshold: int = 10,
    interval: float = 10.0
):
    """
    Alarmér, når positionsantallet når tærskler.

    Args:
        account: MT5Account-instans
        warning_threshold: Advar ved dette antal
        critical_threshold: Kritisk ved dette antal
        interval: Tjekinterval i sekunder
    """
    while True:
        try:
            data = await account.positions_total()
            count = data.total_positions

            if count >= critical_threshold:
                print(f"[CRITICAL] {count} positioner - ved grænsen!")
            elif count >= warning_threshold:
                print(f"[WARNING] {count} positioner - nærmer sig grænsen")
            else:
                print(f"[OK] {count} positioner")

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Brug:
# await position_alert_system(account, warning_threshold=8, critical_threshold=10)
```

### 8) Sammenlign positionsantal med et mål

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    """
    Sammenlign aktuelle positioner med et mål.

    Args:
        account: MT5Account-instans
        target_positions: Målantal af positioner

    Returns:
        Ordbog med sammenligningsdata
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
        print(f"[OK] Præcis på målet: {current} positioner")
    elif difference > 0:
        print(f"[INFO] {abs(difference)} over målet ({current}/{target_positions})")
    else:
        print(f"[INFO] {abs(difference)} under målet ({current}/{target_positions})")

    return result

# Brug:
result = await compare_with_target(account, target_positions=5)
print(f"Status: {result['status']}")
```

---

## Almindelige mønstre

### Hurtigt positionstjek

```python
async def is_flat(account: MT5Account) -> bool:
    """Tjek, om kontoen ikke har nogen åbne positioner"""
    data = await account.positions_total()
    return data.total_positions == 0
```

### Vagt for positionsgrænse

```python
async def can_open_position(
    account: MT5Account,
    max_concurrent: int = 10
) -> bool:
    """Tjek, om der kan åbnes endnu en position"""
    data = await account.positions_total()
    return data.total_positions < max_concurrent
```

### Risikotjek før handel

```python
async def pre_trade_risk_check(account: MT5Account) -> bool:
    """Omfattende risikotjek før handel"""
    data = await account.positions_total()

    # Ikke mere end 10 samtidige positioner
    if data.total_positions >= 10:
        print("[ERROR] For mange åbne positioner")
        return False

    print(f"[OK] Risikotjek bestået ({data.total_positions} positioner)")
    return True
```

---

## 📚 Se også

* [opened_orders](./opened_orders.md) - Hent fulde detaljer om alle åbne ordrer og positioner
* [opened_orders_tickets](./opened_orders_tickets.md) - Hent kun ticket-ID'er (lettere end opened_orders)
* [positions_history](./positions_history.md) - Hent historiske lukkede positioner

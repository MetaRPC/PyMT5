# Hämta totalt antal öppna positioner

> **Begäran:** totalt antal positioner som för närvarande är öppna på handelskontot.

**API-information:**

* **API på låg nivå:** `MT5Account.positions_total(...)` (definierad i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjänst:** `mt5_term_api.TradeFunctions`
* **Proto-definition:** `PositionsTotal` (definierad i `mt5-term-api-trade-functions.proto`)
* **Enums i denna metod:** 0 enums (endast enkel räkning)

### RPC

* **Tjänst:** `mt5_term_api.TradeFunctions`
* **Metod:** `PositionsTotal(Empty) -> PositionsTotalReply`
* **Klient på låg nivå (genererad):** `TradeFunctionsStub.PositionsTotal(request, metadata, timeout)`

## 💬 Bara det väsentliga

* **Vad det är.** Hämtar totalt antal öppna positioner utan att hämta detaljerade positionsdata.
* **Varför du behöver det.** Snabb kontroll av öppna positioner. Användbart för riskhantering och handelslogik.
* **När du ska använda det.** Använd detta när du bara behöver antalet. Använd `opened_orders()` för fullständiga positionsdetaljer.

---

## 🎯 Syfte

Använd det för att få ett enkelt antal öppna positioner:

* Kontrollera om det finns några öppna positioner
* Övervaka antalet positioner innan nya affärer läggs
* Implementera positionsgränser (max antal samtidiga positioner)
* Snabb statuskontroll utan att ladda fullständiga positionsdata
* Effektivt – minimal dataöverföring

---

## 📚 Tutorial

För en detaljerad förklaring rad för rad med exempel, se:
**-> [positions_total - Hur det fungerar](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**

---

## Metodsignatur

```python
async def positions_total(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> trade_functions_pb2.PositionsTotalData
```

**Begäranmeddelande:**

```protobuf
message Empty {
  // No parameters needed
}
```

**Svarsmeddelande:**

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

## 🔽 Indata

| Parameter     | Typ                     | Beskrivning                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (valfri)     | Tidsgräns för gRPC-anropet (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (valfri) | Händelse för att avbryta operationen             |

**Inga ytterligare parametrar** – denna metod returnerar endast det totala antalet.

**Alternativ för tidsgräns:**

```python
from datetime import datetime, timedelta, timezone

# 1. Med tidsgräns (rekommenderas)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
result = await account.positions_total(deadline=deadline)

# 2. Med en avbrytningshändelse
cancel_event = asyncio.Event()
result = await account.positions_total(cancellation_event=cancel_event)

# 3. Ingen tidsgräns (använder standard-timeout om konfigurerad)
result = await account.positions_total()
```

---

## ⬆️ Utdata - `PositionsTotalData`

| Fält              | Typ     | Python-typ  | Beskrivning                                      |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `total_positions` | `int32` | `int`       | Totalt antal positioner som för närvarande är öppna |

**Returvärde:** metoden returnerar ett `PositionsTotalData`-objekt med fältet `total_positions` tillgängligt som attribut.

**Åtkomst till antalet:**

```python
data = await account.positions_total()
count = data.total_positions
print(f"Öppna positioner: {count}")
```

---

## 🧩 Anteckningar och tips

* **Automatisk återanslutning:** alla `MT5Account`-metoder har inbyggt skydd mot tillfälliga gRPC-fel med automatisk återanslutning via `execute_with_reconnect`.
* **Standard-timeout:** om `deadline` är `None` väntar metoden på obestämd tid (eller tills server-timeout inträffar).
* **Lättviktig:** denna metod returnerar bara ett antal – använd `opened_orders()` för att få fullständiga positionsdetaljer.
* **Anslutning krävs:** du måste anropa `connect_by_host_port()` eller `connect_by_server_name()` innan du använder denna metod.
* **Realtidsräkning:** antalet återspeglar det aktuella tillståndet vid tidpunkten för anropet.
* **Trådsäkerhet:** alla asynkrona metoder är säkra att anropa samtidigt från flera asyncio-uppgifter.
* **UUID-hantering:** terminalinstansens UUID genereras automatiskt av servern om det inte anges. För explicit kontroll (t.ex. i streaming-scenarier), skicka `id_=uuid4()` till konstruktorn.

---

## 🔗 Användningsexempel

### 1) Hämta totalt antal öppna positioner

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    # Skapa en kontoinstans
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    # Anslut först
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Ange tidsgräns
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Hämta totalt antal positioner
        data = await account.positions_total(deadline=deadline)

        print(f"Totalt antal öppna positioner: {data.total_positions}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Kontrollera om det finns öppna positioner

```python
async def has_open_positions(account: MT5Account) -> bool:
    """
    Kontrollerar om det finns några öppna positioner.

    Returns:
        True om det finns öppna positioner
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    data = await account.positions_total(deadline=deadline)

    has_positions = data.total_positions > 0

    if has_positions:
        print(f"[OK] {data.total_positions} position(er) öppna")
    else:
        print("[OK] Inga öppna positioner")

    return has_positions

# Användning:
if await has_open_positions(account):
    print("Kontot har aktiva positioner")
else:
    print("Kontot är utan positioner")
```

### 3) Kontroll av positionsgräns

```python
async def check_position_limit(account: MT5Account, max_positions: int = 5) -> bool:
    """
    Kontrollerar om det aktuella antalet positioner ligger under gränsen.

    Args:
        account: MT5Account-instans
        max_positions: Maximalt tillåtet antal öppna positioner

    Returns:
        True om fler positioner kan öppnas
    """
    data = await account.positions_total()

    current = data.total_positions

    if current >= max_positions:
        print(f"[WARNING] Positionsgräns nådd: {current}/{max_positions}")
        return False

    remaining = max_positions - current
    print(f"[OK] Kan öppna {remaining} position(er) till")
    return True

# Användning:
if await check_position_limit(account, max_positions=5):
    # Lägg en ny order
    pass
else:
    print("Kan inte öppna ny position – gränsen är nådd")
```

### 4) Övervaka antalet positioner

```python
async def monitor_positions(account: MT5Account, interval: float = 5.0):
    """
    Övervakar antalet positioner var N:e sekund.

    Args:
        account: MT5Account-instans
        interval: Uppdateringsintervall i sekunder
    """
    previous_count = None

    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
            data = await account.positions_total(deadline=deadline)

            count = data.total_positions

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] Position öppnad: {count} totalt")
                else:
                    print(f"[-] Position stängd: {count} totalt")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Positioner: {count}")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Användning:
# await monitor_positions(account, interval=5.0)  # Uppdatera var 5:e sekund
```

### 5) Validering före handel

```python
async def validate_can_trade(account: MT5Account, max_positions: int = 10) -> bool:
    """
    Validerar att kontot kan ta emot nya positioner.

    Args:
        account: MT5Account-instans
        max_positions: Maximalt antal tillåtna samtidiga positioner

    Returns:
        True om handel är tillåten
    """
    # Hämta antalet positioner
    data = await account.positions_total()
    count = data.total_positions

    # Kontrollera positionsgränsen
    if count >= max_positions:
        print(f"[ERROR] Positionsgräns överskriden: {count}/{max_positions}")
        return False

    print(f"[OK] Aktuella positioner: {count}/{max_positions}")
    return True

# Användning:
if await validate_can_trade(account, max_positions=10):
    # Lägg order
    pass
else:
    print("Handel blockerad – för många positioner")
```

### 6) Vänta på att positioner stängs

```python
async def wait_for_all_closed(
    account: MT5Account,
    timeout_seconds: int = 300,
    check_interval: float = 2.0
):
    """
    Väntar tills alla positioner är stängda.

    Args:
        account: MT5Account-instans
        timeout_seconds: Maximal väntetid
        check_interval: Hur ofta kontrollen görs

    Raises:
        TimeoutError: Om positionerna inte stängs inom tidsgränsen
    """
    import time
    start_time = time.time()

    print("Väntar på att alla positioner ska stängas...")

    while True:
        # Kontrollera timeout
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            data = await account.positions_total()
            raise TimeoutError(
                f"Timeout: {data.total_positions} position(er) fortfarande öppna efter {timeout_seconds}s"
            )

        # Hämta antalet positioner
        data = await account.positions_total()
        count = data.total_positions

        if count == 0:
            print("[OK] Alla positioner stängda")
            return

        print(f"[INFO] Väntar... {count} position(er) fortfarande öppna")
        await asyncio.sleep(check_interval)

# Användning:
try:
    await wait_for_all_closed(account, timeout_seconds=300)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 7) Varningssystem för antal positioner

```python
async def position_alert_system(
    account: MT5Account,
    warning_threshold: int = 8,
    critical_threshold: int = 10,
    interval: float = 10.0
):
    """
    Varnar när antalet positioner når tröskelvärden.

    Args:
        account: MT5Account-instans
        warning_threshold: Varna vid detta antal
        critical_threshold: Kritiskt vid detta antal
        interval: Kontrollintervall i sekunder
    """
    while True:
        try:
            data = await account.positions_total()
            count = data.total_positions

            if count >= critical_threshold:
                print(f"[CRITICAL] {count} positioner – vid gränsen!")
            elif count >= warning_threshold:
                print(f"[WARNING] {count} positioner – närmar sig gränsen")
            else:
                print(f"[OK] {count} positioner")

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Användning:
# await position_alert_system(account, warning_threshold=8, critical_threshold=10)
```

### 8) Jämför antalet positioner med målet

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    """
    Jämför det aktuella antalet positioner med målet.

    Args:
        account: MT5Account-instans
        target_positions: Målantal positioner

    Returns:
        Ordbok med jämförelsedata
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
        print(f"[OK] Exakt på målet: {current} positioner")
    elif difference > 0:
        print(f"[INFO] {abs(difference)} över målet ({current}/{target_positions})")
    else:
        print(f"[INFO] {abs(difference)} under målet ({current}/{target_positions})")

    return result

# Användning:
result = await compare_with_target(account, target_positions=5)
print(f"Status: {result['status']}")
```

---

## Vanliga mönster

### Snabb positionskontroll

```python
async def is_flat(account: MT5Account) -> bool:
    """Kontrollerar om kontot saknar öppna positioner"""
    data = await account.positions_total()
    return data.total_positions == 0
```

### Skydd för positionsgräns

```python
async def can_open_position(
    account: MT5Account,
    max_concurrent: int = 10
) -> bool:
    """Kontrollerar om en till position kan öppnas"""
    data = await account.positions_total()
    return data.total_positions < max_concurrent
```

### Riskkontroll före handel

```python
async def pre_trade_risk_check(account: MT5Account) -> bool:
    """Omfattande riskkontroll före handel"""
    data = await account.positions_total()

    # Högst 10 samtidiga positioner
    if data.total_positions >= 10:
        print("[ERROR] För många öppna positioner")
        return False

    print(f"[OK] Riskkontroll godkänd ({data.total_positions} positioner)")
    return True
```

---

## 📚 Se även

* [opened_orders](./opened_orders.md) - Hämta fullständiga detaljer om alla öppna ordrar och positioner
* [opened_orders_tickets](./opened_orders_tickets.md) - Hämta endast ticket-ID:n (lättare än opened_orders)
* [positions_history](./positions_history.md) - Hämta historiska stängda positioner

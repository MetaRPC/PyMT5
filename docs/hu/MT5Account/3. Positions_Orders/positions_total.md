# Nyitott pozíciók száma

> **Kérés:** a kereskedési számlán jelenleg nyitott pozíciók száma.

**API információk:**

* **Alacsony szintű API:** `MT5Account.positions_total(...)` (definiálva: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC szolgáltatás:** `mt5_term_api.TradeFunctions`
* **Proto definíció:** `PositionsTotal` (definiálva: `mt5-term-api-trade-functions.proto`)
* **Enumok ebben a metódusban:** 0 (egyszerű darabszám)

### RPC

* **Service:** `mt5_term_api.TradeFunctions`
* **Method:** `PositionsTotal(Empty) -> PositionsTotalReply`
* **Alacsony szintű kliens (generált):** `TradeFunctionsStub.PositionsTotal(request, metadata, timeout)`

## 💬 Lényeg röviden

* **Mi ez.** Nyitott pozíciók száma részletes adatok nélkül.
* **Miért kell.** Gyors ellenőrzés; kockázatkezeléshez és logikához hasznos.
* **Mikor használd.** Ha csak a darabszám kell. Részletekhez `opened_orders()`.

---

## 🎯 Cél

Egyszerű nyitott pozíciószám:

* Van-e nyitott pozíció
* Új kereskedés előtti darabszám
* Pozíciólimit (max. párhuzamos pozíció)
* Gyors státusz teljes adat nélkül
* Hatékony – minimális adatforgalom

---

## 📚 Oktatóanyag

Részletes, sorról sorra magyarázat példákkal:
**-> [positions_total – hogyan működik](../HOW_IT_WORK/3.%20Position_Orders_Information_HOW/positions_total_HOW.md)**

---

## Metódus szignatúra

```python
async def positions_total(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> trade_functions_pb2.PositionsTotalData
```

**Kérés üzenet:**

```protobuf
message Empty {
  // No parameters needed
}
```

**Válasz üzenet:**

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

## 🔽 Bemenet

| Paraméter     | Típus                    | Leírás                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (opcionális)   | A gRPC hívás határideje (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (opcionális) | Művelet megszakítására szolgáló esemény                    |

**Nincs további paraméter** – csak a darabszámot adja vissza.

**Deadline lehetőségek:**

```python
from datetime import datetime, timedelta, timezone

# 1. Deadline-dal (ajánlott)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
result = await account.positions_total(deadline=deadline)

# 2. Megszakítási eseménnyel
cancel_event = asyncio.Event()
result = await account.positions_total(cancellation_event=cancel_event)

# 3. Deadline nélkül (alap timeout, ha be van állítva)
result = await account.positions_total()
```

---

## ⬆️ Kimenet – `PositionsTotalData`

| Mező             | Típus    | Python típus | Leírás                                      |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `total_positions` | `int32` | `int`       | Jelenleg nyitott pozíciók száma         |

**Visszatérési érték:** `PositionsTotalData` objektum, `total_positions` attribútumként.

**Darabszám olvasása:**

```python
data = await account.positions_total()
count = data.total_positions
print(f"Open positions: {count}")
```

---

## 🧩 Megjegyzések és tippek

* **Automatikus újracsatlakozás:** `execute_with_reconnect` átmeneti gRPC hibákra.
* **Alap timeout:** Ha `deadline` `None`, határozatlan várakozás (vagy szerver timeout).
* **Könnyű hívás:** Csak darabszám – részletekhez `opened_orders()`.
* **Kapcsolat szükséges:** Előbb `connect_by_host_port()` vagy `connect_by_server_name()`.
* **Pillanatnyi állapot:** A hívás idején érvényes szám.
* **Szálbiztonság:** Több asyncio feladatból párhuzamosan hívható.
* **UUID:** A terminál UUID-t a szerver generálja; streameléshez explicit `id_=uuid4()`.

---

## 🔗 Használati példák

### 1) Nyitott pozíciók száma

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

        data = await account.positions_total(deadline=deadline)

        print(f"Total open positions: {data.total_positions}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Van-e nyitott pozíció

```python
async def has_open_positions(account: MT5Account) -> bool:
    """
    Van-e nyitott pozíció.

    Returns:
        True, ha van nyitott pozíció
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    data = await account.positions_total(deadline=deadline)

    has_positions = data.total_positions > 0

    if has_positions:
        print(f"[OK] {data.total_positions} position(s) open")
    else:
        print("[OK] No open positions")

    return has_positions

# Használat:
if await has_open_positions(account):
    print("Account has active positions")
else:
    print("Account is flat")
```

### 3) Pozíciólimit ellenőrzése

```python
async def check_position_limit(account: MT5Account, max_positions: int = 5) -> bool:
    """
    A jelenlegi darabszám a limit alatt van-e.

    Args:
        account: MT5Account példány
        max_positions: Maximum nyitott pozíció

    Returns:
        True, ha nyitható még pozíció
    """
    data = await account.positions_total()

    current = data.total_positions

    if current >= max_positions:
        print(f"[WARNING] Position limit reached: {current}/{max_positions}")
        return False

    remaining = max_positions - current
    print(f"[OK] Can open {remaining} more position(s)")
    return True

# Használat:
if await check_position_limit(account, max_positions=5):
    pass
else:
    print("Cannot open new position - limit reached")
```

### 4) Pozíciószám monitorozása

```python
async def monitor_positions(account: MT5Account, interval: float = 5.0):
    """
    Pozíciószám frissítése N másodpercenként.

    Args:
        account: MT5Account példány
        interval: Frissítési intervallum másodpercben
    """
    previous_count = None

    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
            data = await account.positions_total(deadline=deadline)

            count = data.total_positions

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] Position opened: {count} total")
                else:
                    print(f"[-] Position closed: {count} total")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Positions: {count}")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Használat:
# await monitor_positions(account, interval=5.0)
```

### 5) Validálás kereskedés előtt

```python
async def validate_can_trade(account: MT5Account, max_positions: int = 10) -> bool:
    """
    Elfogadhat-e a számla új pozíciót.

    Args:
        account: MT5Account példány
        max_positions: Maximum párhuzamos pozíció

    Returns:
        True, ha kereskedhető
    """
    data = await account.positions_total()
    count = data.total_positions

    if count >= max_positions:
        print(f"[ERROR] Position limit exceeded: {count}/{max_positions}")
        return False

    print(f"[OK] Current positions: {count}/{max_positions}")
    return True

# Használat:
if await validate_can_trade(account, max_positions=10):
    pass
else:
    print("Trading blocked - too many positions")
```

### 6) Várakozás minden pozíció zárására

```python
async def wait_for_all_closed(
    account: MT5Account,
    timeout_seconds: int = 300,
    check_interval: float = 2.0
):
    """
    Várakozás, amíg minden pozíció zárul.

    Args:
        account: MT5Account példány
        timeout_seconds: Maximum várakozás
        check_interval: Ellenőrzés gyakorisága

    Raises:
        TimeoutError: Ha timeout alatt nem zárul minden
    """
    import time
    start_time = time.time()

    print("Waiting for all positions to close...")

    while True:
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            data = await account.positions_total()
            raise TimeoutError(
                f"Timeout: {data.total_positions} position(s) still open after {timeout_seconds}s"
            )

        data = await account.positions_total()
        count = data.total_positions

        if count == 0:
            print("[OK] All positions closed")
            return

        print(f"[INFO] Waiting... {count} position(s) still open")
        await asyncio.sleep(check_interval)

# Használat:
try:
    await wait_for_all_closed(account, timeout_seconds=300)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 7) Pozíciószám riasztások

```python
async def position_alert_system(
    account: MT5Account,
    warning_threshold: int = 8,
    critical_threshold: int = 10,
    interval: float = 10.0
):
    """
    Riasztás küszöbértékeknél.

    Args:
        account: MT5Account példány
        warning_threshold: Figyelmeztetés ennél a számnál
        critical_threshold: Kritikus ennél a számnál
        interval: Ellenőrzés másodpercben
    """
    while True:
        try:
            data = await account.positions_total()
            count = data.total_positions

            if count >= critical_threshold:
                print(f"[CRITICAL] {count} positions - at limit!")
            elif count >= warning_threshold:
                print(f"[WARNING] {count} positions - approaching limit")
            else:
                print(f"[OK] {count} positions")

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Használat:
# await position_alert_system(account, warning_threshold=8, critical_threshold=10)
```

### 8) Összehasonlítás célértékkel

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    """
    Jelenlegi pozíciószám vs. cél.

    Args:
        account: MT5Account példány
        target_positions: Cél pozíciószám

    Returns:
        Összehasonlító adatok szótára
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
        print(f"[OK] Exactly at target: {current} positions")
    elif difference > 0:
        print(f"[INFO] {abs(difference)} above target ({current}/{target_positions})")
    else:
        print(f"[INFO] {abs(difference)} below target ({current}/{target_positions})")

    return result

# Használat:
result = await compare_with_target(account, target_positions=5)
print(f"Status: {result['status']}")
```

---

## 🔧 Gyakori minták

### Gyors „flat” ellenőrzés

```python
async def is_flat(account: MT5Account) -> bool:
    """Nincs nyitott pozíció"""
    data = await account.positions_total()
    return data.total_positions == 0
```

### Pozíciólimit őr

```python
async def can_open_position(
    account: MT5Account,
    max_concurrent: int = 10
) -> bool:
    """Nyitható-e még egy pozíció"""
    data = await account.positions_total()
    return data.total_positions < max_concurrent
```

### Kockázatellenőrzés kereskedés előtt

```python
async def pre_trade_risk_check(account: MT5Account) -> bool:
    """Kockázatellenőrzés kereskedés előtt"""
    data = await account.positions_total()

    if data.total_positions >= 10:
        print("[ERROR] Too many open positions")
        return False

    print(f"[OK] Risk check passed ({data.total_positions} positions)")
    return True
```

---

## 📚 Lásd még

* [opened_orders](./opened_orders.md) – nyitott megbízások és pozíciók részletei
* [opened_orders_tickets](./opened_orders_tickets.md) – csak ticket ID-k (könnyebb)
* [positions_history](./positions_history.md) – lezárt pozíciók előzménye
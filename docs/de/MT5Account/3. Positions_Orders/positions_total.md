# Gesamtzahl offener Positionen abrufen

> **Anfrage:** Gesamtzahl der aktuell offenen Positionen auf dem Handelskonto.

**API-Informationen:**

* **Low-Level-API:** `MT5Account.positions_total(...)` (definiert in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-Dienst:** `mt5_term_api.TradeFunctions`
* **Proto-Definition:** `PositionsTotal` (definiert in `mt5-term-api-trade-functions.proto`)
* **Enums in dieser Methode:** 0 Enums (nur einfacher Zähler)

### RPC

* **Dienst:** `mt5_term_api.TradeFunctions`
* **Methode:** `PositionsTotal(Empty) -> PositionsTotalReply`
* **Low-Level-Client (generiert):** `TradeFunctionsStub.PositionsTotal(request, metadata, timeout)`

## 💬 Nur das Wesentliche

* **Was es ist.** Die Gesamtzahl der offenen Positionen abrufen, ohne detaillierte Positionsdaten zu laden.
* **Warum Sie es brauchen.** Schnelle Prüfung offener Positionen. Nützlich für Risikomanagement und Handelslogik.
* **Wann verwenden.** Verwenden Sie dies, wenn Sie nur die Anzahl benötigen. Für vollständige Positionsdetails verwenden Sie `opened_orders()`.

---

## 🎯 Zweck

Verwenden Sie es, um eine einfache Anzahl offener Positionen zu erhalten:

* Prüfen, ob offene Positionen vorhanden sind
* Positionsanzahl überwachen, bevor neue Trades platziert werden
* Positionslimits umsetzen (maximale Anzahl gleichzeitiger Positionen)
* Schnelle Statusprüfung ohne Laden vollständiger Positionsdaten
* Effizient - minimale Datenübertragung

---

## 📚 Anleitung

Eine ausführliche zeilenweise Erklärung mit Beispielen finden Sie hier:
**-> [positions_total - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**

---

## Methodensignatur

```python
async def positions_total(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> trade_functions_pb2.PositionsTotalData
```

**Anfragenachricht:**

```protobuf
message Empty {
  // Keine Parameter erforderlich
}
```

**Antwortnachricht:**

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

## 🔽 Eingabe

| Parameter     | Typ                     | Beschreibung                                            |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (optional)   | Frist für den gRPC-Aufruf (UTC-datetime)                |
| `cancellation_event` | `asyncio.Event` (optional) | Ereignis zum Abbrechen der Operation             |

**Keine zusätzlichen Parameter** - diese Methode gibt nur die Gesamtzahl zurück.

**Deadline-Optionen:**

```python
from datetime import datetime, timedelta, timezone

# 1. Mit deadline (empfohlen)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
result = await account.positions_total(deadline=deadline)

# 2. Mit Abbruch-Ereignis
cancel_event = asyncio.Event()
result = await account.positions_total(cancellation_event=cancel_event)

# 3. Ohne deadline (verwendet Standard-Timeout, falls konfiguriert)
result = await account.positions_total()
```

---

## ⬆️ Ausgabe - `PositionsTotalData`

| Feld              | Typ     | Python-Typ  | Beschreibung                                      |
| ----------------- | ------- | ----------- | ------------------------------------------------- |
| `total_positions` | `int32` | `int`       | Gesamtzahl der aktuell offenen Positionen         |

**Rückgabewert:** Die Methode gibt ein `PositionsTotalData`-Objekt zurück, dessen Feld `total_positions` als Attribut zugänglich ist.

**Zugriff auf die Anzahl:**

```python
data = await account.positions_total()
count = data.total_positions
print(f"Offene Positionen: {count}")
```

---

## 🧩 Hinweise & Tipps

* **Automatische Wiederverbindung:** Alle `MT5Account`-Methoden verfügen über eingebauten Schutz gegen vorübergehende gRPC-Fehler mit automatischer Wiederverbindung über `execute_with_reconnect`.
* **Standard-Timeout:** Wenn `deadline` `None` ist, wartet die Methode unbegrenzt (oder bis zum Server-Timeout).
* **Leichtgewichtig:** Diese Methode gibt nur eine Anzahl zurück - für vollständige Positionsdetails verwenden Sie `opened_orders()`.
* **Verbindung erforderlich:** Sie müssen `connect_by_host_port()` oder `connect_by_server_name()` aufrufen, bevor Sie diese Methode verwenden.
* **Echtzeit-Anzahl:** Die Anzahl spiegelt den aktuellen Zustand zum Zeitpunkt des Aufrufs wider.
* **Thread-Sicherheit:** Alle asynchronen Methoden können sicher gleichzeitig aus mehreren asyncio-Tasks aufgerufen werden.
* **UUID-Handhabung:** Die UUID der Terminal-Instanz wird vom Server automatisch generiert, wenn sie nicht angegeben wird. Für explizite Kontrolle (z. B. in Streaming-Szenarien) übergeben Sie `id_=uuid4()` an den Konstruktor.

---

## 🔗 Anwendungsbeispiele

### 1) Gesamtzahl offener Positionen abrufen

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    # Konto-Instanz erstellen
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    # Zuerst verbinden
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Deadline setzen
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Gesamtzahl der Positionen abrufen
        data = await account.positions_total(deadline=deadline)

        print(f"Offene Positionen gesamt: {data.total_positions}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Prüfen, ob Positionen offen sind

```python
async def has_open_positions(account: MT5Account) -> bool:
    """
    Prüft, ob offene Positionen vorhanden sind.

    Returns:
        True, wenn offene Positionen vorhanden sind
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    data = await account.positions_total(deadline=deadline)

    has_positions = data.total_positions > 0

    if has_positions:
        print(f"[OK] {data.total_positions} Position(en) offen")
    else:
        print("[OK] Keine offenen Positionen")

    return has_positions

# Verwendung:
if await has_open_positions(account):
    print("Konto hat aktive Positionen")
else:
    print("Konto ist glattgestellt")
```

### 3) Positionslimit-Prüfer

```python
async def check_position_limit(account: MT5Account, max_positions: int = 5) -> bool:
    """
    Prüft, ob die aktuelle Positionsanzahl unter dem Limit liegt.

    Args:
        account: MT5Account-Instanz
        max_positions: Maximal zulässige offene Positionen

    Returns:
        True, wenn weitere Positionen eröffnet werden können
    """
    data = await account.positions_total()

    current = data.total_positions

    if current >= max_positions:
        print(f"[WARNING] Positionslimit erreicht: {current}/{max_positions}")
        return False

    remaining = max_positions - current
    print(f"[OK] Kann {remaining} weitere Position(en) eröffnen")
    return True

# Verwendung:
if await check_position_limit(account, max_positions=5):
    # Neue Order platzieren
    pass
else:
    print("Neue Position nicht möglich - Limit erreicht")
```

### 4) Positionsanzahl überwachen

```python
async def monitor_positions(account: MT5Account, interval: float = 5.0):
    """
    Positionsanzahl alle N Sekunden überwachen.

    Args:
        account: MT5Account-Instanz
        interval: Aktualisierungsintervall in Sekunden
    """
    previous_count = None

    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
            data = await account.positions_total(deadline=deadline)

            count = data.total_positions

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] Position eröffnet: {count} gesamt")
                else:
                    print(f"[-] Position geschlossen: {count} gesamt")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Positionen: {count}")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Verwendung:
# await monitor_positions(account, interval=5.0)  # Alle 5 Sekunden aktualisieren
```

### 5) Validierung vor dem Handel

```python
async def validate_can_trade(account: MT5Account, max_positions: int = 10) -> bool:
    """
    Prüft, ob das Konto neue Positionen akzeptieren kann.

    Args:
        account: MT5Account-Instanz
        max_positions: Maximal zulässige gleichzeitige Positionen

    Returns:
        True, wenn der Handel erlaubt ist
    """
    # Positionsanzahl abrufen
    data = await account.positions_total()
    count = data.total_positions

    # Positionslimit prüfen
    if count >= max_positions:
        print(f"[ERROR] Positionslimit überschritten: {count}/{max_positions}")
        return False

    print(f"[OK] Aktuelle Positionen: {count}/{max_positions}")
    return True

# Verwendung:
if await validate_can_trade(account, max_positions=10):
    # Order platzieren
    pass
else:
    print("Handel blockiert - zu viele Positionen")
```

### 6) Auf Schließen der Positionen warten

```python
async def wait_for_all_closed(
    account: MT5Account,
    timeout_seconds: int = 300,
    check_interval: float = 2.0
):
    """
    Warten, bis alle Positionen geschlossen sind.

    Args:
        account: MT5Account-Instanz
        timeout_seconds: Maximale Wartezeit
        check_interval: Wie oft geprüft wird

    Raises:
        TimeoutError: Wenn sich die Positionen nicht innerhalb des Timeouts schließen
    """
    import time
    start_time = time.time()

    print("Warte, bis alle Positionen geschlossen sind...")

    while True:
        # Timeout prüfen
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            data = await account.positions_total()
            raise TimeoutError(
                f"Timeout: {data.total_positions} position(s) still open after {timeout_seconds}s"
            )

        # Positionsanzahl abrufen
        data = await account.positions_total()
        count = data.total_positions

        if count == 0:
            print("[OK] Alle Positionen geschlossen")
            return

        print(f"[INFO] Warte... {count} Position(en) noch offen")
        await asyncio.sleep(check_interval)

# Verwendung:
try:
    await wait_for_all_closed(account, timeout_seconds=300)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 7) Alarmsystem für Positionsanzahl

```python
async def position_alert_system(
    account: MT5Account,
    warning_threshold: int = 8,
    critical_threshold: int = 10,
    interval: float = 10.0
):
    """
    Warnen, wenn die Positionsanzahl Schwellenwerte erreicht.

    Args:
        account: MT5Account-Instanz
        warning_threshold: Bei dieser Anzahl warnen
        critical_threshold: Bei dieser Anzahl kritisch
        interval: Prüfintervall in Sekunden
    """
    while True:
        try:
            data = await account.positions_total()
            count = data.total_positions

            if count >= critical_threshold:
                print(f"[CRITICAL] {count} Positionen - am Limit!")
            elif count >= warning_threshold:
                print(f"[WARNING] {count} Positionen - nähert sich dem Limit")
            else:
                print(f"[OK] {count} Positionen")

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Verwendung:
# await position_alert_system(account, warning_threshold=8, critical_threshold=10)
```

### 8) Positionsanzahl mit Zielwert vergleichen

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    """
    Aktuelle Positionen mit dem Zielwert vergleichen.

    Args:
        account: MT5Account-Instanz
        target_positions: Zielanzahl von Positionen

    Returns:
        Dictionary mit Vergleichsdaten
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
        print(f"[OK] Genau am Ziel: {current} Positionen")
    elif difference > 0:
        print(f"[INFO] {abs(difference)} über dem Ziel ({current}/{target_positions})")
    else:
        print(f"[INFO] {abs(difference)} unter dem Ziel ({current}/{target_positions})")

    return result

# Verwendung:
result = await compare_with_target(account, target_positions=5)
print(f"Status: {result['status']}")
```

---

## Typische Muster

### Schnelle Positionsprüfung

```python
async def is_flat(account: MT5Account) -> bool:
    """Prüft, ob das Konto keine offenen Positionen hat"""
    data = await account.positions_total()
    return data.total_positions == 0
```

### Positionslimit-Schutz

```python
async def can_open_position(
    account: MT5Account,
    max_concurrent: int = 10
) -> bool:
    """Prüft, ob eine weitere Position eröffnet werden kann"""
    data = await account.positions_total()
    return data.total_positions < max_concurrent
```

### Risikoprüfung vor dem Handel

```python
async def pre_trade_risk_check(account: MT5Account) -> bool:
    """Umfassende Risikoprüfung vor dem Handel"""
    data = await account.positions_total()

    # Nicht mehr als 10 gleichzeitige Positionen
    if data.total_positions >= 10:
        print("[ERROR] Zu viele offene Positionen")
        return False

    print(f"[OK] Risikoprüfung bestanden ({data.total_positions} Positionen)")
    return True
```

---

## 📚 Siehe auch

* [opened_orders](./opened_orders.md) - Vollständige Details aller offenen Orders und Positionen abrufen
* [opened_orders_tickets](./opened_orders_tickets.md) - Nur Ticket-IDs abrufen (leichter als opened_orders)
* [positions_history](./positions_history.md) - Historische geschlossene Positionen abrufen

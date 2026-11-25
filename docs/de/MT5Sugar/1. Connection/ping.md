# MT5-Server pingen (`ping`)

> **Sugar-Methode:** Testet die Reaktionsfähigkeit des Servers mit einer leichtgewichtigen Anfrage.

**API-Informationen:**

* **Methode:** `sugar.ping(timeout: float = 5.0)`
* **Rückgabe:** `True`, wenn der Server antwortet, andernfalls `False`
* **Schicht:** HIGH (MT5Sugar)

---

## Methodensignatur

```python
async def ping(self, timeout: float = 5.0) -> bool
```

---

## 🔽 Eingabeparameter

| Parameter | Typ | Erforderlich | Standard | Beschreibung |
|-----------|------|----------|---------|-------------|
| `timeout` | `float` | Nein | `5.0` | Timeout in Sekunden für den Ping-Versuch |

---

## Rückgabewert

| Typ | Beschreibung |
|------|-------------|
| `bool` | `True`, wenn der Server innerhalb des Timeouts antwortet, andernfalls `False` |

---

## 🏛️ Grundlagen

**Was sie macht:**

- Sendet eine leichtgewichtige Anfrage an den MT5-Server
- Wartet innerhalb des Timeouts auf eine Antwort
- Testet die tatsächliche Funktionsfähigkeit des Servers (nicht nur den Kanalzustand)
- Gibt bei Timeout oder jedem Fehler False zurück

**Wichtiges Verhalten:**

- Verwendet get_symbols_total() als Ping-Anfrage
- Standard-Timeout von 5 Sekunden
- Fängt TimeoutError und alle Ausnahmen ab
- Ändert keinen Zustand

---

## ⚡ Unter der Haube

```
MT5Sugar.ping()
    ↓ umhüllt mit asyncio.timeout
MT5Service.get_symbols_total(selected_only=True)
    ↓ ruft auf
MT5Account.symbols_total()
    ↓ gRPC protobuf
MarketInfoService.SymbolsTotal()
    ↓ MT5 Terminal
```

**Aufrufkette:**

1. Sugar umhüllt die Anfrage mit einem asyncio.timeout-Kontext
2. Ruft Service.get_symbols_total() mit selected_only=True auf
3. Service leitet an Account.symbols_total() weiter
4. Account sendet die gRPC-Anfrage an das Terminal
5. Kommt die Antwort innerhalb des Timeouts, wird True zurückgegeben
6. Bei Timeout oder Ausnahme wird False zurückgegeben

**Zugehörige Dateien:**

- Sugar: `src/pymt5/mt5_sugar.py:318`
- Service: `src/pymt5/mt5_service.py:377`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:687`

---

## Wann verwenden

**Verwenden Sie `ping()`, wenn:**

- Sie die tatsächliche Reaktionsfähigkeit des Servers testen
- Sie die Verbindung nach einem Timeout prüfen
- Sie Funktionsprüfungen in Überwachungssystemen durchführen
- vor kritischen Operationen

**Nicht verwenden, wenn:**

- Sie nur den Kanalzustand benötigen (verwenden Sie `is_connected()`)
- Sie tatsächliche Operationen ausführen (kein Ping im Voraus nötig)
- Sie hochfrequente Prüfungen durchführen (zu viel Overhead)

---

## 🔗 Beispiele

### Beispiel 1: Einfacher Server-Ping

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def test_connection():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Server pingen
    responsive = await sugar.ping()

    if responsive:
        print("Server ist reaktionsfähig")
    else:
        print("Server antwortet nicht")

# Ausgabe:
# Server is responsive
```

### Beispiel 2: Ping mit benutzerdefiniertem Timeout

```python
async def quick_ping():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Schneller Ping mit 2 Sekunden Timeout
    responsive = await sugar.ping(timeout=2.0)

    if responsive:
        print("Server hat innerhalb von 2 Sekunden geantwortet")
    else:
        print("Server langsam oder antwortet nicht")
```

### Beispiel 3: Monitor für die Verbindungsfunktionsfähigkeit

```python
import asyncio

async def health_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    consecutive_failures = 0
    max_failures = 3

    while True:
        # Sowohl Kanal als auch Server prüfen
        channel_ok = sugar.is_connected()
        server_ok = await sugar.ping(timeout=3.0)

        if channel_ok and server_ok:
            print("Zustand: OK")
            consecutive_failures = 0
        else:
            consecutive_failures += 1
            print(f"Zustand: FAIL ({consecutive_failures}/{max_failures})")

            if consecutive_failures >= max_failures:
                print("Verbinde erneut...")
                await sugar.quick_connect("FxPro-MT5 Demo")
                consecutive_failures = 0

        await asyncio.sleep(30)
```

---

## Typische Fehler

**Fehler 1: Verwendung vor jeder Operation**
```python
# SCHLECHT: Ping vor jeder Operation
for _ in range(100):
    if await sugar.ping():
        await sugar.get_balance()
    # Zu viel Overhead!
```

**Lösung:** Pingen Sie periodisch, nicht vor jeder Operation
```python
# Einmal zu Beginn pingen
if not await sugar.ping():
    await sugar.quick_connect("FxPro-MT5 Demo")

# Dann Operationen ohne Ping ausführen
for _ in range(100):
    balance = await sugar.get_balance()
```

**Fehler 2: Zu kurzer Timeout**
```python
# FEHLER: Timeout von 0.1 Sekunden ist zu kurz
responsive = await sugar.ping(timeout=0.1)
# Kann selbst bei guter Verbindung fehlschlagen
```

**Lösung:** Verwenden Sie einen angemessenen Timeout (2-5 Sekunden)
```python
# Genug Zeit für den Netzwerk-Hin-und-Rückweg lassen
responsive = await sugar.ping(timeout=3.0)
```

**Fehler 3: Ergebnis False nicht behandeln**
```python
# Keine Aktion bei fehlgeschlagenem Ping
if not await sugar.ping():
    pass  # Was nun?
```

**Lösung:** Implementieren Sie eine Wiederherstellungslogik
```python
if not await sugar.ping():
    print("Ping fehlgeschlagen - versuche erneut zu verbinden")
    try:
        await sugar.quick_connect("FxPro-MT5 Demo")
    except Exception as e:
        print(f"Erneutes Verbinden fehlgeschlagen: {e}")
```

---

## Profi-Tipps

**Tipp 1: Mit is_connected für eine vollständige Prüfung kombinieren**

```python
# Vollständige Verbindungsprüfung
async def is_fully_connected(sugar):
    channel_ok = sugar.is_connected()  # Schnelle Kanalprüfung
    server_ok = await sugar.ping()     # Tatsächliche Serverprüfung

    return channel_ok and server_ok

# Vor kritischen Operationen verwenden
if await is_fully_connected(sugar):
    await sugar.buy_market(volume=1.0)
```

**Tipp 2: Progressive Timeouts verwenden**
```python
# Zuerst einen schnellen Ping versuchen, dann einen längeren
async def smart_ping(sugar):
    # Schneller Versuch (1 Sekunde)
    if await sugar.ping(timeout=1.0):
        return True

    # Langsamerer Versuch (5 Sekunden)
    if await sugar.ping(timeout=5.0):
        return True

    return False
```

**Tipp 3: Ping-Latenz protokollieren**
```python
import time

async def ping_with_latency(sugar):
    start = time.time()
    responsive = await sugar.ping()
    latency = (time.time() - start) * 1000  # ms

    if responsive:
        print(f"Ping: {latency:.1f}ms")
    else:
        print("Ping: Timeout")

    return responsive
```

---

## 📚 Siehe auch

- [is_connected](is_connected.md) - Kanalzustand prüfen
- [quick_connect](quick_connect.md) - Mit dem MT5-Cluster verbinden

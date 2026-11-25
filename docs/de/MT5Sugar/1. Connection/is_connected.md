# Verbindungsstatus prüfen (`is_connected`)

> **Sugar-Methode:** Prüft, ob die gRPC-Verbindung zum MT5-Server aktiv ist.

**API-Informationen:**

* **Methode:** `sugar.is_connected()`
* **Rückgabe:** `True`, wenn verbunden, andernfalls `False`
* **Schicht:** HIGH (MT5Sugar)
* **Typ:** Synchrone Methode (kein async/await)

---

## Methodensignatur

```python
def is_connected(self) -> bool
```

---

## 🔽 Eingabeparameter

Keine

---

## Rückgabewert

| Typ | Beschreibung |
|------|-------------|
| `bool` | `True`, wenn der gRPC-Kanal im Zustand READY oder IDLE ist, andernfalls `False` |

---

## 🏛️ Grundlagen

**Was sie macht:**

- Prüft den Verbindungszustand des gRPC-Kanals
- Gibt True für die Zustände READY oder IDLE zurück
- Gibt False zurück, wenn der Kanal nicht verfügbar ist oder sich in einem Fehlerzustand befindet
- Versucht nicht, eine Verbindung herzustellen (nicht-blockierende Prüfung)

**Wichtiges Verhalten:**

- Synchrone Methode (kein await nötig)
- Jederzeit sicher aufrufbar (fängt Ausnahmen ab)
- Ändert den Verbindungszustand nicht
- Gibt bei jeder Ausnahme False zurück

---

## ⚡ Unter der Haube

```
MT5Sugar.is_connected()
    ↓ greift zu auf
MT5Service.get_account()
    ↓ prüft den Kanalzustand
grpc.Channel.get_state(try_to_connect=False)
    ↓ gibt zurück
ChannelConnectivity enum (READY/IDLE/...)
```

**Aufrufkette:**

1. Sugar greift über den Service auf das zugrunde liegende MT5Account zu
2. Prüft, ob das account das Attribut channel besitzt
3. Ruft channel.get_state() mit try_to_connect=False auf
4. Vergleicht den Zustand mit READY oder IDLE
5. Gibt True zurück, wenn verbunden, andernfalls False
6. Fängt alle Ausnahmen ab und gibt False zurück

**Zugehörige Dateien:**
- Sugar: `src/pymt5/mt5_sugar.py:291`

---

## Wann verwenden

**Verwenden Sie `is_connected()`, wenn:**

- Sie die Verbindung vor Operationen prüfen
- Sie eine Überwachung des Verbindungszustands implementieren
- Sie den Zustand vor kritischen Operationen prüfen
- Sie eine Logik für erneute Verbindungsversuche aufbauen

**Nicht verwenden, wenn:**

- Sie einen Ping an den Server senden möchten (verwenden Sie `ping()`)
- Sie die tatsächliche Reaktionsfähigkeit des Servers testen müssen
- Sie eine Verbindung herstellen möchten (verwenden Sie quick_connect())

---

## 🔗 Beispiele

### Beispiel 1: Einfache Verbindungsprüfung

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

# MT5Sugar-Instanz erstellen
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
service = MT5Service(account)
sugar = MT5Sugar(service)

# Verbindung prüfen (kein await nötig - synchron)
if sugar.is_connected():
    print("Mit MT5-Server verbunden")
else:
    print("Nicht verbunden")

# Ausgabe:
# Connected to MT5 server
```

### Beispiel 2: Bedingte Operationen

```python
async def safe_get_balance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Zuerst verbinden
    await sugar.quick_connect("FxPro-MT5 Demo")

    # Vor der Operation prüfen
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"Kontostand: ${balance}")
    else:
        print("Kontostand nicht abrufbar - nicht verbunden")
```

### Beispiel 3: Schleife zur Verbindungsüberwachung

```python
import asyncio

async def monitor_connection():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Verbindung alle 10 Sekunden prüfen
    while True:
        if sugar.is_connected():
            print("Verbindung OK")
        else:
            print("Verbindung verloren - verbinde erneut...")
            await sugar.quick_connect("FxPro-MT5 Demo")

        await asyncio.sleep(10)
```

---

## Typische Fehler

**Fehler 1: Verwechslung mit ping**
```python
# is_connected() prüft nur den Kanalzustand, nicht die Funktionsfähigkeit des Servers
if sugar.is_connected():
    # Der Kanal ist offen, aber der Server antwortet möglicherweise nicht
    pass
```

**Lösung:** Verwenden Sie ping() für die tatsächliche Prüfung der Server-Funktionsfähigkeit
```python
# Kanalzustand prüfen
channel_ok = sugar.is_connected()

# Reaktionsfähigkeit des Servers prüfen
server_ok = await sugar.ping()

if channel_ok and server_ok:
    print("Vollständig verbunden und reaktionsfähig")
```

**Fehler 2: Verwendung von await (die Methode ist synchron)**
```python
# FEHLER: is_connected() ist NICHT async
connected = await sugar.is_connected()  # SyntaxError
```

**Lösung:** Ohne await aufrufen
```python
# Richtig: synchroner Aufruf
connected = sugar.is_connected()
```

**Fehler 3: Annahme, dass False einen dauerhaften Ausfall bedeutet**
```python
if not sugar.is_connected():
    print("Verbindung dauerhaft verloren")
    # Nicht zwingend korrekt - möglicherweise läuft gerade die Initialisierung
```

**Lösung:** Mit Wiederholungslogik kombinieren
```python
if not sugar.is_connected():
    print("Nicht verbunden - versuche zu verbinden")
    await sugar.quick_connect("FxPro-MT5 Demo")
```

---

## Profi-Tipps

**Tipp 1: Schnelle Vorabprüfung**
```python
# Vor kritischen Operationen prüfen
if not sugar.is_connected():
    await sugar.quick_connect("FxPro-MT5 Demo")

# Mit den Operationen fortfahren
balance = await sugar.get_balance()
```

**Tipp 2: In einer assertion zum Debuggen verwenden**
```python
# Verbindung in Tests sicherstellen
assert sugar.is_connected(), "Must be connected before test"

# Testoperationen ausführen
await sugar.buy_market(volume=0.01)
```

**Tipp 3: Änderungen des Verbindungszustands protokollieren**
```python
previous_state = sugar.is_connected()

while True:
    current_state = sugar.is_connected()

    if current_state != previous_state:
        if current_state:
            print("Verbindung wiederhergestellt")
        else:
            print("Verbindung verloren")

        previous_state = current_state

    await asyncio.sleep(5)
```

---

## 📚 Siehe auch

- [ping](ping.md) - Reaktionsfähigkeit des Servers testen
- [quick_connect](quick_connect.md) - Mit dem MT5-Cluster verbinden

# Schnellverbindung zum MT5-Cluster (`quick_connect`)

> **Sugar-Methode:** Einfachste Möglichkeit, sich über den Cluster-Namen mit dem MT5-Server zu verbinden.

**API-Informationen:**

* **Methode:** `sugar.quick_connect(cluster_name, timeout_seconds=30)`
* **Rückgabe:** None (löst bei Fehlschlag eine Ausnahme aus)
* **Schicht:** HIGH (MT5Sugar)

---

## Methodensignatur

```python
async def quick_connect(
    self,
    cluster_name: str,
    timeout_seconds: int = 30,
    **kwargs
) -> None
```

---

## 🔽 Eingabeparameter

| Parameter | Typ | Erforderlich | Standard | Beschreibung |
|-----------|------|----------|---------|-------------|
| `cluster_name` | `str` | Ja | - | MT5-Cluster-Bezeichner (z. B. "FxPro-MT5 Demo") |
| `timeout_seconds` | `int` | Nein | `30` | Sekunden, die auf die Bereitschaft des Terminals gewartet wird |
| `**kwargs` | - | Nein | - | Reserviert für zukunftskompatible Verbindungsoptionen |

---

## Rückgabewert

| Typ | Beschreibung |
|------|-------------|
| `None` | Gibt bei Erfolg nichts zurück, löst bei Fehlschlag eine Ausnahme aus |

**Raises:**

- `RuntimeError`, wenn die Anmeldedaten im MT5Account nicht zugänglich sind
- `Exception`, wenn die Verbindung zum Cluster fehlschlägt

---

## 🏛️ Grundlagen

**Was sie macht:**

- Verbindet sich über den Cluster-Namen mit dem MT5-Server
- Verwendet die Anmeldedaten aus dem MT5Account
- Validiert die Verbindung mit dem Terminal
- Wartet bis zu 30 Sekunden auf die Bereitschaft des Terminals
- Aktualisiert die Sitzungs-GUID vom Server

**Wichtiges Verhalten:**

- Einfachste Verbindungsmethode (nur der Cluster-Name)
- Verwendet intern connect_by_server_name
- Blockiert, bis das Terminal bereit ist oder ein Timeout eintritt
- Ideal für erneutes Verbinden oder den Wechsel von Konten

---

## ⚡ Unter der Haube

```
MT5Sugar.quick_connect()
    ↓ validiert die Anmeldedaten
    ↓ ruft auf
MT5Account.connect_by_server_name()
    ↓ gRPC protobuf
AccountHelperService.ConnectEx()
    ↓ MT5 Terminal
    ↓ wartet auf Bereitschaft des Terminals (30s Timeout)
    ↓ aktualisiert die Sitzungs-GUID
```

**Aufrufkette:**

1. Sugar greift auf das zugrunde liegende MT5Account zu
2. Prüft, ob die Attribute user und password vorhanden sind
3. Ruft Account.connect_by_server_name() mit dem Cluster-Namen auf
4. Account sendet die gRPC-Anfrage ConnectEx an das Terminal
5. Das Terminal validiert die Anmeldedaten und verbindet sich
6. Wartet auf terminal_is_alive mit 30 Sekunden Timeout
7. Aktualisiert die Sitzungs-GUID aus der Serverantwort
8. Gibt bei Erfolg die Steuerung zurück oder löst eine Ausnahme aus

**Zugehörige Dateien:**

- Sugar: `src/pymt5/mt5_sugar.py:340`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:436`

---

## Wann verwenden

**Verwenden Sie `quick_connect()`, wenn:**

- erste Verbindung zum MT5-Server
- erneutes Verbinden nach einem Verbindungsabbruch
- Wechsel zwischen Demo-/Live-Clustern
- einfache Verbindung ohne komplexe Einrichtung

**Nicht verwenden, wenn:**

- Sie benutzerdefinierte Verbindungsparameter benötigen
- Sie den Cluster-Namen nicht kennen
- Sie eine nicht-blockierende Verbindung wünschen

---

## 🔗 Beispiele

### Beispiel 1: Einfache Verbindung

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def connect_simple():
    # account mit Anmeldedaten erstellen
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Mit dem FxPro-Demo-Cluster verbinden
    await sugar.quick_connect("FxPro-MT5 Demo")

    print("Erfolgreich verbunden")

    # Verbindung prüfen
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"Kontostand: ${balance}")
```

### Beispiel 2: Verbindung mit benutzerdefiniertem Timeout

```python
async def connect_custom_timeout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Bis zu 60 Sekunden für die Bereitschaft des Terminals zulassen
    await sugar.quick_connect(
        cluster_name="ICMarkets-Demo",
        timeout_seconds=60
    )

    print("Verbunden")
```

### Beispiel 3: Automatisches erneutes Verbinden bei Fehlschlag

```python
import asyncio

async def connect_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    max_retries = 3
    cluster = "FxPro-MT5 Demo"

    for attempt in range(1, max_retries + 1):
        try:
            print(f"Verbindungsversuch {attempt}/{max_retries}...")

            await sugar.quick_connect(cluster)

            print("Erfolgreich verbunden")
            break

        except Exception as e:
            print(f"Versuch {attempt} fehlgeschlagen: {e}")

            if attempt < max_retries:
                wait_time = attempt * 2  # 2, 4, 6 Sekunden
                print(f"Erneuter Versuch in {wait_time} Sekunden...")
                await asyncio.sleep(wait_time)
            else:
                print("Alle Verbindungsversuche fehlgeschlagen")
                raise

    # Verbindung überprüfen
    if await sugar.ping():
        print("Server ist reaktionsfähig")
```

---

## Typische Fehler

**Fehler 1: Falscher Cluster-Name**
```python
# FEHLER: Cluster-Name existiert nicht oder Tippfehler
try:
    await sugar.quick_connect("FxPro-MT5-Demo")  # Falscher Bindestrich
except Exception as e:
    print(e)  # Verbindung fehlgeschlagen
```

**Lösung:** Verwenden Sie den exakten Cluster-Namen vom Broker
```python
# Entnehmen Sie den Cluster-Namen der Dokumentation Ihres Brokers
await sugar.quick_connect("FxPro-MT5 Demo")  # Richtig
```

**Fehler 2: Anmeldedaten nicht gesetzt**
```python
# FEHLER: MT5Account ohne Anmeldedaten erstellt
account = MT5Account(id_=uuid4())  # Kein user/password
service = MT5Service(account)
sugar = MT5Sugar(service)

try:
    await sugar.quick_connect("FxPro-MT5 Demo")
except RuntimeError as e:
    print(e)  # "Cannot connect: credentials not accessible"
```

**Lösung:** Verwenden Sie stets create() mit Anmeldedaten
```python
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
```

**Fehler 3: Verbindungsfehler nicht behandeln**

```python
# Keine Fehlerbehandlung
await sugar.quick_connect("FxPro-MT5 Demo")
# Bei Fehlschlag stürzt das Programm ab
```

**Lösung:** In try-except einschließen
```python
try:
    await sugar.quick_connect("FxPro-MT5 Demo")
    print("Verbunden")
except Exception as e:
    print(f"Verbindung fehlgeschlagen: {e}")
    # Sauber behandeln
```

---

## Profi-Tipps

**Tipp 1: Cluster-Namen in der Konfiguration speichern**
```python
# config.py
CLUSTER_NAME = "FxPro-MT5 Demo"
CONNECT_TIMEOUT = 30

# main.py
from config import CLUSTER_NAME, CONNECT_TIMEOUT

await sugar.quick_connect(CLUSTER_NAME, CONNECT_TIMEOUT)
```

**Tipp 2: Verbindung nach dem Verbinden überprüfen**
```python
await sugar.quick_connect("FxPro-MT5 Demo")

# Sowohl Kanal als auch Server prüfen
assert sugar.is_connected(), "Channel not connected"
assert await sugar.ping(), "Server not responding"

print("Vollständig verbunden und verifiziert")
```

**Tipp 3: Zwischen Demo und Live-Konto wechseln**
```python
# Mit Demo verbinden
await sugar.quick_connect("FxPro-MT5 Demo")
print("Handel auf DEMO")

# Später: auf Live-Konto wechseln (bei Verwendung eines anderen Kontos)
# Hinweis: ein neues MT5Account mit Live-Anmeldedaten muss erstellt werden
# quick_connect() verwendet die vorhandenen Anmeldedaten
```

**Tipp 4: Kontext für automatische Bereinigung verwenden**

```python
async def trade_session():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    try:
        await sugar.quick_connect("FxPro-MT5 Demo")

        # Handelsoperationen ausführen
        balance = await sugar.get_balance()
        print(f"Kontostand: ${balance}")

    finally:
        # Bereinigung bei Bedarf
        print("Session beendet")
```

---

## 📚 Siehe auch

- [is_connected](is_connected.md) - Verbindungsstatus prüfen
- [ping](ping.md) - Reaktionsfähigkeit des Servers testen

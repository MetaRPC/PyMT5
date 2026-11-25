# Abrufen von Integer-Eigenschaften des Kontos

> **Anfrage:** eine bestimmte Konto-Eigenschaft vom Typ Integer aus dem **MT5**-Terminal mithilfe eines Property-Identifiers.

**API-Informationen:**

* **Low-Level-API:** `MT5Account.account_info_integer(...)` (definiert in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-Service:** `mt5_term_api.AccountInformation`
* **Proto-Definition:** `AccountInfoInteger` (definiert in `mt5-term-api-account-information.proto`)

### RPC

* **Service:** `mt5_term_api.AccountInformation`
* **Methode:** `AccountInfoInteger(AccountInfoIntegerRequest) -> AccountInfoIntegerReply`
* **Low-Level-Client (generiert):** `AccountInformationStub.AccountInfoInteger(request, metadata, timeout)`

## 💬 Nur das Wesentliche

* **Worum es geht.** Eine bestimmte Konto-Eigenschaft vom Typ Integer anhand ihrer ID abrufen (Login, Hebel, Handelsmodus usw.).
* **Wozu es dient.** Einzelne Kontoeinstellungen abrufen, ohne alle Daten zu laden. Nützlich für Konfigurationsprüfungen.
* **Wann verwenden.** Verwenden Sie `account_summary()` für mehrere Eigenschaften. Verwenden Sie diese Methode für Abfragen einer einzelnen Eigenschaft.

---

## 🎯 Zweck

Verwenden Sie es, um bestimmte Integer-Konto-Eigenschaften abzufragen:

* Login-Nummer des Kontos abrufen
* Hebel des Kontos prüfen
* Handelsberechtigungen prüfen (Handel erlaubt, Expert erlaubt)
* Handelsmodus des Kontos prüfen (demo/real/contest)
* Limit der maximalen Anzahl von Pending-Orders abrufen
* Modus der Margin-Berechnung prüfen
* FIFO-Close- und Hedging-Einstellungen prüfen

---

## 📚 Anleitung

Für eine detaillierte zeilenweise Erklärung mit Beispielen siehe:
**-> [account_info_integer - Wie es funktioniert](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**

---

## Methoden-Signatur

```python
async def account_info_integer(
    self,
    property_id: account_info_pb2.AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**Anfrage-Nachricht:**

```protobuf
message AccountInfoIntegerRequest {
  AccountInfoIntegerPropertyType property_id = 1;
}
```

**Antwort-Nachricht:**

```protobuf
message AccountInfoIntegerReply {
  oneof response {
    AccountInfoIntegerData data = 1;
    Error error = 2;
  }
}

message AccountInfoIntegerData {
  int64 requested_value = 1;
}
```

---

## 🔽 Eingabe

| Parameter     | Typ                               | Beschreibung                                             |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoIntegerPropertyType` (enum) | Property-Identifier, der angibt, welche Eigenschaft abgerufen werden soll |
| `deadline`    | `datetime` (optional)             | Deadline für den gRPC-Aufruf (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (optional) | Event zum Abbrechen der Operation                           |

**Deadline-Optionen:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Mit Deadline (empfohlen)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    deadline=deadline
)

# 2. Mit Abbruch-Event
cancel_event = asyncio.Event()
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    cancellation_event=cancel_event
)

# 3. Ohne Deadline (verwendet den Standard-Timeout, falls konfiguriert)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)
```

---

## ⬆️ Ausgabe

| Feld              | Typ     | Python-Typ  | Beschreibung                                      |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `requested_value` | `int64` | `int`       | Der Wert der angeforderten Konto-Eigenschaft      |

**Rückgabewert:** Die Methode gibt direkt einen `int` zurück (extrahiert aus `AccountInfoIntegerData.requested_value`).

---

## 🧱 Zugehörige Enums (aus proto)

> **Hinweis:** Die Tabellen zeigen vereinfachte Konstantennamen zur besseren Lesbarkeit.
> Im Python-Code können Sie entweder die vollständige oder die kurze Form verwenden:
>
> **Vollständiges Format:** `account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE`
> **Kurzes Format:** `account_info_pb2.ACCOUNT_LEVERAGE`
>
> Beide Formen sind in Python protobuf gültig. Der Einfachheit halber empfehlen wir das **kurze Format**.

### `AccountInfoIntegerPropertyType`

Definiert in `mt5-term-api-account-information.proto`.

| Konstante | Wert | Beschreibung |
|----------|-------|-------------|
| `ACCOUNT_LOGIN` | 0 | Kontonummer |
| `ACCOUNT_TRADE_MODE` | 1 | Handelsmodus des Kontos (demo/real/contest) |
| `ACCOUNT_LEVERAGE` | 2 | Hebel des Kontos |
| `ACCOUNT_LIMIT_ORDERS` | 3 | Maximal zulässige Anzahl aktiver Pending-Orders |
| `ACCOUNT_MARGIN_SO_MODE` | 4 | Modus zur Festlegung der minimal zulässigen Margin |
| `ACCOUNT_TRADE_ALLOWED` | 5 | Handel für das aktuelle Konto erlaubt |
| `ACCOUNT_TRADE_EXPERT` | 6 | Handel für einen Expert Advisor erlaubt |
| `ACCOUNT_MARGIN_MODE` | 7 | Modus der Margin-Berechnung |
| `ACCOUNT_CURRENCY_DIGITS` | 8 | Anzahl der Nachkommastellen für die Kontowährung |
| `ACCOUNT_FIFO_CLOSE` | 9 | Flag, dass eine Position nur nach der FIFO-Regel geschlossen werden kann |
| `ACCOUNT_HEDGE_ALLOWED` | 10 | Hedging ist erlaubt |

**Verwendung in Python:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Direkter Zugriff auf Konstanten
property_id = account_info_pb2.ACCOUNT_LEVERAGE  # = 2
# oder vollständigen Enum-Namen verwenden
property_id = account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE  # = 2
```

---

## 🧩 Hinweise & Tipps

* **Automatische Wiederverbindung:** Alle `MT5Account`-Methoden verfügen über einen eingebauten Schutz gegen vorübergehende gRPC-Fehler mit automatischer Wiederverbindung über `execute_with_reconnect`.
* **Standard-Timeout:** Wenn `deadline` gleich `None` ist, wartet die Methode unbegrenzt (oder bis zum Server-Timeout).
* **account_summary bevorzugen:** Für mehrere Eigenschaften verwenden Sie stattdessen `account_summary()`, um mehrere Server-Roundtrips zu vermeiden.
* **Verbindung erforderlich:** Sie müssen `connect_by_host_port()` oder `connect_by_server_name()` aufrufen, bevor Sie diese Methode verwenden.
* **Boolesche Werte:** Eigenschaften wie `TRADE_ALLOWED`, `TRADE_EXPERT`, `FIFO_CLOSE`, `HEDGE_ALLOWED` geben 1 (true) oder 0 (false) zurück.
* **Thread-Sicherheit:** Alle async-Methoden können sicher parallel aus mehreren asyncio-Tasks aufgerufen werden.
* **UUID-Behandlung:** Die UUID der Terminal-Instanz wird vom Server automatisch generiert, wenn sie nicht angegeben ist.
  Für explizite Kontrolle (z. B. in Streaming-Szenarien) übergeben Sie `id_=uuid4()` an den Konstruktor.

---

## 🔗 Anwendungsbeispiele

### 1) Hebel des Kontos abrufen

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # Konto-Instanz erstellen
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # Zuerst verbinden
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # Deadline setzen
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Hebel abrufen
        leverage = await account.account_info_integer(
            property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
            deadline=deadline
        )

        print(f"Konto-Hebel: 1:{leverage}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Login-Nummer des Kontos abrufen

```python
async def get_account_login(account: MT5Account) -> int:
    """Get account login number"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    login = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LOGIN,
        deadline=deadline
    )

    return login

# Verwendung:
login = await get_account_login(account)
print(f"Konto-Login: {login}")
```

### 3) Prüfen, ob der Handel erlaubt ist

```python
async def is_trading_allowed(account: MT5Account) -> bool:
    """
    Check if trading is allowed for this account.

    Returns:
        True if trading is allowed, False otherwise
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline=deadline
    )

    # Gibt 1 (true) oder 0 (false) zurück
    is_allowed = bool(trade_allowed)

    if is_allowed:
        print("[OK] Handel ist erlaubt")
    else:
        print("[ERROR] Handel ist deaktiviert")

    return is_allowed

# Verwendung:
if await is_trading_allowed(account):
    # Orders platzieren
    pass
else:
    print("Handel auf diesem Konto nicht möglich")
```

### 4) Berechtigungen für den Expert Advisor prüfen

```python
async def is_ea_allowed(account: MT5Account) -> bool:
    """Check if Expert Advisors are allowed to trade"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    ea_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_EXPERT,
        deadline=deadline
    )

    return bool(ea_allowed)

# Verwendung:
if await is_ea_allowed(account):
    print("[OK] Expert Advisors können handeln")
else:
    print("[ERROR] Expert Advisors sind deaktiviert")
```

### 5) Limit der maximalen Anzahl von Pending-Orders abrufen

```python
async def get_max_pending_orders(account: MT5Account) -> int:
    """Get maximum allowed number of pending orders"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    limit = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LIMIT_ORDERS,
        deadline=deadline
    )

    return limit

# Verwendung:
max_orders = await get_max_pending_orders(account)
print(f"Maximale ausstehende Orders: {max_orders}")

if max_orders == 0:
    print("[WARNING] Kein Limit für ausstehende Orders (oder unbegrenzt)")
```

### 6) Kontotyp prüfen (demo/real/contest)

```python
async def get_account_type(account: MT5Account) -> str:
    """
    Get account trade mode.

    Returns:
        "DEMO", "CONTEST", or "REAL"
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_mode = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE,
        deadline=deadline
    )

    # Auf lesbare Namen abbilden
    mode_map = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }

    mode_name = mode_map.get(trade_mode, f"UNKNOWN ({trade_mode})")
    print(f"Kontotyp: {mode_name}")

    return mode_name

# Verwendung:
account_type = await get_account_type(account)

if account_type == "DEMO":
    print("[WARNING] Läuft auf Demokonto")
elif account_type == "REAL":
    print("[CRITICAL] Läuft auf Echtkonto - Vorsicht!")
```

### 7) Hedging-Einstellungen prüfen

```python
async def check_hedging_settings(account: MT5Account):
    """Check if hedging and FIFO close are enabled"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Prüfen, ob Hedging erlaubt ist
    hedge_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_HEDGE_ALLOWED,
        deadline=deadline
    )

    # FIFO-Close-Regel prüfen
    fifo_close = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_FIFO_CLOSE,
        deadline=deadline
    )

    print(f"Hedging-Einstellungen:")
    print(f"  Hedging erlaubt: {'Yes' if hedge_allowed else 'No'}")
    print(f"  FIFO-Schließung: {'Enabled' if fifo_close else 'Disabled'}")

    return {
        "hedge_allowed": bool(hedge_allowed),
        "fifo_close": bool(fifo_close)
    }

# Verwendung:
settings = await check_hedging_settings(account)

if settings["hedge_allowed"]:
    print("[OK] Kann Gegenpositionen auf demselben Symbol eröffnen")
else:
    print("[INFO] Hedging nicht möglich - nur Netting-Modus")
```

---

## Gängige Muster

### Validierung vor dem Handel

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    """
    Validate account is ready for trading.

    Returns:
        True if account is ready to trade
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Prüfen, ob der Handel erlaubt ist
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] Der Handel ist auf diesem Konto deaktiviert")
        return False

    # Prüfen, ob der Hebel vernünftig ist
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] Ungültige Hebeleinstellung")
        return False

    print(f"[OK] Konto bereit zum Handeln (Hebel: 1:{leverage})")
    return True
```

### Prüfung des Kontotyps

```python
async def require_demo_account(account: MT5Account):
    """Ensure we're running on demo account (safety check)"""
    trade_mode = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE
    )

    if trade_mode != 0:  # 0 = DEMO
        raise RuntimeError(
            f"[CRITICAL] This script requires DEMO account! Current mode: {trade_mode}"
        )

    print("[OK] Bestätigt: Läuft auf DEMO-Konto")
```

---

## 📚 Siehe auch

* [account_summary](./account_summary.md) - Alle Konto-Eigenschaften in einem Aufruf abrufen (EMPFOHLEN)
* [account_info_double](./account_info_double.md) - Bestimmte double-Konto-Eigenschaften abrufen
* [account_info_string](./account_info_string.md) - Bestimmte String-Konto-Eigenschaften abrufen

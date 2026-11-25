# Abrufen von double-Eigenschaften des Kontos

> **Anfrage:** eine bestimmte Konto-Eigenschaft vom Typ double aus dem **MT5**-Terminal mithilfe eines Property-Identifiers.

**API-Informationen:**

* **Low-Level-API:** `MT5Account.account_info_double(...)` (definiert in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-Service:** `mt5_term_api.AccountInformation`
* **Proto-Definition:** `AccountInfoDouble` (definiert in `mt5-term-api-account-information.proto`)

### RPC

* **Service:** `mt5_term_api.AccountInformation`
* **Methode:** `AccountInfoDouble(AccountInfoDoubleRequest) -> AccountInfoDoubleReply`
* **Low-Level-Client (generiert):** `AccountInformationStub.AccountInfoDouble(request, metadata, timeout)`

## 💬 Nur das Wesentliche

* **Worum es geht.** Eine bestimmte Konto-Eigenschaft vom Typ double anhand ihrer ID abrufen (Kontostand, Equity, Margin usw.).
* **Wozu es dient.** Einzelne Konto-Metriken abrufen, ohne alle Daten zu laden. Nützlich für gezielte Prüfungen.
* **Wann verwenden.** Verwenden Sie `account_summary()` für mehrere Eigenschaften. Verwenden Sie diese Methode für Abfragen einer einzelnen Eigenschaft.

---

## 🎯 Zweck

Verwenden Sie es, um bestimmte numerische Konto-Eigenschaften abzufragen:

* Kontostand vor dem Handel prüfen
* Margin-Nutzung und Margin-Level überwachen
* Verfügbarkeit der freien Margin prüfen
* Schwebenden Gewinn/Verlust verfolgen
* Margin-Call- und Stop-Out-Level überwachen

---

## 📚 Anleitung

Für eine detaillierte zeilenweise Erklärung mit Beispielen siehe:
**-> [account_info_double - Wie es funktioniert](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**

---

## Methoden-Signatur

```python
async def account_info_double(
    self,
    property_id: account_info_pb2.AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**Anfrage-Nachricht:**

```protobuf
message AccountInfoDoubleRequest {
  AccountInfoDoublePropertyType property_id = 1;
}
```

**Antwort-Nachricht:**

```protobuf
message AccountInfoDoubleReply {
  oneof response {
    AccountInfoDoubleData data = 1;
    Error error = 2;
  }
}

message AccountInfoDoubleData {
  double requested_value = 1;
}
```

---

## 🔽 Eingabe

| Parameter     | Typ                               | Beschreibung                                             |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoDoublePropertyType` (enum) | Property-Identifier, der angibt, welche Eigenschaft abgerufen werden soll |
| `deadline`    | `datetime` (optional)             | Deadline für den gRPC-Aufruf (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (optional) | Event zum Abbrechen der Operation                           |

**Deadline-Optionen:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Mit Deadline (empfohlen)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

# 2. Mit Abbruch-Event
cancel_event = asyncio.Event()
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    cancellation_event=cancel_event
)

# Später: cancel_event.set()

# 3. Ohne Deadline (verwendet den Standard-Timeout, falls konfiguriert)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE
)
```

---

## ⬆️ Ausgabe

| Feld              | Typ       | Python-Typ  | Beschreibung                                      |
| ----------------- | --------- | ----------- | ------------------------------------------------ |
| `requested_value` | `double`  | `float`     | Der Wert der angeforderten Konto-Eigenschaft      |

**Rückgabewert:** Die Methode gibt direkt einen `float` zurück (extrahiert aus `AccountInfoDoubleData.requested_value`).

---

## 🧱 Zugehörige Enums (aus proto)

> **💡 Hinweis:** Die Tabellen zeigen vereinfachte Konstantennamen zur besseren Lesbarkeit.
> Im Python-Code können Sie entweder die vollständige oder die kurze Form verwenden:
>
> **Vollständiges Format:** `account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE`
> **Kurzes Format:** `account_info_pb2.ACCOUNT_BALANCE`
>
> Beide Formen sind in Python protobuf gültig. Der Einfachheit halber empfehlen wir das **kurze Format**.

### `AccountInfoDoublePropertyType`

Definiert in `mt5-term-api-account-information.proto`.

| Konstante | Wert | Beschreibung |
|----------|-------|-------------|
| `ACCOUNT_BALANCE` | 0 | Kontostand in der Einzahlungswährung |
| `ACCOUNT_CREDIT` | 1 | Kredit des Kontos in der Einzahlungswährung |
| `ACCOUNT_PROFIT` | 2 | Aktueller Gewinn eines Kontos in der Einzahlungswährung |
| `ACCOUNT_EQUITY` | 3 | Equity des Kontos in der Einzahlungswährung |
| `ACCOUNT_MARGIN` | 4 | Verwendete Margin des Kontos in der Einzahlungswährung |
| `ACCOUNT_MARGIN_FREE` | 5 | Freie Margin eines Kontos in der Einzahlungswährung |
| `ACCOUNT_MARGIN_LEVEL` | 6 | Margin-Level des Kontos in Prozent |
| `ACCOUNT_MARGIN_SO_CALL` | 7 | Margin-Call-Level (in % oder Einzahlungswährung) |
| `ACCOUNT_MARGIN_SO_SO` | 8 | Margin-Stop-Out-Level (in % oder Einzahlungswährung) |
| `ACCOUNT_MARGIN_INITIAL` | 9 | Initiale Margin (reserviert für Pending-Orders) |
| `ACCOUNT_MARGIN_MAINTENANCE` | 10 | Erhaltungsmargin (minimal reservierte Equity) |
| `ACCOUNT_ASSETS` | 11 | Aktuelle Vermögenswerte eines Kontos |
| `ACCOUNT_LIABILITIES` | 12 | Aktuelle Verbindlichkeiten eines Kontos |
| `ACCOUNT_COMMISSION_BLOCKED` | 13 | Aktuell blockierter Kommissionsbetrag |

**Verwendung in Python:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Direkter Zugriff auf Konstanten
property_id = account_info_pb2.ACCOUNT_BALANCE  # = 0
# oder vollständigen Enum-Namen verwenden
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # = 0
```

---

## 🧩 Hinweise & Tipps

* **Automatische Wiederverbindung:** Alle `MT5Account`-Methoden verfügen über einen eingebauten Schutz gegen vorübergehende gRPC-Fehler mit automatischer Wiederverbindung über `execute_with_reconnect`.
* **Standard-Timeout:** Wenn `deadline` gleich `None` ist, wartet die Methode unbegrenzt (oder bis zum Server-Timeout).
* **Property-Typen:** Margin-Call- und Stop-Out-Level können je nach Kontoeinstellungen in Prozent oder in der Einzahlungswährung angegeben sein.
* **Thread-Sicherheit:** Alle async-Methoden können sicher parallel aus mehreren asyncio-Tasks aufgerufen werden.

---

## 🔗 Anwendungsbeispiele

### 1) Kontostand abrufen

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

        # Kontostand abrufen
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            deadline=deadline
        )

        print(f"Kontostand: ${balance:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Aktuelle Equity abrufen

```python
async def get_equity(account: MT5Account) -> float:
    """Get current account equity"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    equity = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_EQUITY,
        deadline=deadline
    )

    return equity

# Verwendung:
equity = await get_equity(account)
print(f"Aktuelle Equity: ${equity:.2f}")
```

### 3) Margin-Level vor dem Handel prüfen

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    """
    Check if margin level is above minimum threshold.

    Args:
        account: MT5Account instance
        min_level: Minimum required margin level (%)

    Returns:
        True if margin level is sufficient

    Raises:
        ValueError: If margin level is below minimum
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"Margin-Level: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"Margin level {margin_level:.2f}% is below minimum {min_level:.2f}%"
        )

    return True

# Verwendung:
try:
    await check_margin_level(account, min_level=200.0)
    print("[OK] Sicher zu handeln")
except ValueError as e:
    print(f"[ERROR] Handel nicht möglich: {e}")
```

### 4) Freie Margin abrufen

```python
async def get_free_margin(account: MT5Account) -> float:
    """Get available free margin"""
    # Ohne Deadline - verwendet den Standard-Timeout
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    return free_margin

# Verwendung:
free_margin = await get_free_margin(account)
print(f"Freie Margin: ${free_margin:.2f}")
```

### 5) Schwebenden Gewinn/Verlust überwachen

```python
async def monitor_profit(account: MT5Account, interval: float = 5.0):
    """Monitor floating P/L every N seconds"""
    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

            profit = await account.account_info_double(
                property_id=account_info_pb2.ACCOUNT_PROFIT,
                deadline=deadline
            )

            sign = "+" if profit >= 0 else ""
            timestamp = datetime.now().strftime("%H:%M:%S")

            print(f"[{timestamp}] Schwebender P/L: {sign}${profit:.2f}")

        except Exception as e:
            print(f"Fehler: {e}")

        await asyncio.sleep(interval)

# Verwendung:
# await monitor_profit(account, interval=5.0)  # Aktualisierung alle 5 Sekunden
```

### 6) Mehrere Eigenschaften nacheinander prüfen

```python
from dataclasses import dataclass

@dataclass
class MarginInfo:
    used_margin: float
    free_margin: float
    margin_level: float

async def get_margin_info(account: MT5Account) -> MarginInfo:
    """Get comprehensive margin information"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Verwendete Margin abrufen
    used_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN,
        deadline=deadline
    )

    # Freie Margin abrufen
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    # Margin-Level abrufen
    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    return MarginInfo(
        used_margin=used_margin,
        free_margin=free_margin,
        margin_level=margin_level
    )

# Verwendung:
info = await get_margin_info(account)
print(f"Margin-Info:")
print(f"  Genutzt: ${info.used_margin:.2f}")
print(f"  Frei: ${info.free_margin:.2f}")
print(f"  Level: {info.margin_level:.2f}%")

# Hinweis: Für bessere Performance verwenden Sie stattdessen account_summary()
# um alle Eigenschaften in einem Aufruf abzurufen
```

### 7) Mit Abbruch-Event

```python
async def get_balance_cancellable(account: MT5Account, cancel_event: asyncio.Event) -> float:
    """Get balance with cancellation support"""
    try:
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            cancellation_event=cancel_event
        )
        return balance
    except asyncio.CancelledError:
        print("Operation storniert")
        raise

# Verwendung:
cancel_event = asyncio.Event()

# Operation starten
task = asyncio.create_task(get_balance_cancellable(account, cancel_event))

# Nach 1 Sekunde abbrechen
await asyncio.sleep(1)
cancel_event.set()

try:
    balance = await task
except asyncio.CancelledError:
    print("Vom Benutzer storniert")
```

---

## 🔧 Gängige Muster

### Sichere Handelsprüfung

```python
async def can_trade(account: MT5Account, required_margin: float) -> bool:
    """
    Check if account has enough free margin to trade.

    Args:
        account: MT5Account instance
        required_margin: Required margin for the trade

    Returns:
        True if sufficient margin available
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    if free_margin < required_margin:
        print(f"[ERROR] Unzureichende Margin: benötigt ${required_margin:.2f}, vorhanden ${free_margin:.2f}")
        return False

    print(f"[OK] Ausreichende Margin: ${free_margin:.2f} verfügbar")
    return True
```

### Warnsystem für den Margin-Level

```python
async def check_margin_warning(account: MT5Account):
    """Check margin level and warn if too low"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    if level < 100:
        print(f"[CRITICAL] Margin-Level {level:.2f}% - Stop-out steht bevor!")
    elif level < 200:
        print(f"[WARNING] Margin-Level {level:.2f}% - Margin-Call-Zone")
    elif level < 500:
        print(f"[CAUTION] Margin-Level {level:.2f}% - Genau überwachen")
    else:
        print(f"[OK] Margin-Level {level:.2f}%")
```

### Prüfung des Kontozustands

```python
async def check_account_health(account: MT5Account):
    """Comprehensive account health check"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Alle kritischen Metriken abrufen
    balance = await account.account_info_double(
        account_info_pb2.ACCOUNT_BALANCE,
        deadline
    )

    equity = await account.account_info_double(
        account_info_pb2.ACCOUNT_EQUITY,
        deadline
    )

    profit = await account.account_info_double(
        account_info_pb2.ACCOUNT_PROFIT,
        deadline
    )

    margin_level = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline
    )

    print(f"Konto-Zustandsbericht:")
    print(f"  Kontostand: ${balance:.2f}")
    print(f"  Equity: ${equity:.2f}")
    print(f"  Schwebender P/L: ${profit:+.2f}")
    print(f"  Margin-Level: {margin_level:.2f}%")

    # Zustandsbewertung
    if margin_level > 500 and equity >= balance:
        print("  Status: [HEALTHY]")
    elif margin_level > 200:
        print("  Status: [MODERATE]")
    else:
        print("  Status: [RISKY]")
```

---

## 📚 Siehe auch

* [account_summary](./account_summary.md) - Alle Konto-Eigenschaften in einem Aufruf abrufen (EMPFOHLEN)
* [account_info_integer](./account_info_integer.md) - Bestimmte Integer-Konto-Eigenschaften abrufen
* [account_info_string](./account_info_string.md) - Bestimmte String-Konto-Eigenschaften abrufen

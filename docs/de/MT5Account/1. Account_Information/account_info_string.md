# Abrufen von String-Eigenschaften des Kontos

> **Anfrage:** eine bestimmte Konto-Eigenschaft vom Typ String aus dem **MT5**-Terminal mithilfe eines Property-Identifiers.

**API-Informationen:**

* **Low-Level-API:** `MT5Account.account_info_string(...)` (definiert in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-Service:** `mt5_term_api.AccountInformation`
* **Proto-Definition:** `AccountInfoString` (definiert in `mt5-term-api-account-information.proto`)

### RPC

* **Service:** `mt5_term_api.AccountInformation`
* **Methode:** `AccountInfoString(AccountInfoStringRequest) -> AccountInfoStringReply`
* **Low-Level-Client (generiert):** `AccountInformationStub.AccountInfoString(request, metadata, timeout)`

## 💬 Nur das Wesentliche

* **Worum es geht.** Eine bestimmte Konto-Eigenschaft vom Typ String anhand ihrer ID abrufen (Name, Server, Währung, Firma).
* **Wozu es dient.** Einzelne Text-Eigenschaften des Kontos abrufen, ohne alle Daten zu laden. Nützlich für Logging und Konfiguration.
* **Wann verwenden.** Verwenden Sie `account_summary()` für mehrere Eigenschaften. Verwenden Sie diese Methode für Abfragen einer einzelnen Eigenschaft.

---

## 🎯 Zweck

Verwenden Sie es, um bestimmte String-Konto-Eigenschaften abzufragen:

* Namen des Kontoinhabers abrufen
* Namen des Handelsservers abrufen
* Kontowährung abrufen (USD, EUR usw.)
* Broker-/Firmennamen abrufen
* Serververbindung überprüfen
* Kontodetails loggen

---

## 📚 Anleitung

Für eine detaillierte zeilenweise Erklärung mit Beispielen siehe:
**-> [account_info_string - Wie es funktioniert](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## Methoden-Signatur

```python
async def account_info_string(
    self,
    property_id: account_info_pb2.AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

**Anfrage-Nachricht:**

```protobuf
message AccountInfoStringRequest {
  AccountInfoStringPropertyType property_id = 1;
}
```

**Antwort-Nachricht:**

```protobuf
message AccountInfoStringReply {
  oneof response {
    AccountInfoStringData data = 1;
    Error error = 2;
  }
}

message AccountInfoStringData {
  string requested_value = 1;
}
```

---

## 🔽 Eingabe

| Parameter     | Typ                               | Beschreibung                                             |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoStringPropertyType` (enum) | Property-Identifier, der angibt, welche Eigenschaft abgerufen werden soll |
| `deadline`    | `datetime` (optional)             | Deadline für den gRPC-Aufruf (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (optional) | Event zum Abbrechen der Operation                           |

**Deadline-Optionen:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Mit Deadline (empfohlen)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    deadline=deadline
)

# 2. Mit Abbruch-Event
cancel_event = asyncio.Event()
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    cancellation_event=cancel_event
)

# 3. Ohne Deadline (verwendet den Standard-Timeout, falls konfiguriert)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
)
```

---

## ⬆️ Ausgabe

| Feld              | Typ      | Python-Typ  | Beschreibung                                      |
| ----------------- | -------- | ----------- | ------------------------------------------------ |
| `requested_value` | `string` | `str`       | Der Wert der angeforderten Konto-Eigenschaft      |

**Rückgabewert:** Die Methode gibt direkt einen `str` zurück (extrahiert aus `AccountInfoStringData.requested_value`).

---

## 🧱 Zugehörige Enums (aus proto)

> **Hinweis:** Im Python-Code sollten Sie den vollständigen Enum-Klassenpfad für Typsicherheit und Klarheit verwenden:
>
> **Empfohlen:** `account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY`
> **Ebenfalls gültig:** `account_info_pb2.ACCOUNT_CURRENCY` (direkter Zugriff)
>
> Wir empfehlen das **vollständige Format** für bessere IDE-Unterstützung und um Verwechslungen zwischen verschiedenen Property-Typen zu vermeiden.

### `AccountInfoStringPropertyType`

Definiert in `mt5-term-api-account-information.proto`.

| Konstante | Wert | Beschreibung |
|----------|-------|-------------|
| `ACCOUNT_NAME` | 0 | Name des Clients |
| `ACCOUNT_SERVER` | 1 | Name des Handelsservers |
| `ACCOUNT_CURRENCY` | 2 | Kontowährung (USD, EUR usw.) |
| `ACCOUNT_COMPANY` | 3 | Name einer Firma, die das Konto betreut |

**Verwendung in Python:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Empfohlen: vollständigen Enum-Klassenpfad verwenden
property_id = account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY  # = 2

# Ebenfalls gültig: direkter Zugriff (aber weniger klar)
property_id = account_info_pb2.ACCOUNT_CURRENCY  # = 2
```

---

## 🧩 Hinweise & Tipps

* **account_summary bevorzugen:** Für mehrere Eigenschaften verwenden Sie stattdessen `account_summary()`, um mehrere Server-Roundtrips zu vermeiden.
* **Verbindung erforderlich:** Sie müssen `connect_by_host_port()` oder `connect_by_server_name()` aufrufen, bevor Sie diese Methode verwenden.
* **Währungsformat:** Die Währung wird als 3-Buchstaben-Code zurückgegeben (USD, EUR, GBP usw.).

---

## 🔗 Anwendungsbeispiele

### 1) Kontowährung abrufen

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

        # Währung abrufen
        currency = await account.account_info_string(
            property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
            deadline=deadline
        )

        print(f"Kontowährung: {currency}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Namen des Kontoinhabers abrufen

```python
async def get_account_name(account: MT5Account) -> str:
    """Get account owner name"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    name = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline=deadline
    )

    return name

# Verwendung:
name = await get_account_name(account)
print(f"Kontoname: {name}")
```

### 3) Namen des Handelsservers abrufen

```python
async def get_server_name(account: MT5Account) -> str:
    """Get trading server name"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    return server

# Verwendung:
server = await get_server_name(account)
print(f"Trading-Server: {server}")
```

### 4) Namen der Broker-Firma abrufen

```python
async def get_broker_name(account: MT5Account) -> str:
    """Get broker/company name"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    company = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline=deadline
    )

    return company

# Verwendung:
broker = await get_broker_name(account)
print(f"Broker: {broker}")
```

### 5) Kontodetails loggen

```python
async def log_account_details(account: MT5Account):
    """Log all string account properties"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Alle String-Eigenschaften abrufen
    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    # Details loggen
    print(f"=" * 50)
    print(f"Kontodetails:")
    print(f"  Inhaber: {name}")
    print(f"  Server: {server}")
    print(f"  Währung: {currency}")
    print(f"  Broker: {company}")
    print(f"=" * 50)

# Verwendung:
await log_account_details(account)
```

### 6) Serververbindung überprüfen

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    """
    Verify we're connected to the expected server.

    Args:
        account: MT5Account instance
        expected_server: Expected server name

    Returns:
        True if connected to correct server
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] Verbunden mit {server}, erwartet {expected_server}")
        return False

    print(f"[OK] Bestätigt: Verbunden mit {server}")
    return True

# Verwendung:
if not await verify_server_connection(account, "MetaQuotes-Demo"):
    raise RuntimeError("Wrong server!")
```

### 7) Währungsbasierte Formatierung

```python
async def format_balance(account: MT5Account, balance: float) -> str:
    """
    Format balance with account currency symbol.

    Args:
        account: MT5Account instance
        balance: Balance amount

    Returns:
        Formatted balance string
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    # Währungscodes auf Symbole abbilden
    currency_symbols = {
        "USD": "$",
        "EUR": "EUR",
        "GBP": "GBP",
        "JPY": "JPY",
        "CHF": "CHF",
        "AUD": "A$",
        "CAD": "C$"
    }

    symbol = currency_symbols.get(currency, currency + " ")

    # Je nach Währung formatieren
    if currency == "JPY":
        # JPY verwendet keine Nachkommastellen
        return f"{symbol}{balance:.0f}"
    else:
        return f"{symbol}{balance:.2f}"

# Verwendung:
balance = 10000.50
formatted = await format_balance(account, balance)
print(f"Kontostand: {formatted}")  # Ausgabe: Balance: $10000.50
```

### 8) Session-Header erzeugen

```python
from dataclasses import dataclass
from datetime import datetime, timezone

@dataclass
class SessionInfo:
    timestamp: str
    account_name: str
    broker: str
    server: str
    currency: str

async def get_session_info(account: MT5Account) -> SessionInfo:
    """Get comprehensive session information for logging"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Alle String-Eigenschaften abrufen
    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    return SessionInfo(
        timestamp=datetime.now().isoformat(),
        account_name=name,
        broker=company,
        server=server,
        currency=currency
    )

# Verwendung:
session = await get_session_info(account)
print(f"Session gestartet: {session.timestamp}")
print(f"Konto: {session.account_name}")
print(f"Broker: {session.broker} ({session.server})")
print(f"Währung: {session.currency}")
```

---

## Gängige Muster

### Konto-Identifikation

```python
async def get_account_identifier(account: MT5Account) -> str:
    """
    Generate unique account identifier for logging.

    Returns:
        Identifier string: "name@server (broker)"
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    identifier = f"{name}@{server} ({company})"
    return identifier

# Verwendung:
account_id = await get_account_identifier(account)
print(f"Angemeldet als: {account_id}")
# Ausgabe: Trading as: John Doe@MetaQuotes-Demo (MetaQuotes Software Corp.)
```

### Währungsvalidator

```python
async def validate_account_currency(
    account: MT5Account,
    allowed_currencies: list[str]
) -> bool:
    """
    Validate account currency is in allowed list.

    Args:
        account: MT5Account instance
        allowed_currencies: List of allowed currency codes (e.g., ["USD", "EUR"])

    Returns:
        True if currency is allowed
    """
    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
    )

    if currency not in allowed_currencies:
        print(f"[ERROR] Währung {currency} nicht erlaubt. Erlaubt: {allowed_currencies}")
        return False

    print(f"[OK] Währung {currency} ist gültig")
    return True

# Verwendung:
if not await validate_account_currency(account, ["USD", "EUR"]):
    raise ValueError("Account currency not supported")
```

### Prüfung der Server-Umgebung

```python
async def get_environment(account: MT5Account) -> str:
    """
    Determine environment (production/demo) based on server name.

    Returns:
        "PRODUCTION", "DEMO", or "UNKNOWN"
    """
    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER
    )

    server_lower = server.lower()

    if "demo" in server_lower:
        return "DEMO"
    elif "real" in server_lower or "live" in server_lower:
        return "PRODUCTION"
    else:
        return "UNKNOWN"

# Verwendung:
env = await get_environment(account)
print(f"Umgebung: {env}")

if env == "PRODUCTION":
    print("[WARNING] Handel auf PRODUCTION-Server!")
```

---

## 📚 Siehe auch

* [account_summary](./account_summary.md) - Alle Konto-Eigenschaften in einem Aufruf abrufen (EMPFOHLEN)
* [account_info_double](./account_info_double.md) - Bestimmte double-Konto-Eigenschaften abrufen
* [account_info_integer](./account_info_integer.md) - Bestimmte Integer-Konto-Eigenschaften abrufen

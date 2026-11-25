# Vollständige Konto-Zusammenfassung abrufen

> **Anfrage:** vollständige Momentaufnahme des Kontos mit **allen wesentlichen Eigenschaften** in einem einzigen Aufruf (Kontostand, Equity, Hebel, Währung, Serverzeit usw.).

**API-Informationen:**

* **Low-Level-API:** `MT5Account.account_summary(...)` (definiert in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-Service:** `mt5_term_api.AccountHelper`
* **Proto-Definition:** `AccountSummary` (definiert in `mt5-term-api-account-helper.proto`)

### RPC

* **Service:** `mt5_term_api.AccountHelper`
* **Methode:** `AccountSummary(AccountSummaryRequest) -> AccountSummaryReply`
* **Low-Level-Client (generiert):** `AccountHelperStub.AccountSummary(request, metadata, timeout)`

## 💬 Nur das Wesentliche

* **Worum es geht.** Eine vollständige Momentaufnahme des Kontos mit allen wesentlichen Eigenschaften in einem Aufruf abrufen.
* **Wozu es dient.** Der effizienteste Weg, um mehrere Konto-Eigenschaften abzurufen (Kontostand, Equity, Hebel usw.).
* **Wann verwenden.** Verwenden Sie dies für allgemeine Kontoinformationen. Verwenden Sie die `account_info_*`-Methoden nur für einzelne bestimmte Eigenschaften.

---

## 🎯 Zweck

Verwenden Sie es, um umfassende Kontoinformationen abzurufen:

* **EMPFOHLENE** Methode, um eine Übersicht über das Konto zu erhalten
* Kontostand, Equity, Kredit in einem Aufruf abrufen
* Login, Name, Server, Firma des Kontos prüfen
* Hebel und Handelsmodus abrufen (demo/real)
* Kontowährung abrufen
* Serverzeit mit UTC-Offset abrufen
* Effizient - ein Roundtrip statt mehrerer Aufrufe

---

## 📚 Anleitung

Für eine detaillierte zeilenweise Erklärung mit Beispielen siehe:
**-> [account_summary - Wie es funktioniert](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**

---

## Methoden-Signatur

```python
async def account_summary(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Anfrage-Nachricht:**

```protobuf
message AccountSummaryRequest {
  // Empty - no parameters needed
}
```

**Antwort-Nachricht:**

```protobuf
message AccountSummaryReply {
  oneof response {
    AccountSummaryData data = 1;
    Error error = 2;
  }
}

message AccountSummaryData {
  int64 account_login = 1;
  double account_balance = 2;
  double account_equity = 3;
  string account_user_name = 4;
  int64 account_leverage = 5;
  MrpcEnumAccountTradeMode account_trade_mode = 6;
  string account_company_name = 7;
  string account_currency = 8;
  google.protobuf.Timestamp server_time = 9;
  int64 utc_timezone_server_time_shift_minutes = 10;
  double account_credit = 11;
  double account_margin = 12;
  int32 server_utc_offset_seconds = 13;
  google.protobuf.Timestamp server_time_utc = 14;
  double account_margin_free = 15;
  double account_margin_level = 16;
  MrpcEnumAccountMarginMode account_margin_mode = 17;
  bool account_trade_allowed = 18;
  bool account_trade_expert = 19;
  bool terminal_connected = 20;
  bool terminal_trade_allowed = 21;
}
```

---

## 🔽 Eingabe

| Parameter     | Typ                     | Beschreibung                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (optional)   | Deadline für den gRPC-Aufruf (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (optional) | Event zum Abbrechen der Operation                    |

**Keine property_id erforderlich** - diese Methode gibt alle verfügbaren Eigenschaften zurück.

**Deadline-Optionen:**

```python
from datetime import datetime, timedelta, timezone

# 1. Mit Deadline (empfohlen)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
summary = await account.account_summary(deadline=deadline)

# 2. Mit Abbruch-Event
cancel_event = asyncio.Event()
summary = await account.account_summary(cancellation_event=cancel_event)

# 3. Ohne Deadline (verwendet den Standard-Timeout, falls konfiguriert)
summary = await account.account_summary()
```

---

## ⬆️ Ausgabe - `AccountSummaryData`

| Feld                                   | Typ                         | Python-Typ  | Beschreibung                                          |
| -------------------------------------- | --------------------------- | ----------- | ---------------------------------------------------- |
| `account_login`                        | `int64`                     | `int`       | Kontonummer                                       |
| `account_balance`                      | `double`                    | `float`     | Kontostand in der Einzahlungswährung                  |
| `account_equity`                       | `double`                    | `float`     | Equity des Kontos (Kontostand + schwebender Gewinn/Verlust)      |
| `account_user_name`                    | `string`                    | `str`       | Name des Kontoinhabers                                   |
| `account_leverage`                     | `int64`                     | `int`       | Hebel des Kontos (z. B. 100 für 1:100)              |
| `account_trade_mode`                   | `MrpcEnumAccountTradeMode`  | `int`       | Handelsmodus: 0=DEMO, 1=CONTEST, 2=REAL               |
| `account_company_name`                 | `string`                    | `str`       | Name des Brokers/der Firma                                  |
| `account_currency`                     | `string`                    | `str`       | Kontowährung (USD, EUR usw.)                    |
| `server_time`                          | `google.protobuf.Timestamp` | `Timestamp` | Aktuelle Serverzeit                                  |
| `utc_timezone_server_time_shift_minutes` | `int64`                   | `int`       | Offset der Serverzeitzone von UTC (in Minuten)         |
| `account_credit`                       | `double`                    | `float`     | Kredit des Kontos in der Einzahlungswährung                   |
| `account_margin`                       | `double`                    | `float`     | Aktuell verwendete Margin (Einzahlungswährung)             |
| `server_utc_offset_seconds`            | `int32`                     | `int`       | Offset der Serverzeitzone von UTC (in Sekunden)         |
| `server_time_utc`                      | `google.protobuf.Timestamp` | `Timestamp` | Aktuelle Serverzeit in UTC                            |
| `account_margin_free`                  | `double`                    | `float`     | Verfügbare freie Margin (Einzahlungswährung)             |
| `account_margin_level`                 | `double`                    | `float`     | Margin-Level in Prozent                              |
| `account_margin_mode`                  | `MrpcEnumAccountMarginMode` | `int`       | Modus der Margin-Berechnung                              |
| `account_trade_allowed`                | `bool`                      | `bool`      | Ob der Handel auf dem Konto erlaubt ist            |
| `account_trade_expert`                 | `bool`                      | `bool`      | Ob der Handel durch einen Expert Advisor erlaubt ist            |
| `terminal_connected`                   | `bool`                      | `bool`      | Ob das Terminal mit dem Server verbunden ist      |
| `terminal_trade_allowed`               | `bool`                      | `bool`      | Ob der Handel im Terminal erlaubt ist           |

**Rückgabewert:** Die Methode gibt ein `AccountSummaryData`-Objekt zurück, dessen Felder alle als Attribute zugänglich sind.

---

## 🧱 Zugehörige Enums (aus proto)

> **Hinweis:** Die Tabellen zeigen vereinfachte Konstantennamen zur besseren Lesbarkeit.
> Verwenden Sie im Python-Code den vollständigen Enum-Pfad aus dem Modul account_helper.

### `MrpcEnumAccountTradeMode`

Definiert in `mt5-term-api-account-helper.proto`.

| Konstante | Wert | Beschreibung |
|----------|-------|-------------|
| `MRPC_ACCOUNT_TRADE_MODE_DEMO` | 0 | Demo-Konto |
| `MRPC_ACCOUNT_TRADE_MODE_CONTEST` | 1 | Contest-Konto |
| `MRPC_ACCOUNT_TRADE_MODE_REAL` | 2 | Reales Konto |

**Verwendung in Python:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Zugriff auf Konstanten
mode = account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_DEMO  # = 0
# Kontomodus prüfen
if summary.account_trade_mode == account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_REAL:
    print("Echtkonto - Vorsicht!")
```

---

## 🧩 Hinweise & Tipps

* **EMPFOHLENE Methode:** Dies ist der effizienteste Weg, um Kontoinformationen abzurufen - verwenden Sie sie anstelle mehrerer `account_info_*`-Aufrufe.
* **Automatische Wiederverbindung:** Alle `MT5Account`-Methoden verfügen über einen eingebauten Schutz gegen vorübergehende gRPC-Fehler mit automatischer Wiederverbindung über `execute_with_reconnect`.
* **Standard-Timeout:** Wenn `deadline` gleich `None` ist, wartet die Methode unbegrenzt (oder bis zum Server-Timeout).
* **Verbindung erforderlich:** Sie müssen `connect_by_host_port()` oder `connect_by_server_name()` aufrufen, bevor Sie diese Methode verwenden.
* **Margin-Informationen enthalten:** Diese Methode gibt bereits `account_margin`, `account_margin_free` und `account_margin_level` (sowie `account_margin_mode`) zurück — separate `account_info_double()`-Aufrufe sind dafür nicht nötig.
* **Serverzeit:** Das Feld `server_time` ist ein protobuf Timestamp - konvertieren Sie es mit `.ToDatetime()` oder `.seconds`.

---

## 🔗 Anwendungsbeispiele

### 1) Vollständige Konto-Zusammenfassung abrufen

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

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

        # Zusammenfassung abrufen
        summary = await account.account_summary(deadline=deadline)

        # Zugriff auf die Felder
        print(f"Kontoübersicht:")
        print(f"  Login: {summary.account_login}")
        print(f"  Name: {summary.account_user_name}")
        print(f"  Kontostand: ${summary.account_balance:.2f}")
        print(f"  Equity: ${summary.account_equity:.2f}")
        print(f"  Kredit: ${summary.account_credit:.2f}")
        print(f"  Währung: {summary.account_currency}")
        print(f"  Hebel: 1:{summary.account_leverage}")
        print(f"  Broker: {summary.account_company_name}")

        # Handelsmodus
        mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
        mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")
        print(f"  Modus: {mode}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Formatierte Kontoinformationen ausgeben

```python
async def print_account_info(account: MT5Account):
    """Print nicely formatted account information"""
    summary = await account.account_summary()

    # Kontotyp bestimmen
    mode_names = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # Schwebenden Gewinn/Verlust berechnen
    floating_pnl = summary.account_equity - summary.account_balance

    print(f"\n{'='*60}")
    print(f"KONTOINFORMATIONEN")
    print(f"{'='*60}")
    print(f"Konto:     #{summary.account_login} ({summary.account_user_name})")
    print(f"Typ:        {mode}")
    print(f"Broker:      {summary.account_company_name}")
    print(f"Währung:    {summary.account_currency}")
    print(f"Hebel:    1:{summary.account_leverage}")
    print(f"")
    print(f"Kontostand:     ${summary.account_balance:,.2f}")
    print(f"Kredit:      ${summary.account_credit:,.2f}")
    print(f"Equity:      ${summary.account_equity:,.2f}")
    print(f"Schwebend:    ${floating_pnl:+,.2f}")
    print(f"{'='*60}\n")

# Verwendung:
await print_account_info(account)
```

### 3) Kontozustand prüfen

```python
async def check_account_health(account: MT5Account) -> dict:
    """
    Comprehensive account health check.

    Returns:
        Dictionary with health metrics and status
    """
    summary = await account.account_summary()

    # Metriken berechnen
    balance = summary.account_balance
    equity = summary.account_equity
    floating_pnl = equity - balance
    pnl_percent = (floating_pnl / balance * 100) if balance > 0 else 0

    # Zustand bestimmen
    if summary.account_trade_mode == 0:
        account_type = "DEMO"
    elif summary.account_trade_mode == 2:
        account_type = "REAL"
    else:
        account_type = "CONTEST"

    # Zustandsbewertung
    if equity > balance and pnl_percent > 5:
        status = "EXCELLENT"
    elif equity > balance:
        status = "HEALTHY"
    elif abs(pnl_percent) < 5:
        status = "NEUTRAL"
    elif pnl_percent < -10:
        status = "CRITICAL"
    else:
        status = "WARNING"

    health = {
        "status": status,
        "account_type": account_type,
        "balance": balance,
        "equity": equity,
        "floating_pnl": floating_pnl,
        "pnl_percent": pnl_percent,
        "leverage": summary.account_leverage,
        "currency": summary.account_currency
    }

    print(f"Konto-Zustand: {status}")
    print(f"  Kontostand: ${balance:,.2f}")
    print(f"  Equity: ${equity:,.2f}")
    print(f"  P/L: ${floating_pnl:+,.2f} ({pnl_percent:+.2f}%)")

    return health

# Verwendung:
health = await check_account_health(account)
if "CRITICAL" in health["status"]:
    print("[WARNING] Konto benötigt Aufmerksamkeit!")
```

### 4) Serverzeit abrufen

```python
async def get_server_time(account: MT5Account):
    """Get server time and timezone info"""
    summary = await account.account_summary()

    # Aktuelle Serverzeit in UTC (eindeutig, zeitzonenbewusst)
    from datetime import timezone, timedelta
    server_utc = summary.server_time_utc.ToDatetime(tzinfo=timezone.utc)

    # Offset der Serverzeitzone von UTC
    tz_offset_minutes = summary.utc_timezone_server_time_shift_minutes
    tz_offset_hours = tz_offset_minutes / 60

    # Lokale Uhrzeit des Servers = Server-UTC + Offset
    server_local = server_utc + timedelta(minutes=tz_offset_minutes)

    print(f"Serverzeit (UTC): {server_utc}")
    print(f"UTC-Offset: {tz_offset_hours:+.1f} Stunden")
    print(f"Lokale Serverzeit: {server_local}")

    return server_utc

# Verwendung:
server_time = await get_server_time(account)
```

### 5) Konto vor dem Handel validieren

```python
async def validate_for_trading(account: MT5Account) -> bool:
    """
    Validate account is ready for trading.

    Returns:
        True if account passes all checks
    """
    summary = await account.account_summary()

    # Prüfung 1: Mindest-Kontostand
    min_balance = 100
    if summary.account_balance < min_balance:
        print(f"[ERROR] Kontostand zu niedrig: ${summary.account_balance:.2f} < ${min_balance}")
        return False

    # Prüfung 2: Equity > Kontostand (keine schweren Verluste)
    if summary.account_equity < summary.account_balance * 0.5:
        pnl = summary.account_equity - summary.account_balance
        print(f"[ERROR] Hohe Verluste: ${pnl:.2f}")
        return False

    # Prüfung 3: Vernünftiger Hebel
    if summary.account_leverage < 10 or summary.account_leverage > 500:
        print(f"[WARNING] Ungewöhnlicher Hebel: 1:{summary.account_leverage}")

    # Prüfung 4: Unterstützte Währung
    supported_currencies = ["USD", "EUR", "GBP"]
    if summary.account_currency not in supported_currencies:
        print(f"[WARNING] Nicht unterstützte Währung: {summary.account_currency}")

    print(f"[OK] Kontovalidierung bestanden:")
    print(f"   Kontostand: ${summary.account_balance:.2f}")
    print(f"   Equity: ${summary.account_equity:.2f}")
    print(f"   Hebel: 1:{summary.account_leverage}")

    return True

# Verwendung:
if await validate_for_trading(account):
    # Handel starten
    pass
else:
    print("Handel auf diesem Konto nicht möglich")
```

### 6) Session-Start loggen

```python
import logging
from datetime import datetime

async def log_session_start(account: MT5Account):
    """Log session start with full account details"""
    summary = await account.account_summary()

    # Logging einrichten
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s - %(levelname)s - %(message)s'
    )

    # Namen des Modus abrufen
    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # Session-Informationen loggen
    logging.info("=" * 60)
    logging.info("TRADING SESSION STARTED")
    logging.info(f"Account: #{summary.account_login} ({summary.account_user_name})")
    logging.info(f"Broker: {summary.account_company_name}")
    logging.info(f"Mode: {mode}")
    logging.info(f"Balance: {summary.account_balance:.2f} {summary.account_currency}")
    logging.info(f"Leverage: 1:{summary.account_leverage}")

    # Serverzeit
    server_time = summary.server_time.ToDatetime()
    logging.info(f"Server Time: {server_time}")
    logging.info("=" * 60)

# Verwendung:
await log_session_start(account)
```

### 7) Equity des Kontos überwachen

```python
async def monitor_equity(account: MT5Account, interval: float = 10.0):
    """
    Monitor account equity changes.

    Args:
        account: MT5Account instance
        interval: Update interval in seconds
    """
    previous_equity = None

    while True:
        try:
            summary = await account.account_summary()

            equity = summary.account_equity
            balance = summary.account_balance
            floating = equity - balance

            # Änderung berechnen
            if previous_equity is not None:
                change = equity - previous_equity
                change_pct = (change / previous_equity * 100) if previous_equity > 0 else 0

                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Equity: ${equity:,.2f} | "
                      f"Schwebend: ${floating:+,.2f} | "
                      f"Änderung: ${change:+.2f} ({change_pct:+.2f}%)")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Equity: ${equity:,.2f} | "
                      f"Schwebend: ${floating:+,.2f}")

            previous_equity = equity

        except Exception as e:
            print(f"Fehler: {e}")

        await asyncio.sleep(interval)

# Verwendung:
# await monitor_equity(account, interval=10.0)  # Aktualisierung alle 10 Sekunden
```

### 8) Mehrere Konten vergleichen

```python
from dataclasses import dataclass

@dataclass
class AccountSummary:
    login: int
    name: str
    balance: float
    equity: float
    leverage: int
    currency: str
    mode: str

async def compare_accounts(accounts: list[MT5Account]) -> list[AccountSummary]:
    """
    Get summaries for multiple accounts.

    Args:
        accounts: List of MT5Account instances

    Returns:
        List of AccountSummary objects
    """
    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    summaries = []

    for account in accounts:
        summary = await account.account_summary()

        summaries.append(AccountSummary(
            login=summary.account_login,
            name=summary.account_user_name,
            balance=summary.account_balance,
            equity=summary.account_equity,
            leverage=summary.account_leverage,
            currency=summary.account_currency,
            mode=mode_names.get(summary.account_trade_mode, "UNKNOWN")
        ))

    # Vergleich ausgeben
    print("\nKonto-Vergleich:")
    print("-" * 80)
    for s in summaries:
        pnl = s.equity - s.balance
        print(f"#{s.login:10} | {s.name:20} | {s.mode:8} | "
              f"${s.balance:10,.2f} | ${s.equity:10,.2f} | ${pnl:+10,.2f}")
    print("-" * 80)

    return summaries

# Verwendung:
# account1 = MT5Account(...)
# account2 = MT5Account(...)
# summaries = await compare_accounts([account1, account2])
```

---

## Gängige Muster

### Prüfung der Konto-Initialisierung

```python
async def initialize_account(account: MT5Account):
    """Initialize and validate account connection"""
    # Verbinden
    await account.connect_by_server_name("MetaQuotes-Demo")

    # Zusammenfassung abrufen, um die Verbindung zu überprüfen
    summary = await account.account_summary()

    print(f"[OK] Mit Konto #{summary.account_login} verbunden")
    print(f"   Kontostand: ${summary.account_balance:.2f} {summary.account_currency}")

    # Zusammenfassung für die weitere Verwendung zurückgeben
    return summary
```

### Risikobewertung

```python
async def assess_trading_risk(account: MT5Account) -> str:
    """Assess trading risk level"""
    summary = await account.account_summary()

    # Risikofaktoren berechnen
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # Risiko-Score
    if leverage > 200:
        risk = "HIGH"
    elif leverage > 100:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    # Aktuelle Verluste prüfen
    if equity < balance * 0.9:
        risk = "HIGH"

    print(f"Risikobewertung: {risk}")
    print(f"  Hebel: 1:{leverage}")
    print(f"  Kontostand: ${balance:.2f}")
    print(f"  Equity: ${equity:.2f}")

    return risk
```

---

## 📚 Siehe auch

* [account_info_double](./account_info_double.md) - Bestimmte double-Konto-Eigenschaften abrufen (Margin usw.)
* [account_info_integer](./account_info_integer.md) - Bestimmte Integer-Konto-Eigenschaften abrufen
* [account_info_string](./account_info_string.md) - Bestimmte String-Konto-Eigenschaften abrufen

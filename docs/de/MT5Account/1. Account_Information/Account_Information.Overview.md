# MT5Account - Kontoinformationen - Übersicht

> Kontostand, Equity, Margin, Hebel, Währung und andere Konto-Eigenschaften. Verwenden Sie diese Seite, um die passende API für den Zugriff auf den Kontozustand auszuwählen.

## 📁 Was sich hier befindet

* **[account_summary](./account_summary.md)** - **alle Kontoinformationen** auf einmal (Kontostand, Equity, Hebel, Kredit, Serverzeit usw.). **EMPFOHLEN**
* **[account_info_double](./account_info_double.md)** - **ein einzelner double-Wert** vom Konto (Kontostand, Equity, Margin, Gewinn, Kredit, Margin-Level usw.).
* **[account_info_integer](./account_info_integer.md)** - **ein einzelner Integer-Wert** vom Konto (Login, Hebel, Handelsmodus, Order-Limit, Handel erlaubt usw.).
* **[account_info_string](./account_info_string.md)** - **ein einzelner String-Wert** vom Konto (Name, Server, Währung, Firma).

---

## 📚 Schritt-für-Schritt-Anleitungen

Möchten Sie detaillierte Erklärungen mit zeilenweiser Code-Aufschlüsselung? Sehen Sie sich diese Anleitungen an:

* **[account_summary - Wie es funktioniert](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**
* **[account_info_double - Wie es funktioniert](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**
* **[account_info_integer - Wie es funktioniert](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**
* **[account_info_string - Wie es funktioniert](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## 🧭 Einfach erklärt

* **account_summary** - die **Komplettlösung** für eine vollständige Momentaufnahme des Kontos (Kontostand, Equity, Hebel, Währung usw.).
* **account_info_double** - **eine numerische Eigenschaft** abrufen, wenn Sie nur Kontostand oder Margin benötigen.
* **account_info_integer** - **eine Integer-Eigenschaft** abrufen, etwa die Login-Nummer oder den Hebel.
* **account_info_string** - **eine Text-Eigenschaft** abrufen, etwa den Kontonamen oder die Währung.

> Faustregel: benötigen Sie eine **vollständige Momentaufnahme** - `account_summary()`; benötigen Sie **einen bestimmten Wert** - `account_info_*` (double/integer/string).

---

## Schnellauswahl

| Wenn Sie benötigen                                   | Verwenden Sie             | Gibt zurück                | Wichtige Eingaben                   |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| Vollständige Momentaufnahme des Kontos (alle Werte)  | `account_summary`         | AccountSummaryData         | *(keine)*                           |
| Ein numerischer Wert (Kontostand, Equity, Margin usw.) | `account_info_double`     | Einzelner `float`             | Property-Enum (BALANCE, EQUITY usw.) |
| Ein Integer-Wert (Login, Hebel usw.)                 | `account_info_integer`    | Einzelner `int`               | Property-Enum (LOGIN, LEVERAGE usw.) |
| Ein Text-Wert (Name, Währung, Server usw.)           | `account_info_string`     | Einzelner `str`               | Property-Enum (NAME, CURRENCY usw.) |

---

## ℹ️ Querverweise & Fallstricke

* **Margin-Level** - verwenden Sie `account_info_double(ACCOUNT_MARGIN_LEVEL)`, um den Wert in Prozent zu erhalten.
* **Freie Margin** - verwenden Sie `account_info_double(ACCOUNT_MARGIN_FREE)` für die verfügbare Margin.
* **account_summary** enthält grundlegende Informationen (Kontostand, Equity, Hebel); für Margin verwenden Sie `account_info_double`.
* Die **account_info_***-Methoden sind leichtgewichtiger, wenn Sie nur eine Eigenschaft benötigen.
* **Währung** beeinflusst, wie Gewinne berechnet werden - prüfen Sie immer die Kontowährung.
* **Hebel** bestimmt die Margin-Anforderungen - höherer Hebel = weniger Margin erforderlich.
* **Deadline/Timeout** - denken Sie daran, eine passende Deadline für asynchrone Aufrufe zu setzen.

---

## 🟢 Minimale Snippets

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2
from datetime import datetime, timedelta, timezone

# Vollständige Momentaufnahme des Kontos abrufen
summary = await account.account_summary()

print(f"Kontostand: ${summary.account_balance:.2f}, "
      f"Equity: ${summary.account_equity:.2f}, "
      f"Hebel: 1:{summary.account_leverage}")
```

```python
# Eine einzelne Eigenschaft abrufen - Kontostand
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

balance = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

print(f"Kontostand: ${balance:.2f}")
```

```python
# Hebel des Kontos abrufen
leverage = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)

print(f"Hebel: 1:{leverage}")
```

```python
# Währung des Kontos abrufen
currency = await account.account_info_string(
    property_id=account_info_pb2.ACCOUNT_CURRENCY
)

print(f"Währung: {currency}")
```

```python
# Kontozustand prüfen
summary = await account.account_summary()

# Margin-Level abrufen (account_summary enthält keine Margin, ein separater Aufruf ist nötig)
margin_level = await account.account_info_double(
    account_info_pb2.ACCOUNT_MARGIN_LEVEL
)

if margin_level < 100:
    print("[WARNING] Margin-Level kritisch!")
elif margin_level < 200:
    print("[WARNING] Niedriger Margin-Level")
else:
    print("[OK] Gesunder Margin-Level")
```

```python
# Konto vor dem Handel validieren
summary = await account.account_summary()

# Prüfen, ob der Handel erlaubt ist
trade_allowed = await account.account_info_integer(
    account_info_pb2.ACCOUNT_TRADE_ALLOWED
)

if not trade_allowed:
    raise RuntimeError("Trading is disabled on this account")

# Mindest-Kontostand prüfen
if summary.account_balance < 100:
    raise ValueError(f"Balance too low: ${summary.account_balance:.2f}")

print(f"[OK] Konto bereit zum Handeln")
print(f"   Kontostand: ${summary.account_balance:.2f} {summary.account_currency}")
print(f"   Hebel: 1:{summary.account_leverage}")
```

```python
# Equity des Kontos in Echtzeit überwachen
async def monitor_equity(interval: float = 5.0):
    """Monitor equity every N seconds"""
    while True:
        summary = await account.account_summary()

        floating_pnl = summary.account_equity - summary.account_balance

        print(f"[{datetime.now().strftime('%H:%M:%S')}] "
              f"Equity: ${summary.account_equity:,.2f} | "
              f"Schwebender P/L: ${floating_pnl:+,.2f}")

        await asyncio.sleep(interval)

# await monitor_equity(interval=5.0)
```

```python
# Alle Kontodetails für das Logging abrufen
async def log_account_details():
    """Log comprehensive account information"""
    summary = await account.account_summary()

    # Zusätzliche Margin-Informationen abrufen
    margin_level = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_LEVEL
    )

    free_margin = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    print(f"{'='*60}")
    print(f"KONTODETAILS")
    print(f"{'='*60}")
    print(f"Login:          #{summary.account_login}")
    print(f"Name:           {summary.account_user_name}")
    print(f"Broker:         {summary.account_company_name}")
    print(f"Modus:           {mode}")
    print(f"Währung:       {summary.account_currency}")
    print(f"Hebel:       1:{summary.account_leverage}")
    print(f"")
    print(f"Kontostand:        ${summary.account_balance:,.2f}")
    print(f"Equity:         ${summary.account_equity:,.2f}")
    print(f"Kredit:         ${summary.account_credit:,.2f}")
    print(f"Freie Margin:    ${free_margin:,.2f}")
    print(f"Margin-Level:   {margin_level:.2f}%")
    print(f"{'='*60}")

# await log_account_details()
```

---

## 📚 Siehe auch

* **Symbolinformationen:** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - Symbol-/Marktdaten abrufen
* **Positionen & Orders:** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) - Positionen und Orders verwalten
* **Handel:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - Trades platzieren und verwalten

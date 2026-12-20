# MT5Account - Accountinformatie - Overzicht

> Saldo, equity, marge, hefboom, valuta en andere eigenschappen van de account. Gebruik deze pagina om de juiste API te kiezen voor toegang tot de accountstatus.

## 📁 Wat hier staat

* **[account_summary](./account_summary.md)** - **alle accountgegevens** in één keer (saldo, equity, hefboom, krediet, servertijd, enz.). **AANBEVOLEN**
* **[account_info_double](./account_info_double.md)** - **één double-waarde** uit de account (saldo, equity, marge, winst, krediet, margeniveau, enz.).
* **[account_info_integer](./account_info_integer.md)** - **één geheel getal-waarde** uit de account (login, hefboom, handelsmodus, orderlimiet, handelen toegestaan, enz.).
* **[account_info_string](./account_info_string.md)** - **één tekstwaarde** uit de account (naam, server, valuta, bedrijf).

---

## 📚 Stapsgewijze tutorials

Wil je gedetailleerde uitleg met een regel-voor-regel-analyse van de code? Bekijk deze gidsen:

* **[account_summary - Hoe het werkt](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**
* **[account_info_double - Hoe het werkt](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**
* **[account_info_integer - Hoe het werkt](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**
* **[account_info_string - Hoe het werkt](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## 🧭 Simpel gezegd

* **account_summary** - de **alles-in-één-oplossing** voor een volledige momentopname van de account (saldo, equity, hefboom, valuta, enz.).
* **account_info_double** - haal **één numerieke eigenschap** op wanneer je alleen het saldo of de marge nodig hebt.
* **account_info_integer** - haal **één geheel getal-eigenschap** op, zoals het loginnummer of de hefboom.
* **account_info_string** - haal **één teksteigenschap** op, zoals de accountnaam of de valuta.

> Vuistregel: heb je een **volledige momentopname** nodig - `account_summary()`; heb je **één specifieke waarde** nodig - `account_info_*` (double/integer/string).

---

## Snelle keuze

| Als je nodig hebt                                    | Gebruik                   | Retourneert                | Belangrijkste invoer                |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| Volledige momentopname van de account (alle waarden) | `account_summary`         | AccountSummaryData         | *(geen)*                            |
| Eén numerieke waarde (saldo, equity, marge, enz.)    | `account_info_double`     | Eén `float`                | Property-enum (BALANCE, EQUITY, enz.) |
| Eén geheel getal-waarde (login, hefboom, enz.)       | `account_info_integer`    | Eén `int`                  | Property-enum (LOGIN, LEVERAGE, enz.) |
| Eén tekstwaarde (naam, valuta, server, enz.)         | `account_info_string`     | Eén `str`                  | Property-enum (NAME, CURRENCY, enz.) |

---

## ℹ️ Kruisverwijzingen en valkuilen

* **Margeniveau** - gebruik `account_info_double(ACCOUNT_MARGIN_LEVEL)` om het als percentage op te halen.
* **Vrije marge** - gebruik `account_info_double(ACCOUNT_MARGIN_FREE)` voor de beschikbare marge.
* **account_summary** bevat basisinformatie (saldo, equity, hefboom); gebruik voor de marge `account_info_double`.
* De **account_info_*** methoden zijn lichter als je maar één eigenschap nodig hebt.
* **Valuta** beïnvloedt hoe winsten worden berekend - controleer altijd de valuta van de account.
* **Hefboom** bepaalt de margevereisten - hogere hefboom = minder marge nodig.
* **Deadline/timeout** - Vergeet niet een geschikte deadline in te stellen voor async-aanroepen.

---

## 🟢 Minimale snippets

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2
from datetime import datetime, timedelta, timezone

# Volledige momentopname van de account ophalen
summary = await account.account_summary()

print(f"Saldo: ${summary.account_balance:.2f}, "
      f"Equity: ${summary.account_equity:.2f}, "
      f"Hefboom: 1:{summary.account_leverage}")
```

```python
# Eén eigenschap ophalen - accountsaldo
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

balance = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

print(f"Saldo: ${balance:.2f}")
```

```python
# Hefboom van de account ophalen
leverage = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)

print(f"Hefboom: 1:{leverage}")
```

```python
# Valuta van de account ophalen
currency = await account.account_info_string(
    property_id=account_info_pb2.ACCOUNT_CURRENCY
)

print(f"Valuta: {currency}")
```

```python
# Accountgezondheid controleren
summary = await account.account_summary()

# Margeniveau ophalen (account_summary bevat geen marge, aparte aanroep nodig)
margin_level = await account.account_info_double(
    account_info_pb2.ACCOUNT_MARGIN_LEVEL
)

if margin_level < 100:
    print("[WARNING] Margeniveau kritiek!")
elif margin_level < 200:
    print("[WARNING] Laag margeniveau")
else:
    print("[OK] Gezond margeniveau")
```

```python
# Account valideren vóór het handelen
summary = await account.account_summary()

# Controleren of handelen is toegestaan
trade_allowed = await account.account_info_integer(
    account_info_pb2.ACCOUNT_TRADE_ALLOWED
)

if not trade_allowed:
    raise RuntimeError("Handelen is uitgeschakeld op deze account")

# Minimumsaldo controleren
if summary.account_balance < 100:
    raise ValueError(f"Saldo te laag: ${summary.account_balance:.2f}")

print(f"[OK] Account klaar om te handelen")
print(f"   Saldo: ${summary.account_balance:.2f} {summary.account_currency}")
print(f"   Hefboom: 1:{summary.account_leverage}")
```

```python
# Account-equity in realtime bewaken
async def monitor_equity(interval: float = 5.0):
    """Equity elke N seconden bewaken"""
    while True:
        summary = await account.account_summary()

        floating_pnl = summary.account_equity - summary.account_balance

        print(f"[{datetime.now().strftime('%H:%M:%S')}] "
              f"Equity: ${summary.account_equity:,.2f} | "
              f"Zwevende P/L: ${floating_pnl:+,.2f}")

        await asyncio.sleep(interval)

# await monitor_equity(interval=5.0)
```

```python
# Alle accountdetails ophalen voor logging
async def log_account_details():
    """Volledige accountinformatie loggen"""
    summary = await account.account_summary()

    # Aanvullende marge-informatie ophalen
    margin_level = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_LEVEL
    )

    free_margin = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    print(f"{'='*60}")
    print(f"ACCOUNTDETAILS")
    print(f"{'='*60}")
    print(f"Login:          #{summary.account_login}")
    print(f"Naam:           {summary.account_user_name}")
    print(f"Broker:         {summary.account_company_name}")
    print(f"Modus:          {mode}")
    print(f"Valuta:         {summary.account_currency}")
    print(f"Hefboom:        1:{summary.account_leverage}")
    print(f"")
    print(f"Saldo:          ${summary.account_balance:,.2f}")
    print(f"Equity:         ${summary.account_equity:,.2f}")
    print(f"Krediet:        ${summary.account_credit:,.2f}")
    print(f"Vrije marge:    ${free_margin:,.2f}")
    print(f"Margeniveau:    {margin_level:.2f}%")
    print(f"{'='*60}")

# await log_account_details()
```

---

## 📚 Zie ook

* **Symboolinformatie:** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - symbool-/marktgegevens ophalen
* **Posities en orders:** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) - posities en orders beheren
* **Trading:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - trades plaatsen en beheren

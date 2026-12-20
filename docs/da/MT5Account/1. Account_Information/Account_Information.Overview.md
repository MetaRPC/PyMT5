# MT5Account - Kontooplysninger - Overblik

> Kontoens saldo, egenkapital, margin, gearing, valuta og andre kontoegenskaber. Brug denne side til at vælge det rette API til at tilgå kontoens tilstand.

## 📁 Hvad findes her

* **[account_summary](./account_summary.md)** - **alle kontooplysninger** på én gang (saldo, egenkapital, gearing, kredit, servertid osv.). **ANBEFALET**
* **[account_info_double](./account_info_double.md)** - **enkelt double-værdi** fra kontoen (saldo, egenkapital, margin, fortjeneste, kredit, margin-niveau osv.).
* **[account_info_integer](./account_info_integer.md)** - **enkelt heltalsværdi** fra kontoen (login, gearing, handelstilstand, grænse for ordrer, handel tilladt osv.).
* **[account_info_string](./account_info_string.md)** - **enkelt strengværdi** fra kontoen (navn, server, valuta, selskab).

---

## 📚 Trin-for-trin-vejledninger

Vil du have detaljerede forklaringer med en linje-for-linje-gennemgang af koden? Tjek disse guider:

* **[account_summary - Sådan virker det](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**
* **[account_info_double - Sådan virker det](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**
* **[account_info_integer - Sådan virker det](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**
* **[account_info_string - Sådan virker det](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## 🧭 På almindeligt dansk

* **account_summary** - **det samlede værksted** til et komplet konto-snapshot (saldo, egenkapital, gearing, valuta osv.).
* **account_info_double** - hent **én numerisk egenskab**, når du kun har brug for saldo eller margin.
* **account_info_integer** - hent **én heltalsegenskab** som login-nummer eller gearing.
* **account_info_string** - hent **én tekstegenskab** som kontonavn eller valuta.

> Tommelfingerregel: har du brug for et **fuldt snapshot** - `account_summary()`; har du brug for **én bestemt værdi** - `account_info_*` (double/integer/string).

---

## Hurtigt valg

| Hvis du har brug for                                 | Brug                      | Returnerer                 | Vigtige input                       |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| Komplet konto-snapshot (alle værdier)                | `account_summary`         | AccountSummaryData         | *(ingen)*                           |
| Én numerisk værdi (saldo, egenkapital, margin osv.)  | `account_info_double`     | Enkelt `float`             | Property-enum (BALANCE, EQUITY osv.) |
| Én heltalsværdi (login, gearing osv.)                | `account_info_integer`    | Enkelt `int`               | Property-enum (LOGIN, LEVERAGE osv.) |
| Én tekstværdi (navn, valuta, server osv.)            | `account_info_string`     | Enkelt `str`               | Property-enum (NAME, CURRENCY osv.) |

---

## ℹ️ Krydshenvisninger & faldgruber

* **Margin-niveau** - brug `account_info_double(ACCOUNT_MARGIN_LEVEL)` for at få det i procent.
* **Fri margin** - brug `account_info_double(ACCOUNT_MARGIN_FREE)` for tilgængelig margin.
* **account_summary** indeholder grundlæggende info (saldo, egenkapital, gearing); til margin bruger du `account_info_double`.
* **account_info_***-metoderne er lettere, hvis du kun har brug for én egenskab.
* **Valuta** påvirker, hvordan fortjeneste beregnes - tjek altid kontoens valuta.
* **Gearing** bestemmer marginkravene - højere gearing = mindre margin nødvendig.
* **Deadline/timeout** - husk at sætte en passende deadline for async-kald.

---

## 🟢 Minimale kodestumper

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2
from datetime import datetime, timedelta, timezone

# Hent et komplet konto-snapshot
summary = await account.account_summary()

print(f"Saldo: ${summary.account_balance:.2f}, "
      f"Egenkapital: ${summary.account_equity:.2f}, "
      f"Gearing: 1:{summary.account_leverage}")
```

```python
# Hent en enkelt egenskab - kontoens saldo
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

balance = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

print(f"Saldo: ${balance:.2f}")
```

```python
# Hent kontoens gearing
leverage = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)

print(f"Gearing: 1:{leverage}")
```

```python
# Hent kontoens valuta
currency = await account.account_info_string(
    property_id=account_info_pb2.ACCOUNT_CURRENCY
)

print(f"Valuta: {currency}")
```

```python
# Tjek kontoens tilstand
summary = await account.account_summary()

# Hent margin-niveau (account_summary indeholder ikke margin, kræver separat kald)
margin_level = await account.account_info_double(
    account_info_pb2.ACCOUNT_MARGIN_LEVEL
)

if margin_level < 100:
    print("[ADVARSEL] Margin-niveau kritisk!")
elif margin_level < 200:
    print("[ADVARSEL] Lavt margin-niveau")
else:
    print("[OK] Sundt margin-niveau")
```

```python
# Validér konto før handel
summary = await account.account_summary()

# Tjek om handel er tilladt
trade_allowed = await account.account_info_integer(
    account_info_pb2.ACCOUNT_TRADE_ALLOWED
)

if not trade_allowed:
    raise RuntimeError("Handel er deaktiveret på denne konto")

# Tjek minimumssaldo
if summary.account_balance < 100:
    raise ValueError(f"Saldo for lav: ${summary.account_balance:.2f}")

print(f"[OK] Konto klar til handel")
print(f"   Saldo: ${summary.account_balance:.2f} {summary.account_currency}")
print(f"   Gearing: 1:{summary.account_leverage}")
```

```python
# Overvåg kontoens egenkapital i realtid
async def monitor_equity(interval: float = 5.0):
    """Overvåg egenkapital hvert N sekund"""
    while True:
        summary = await account.account_summary()

        floating_pnl = summary.account_equity - summary.account_balance

        print(f"[{datetime.now().strftime('%H:%M:%S')}] "
              f"Egenkapital: ${summary.account_equity:,.2f} | "
              f"Flydende P/L: ${floating_pnl:+,.2f}")

        await asyncio.sleep(interval)

# await monitor_equity(interval=5.0)
```

```python
# Hent alle kontodetaljer til logning
async def log_account_details():
    """Log omfattende kontooplysninger"""
    summary = await account.account_summary()

    # Hent yderligere margin-info
    margin_level = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_LEVEL
    )

    free_margin = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    print(f"{'='*60}")
    print(f"KONTODETALJER")
    print(f"{'='*60}")
    print(f"Login:          #{summary.account_login}")
    print(f"Navn:           {summary.account_user_name}")
    print(f"Broker:         {summary.account_company_name}")
    print(f"Tilstand:       {mode}")
    print(f"Valuta:         {summary.account_currency}")
    print(f"Gearing:        1:{summary.account_leverage}")
    print(f"")
    print(f"Saldo:          ${summary.account_balance:,.2f}")
    print(f"Egenkapital:    ${summary.account_equity:,.2f}")
    print(f"Kredit:         ${summary.account_credit:,.2f}")
    print(f"Fri margin:     ${free_margin:,.2f}")
    print(f"Margin-niveau:  {margin_level:.2f}%")
    print(f"{'='*60}")

# await log_account_details()
```

---

## 📚 Se også

* **Symboloplysninger:** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - hent symbol-/markedsdata
* **Positioner & ordrer:** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) - håndtér positioner og ordrer
* **Handel:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - placer og håndtér handler

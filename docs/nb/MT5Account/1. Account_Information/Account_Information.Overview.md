# MT5Account - Kontoinformasjon - Oversikt

> Saldo, egenkapital, margin, leverage, valuta og andre kontoegenskaper. Bruk denne siden til å velge riktig API for å lese kontotilstanden.

## 📁 Hva som ligger her

* **[account_summary](./account_summary.md)** - **all kontoinfo** på én gang (saldo, egenkapital, leverage, kreditt, servertid osv.). **ANBEFALT**
* **[account_info_double](./account_info_double.md)** - **én double-verdi** fra kontoen (saldo, egenkapital, margin, fortjeneste, kreditt, margin-nivå osv.).
* **[account_info_integer](./account_info_integer.md)** - **én heltallsverdi** fra kontoen (login, leverage, handelsmodus, begrensning på ordre, handel tillatt osv.).
* **[account_info_string](./account_info_string.md)** - **én strengverdi** fra kontoen (navn, server, valuta, selskap).

---

## 📚 Steg-for-steg-veiledninger

Vil du ha detaljerte forklaringer med kode gjennomgått linje for linje? Se disse guidene:

* **[account_summary - Slik virker det](../HOW_IT_WORK/1.%20Account_information_HOW/account_summary_HOW.md)**
* **[account_info_double - Slik virker det](../HOW_IT_WORK/1.%20Account_information_HOW/account_info_double_HOW.md)**
* **[account_info_integer - Slik virker det](../HOW_IT_WORK/1.%20Account_information_HOW/account_info_integer_HOW.md)**
* **[account_info_string - Slik virker det](../HOW_IT_WORK/1.%20Account_information_HOW/account_info_string_HOW.md)**

---

## 🧭 Enkelt forklart

* **account_summary** - **alt på ett sted** for et komplett øyeblikksbilde av kontoen (saldo, egenkapital, leverage, valuta osv.).
* **account_info_double** - hent **én numerisk egenskap** når du bare trenger saldo eller margin.
* **account_info_integer** - hent **én heltallsegenskap** som login-nummer eller leverage.
* **account_info_string** - hent **én tekstegenskap** som kontonavn eller valuta.

> Tommelfingerregel: trenger du **fullt øyeblikksbilde** - `account_summary()`; trenger du **én bestemt verdi** - `account_info_*` (double/integer/string).

---

## Raskt valg

| Hvis du trenger                                      | Bruk                      | Returnerer                 | Viktige inndata                     |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| Komplett øyeblikksbilde av kontoen (alle verdier)     | `account_summary`         | AccountSummaryData         | *(ingen)*                           |
| Én numerisk verdi (saldo, egenkapital, margin osv.)   | `account_info_double`     | Én `float`                 | Egenskaps-enum (BALANCE, EQUITY osv.) |
| Én heltallsverdi (login, leverage osv.)               | `account_info_integer`    | Én `int`                   | Egenskaps-enum (LOGIN, LEVERAGE osv.) |
| Én tekstverdi (navn, valuta, server osv.)             | `account_info_string`     | Én `str`                   | Egenskaps-enum (NAME, CURRENCY osv.) |

---

## ℹ️ Kryssreferanser og fallgruver

* **Margin-nivå** - bruk `account_info_double(ACCOUNT_MARGIN_LEVEL)` for å hente det som prosent.
* **Ledig margin** - bruk `account_info_double(ACCOUNT_MARGIN_FREE)` for tilgjengelig margin.
* **account_summary** inneholder grunnleggende info (saldo, egenkapital, leverage); for margin bruker du `account_info_double`.
* **account_info_***-metodene er lettere hvis du bare trenger én egenskap.
* **Valuta** påvirker hvordan fortjeneste beregnes - sjekk alltid kontovalutaen.
* **Leverage** bestemmer margin-kravene - høyere leverage = mindre margin nødvendig.
* **Deadline/tidsavbrudd** - husk å sette en passende deadline for asynkrone kall.

---

## 🟢 Minimale utdrag

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2
from datetime import datetime, timedelta, timezone

# Hent komplett øyeblikksbilde av kontoen
summary = await account.account_summary()

print(f"Saldo: ${summary.account_balance:.2f}, "
      f"Egenkapital: ${summary.account_equity:.2f}, "
      f"Leverage: 1:{summary.account_leverage}")
```

```python
# Hent én egenskap - kontosaldo
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

balance = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

print(f"Saldo: ${balance:.2f}")
```

```python
# Hent kontoens leverage
leverage = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)

print(f"Leverage: 1:{leverage}")
```

```python
# Hent kontovaluta
currency = await account.account_info_string(
    property_id=account_info_pb2.ACCOUNT_CURRENCY
)

print(f"Valuta: {currency}")
```

```python
# Sjekk kontotilstand
summary = await account.account_summary()

# Hent margin-nivå (account_summary inneholder ikke margin, trenger eget kall)
margin_level = await account.account_info_double(
    account_info_pb2.ACCOUNT_MARGIN_LEVEL
)

if margin_level < 100:
    print("[WARNING] Margin-nivået er kritisk!")
elif margin_level < 200:
    print("[WARNING] Lavt margin-nivå")
else:
    print("[OK] Sunt margin-nivå")
```

```python
# Valider kontoen før handel
summary = await account.account_summary()

# Sjekk om handel er tillatt
trade_allowed = await account.account_info_integer(
    account_info_pb2.ACCOUNT_TRADE_ALLOWED
)

if not trade_allowed:
    raise RuntimeError("Handel er deaktivert på denne kontoen")

# Sjekk minimumssaldo
if summary.account_balance < 100:
    raise ValueError(f"Saldoen er for lav: ${summary.account_balance:.2f}")

print(f"[OK] Kontoen er klar til å handle")
print(f"   Saldo: ${summary.account_balance:.2f} {summary.account_currency}")
print(f"   Leverage: 1:{summary.account_leverage}")
```

```python
# Overvåk egenkapital i sanntid
async def monitor_equity(interval: float = 5.0):
    """Overvåk egenkapital hvert N. sekund"""
    while True:
        summary = await account.account_summary()

        floating_pnl = summary.account_equity - summary.account_balance

        print(f"[{datetime.now().strftime('%H:%M:%S')}] "
              f"Egenkapital: ${summary.account_equity:,.2f} | "
              f"Flytende P/L: ${floating_pnl:+,.2f}")

        await asyncio.sleep(interval)

# await monitor_equity(interval=5.0)
```

```python
# Hent alle kontodetaljer for logging
async def log_account_details():
    """Logg omfattende kontoinformasjon"""
    summary = await account.account_summary()

    # Hent ekstra margin-info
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
    print(f"Modus:          {mode}")
    print(f"Valuta:         {summary.account_currency}")
    print(f"Leverage:       1:{summary.account_leverage}")
    print(f"")
    print(f"Saldo:          ${summary.account_balance:,.2f}")
    print(f"Egenkapital:    ${summary.account_equity:,.2f}")
    print(f"Kreditt:        ${summary.account_credit:,.2f}")
    print(f"Ledig margin:   ${free_margin:,.2f}")
    print(f"Margin-nivå:    {margin_level:.2f}%")
    print(f"{'='*60}")

# await log_account_details()
```

---

## 📚 Se også

* **Symbolinformasjon:** [Symbol_Information.Overview](../2.%20Symbol_Information/Symbol_Information.Overview.md) - hent symbol-/markedsdata
* **Posisjoner og ordre:** [Positions_Orders.Overview](../3.%20Positions_Orders/Positions_Orders.Overview.md) - administrer posisjoner og ordre
* **Handel:** [Trading_Operations.Overview](../5.%20Trading_Operations/Trading_Operations.Overview.md) - plasser og administrer handler

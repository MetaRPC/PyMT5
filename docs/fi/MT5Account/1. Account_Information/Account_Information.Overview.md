# MT5Account - Tilin tiedot - Yleiskatsaus

> Tilin saldo, equity, marginaali, vipuvaikutus, valuutta ja muut tilin ominaisuudet. Käytä tätä sivua valitaksesi oikean API:n tilin tilan käsittelyyn.

## 📁 Mitä täällä on

* **[account_summary](./account_summary.md)** - **kaikki tilin tiedot** kerralla (saldo, equity, vipuvaikutus, luotto, palvelimen aika jne.). **SUOSITELTU**
* **[account_info_double](./account_info_double.md)** - **yksittäinen double-arvo** tililtä (saldo, equity, marginaali, voitto, luotto, marginaalitaso jne.).
* **[account_info_integer](./account_info_integer.md)** - **yksittäinen kokonaislukuarvo** tililtä (login, vipuvaikutus, kaupankäyntitila, toimeksiantojen enimmäismäärä, kaupankäynnin salliminen jne.).
* **[account_info_string](./account_info_string.md)** - **yksittäinen merkkijonoarvo** tililtä (nimi, palvelin, valuutta, yritys).

---

## 📚 Vaiheittaiset oppaat

Haluatko yksityiskohtaiset selitykset rivi riviltä etenevällä koodin erittelyllä? Katso nämä oppaat:

* **[account_summary - Kuinka se toimii](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**
* **[account_info_double - Kuinka se toimii](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**
* **[account_info_integer - Kuinka se toimii](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**
* **[account_info_string - Kuinka se toimii](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## 🧭 Yksinkertaisesti sanottuna

* **account_summary** - **kaiken kattava ratkaisu** täydelliseen tilin tilannekuvaan (saldo, equity, vipuvaikutus, valuutta jne.).
* **account_info_double** - nappaa **yksi numeerinen ominaisuus**, kun tarvitset vain saldon tai marginaalin.
* **account_info_integer** - nappaa **yksi kokonaislukuominaisuus**, kuten login-numero tai vipuvaikutus.
* **account_info_string** - nappaa **yksi tekstiominaisuus**, kuten tilin nimi tai valuutta.

> Nyrkkisääntö: tarvitsetko **täyden tilannekuvan** - `account_summary()`; tarvitsetko **yhden tietyn arvon** - `account_info_*` (double/integer/string).

---

## Pikavalinta

| Jos tarvitset                                        | Käytä                     | Palauttaa                  | Tärkeimmät syötteet                 |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| Täydellinen tilin tilannekuva (kaikki arvot)         | `account_summary`         | AccountSummaryData         | *(ei mitään)*                       |
| Yksi numeerinen arvo (saldo, equity, marginaali jne.) | `account_info_double`     | Yksittäinen `float`        | Ominaisuus-enum (BALANCE, EQUITY jne.) |
| Yksi kokonaislukuarvo (login, vipuvaikutus jne.)     | `account_info_integer`    | Yksittäinen `int`          | Ominaisuus-enum (LOGIN, LEVERAGE jne.) |
| Yksi tekstiarvo (nimi, valuutta, palvelin jne.)      | `account_info_string`     | Yksittäinen `str`          | Ominaisuus-enum (NAME, CURRENCY jne.) |

---

## ℹ️ Ristiviittaukset ja sudenkuopat

* **Marginaalitaso** - käytä `account_info_double(ACCOUNT_MARGIN_LEVEL)` saadaksesi sen prosentteina.
* **Vapaa marginaali** - käytä `account_info_double(ACCOUNT_MARGIN_FREE)` saadaksesi käytettävissä olevan marginaalin.
* **account_summary** sisältää perustiedot (saldo, equity, vipuvaikutus); marginaalia varten käytä `account_info_double`.
* **account_info_*** -metodit ovat kevyempiä, jos tarvitset vain yhden ominaisuuden.
* **Valuutta** vaikuttaa siihen, miten voitot lasketaan - tarkista aina tilin valuutta.
* **Vipuvaikutus** määrittää marginaalivaatimukset - suurempi vipuvaikutus = vähemmän marginaalia tarvitaan.
* **Määräaika/aikakatkaisu** - muista asettaa asianmukainen määräaika asynkronisille kutsuille.

---

## 🟢 Minimaaliset koodinpätkät

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2
from datetime import datetime, timedelta, timezone

# Hae täydellinen tilin tilannekuva
summary = await account.account_summary()

print(f"Saldo: ${summary.account_balance:.2f}, "
      f"Equity: ${summary.account_equity:.2f}, "
      f"Vipuvaikutus: 1:{summary.account_leverage}")
```

```python
# Hae yksittäinen ominaisuus - tilin saldo
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

balance = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

print(f"Saldo: ${balance:.2f}")
```

```python
# Hae tilin vipuvaikutus
leverage = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)

print(f"Vipuvaikutus: 1:{leverage}")
```

```python
# Hae tilin valuutta
currency = await account.account_info_string(
    property_id=account_info_pb2.ACCOUNT_CURRENCY
)

print(f"Valuutta: {currency}")
```

```python
# Tarkista tilin kunto
summary = await account.account_summary()

# Hae marginaalitaso (account_summary ei sisällä marginaalia, tarvitaan erillinen kutsu)
margin_level = await account.account_info_double(
    account_info_pb2.ACCOUNT_MARGIN_LEVEL
)

if margin_level < 100:
    print("[VAROITUS] Marginaalitaso kriittinen!")
elif margin_level < 200:
    print("[VAROITUS] Matala marginaalitaso")
else:
    print("[OK] Terve marginaalitaso")
```

```python
# Validoi tili ennen kaupankäyntiä
summary = await account.account_summary()

# Tarkista, onko kaupankäynti sallittu
trade_allowed = await account.account_info_integer(
    account_info_pb2.ACCOUNT_TRADE_ALLOWED
)

if not trade_allowed:
    raise RuntimeError("Kaupankäynti on poistettu käytöstä tällä tilillä")

# Tarkista vähimmäissaldo
if summary.account_balance < 100:
    raise ValueError(f"Saldo liian matala: ${summary.account_balance:.2f}")

print(f"[OK] Tili valmis kaupankäyntiin")
print(f"   Saldo: ${summary.account_balance:.2f} {summary.account_currency}")
print(f"   Vipuvaikutus: 1:{summary.account_leverage}")
```

```python
# Seuraa tilin equityä reaaliajassa
async def monitor_equity(interval: float = 5.0):
    """Seuraa equityä N sekunnin välein"""
    while True:
        summary = await account.account_summary()

        floating_pnl = summary.account_equity - summary.account_balance

        print(f"[{datetime.now().strftime('%H:%M:%S')}] "
              f"Equity: ${summary.account_equity:,.2f} | "
              f"Kelluva P/L: ${floating_pnl:+,.2f}")

        await asyncio.sleep(interval)

# await monitor_equity(interval=5.0)
```

```python
# Hae kaikki tilin tiedot lokitusta varten
async def log_account_details():
    """Lokita kattavat tilin tiedot"""
    summary = await account.account_summary()

    # Hae lisätietoja marginaalista
    margin_level = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_LEVEL
    )

    free_margin = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    print(f"{'='*60}")
    print(f"TILIN TIEDOT")
    print(f"{'='*60}")
    print(f"Login:          #{summary.account_login}")
    print(f"Nimi:           {summary.account_user_name}")
    print(f"Broker:         {summary.account_company_name}")
    print(f"Tila:           {mode}")
    print(f"Valuutta:       {summary.account_currency}")
    print(f"Vipuvaikutus:   1:{summary.account_leverage}")
    print(f"")
    print(f"Saldo:          ${summary.account_balance:,.2f}")
    print(f"Equity:         ${summary.account_equity:,.2f}")
    print(f"Luotto:         ${summary.account_credit:,.2f}")
    print(f"Vapaa marginaali: ${free_margin:,.2f}")
    print(f"Marginaalitaso: {margin_level:.2f}%")
    print(f"{'='*60}")

# await log_account_details()
```

---

## 📚 Katso myös

* **Symbolin tiedot:** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - hae symbolin/markkinan dataa
* **Positiot ja toimeksiannot:** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) - hallitse positioita ja toimeksiantoja
* **Kaupankäynti:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - lähetä ja hallitse kauppoja

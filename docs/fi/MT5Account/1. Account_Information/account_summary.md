# Täydellisen tiliyhteenvedon hakeminen

> **Pyyntö:** täydellinen tilin tilannekuva **kaikilla olennaisilla ominaisuuksilla** yhdellä kutsulla (saldo, equity, vipuvaikutus, valuutta, palvelimen aika jne.).

**API-tiedot:**

* **Matalan tason API:** `MT5Account.account_summary(...)` (defined in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-palvelu:** `mt5_term_api.AccountHelper`
* **Proto-määrittely:** `AccountSummary` (defined in `mt5-term-api-account-helper.proto`)

### RPC

* **Palvelu:** `mt5_term_api.AccountHelper`
* **Metodi:** `AccountSummary(AccountSummaryRequest) -> AccountSummaryReply`
* **Matalan tason asiakas (generoitu):** `AccountHelperStub.AccountSummary(request, metadata, timeout)`

## 💬 Vain olennainen

* **Mikä se on.** Hae täydellinen tilin tilannekuva kaikilla olennaisilla ominaisuuksilla yhdellä kutsulla.
* **Miksi tarvitset sitä.** Tehokkain tapa hakea useita tilin ominaisuuksia (saldo, equity, vipuvaikutus jne.).
* **Milloin käyttää.** Käytä tätä yleisiin tilin tietoihin. Käytä `account_info_*` -metodeja vain yksittäisiin tiettyihin ominaisuuksiin.

---

## 🎯 Tarkoitus

Käytä sitä kattavien tilin tietojen hakemiseen:

* **SUOSITELTU** metodi tilin yleiskatsauksen hakemiseen
* Hae saldo, equity, luotto yhdellä kutsulla
* Tarkista tilin login, nimi, palvelin, yritys
* Hae vipuvaikutus ja kaupankäyntitila (demo/real)
* Hae tilin valuutta
* Hae palvelimen aika UTC-poikkeamalla
* Tehokas - yksi edestakainen kutsu usean sijaan

---

## 📚 Opas

Yksityiskohtaisen rivi riviltä etenevän selityksen ja esimerkkien saamiseksi katso:
**-> [account_summary - Kuinka se toimii](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**

---

## Metodin signatuuri

```python
async def account_summary(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Pyyntöviesti:**

```protobuf
message AccountSummaryRequest {
  // Empty - no parameters needed
}
```

**Vastausviesti:**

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

## 🔽 Syöte

| Parametri     | Tyyppi                  | Kuvaus                                                  |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (optional)   | Määräaika gRPC-kutsulle (UTC-datetime)                 |
| `cancellation_event` | `asyncio.Event` (optional) | Tapahtuma operaation peruuttamiseksi             |

**property_id:tä ei vaadita** - tämä metodi palauttaa kaikki käytettävissä olevat ominaisuudet.

**Määräajan vaihtoehdot:**

```python
from datetime import datetime, timedelta, timezone

# 1. Määräajan kanssa (suositeltu)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
summary = await account.account_summary(deadline=deadline)

# 2. Peruutustapahtuman kanssa
cancel_event = asyncio.Event()
summary = await account.account_summary(cancellation_event=cancel_event)

# 3. Ei määräaikaa (käyttää oletusaikakatkaisua, jos määritetty)
summary = await account.account_summary()
```

---

## ⬆️ Tuloste - `AccountSummaryData`

| Kenttä                                 | Tyyppi                      | Python-tyyppi | Kuvaus                                               |
| -------------------------------------- | --------------------------- | ----------- | ---------------------------------------------------- |
| `account_login`                        | `int64`                     | `int`       | Tilin numero                                         |
| `account_balance`                      | `double`                    | `float`     | Tilin saldo talletusvaluutassa                       |
| `account_equity`                       | `double`                    | `float`     | Tilin equity (saldo + kelluva voitto/tappio)         |
| `account_user_name`                    | `string`                    | `str`       | Tilin omistajan nimi                                 |
| `account_leverage`                     | `int64`                     | `int`       | Tilin vipuvaikutus (esim. 100 vastaa 1:100)         |
| `account_trade_mode`                   | `MrpcEnumAccountTradeMode`  | `int`       | Kaupankäyntitila: 0=DEMO, 1=CONTEST, 2=REAL         |
| `account_company_name`                 | `string`                    | `str`       | Brokerin/yrityksen nimi                              |
| `account_currency`                     | `string`                    | `str`       | Tilin valuutta (USD, EUR jne.)                       |
| `server_time`                          | `google.protobuf.Timestamp` | `Timestamp` | Nykyinen palvelimen aika                             |
| `utc_timezone_server_time_shift_minutes` | `int64`                   | `int`       | Palvelimen aikavyöhykkeen poikkeama UTC:stä (minuutteina) |
| `account_credit`                       | `double`                    | `float`     | Tilin luotto talletusvaluutassa                      |
| `account_margin`                       | `double`                    | `float`     | Tällä hetkellä käytetty marginaali (talletusvaluutta) |
| `server_utc_offset_seconds`            | `int32`                     | `int`       | Palvelimen aikavyöhykkeen poikkeama UTC:stä (sekunteina) |
| `server_time_utc`                      | `google.protobuf.Timestamp` | `Timestamp` | Nykyinen palvelimen aika UTC:ssä                     |
| `account_margin_free`                  | `double`                    | `float`     | Käytettävissä oleva vapaa marginaali (talletusvaluutta) |
| `account_margin_level`                 | `double`                    | `float`     | Marginaalitaso prosentteina                          |
| `account_margin_mode`                  | `MrpcEnumAccountMarginMode` | `int`       | Marginaalin laskentatila                             |
| `account_trade_allowed`                | `bool`                      | `bool`      | Onko kaupankäynti sallittu tilillä                   |
| `account_trade_expert`                 | `bool`                      | `bool`      | Onko Expert Advisor -kaupankäynti sallittu           |
| `terminal_connected`                   | `bool`                      | `bool`      | Onko terminaali yhdistetty palvelimeen               |
| `terminal_trade_allowed`               | `bool`                      | `bool`      | Onko kaupankäynti sallittu terminaalissa             |

**Paluuarvo:** Metodi palauttaa `AccountSummaryData`-objektin, jonka kaikkiin kenttiin pääsee attribuutteina.

---

## 🧱 Liittyvät enumit (protosta)

> **Huomautus:** Taulukot näyttävät yksinkertaistetut vakioiden nimet luettavuuden vuoksi.
> Python-koodissa käytä täyttä enum-polkua account_helper-moduulista.

### `MrpcEnumAccountTradeMode`

Määritelty tiedostossa `mt5-term-api-account-helper.proto`.

| Vakio | Arvo | Kuvaus |
|----------|-------|-------------|
| `MRPC_ACCOUNT_TRADE_MODE_DEMO` | 0 | Demo-tili |
| `MRPC_ACCOUNT_TRADE_MODE_CONTEST` | 1 | Contest-tili |
| `MRPC_ACCOUNT_TRADE_MODE_REAL` | 2 | Oikea tili |

**Käyttö Pythonissa:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Käytä vakioita
mode = account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_DEMO  # = 0
# Tarkista tilin tila
if summary.account_trade_mode == account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_REAL:
    print("Oikea tili - ole varovainen!")
```

---

## 🧩 Huomautukset ja vinkit

* **SUOSITELTU metodi:** Tämä on tehokkain tapa hakea tilin tietoja - käytä sitä usean `account_info_*` -kutsun sijaan.
* **Automaattinen uudelleenyhdistäminen:** Kaikissa `MT5Account`-metodeissa on sisäänrakennettu suojaus ohimeneviä gRPC-virheitä vastaan automaattisella uudelleenyhdistämisellä `execute_with_reconnect`-wrapperin kautta.
* **Oletusaikakatkaisu:** Jos `deadline` on `None`, metodi odottaa loputtomiin (tai kunnes palvelimen aikakatkaisu laukeaa).
* **Yhteys vaaditaan:** Sinun on kutsuttava `connect_by_host_port()` tai `connect_by_server_name()` ennen tämän metodin käyttöä.
* **Marginaalitiedot sisältyvät:** Tämä metodi palauttaa jo `account_margin`, `account_margin_free` ja `account_margin_level` (sekä `account_margin_mode`) — erillisiä `account_info_double()` -kutsuja ei tarvita niille.
* **Palvelimen aika:** `server_time`-kenttä on protobuf Timestamp - muunna käyttäen `.ToDatetime()` tai `.seconds`.

---

## 🔗 Käyttöesimerkit

### 1) Hae täydellinen tiliyhteenveto

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def main():
    # Luo tili-instanssi
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # Yhdistä ensin
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # Aseta määräaika
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Hae yhteenveto
        summary = await account.account_summary(deadline=deadline)

        # Pääsy kenttiin
        print(f"Tiliyhteenveto:")
        print(f"  Login: {summary.account_login}")
        print(f"  Nimi: {summary.account_user_name}")
        print(f"  Saldo: ${summary.account_balance:.2f}")
        print(f"  Equity: ${summary.account_equity:.2f}")
        print(f"  Luotto: ${summary.account_credit:.2f}")
        print(f"  Valuutta: {summary.account_currency}")
        print(f"  Vipuvaikutus: 1:{summary.account_leverage}")
        print(f"  Broker: {summary.account_company_name}")

        # Kaupankäyntitila
        mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
        mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")
        print(f"  Tila: {mode}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Tulosta muotoiltu tilin tieto

```python
async def print_account_info(account: MT5Account):
    """Tulosta siististi muotoiltu tilin tieto"""
    summary = await account.account_summary()

    # Määritä tilin tyyppi
    mode_names = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # Laske kelluva P/L
    floating_pnl = summary.account_equity - summary.account_balance

    print(f"\n{'='*60}")
    print(f"TILIN TIEDOT")
    print(f"{'='*60}")
    print(f"Tili:         #{summary.account_login} ({summary.account_user_name})")
    print(f"Tyyppi:       {mode}")
    print(f"Broker:       {summary.account_company_name}")
    print(f"Valuutta:     {summary.account_currency}")
    print(f"Vipuvaikutus: 1:{summary.account_leverage}")
    print(f"")
    print(f"Saldo:        ${summary.account_balance:,.2f}")
    print(f"Luotto:       ${summary.account_credit:,.2f}")
    print(f"Equity:       ${summary.account_equity:,.2f}")
    print(f"Kelluva:      ${floating_pnl:+,.2f}")
    print(f"{'='*60}\n")

# Käyttö:
await print_account_info(account)
```

### 3) Tarkista tilin kunto

```python
async def check_account_health(account: MT5Account) -> dict:
    """
    Kattava tilin kunnon tarkistus.

    Returns:
        Sanakirja kuntomittareilla ja statuksella
    """
    summary = await account.account_summary()

    # Laske mittarit
    balance = summary.account_balance
    equity = summary.account_equity
    floating_pnl = equity - balance
    pnl_percent = (floating_pnl / balance * 100) if balance > 0 else 0

    # Määritä kuntostatus
    if summary.account_trade_mode == 0:
        account_type = "DEMO"
    elif summary.account_trade_mode == 2:
        account_type = "REAL"
    else:
        account_type = "CONTEST"

    # Kunnon arviointi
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

    print(f"Tilin kunto: {status}")
    print(f"  Saldo: ${balance:,.2f}")
    print(f"  Equity: ${equity:,.2f}")
    print(f"  P/L: ${floating_pnl:+,.2f} ({pnl_percent:+.2f}%)")

    return health

# Käyttö:
health = await check_account_health(account)
if "CRITICAL" in health["status"]:
    print("[WARNING] Tili vaatii huomiota!")
```

### 4) Hae palvelimen aika

```python
async def get_server_time(account: MT5Account):
    """Hae palvelimen aika ja aikavyöhyketiedot"""
    summary = await account.account_summary()

    # Palvelimen nykyinen aika UTC:ssä (yksiselitteinen, aikavyöhyketietoinen)
    from datetime import timezone, timedelta
    server_utc = summary.server_time_utc.ToDatetime(tzinfo=timezone.utc)

    # Palvelimen aikavyöhykkeen poikkeama UTC:stä
    tz_offset_minutes = summary.utc_timezone_server_time_shift_minutes
    tz_offset_hours = tz_offset_minutes / 60

    # Palvelimen paikallinen seinäkelloaika = palvelimen UTC + poikkeama
    server_local = server_utc + timedelta(minutes=tz_offset_minutes)

    print(f"Palvelimen aika (UTC): {server_utc}")
    print(f"UTC-poikkeama: {tz_offset_hours:+.1f} tuntia")
    print(f"Palvelimen paikallinen aika: {server_local}")

    return server_utc

# Käyttö:
server_time = await get_server_time(account)
```

### 5) Validoi tili ennen kaupankäyntiä

```python
async def validate_for_trading(account: MT5Account) -> bool:
    """
    Validoi, että tili on valmis kaupankäyntiin.

    Returns:
        True, jos tili läpäisee kaikki tarkistukset
    """
    summary = await account.account_summary()

    # Tarkistus 1: Vähimmäissaldo
    min_balance = 100
    if summary.account_balance < min_balance:
        print(f"[ERROR] Saldo liian matala: ${summary.account_balance:.2f} < ${min_balance}")
        return False

    # Tarkistus 2: Equity > Saldo (ei suuria tappioita)
    if summary.account_equity < summary.account_balance * 0.5:
        pnl = summary.account_equity - summary.account_balance
        print(f"[ERROR] Suuret tappiot: ${pnl:.2f}")
        return False

    # Tarkistus 3: Järkevä vipuvaikutus
    if summary.account_leverage < 10 or summary.account_leverage > 500:
        print(f"[WARNING] Epätavallinen vipuvaikutus: 1:{summary.account_leverage}")

    # Tarkistus 4: Tuettu valuutta
    supported_currencies = ["USD", "EUR", "GBP"]
    if summary.account_currency not in supported_currencies:
        print(f"[WARNING] Ei-tuettu valuutta: {summary.account_currency}")

    print(f"[OK] Tilin validointi läpäisty:")
    print(f"   Saldo: ${summary.account_balance:.2f}")
    print(f"   Equity: ${summary.account_equity:.2f}")
    print(f"   Vipuvaikutus: 1:{summary.account_leverage}")

    return True

# Käyttö:
if await validate_for_trading(account):
    # Aloita kaupankäynti
    pass
else:
    print("Kauppaa ei voi tehdä tällä tilillä")
```

### 6) Lokita istunnon alku

```python
import logging
from datetime import datetime

async def log_session_start(account: MT5Account):
    """Lokita istunnon alku täysillä tilin tiedoilla"""
    summary = await account.account_summary()

    # Lokituksen asetus
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s - %(levelname)s - %(message)s'
    )

    # Hae tilan nimi
    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # Lokita istuntotiedot
    logging.info("=" * 60)
    logging.info("KAUPANKÄYNTI-ISTUNTO ALKOI")
    logging.info(f"Tili: #{summary.account_login} ({summary.account_user_name})")
    logging.info(f"Broker: {summary.account_company_name}")
    logging.info(f"Tila: {mode}")
    logging.info(f"Saldo: {summary.account_balance:.2f} {summary.account_currency}")
    logging.info(f"Vipuvaikutus: 1:{summary.account_leverage}")

    # Palvelimen aika
    server_time = summary.server_time.ToDatetime()
    logging.info(f"Palvelimen aika: {server_time}")
    logging.info("=" * 60)

# Käyttö:
await log_session_start(account)
```

### 7) Seuraa tilin equityä

```python
async def monitor_equity(account: MT5Account, interval: float = 10.0):
    """
    Seuraa tilin equityn muutoksia.

    Args:
        account: MT5Account-instanssi
        interval: Päivitysväli sekunneissa
    """
    previous_equity = None

    while True:
        try:
            summary = await account.account_summary()

            equity = summary.account_equity
            balance = summary.account_balance
            floating = equity - balance

            # Laske muutos
            if previous_equity is not None:
                change = equity - previous_equity
                change_pct = (change / previous_equity * 100) if previous_equity > 0 else 0

                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Equity: ${equity:,.2f} | "
                      f"Kelluva: ${floating:+,.2f} | "
                      f"Muutos: ${change:+.2f} ({change_pct:+.2f}%)")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Equity: ${equity:,.2f} | "
                      f"Kelluva: ${floating:+,.2f}")

            previous_equity = equity

        except Exception as e:
            print(f"Error: {e}")

        await asyncio.sleep(interval)

# Käyttö:
# await monitor_equity(account, interval=10.0)  # Päivitä 10 sekunnin välein
```

### 8) Vertaa useita tilejä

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
    Hae yhteenvedot useille tileille.

    Args:
        accounts: Lista MT5Account-instansseista

    Returns:
        Lista AccountSummary-objekteja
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

    # Tulosta vertailu
    print("\nTilivertailu:")
    print("-" * 80)
    for s in summaries:
        pnl = s.equity - s.balance
        print(f"#{s.login:10} | {s.name:20} | {s.mode:8} | "
              f"${s.balance:10,.2f} | ${s.equity:10,.2f} | ${pnl:+10,.2f}")
    print("-" * 80)

    return summaries

# Käyttö:
# account1 = MT5Account(...)
# account2 = MT5Account(...)
# summaries = await compare_accounts([account1, account2])
```

---

## Yleiset mallit

### Tilin alustuksen tarkistus

```python
async def initialize_account(account: MT5Account):
    """Alusta ja validoi tilin yhteys"""
    # Yhdistä
    await account.connect_by_server_name("MetaQuotes-Demo")

    # Hae yhteenveto yhteyden varmistamiseksi
    summary = await account.account_summary()

    print(f"[OK] Yhdistetty tiliin #{summary.account_login}")
    print(f"   Saldo: ${summary.account_balance:.2f} {summary.account_currency}")

    # Palauta yhteenveto jatkokäyttöä varten
    return summary
```

### Riskin arviointi

```python
async def assess_trading_risk(account: MT5Account) -> str:
    """Arvioi kaupankäynnin riskitaso"""
    summary = await account.account_summary()

    # Laske riskitekijät
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # Riskipisteet
    if leverage > 200:
        risk = "HIGH"
    elif leverage > 100:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    # Tarkista nykyiset tappiot
    if equity < balance * 0.9:
        risk = "HIGH"

    print(f"Riskiarvio: {risk}")
    print(f"  Vipuvaikutus: 1:{leverage}")
    print(f"  Saldo: ${balance:.2f}")
    print(f"  Equity: ${equity:.2f}")

    return risk
```

---

## 📚 Katso myös

* [account_info_double](./account_info_double.md) - Hae tiettyjä double-tyyppisiä tilin ominaisuuksia (marginaali jne.)
* [account_info_integer](./account_info_integer.md) - Hae tiettyjä kokonaisluku-tyyppisiä tilin ominaisuuksia
* [account_info_string](./account_info_string.md) - Hae tiettyjä merkkijono-tyyppisiä tilin ominaisuuksia

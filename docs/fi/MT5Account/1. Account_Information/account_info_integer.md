# Tilin kokonaisluku-ominaisuuksien hakeminen

> **Pyyntö:** tietty kokonaisluku-tyyppinen tilin ominaisuus **MT5**-terminaalista ominaisuuden tunnisteen avulla.

**API-tiedot:**

* **Matalan tason API:** `MT5Account.account_info_integer(...)` (defined in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-palvelu:** `mt5_term_api.AccountInformation`
* **Proto-määrittely:** `AccountInfoInteger` (defined in `mt5-term-api-account-information.proto`)

### RPC

* **Palvelu:** `mt5_term_api.AccountInformation`
* **Metodi:** `AccountInfoInteger(AccountInfoIntegerRequest) -> AccountInfoIntegerReply`
* **Matalan tason asiakas (generoitu):** `AccountInformationStub.AccountInfoInteger(request, metadata, timeout)`

## 💬 Vain olennainen

* **Mikä se on.** Hakee tietyn kokonaisluku-tyyppisen tilin ominaisuuden ID:n avulla (login, vipuvaikutus, kaupankäyntitila jne.).
* **Miksi tarvitset sitä.** Hae yksittäisiä tilin asetuksia hakematta kaikkea dataa. Hyödyllinen konfiguraatiotarkistuksiin.
* **Milloin käyttää.** Käytä `account_summary()` useille ominaisuuksille. Käytä tätä metodia yksittäisen ominaisuuden kyselyihin.

---

## 🎯 Tarkoitus

Käytä sitä tiettyjen kokonaisluku-tyyppisten tilin ominaisuuksien kyselyyn:

* Hae tilin login-numero
* Tarkista tilin vipuvaikutus
* Varmista kaupankäyntioikeudet (kaupankäynti sallittu, expert sallittu)
* Tarkista tilin kaupankäyntitila (demo/real/contest)
* Hae odottavien toimeksiantojen enimmäisraja
* Varmista marginaalin laskentatila
* Tarkista FIFO-sulkemisen ja hedge-asetukset

---

## 📚 Opas

Yksityiskohtaisen rivi riviltä etenevän selityksen ja esimerkkien saamiseksi katso:
**-> [account_info_integer - Kuinka se toimii](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**

---

## Metodin signatuuri

```python
async def account_info_integer(
    self,
    property_id: account_info_pb2.AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**Pyyntöviesti:**

```protobuf
message AccountInfoIntegerRequest {
  AccountInfoIntegerPropertyType property_id = 1;
}
```

**Vastausviesti:**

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

## 🔽 Syöte

| Parametri     | Tyyppi                            | Kuvaus                                                  |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoIntegerPropertyType` (enum) | Ominaisuuden tunniste, joka määrittää haettavan ominaisuuden |
| `deadline`    | `datetime` (optional)             | Määräaika gRPC-kutsulle (UTC-datetime)                 |
| `cancellation_event` | `asyncio.Event` (optional) | Tapahtuma operaation peruuttamiseksi                    |

**Määräajan vaihtoehdot:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Määräajan kanssa (suositeltu)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    deadline=deadline
)

# 2. Peruutustapahtuman kanssa
cancel_event = asyncio.Event()
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    cancellation_event=cancel_event
)

# 3. Ei määräaikaa (käyttää oletusaikakatkaisua, jos määritetty)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)
```

---

## ⬆️ Tuloste

| Kenttä            | Tyyppi  | Python-tyyppi | Kuvaus                                           |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `requested_value` | `int64` | `int`       | Pyydetyn tilin ominaisuuden arvo                 |

**Paluuarvo:** Metodi palauttaa suoraan `int`-arvon (poimittu kentästä `AccountInfoIntegerData.requested_value`).

---

## 🧱 Liittyvät enumit (protosta)

> **Huomautus:** Taulukot näyttävät yksinkertaistetut vakioiden nimet luettavuuden vuoksi.
> Python-koodissa voit käyttää joko täyttä tai lyhyttä muotoa:
>
> **Täysi muoto:** `account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE`
> **Lyhyt muoto:** `account_info_pb2.ACCOUNT_LEVERAGE`
>
> Molemmat muodot ovat kelvollisia Python-protobufissa. Suosittelemme **lyhyttä muotoa** yksinkertaisuuden vuoksi.

### `AccountInfoIntegerPropertyType`

Määritelty tiedostossa `mt5-term-api-account-information.proto`.

| Vakio | Arvo | Kuvaus |
|----------|-------|-------------|
| `ACCOUNT_LOGIN` | 0 | Tilin numero |
| `ACCOUNT_TRADE_MODE` | 1 | Tilin kaupankäyntitila (demo/real/contest) |
| `ACCOUNT_LEVERAGE` | 2 | Tilin vipuvaikutus |
| `ACCOUNT_LIMIT_ORDERS` | 3 | Aktiivisten odottavien toimeksiantojen sallittu enimmäismäärä |
| `ACCOUNT_MARGIN_SO_MODE` | 4 | Tila sallitun vähimmäismarginaalin asettamiseen |
| `ACCOUNT_TRADE_ALLOWED` | 5 | Kaupankäynti sallittu nykyiselle tilille |
| `ACCOUNT_TRADE_EXPERT` | 6 | Kaupankäynti sallittu Expert Advisorille |
| `ACCOUNT_MARGIN_MODE` | 7 | Marginaalin laskentatila |
| `ACCOUNT_CURRENCY_DIGITS` | 8 | Desimaalipilkun jälkeisten numeroiden määrä tilin valuutalle |
| `ACCOUNT_FIFO_CLOSE` | 9 | Lippu, joka osoittaa, että positio voidaan sulkea vain FIFO-säännön mukaan |
| `ACCOUNT_HEDGE_ALLOWED` | 10 | Hedging on sallittu |

**Käyttö Pythonissa:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Käytä vakioita suoraan
property_id = account_info_pb2.ACCOUNT_LEVERAGE  # = 2
# tai käytä enumin täyttä nimeä
property_id = account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE  # = 2
```

---

## 🧩 Huomautukset ja vinkit

* **Automaattinen uudelleenyhdistäminen:** Kaikissa `MT5Account`-metodeissa on sisäänrakennettu suojaus ohimeneviä gRPC-virheitä vastaan automaattisella uudelleenyhdistämisellä `execute_with_reconnect`-wrapperin kautta.
* **Oletusaikakatkaisu:** Jos `deadline` on `None`, metodi odottaa loputtomiin (tai kunnes palvelimen aikakatkaisu laukeaa).
* **Suosi account_summarya:** Useille ominaisuuksille käytä sen sijaan `account_summary()`-metodia välttääksesi useita edestakaisia kutsuja.
* **Yhteys vaaditaan:** Sinun on kutsuttava `connect_by_host_port()` tai `connect_by_server_name()` ennen tämän metodin käyttöä.
* **Boolean-arvot:** Ominaisuudet kuten `TRADE_ALLOWED`, `TRADE_EXPERT`, `FIFO_CLOSE`, `HEDGE_ALLOWED` palauttavat 1 (true) tai 0 (false).
* **Säieturvallisuus:** Kaikkia asynkronisia metodeja voidaan kutsua turvallisesti samanaikaisesti useista asyncio-tehtävistä.
* **UUID:n käsittely:** Palvelin generoi terminaali-instanssin UUID:n automaattisesti, jos sitä ei anneta. 
  Nimenomaista hallintaa varten (esim. streaming-skenaarioissa) välitä `id_=uuid4()` konstruktorille.

---

## 🔗 Käyttöesimerkit

### 1) Hae tilin vipuvaikutus

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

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

        # Hae vipuvaikutus
        leverage = await account.account_info_integer(
            property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
            deadline=deadline
        )

        print(f"Tilin vipuvaikutus: 1:{leverage}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Hae tilin login-numero

```python
async def get_account_login(account: MT5Account) -> int:
    """Hae tilin login-numero"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    login = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LOGIN,
        deadline=deadline
    )

    return login

# Käyttö:
login = await get_account_login(account)
print(f"Tilin login: {login}")
```

### 3) Tarkista, onko kaupankäynti sallittu

```python
async def is_trading_allowed(account: MT5Account) -> bool:
    """
    Tarkista, onko kaupankäynti sallittu tällä tilillä.

    Returns:
        True, jos kaupankäynti on sallittu, muuten False
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline=deadline
    )

    # Palauttaa 1 (true) tai 0 (false)
    is_allowed = bool(trade_allowed)

    if is_allowed:
        print("[OK] Kaupankäynti on sallittu")
    else:
        print("[ERROR] Kaupankäynti on poistettu käytöstä")

    return is_allowed

# Käyttö:
if await is_trading_allowed(account):
    # Lähetä toimeksiantoja
    pass
else:
    print("Kauppaa ei voi tehdä tällä tilillä")
```

### 4) Tarkista Expert Advisor -oikeudet

```python
async def is_ea_allowed(account: MT5Account) -> bool:
    """Tarkista, onko Expert Advisoreilla lupa käydä kauppaa"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    ea_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_EXPERT,
        deadline=deadline
    )

    return bool(ea_allowed)

# Käyttö:
if await is_ea_allowed(account):
    print("[OK] Expert Advisorit voivat käydä kauppaa")
else:
    print("[ERROR] Expert Advisorit on poistettu käytöstä")
```

### 5) Hae odottavien toimeksiantojen enimmäisraja

```python
async def get_max_pending_orders(account: MT5Account) -> int:
    """Hae odottavien toimeksiantojen sallittu enimmäismäärä"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    limit = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LIMIT_ORDERS,
        deadline=deadline
    )

    return limit

# Käyttö:
max_orders = await get_max_pending_orders(account)
print(f"Odottavien toimeksiantojen enimmäismäärä: {max_orders}")

if max_orders == 0:
    print("[WARNING] Ei rajaa odottaville toimeksiannoille (tai rajaton)")
```

### 6) Tarkista tilin tyyppi (demo/real/contest)

```python
async def get_account_type(account: MT5Account) -> str:
    """
    Hae tilin kaupankäyntitila.

    Returns:
        "DEMO", "CONTEST" tai "REAL"
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_mode = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE,
        deadline=deadline
    )

    # Kartoita luettaviin nimiin
    mode_map = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }

    mode_name = mode_map.get(trade_mode, f"UNKNOWN ({trade_mode})")
    print(f"Tilin tyyppi: {mode_name}")

    return mode_name

# Käyttö:
account_type = await get_account_type(account)

if account_type == "DEMO":
    print("[WARNING] Ajetaan demo-tilillä")
elif account_type == "REAL":
    print("[CRITICAL] Ajetaan oikealla tilillä - ole varovainen!")
```

### 7) Tarkista hedge-asetukset

```python
async def check_hedging_settings(account: MT5Account):
    """Tarkista, onko hedging ja FIFO-sulkeminen käytössä"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Tarkista, onko hedging sallittu
    hedge_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_HEDGE_ALLOWED,
        deadline=deadline
    )

    # Tarkista FIFO-sulkemissääntö
    fifo_close = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_FIFO_CLOSE,
        deadline=deadline
    )

    print(f"Hedge-asetukset:")
    print(f"  Hedging sallittu: {'Kyllä' if hedge_allowed else 'Ei'}")
    print(f"  FIFO-sulkeminen: {'Käytössä' if fifo_close else 'Pois käytöstä'}")

    return {
        "hedge_allowed": bool(hedge_allowed),
        "fifo_close": bool(fifo_close)
    }

# Käyttö:
settings = await check_hedging_settings(account)

if settings["hedge_allowed"]:
    print("[OK] Vastakkaisia positioita voi avata samalle symbolille")
else:
    print("[INFO] Hedging ei ole mahdollista - vain netting-tila")
```

---

## Yleiset mallit

### Kauppaa edeltävä validointi

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    """
    Validoi, että tili on valmis kaupankäyntiin.

    Returns:
        True, jos tili on valmis kaupankäyntiin
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Tarkista, että kaupankäynti on sallittu
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] Kaupankäynti on poistettu käytöstä tällä tilillä")
        return False

    # Tarkista, että vipuvaikutus on järkevä
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] Virheellinen vipuvaikutusasetus")
        return False

    print(f"[OK] Tili valmis kaupankäyntiin (vipuvaikutus: 1:{leverage})")
    return True
```

### Tilin tyypin tarkistin

```python
async def require_demo_account(account: MT5Account):
    """Varmista, että ajetaan demo-tilillä (turvatarkistus)"""
    trade_mode = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE
    )

    if trade_mode != 0:  # 0 = DEMO
        raise RuntimeError(
            f"[CRITICAL] Tämä skripti vaatii DEMO-tilin! Nykyinen tila: {trade_mode}"
        )

    print("[OK] Vahvistettu: ajetaan DEMO-tilillä")
```

---

## 📚 Katso myös

* [account_summary](./account_summary.md) - Hae kaikki tilin ominaisuudet yhdellä kutsulla (SUOSITELTU)
* [account_info_double](./account_info_double.md) - Hae tiettyjä double-tyyppisiä tilin ominaisuuksia
* [account_info_string](./account_info_string.md) - Hae tiettyjä merkkijono-tyyppisiä tilin ominaisuuksia

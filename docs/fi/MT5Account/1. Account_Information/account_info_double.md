# Tilin double-ominaisuuksien hakeminen

> **Pyyntö:** tietty double-tyyppinen tilin ominaisuus **MT5**-terminaalista ominaisuuden tunnisteen avulla.

**API-tiedot:**

* **Matalan tason API:** `MT5Account.account_info_double(...)` (defined in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-palvelu:** `mt5_term_api.AccountInformation`
* **Proto-määrittely:** `AccountInfoDouble` (defined in `mt5-term-api-account-information.proto`)

### RPC

* **Palvelu:** `mt5_term_api.AccountInformation`
* **Metodi:** `AccountInfoDouble(AccountInfoDoubleRequest) -> AccountInfoDoubleReply`
* **Matalan tason asiakas (generoitu):** `AccountInformationStub.AccountInfoDouble(request, metadata, timeout)`

## 💬 Vain olennainen

* **Mikä se on.** Hakee tietyn double-tyyppisen tilin ominaisuuden ID:n avulla (saldo, equity, marginaali jne.).
* **Miksi tarvitset sitä.** Hae yksittäisiä tilin mittareita hakematta kaikkea dataa. Hyödyllinen kohdennettuihin tarkistuksiin.
* **Milloin käyttää.** Käytä `account_summary()` useille ominaisuuksille. Käytä tätä metodia yksittäisen ominaisuuden kyselyihin.

---

## 🎯 Tarkoitus

Käytä sitä tiettyjen numeeristen tilin ominaisuuksien kyselyyn:

* Tarkista tilin saldo ennen kaupankäyntiä
* Seuraa marginaalin käyttöä ja marginaalitasoa
* Varmista vapaan marginaalin saatavuus
* Seuraa kelluvaa voittoa/tappiota
* Seuraa margin call- ja stop out -tasoja

---

## 📚 Opas

Yksityiskohtaisen rivi riviltä etenevän selityksen ja esimerkkien saamiseksi katso:
**-> [account_info_double - Kuinka se toimii](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**

---

## Metodin signatuuri

```python
async def account_info_double(
    self,
    property_id: account_info_pb2.AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**Pyyntöviesti:**

```protobuf
message AccountInfoDoubleRequest {
  AccountInfoDoublePropertyType property_id = 1;
}
```

**Vastausviesti:**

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

## 🔽 Syöte

| Parametri     | Tyyppi                            | Kuvaus                                                  |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoDoublePropertyType` (enum) | Ominaisuuden tunniste, joka määrittää haettavan ominaisuuden |
| `deadline`    | `datetime` (optional)             | Määräaika gRPC-kutsulle (UTC-datetime)                 |
| `cancellation_event` | `asyncio.Event` (optional) | Tapahtuma operaation peruuttamiseksi                    |

**Määräajan vaihtoehdot:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Määräajan kanssa (suositeltu)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

# 2. Peruutustapahtuman kanssa
cancel_event = asyncio.Event()
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    cancellation_event=cancel_event
)

# Myöhemmin: cancel_event.set()

# 3. Ei määräaikaa (käyttää oletusaikakatkaisua, jos määritetty)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE
)
```

---

## ⬆️ Tuloste

| Kenttä            | Tyyppi    | Python-tyyppi | Kuvaus                                           |
| ----------------- | --------- | ----------- | ------------------------------------------------ |
| `requested_value` | `double`  | `float`     | Pyydetyn tilin ominaisuuden arvo                 |

**Paluuarvo:** Metodi palauttaa suoraan `float`-arvon (poimittu kentästä `AccountInfoDoubleData.requested_value`).

---

## 🧱 Liittyvät enumit (protosta)

> **💡 Huomautus:** Taulukot näyttävät yksinkertaistetut vakioiden nimet luettavuuden vuoksi.
> Python-koodissa voit käyttää joko täyttä tai lyhyttä muotoa:
>
> **Täysi muoto:** `account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE`
> **Lyhyt muoto:** `account_info_pb2.ACCOUNT_BALANCE`
>
> Molemmat muodot ovat kelvollisia Python-protobufissa. Suosittelemme **lyhyttä muotoa** yksinkertaisuuden vuoksi.

### `AccountInfoDoublePropertyType`

Määritelty tiedostossa `mt5-term-api-account-information.proto`.

| Vakio | Arvo | Kuvaus |
|----------|-------|-------------|
| `ACCOUNT_BALANCE` | 0 | Tilin saldo talletusvaluutassa |
| `ACCOUNT_CREDIT` | 1 | Tilin luotto talletusvaluutassa |
| `ACCOUNT_PROFIT` | 2 | Tilin nykyinen voitto talletusvaluutassa |
| `ACCOUNT_EQUITY` | 3 | Tilin equity talletusvaluutassa |
| `ACCOUNT_MARGIN` | 4 | Tilin käytetty marginaali talletusvaluutassa |
| `ACCOUNT_MARGIN_FREE` | 5 | Tilin vapaa marginaali talletusvaluutassa |
| `ACCOUNT_MARGIN_LEVEL` | 6 | Tilin marginaalitaso prosentteina |
| `ACCOUNT_MARGIN_SO_CALL` | 7 | Margin call -taso (% tai talletusvaluutta) |
| `ACCOUNT_MARGIN_SO_SO` | 8 | Margin stop out -taso (% tai talletusvaluutta) |
| `ACCOUNT_MARGIN_INITIAL` | 9 | Alkumarginaali (varattu odottaville toimeksiannoille) |
| `ACCOUNT_MARGIN_MAINTENANCE` | 10 | Ylläpitomarginaali (varattu vähimmäis-equity) |
| `ACCOUNT_ASSETS` | 11 | Tilin nykyiset varat |
| `ACCOUNT_LIABILITIES` | 12 | Tilin nykyiset velat |
| `ACCOUNT_COMMISSION_BLOCKED` | 13 | Nykyinen estetty komission määrä |

**Käyttö Pythonissa:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Käytä vakioita suoraan
property_id = account_info_pb2.ACCOUNT_BALANCE  # = 0
# tai käytä enumin täyttä nimeä
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # = 0
```

---

## 🧩 Huomautukset ja vinkit

* **Automaattinen uudelleenyhdistäminen:** Kaikissa `MT5Account`-metodeissa on sisäänrakennettu suojaus ohimeneviä gRPC-virheitä vastaan automaattisella uudelleenyhdistämisellä `execute_with_reconnect`-wrapperin kautta.
* **Oletusaikakatkaisu:** Jos `deadline` on `None`, metodi odottaa loputtomiin (tai kunnes palvelimen aikakatkaisu laukeaa).
* **Ominaisuustyypit:** Margin call- ja stop out -tasot voivat olla prosentteina tai talletusvaluuttana tilin asetuksista riippuen.
* **Säieturvallisuus:** Kaikkia asynkronisia metodeja voidaan kutsua turvallisesti samanaikaisesti useista asyncio-tehtävistä.

---

## 🔗 Käyttöesimerkit

### 1) Hae tilin saldo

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

        # Hae saldo
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            deadline=deadline
        )

        print(f"Tilin saldo: ${balance:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Hae nykyinen equity

```python
async def get_equity(account: MT5Account) -> float:
    """Hae tilin nykyinen equity"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    equity = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_EQUITY,
        deadline=deadline
    )

    return equity

# Käyttö:
equity = await get_equity(account)
print(f"Nykyinen equity: ${equity:.2f}")
```

### 3) Tarkista marginaalitaso ennen kaupankäyntiä

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    """
    Tarkista, onko marginaalitaso vähimmäiskynnyksen yläpuolella.

    Args:
        account: MT5Account-instanssi
        min_level: Vaadittu vähimmäismarginaalitaso (%)

    Returns:
        True, jos marginaalitaso on riittävä

    Raises:
        ValueError: Jos marginaalitaso on vähimmäistason alapuolella
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"Marginaalitaso: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"Marginaalitaso {margin_level:.2f}% on vähimmäistason {min_level:.2f}% alapuolella"
        )

    return True

# Käyttö:
try:
    await check_margin_level(account, min_level=200.0)
    print("[OK] Turvallista käydä kauppaa")
except ValueError as e:
    print(f"[ERROR] Kauppaa ei voi tehdä: {e}")
```

### 4) Hae vapaa marginaali

```python
async def get_free_margin(account: MT5Account) -> float:
    """Hae käytettävissä oleva vapaa marginaali"""
    # Ei määräaikaa - käyttää oletusaikakatkaisua
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    return free_margin

# Käyttö:
free_margin = await get_free_margin(account)
print(f"Vapaa marginaali: ${free_margin:.2f}")
```

### 5) Seuraa kelluvaa voittoa/tappiota

```python
async def monitor_profit(account: MT5Account, interval: float = 5.0):
    """Seuraa kelluvaa P/L:ää N sekunnin välein"""
    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

            profit = await account.account_info_double(
                property_id=account_info_pb2.ACCOUNT_PROFIT,
                deadline=deadline
            )

            sign = "+" if profit >= 0 else ""
            timestamp = datetime.now().strftime("%H:%M:%S")

            print(f"[{timestamp}] Kelluva P/L: {sign}${profit:.2f}")

        except Exception as e:
            print(f"Error: {e}")

        await asyncio.sleep(interval)

# Käyttö:
# await monitor_profit(account, interval=5.0)  # Päivitä 5 sekunnin välein
```

### 6) Tarkista useita ominaisuuksia peräkkäin

```python
from dataclasses import dataclass

@dataclass
class MarginInfo:
    used_margin: float
    free_margin: float
    margin_level: float

async def get_margin_info(account: MT5Account) -> MarginInfo:
    """Hae kattavat marginaalitiedot"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Hae käytetty marginaali
    used_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN,
        deadline=deadline
    )

    # Hae vapaa marginaali
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    # Hae marginaalitaso
    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    return MarginInfo(
        used_margin=used_margin,
        free_margin=free_margin,
        margin_level=margin_level
    )

# Käyttö:
info = await get_margin_info(account)
print(f"Marginaalitiedot:")
print(f"  Käytetty: ${info.used_margin:.2f}")
print(f"  Vapaa: ${info.free_margin:.2f}")
print(f"  Taso: {info.margin_level:.2f}%")

# Huomautus: paremman suorituskyvyn saamiseksi käytä sen sijaan account_summary()
# saadaksesi kaikki ominaisuudet yhdellä kutsulla
```

### 7) Peruutustapahtuman kanssa

```python
async def get_balance_cancellable(account: MT5Account, cancel_event: asyncio.Event) -> float:
    """Hae saldo peruutustuella"""
    try:
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            cancellation_event=cancel_event
        )
        return balance
    except asyncio.CancelledError:
        print("Operaatio peruutettu")
        raise

# Käyttö:
cancel_event = asyncio.Event()

# Käynnistä operaatio
task = asyncio.create_task(get_balance_cancellable(account, cancel_event))

# Peruuta 1 sekunnin kuluttua
await asyncio.sleep(1)
cancel_event.set()

try:
    balance = await task
except asyncio.CancelledError:
    print("Käyttäjän peruuttama")
```

---

## 🔧 Yleiset mallit

### Turvallinen kaupankäyntitarkistus

```python
async def can_trade(account: MT5Account, required_margin: float) -> bool:
    """
    Tarkista, onko tilillä tarpeeksi vapaata marginaalia kaupankäyntiin.

    Args:
        account: MT5Account-instanssi
        required_margin: Kauppaan vaadittu marginaali

    Returns:
        True, jos riittävä marginaali on käytettävissä
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    if free_margin < required_margin:
        print(f"[ERROR] Riittämätön marginaali: tarvitaan ${required_margin:.2f}, käytettävissä ${free_margin:.2f}")
        return False

    print(f"[OK] Riittävä marginaali: ${free_margin:.2f} käytettävissä")
    return True
```

### Marginaalitason varoitusjärjestelmä

```python
async def check_margin_warning(account: MT5Account):
    """Tarkista marginaalitaso ja varoita, jos se on liian matala"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    if level < 100:
        print(f"[CRITICAL] Marginaalitaso {level:.2f}% - Stop out on välitön!")
    elif level < 200:
        print(f"[WARNING] Marginaalitaso {level:.2f}% - Margin call -vyöhyke")
    elif level < 500:
        print(f"[CAUTION] Marginaalitaso {level:.2f}% - Seuraa tarkasti")
    else:
        print(f"[OK] Marginaalitaso {level:.2f}%")
```

### Tilin kunnon tarkistus

```python
async def check_account_health(account: MT5Account):
    """Kattava tilin kunnon tarkistus"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Hae kaikki kriittiset mittarit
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

    print(f"Tilin kuntoraportti:")
    print(f"  Saldo: ${balance:.2f}")
    print(f"  Equity: ${equity:.2f}")
    print(f"  Kelluva P/L: ${profit:+.2f}")
    print(f"  Marginaalitaso: {margin_level:.2f}%")

    # Kuntopisteet
    if margin_level > 500 and equity >= balance:
        print("  Status: [HEALTHY]")
    elif margin_level > 200:
        print("  Status: [MODERATE]")
    else:
        print("  Status: [RISKY]")
```

---

## 📚 Katso myös

* [account_summary](./account_summary.md) - Hae kaikki tilin ominaisuudet yhdellä kutsulla (SUOSITELTU)
* [account_info_integer](./account_info_integer.md) - Hae tiettyjä kokonaisluku-tyyppisiä tilin ominaisuuksia
* [account_info_string](./account_info_string.md) - Hae tiettyjä merkkijono-tyyppisiä tilin ominaisuuksia

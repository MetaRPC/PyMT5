# Tilin merkkijono-ominaisuuksien hakeminen

> **Pyyntö:** tietty merkkijono-tyyppinen tilin ominaisuus **MT5**-terminaalista ominaisuuden tunnisteen avulla.

**API-tiedot:**

* **Matalan tason API:** `MT5Account.account_info_string(...)` (defined in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-palvelu:** `mt5_term_api.AccountInformation`
* **Proto-määrittely:** `AccountInfoString` (defined in `mt5-term-api-account-information.proto`)

### RPC

* **Palvelu:** `mt5_term_api.AccountInformation`
* **Metodi:** `AccountInfoString(AccountInfoStringRequest) -> AccountInfoStringReply`
* **Matalan tason asiakas (generoitu):** `AccountInformationStub.AccountInfoString(request, metadata, timeout)`

## 💬 Vain olennainen

* **Mikä se on.** Hakee tietyn merkkijono-tyyppisen tilin ominaisuuden ID:n avulla (nimi, palvelin, valuutta, yritys).
* **Miksi tarvitset sitä.** Hae yksittäisiä tilin tekstiominaisuuksia hakematta kaikkea dataa. Hyödyllinen lokitukseen ja konfiguraatioon.
* **Milloin käyttää.** Käytä `account_summary()` useille ominaisuuksille. Käytä tätä metodia yksittäisen ominaisuuden kyselyihin.

---

## 🎯 Tarkoitus

Käytä sitä tiettyjen merkkijono-tyyppisten tilin ominaisuuksien kyselyyn:

* Hae tilin omistajan nimi
* Hae kauppapalvelimen nimi
* Hae tilin valuutta (USD, EUR jne.)
* Hae brokerin/yrityksen nimi
* Varmista palvelinyhteys
* Lokita tilin tiedot

---

## 📚 Opas

Yksityiskohtaisen rivi riviltä etenevän selityksen ja esimerkkien saamiseksi katso:
**-> [account_info_string - Kuinka se toimii](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## Metodin signatuuri

```python
async def account_info_string(
    self,
    property_id: account_info_pb2.AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

**Pyyntöviesti:**

```protobuf
message AccountInfoStringRequest {
  AccountInfoStringPropertyType property_id = 1;
}
```

**Vastausviesti:**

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

## 🔽 Syöte

| Parametri     | Tyyppi                            | Kuvaus                                                  |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoStringPropertyType` (enum) | Ominaisuuden tunniste, joka määrittää haettavan ominaisuuden |
| `deadline`    | `datetime` (optional)             | Määräaika gRPC-kutsulle (UTC-datetime)                 |
| `cancellation_event` | `asyncio.Event` (optional) | Tapahtuma operaation peruuttamiseksi                    |

**Määräajan vaihtoehdot:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Määräajan kanssa (suositeltu)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    deadline=deadline
)

# 2. Peruutustapahtuman kanssa
cancel_event = asyncio.Event()
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    cancellation_event=cancel_event
)

# 3. Ei määräaikaa (käyttää oletusaikakatkaisua, jos määritetty)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
)
```

---

## ⬆️ Tuloste

| Kenttä            | Tyyppi   | Python-tyyppi | Kuvaus                                           |
| ----------------- | -------- | ----------- | ------------------------------------------------ |
| `requested_value` | `string` | `str`       | Pyydetyn tilin ominaisuuden arvo                 |

**Paluuarvo:** Metodi palauttaa suoraan `str`-arvon (poimittu kentästä `AccountInfoStringData.requested_value`).

---

## 🧱 Liittyvät enumit (protosta)

> **Huomautus:** Python-koodissa sinun tulisi käyttää enum-luokan täyttä polkua tyyppiturvallisuuden ja selkeyden vuoksi:
>
> **Suositeltu:** `account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY`
> **Myös kelvollinen:** `account_info_pb2.ACCOUNT_CURRENCY` (suora pääsy)
>
> Suosittelemme **täyttä muotoa** paremman IDE-tuen vuoksi ja välttääksesi sekaannusta eri ominaisuustyyppien välillä.

### `AccountInfoStringPropertyType`

Määritelty tiedostossa `mt5-term-api-account-information.proto`.

| Vakio | Arvo | Kuvaus |
|----------|-------|-------------|
| `ACCOUNT_NAME` | 0 | Asiakkaan nimi |
| `ACCOUNT_SERVER` | 1 | Kauppapalvelimen nimi |
| `ACCOUNT_CURRENCY` | 2 | Tilin valuutta (USD, EUR jne.) |
| `ACCOUNT_COMPANY` | 3 | Tiliä palvelevan yrityksen nimi |

**Käyttö Pythonissa:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Suositeltu: käytä enum-luokan täyttä polkua
property_id = account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY  # = 2

# Myös kelvollinen: suora pääsy (mutta vähemmän selkeä)
property_id = account_info_pb2.ACCOUNT_CURRENCY  # = 2
```

---

## 🧩 Huomautukset ja vinkit

* **Suosi account_summarya:** Useille ominaisuuksille käytä sen sijaan `account_summary()`-metodia välttääksesi useita edestakaisia kutsuja.
* **Yhteys vaaditaan:** Sinun on kutsuttava `connect_by_host_port()` tai `connect_by_server_name()` ennen tämän metodin käyttöä.
* **Valuuttamuoto:** Valuutta palautetaan 3-kirjaimisena koodina (USD, EUR, GBP jne.).

---

## 🔗 Käyttöesimerkit

### 1) Hae tilin valuutta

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

        # Hae valuutta
        currency = await account.account_info_string(
            property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
            deadline=deadline
        )

        print(f"Tilin valuutta: {currency}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Hae tilin omistajan nimi

```python
async def get_account_name(account: MT5Account) -> str:
    """Hae tilin omistajan nimi"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    name = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline=deadline
    )

    return name

# Käyttö:
name = await get_account_name(account)
print(f"Tilin nimi: {name}")
```

### 3) Hae kauppapalvelimen nimi

```python
async def get_server_name(account: MT5Account) -> str:
    """Hae kauppapalvelimen nimi"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    return server

# Käyttö:
server = await get_server_name(account)
print(f"Kauppapalvelin: {server}")
```

### 4) Hae brokerin yrityksen nimi

```python
async def get_broker_name(account: MT5Account) -> str:
    """Hae brokerin/yrityksen nimi"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    company = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline=deadline
    )

    return company

# Käyttö:
broker = await get_broker_name(account)
print(f"Broker: {broker}")
```

### 5) Lokita tilin tiedot

```python
async def log_account_details(account: MT5Account):
    """Lokita kaikki merkkijono-tyyppiset tilin ominaisuudet"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Hae kaikki merkkijono-ominaisuudet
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

    # Lokita tiedot
    print(f"=" * 50)
    print(f"Tilin tiedot:")
    print(f"  Omistaja: {name}")
    print(f"  Palvelin: {server}")
    print(f"  Valuutta: {currency}")
    print(f"  Broker: {company}")
    print(f"=" * 50)

# Käyttö:
await log_account_details(account)
```

### 6) Varmista palvelinyhteys

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    """
    Varmista, että olemme yhdistettyinä odotettuun palvelimeen.

    Args:
        account: MT5Account-instanssi
        expected_server: Odotettu palvelimen nimi

    Returns:
        True, jos yhdistetty oikeaan palvelimeen
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] Yhdistetty palvelimeen {server}, odotettiin {expected_server}")
        return False

    print(f"[OK] Vahvistettu: yhdistetty palvelimeen {server}")
    return True

# Käyttö:
if not await verify_server_connection(account, "MetaQuotes-Demo"):
    raise RuntimeError("Väärä palvelin!")
```

### 7) Valuuttaperusteinen muotoilu

```python
async def format_balance(account: MT5Account, balance: float) -> str:
    """
    Muotoile saldo tilin valuuttasymbolilla.

    Args:
        account: MT5Account-instanssi
        balance: Saldon määrä

    Returns:
        Muotoiltu saldon merkkijono
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    # Kartoita valuuttakoodit symboleihin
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

    # Muotoile valuutan perusteella
    if currency == "JPY":
        # JPY ei käytä desimaaleja
        return f"{symbol}{balance:.0f}"
    else:
        return f"{symbol}{balance:.2f}"

# Käyttö:
balance = 10000.50
formatted = await format_balance(account, balance)
print(f"Saldo: {formatted}")  # Tuloste: Saldo: $10000.50
```

### 8) Luo istunnon otsikko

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
    """Hae kattavat istuntotiedot lokitusta varten"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Hae kaikki merkkijono-ominaisuudet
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

# Käyttö:
session = await get_session_info(account)
print(f"Istunto alkoi: {session.timestamp}")
print(f"Tili: {session.account_name}")
print(f"Broker: {session.broker} ({session.server})")
print(f"Valuutta: {session.currency}")
```

---

## Yleiset mallit

### Tilin tunnistaminen

```python
async def get_account_identifier(account: MT5Account) -> str:
    """
    Luo yksilöllinen tilin tunniste lokitusta varten.

    Returns:
        Tunnistemerkkijono: "name@server (broker)"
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

# Käyttö:
account_id = await get_account_identifier(account)
print(f"Kaupankäynti nimellä: {account_id}")
# Tuloste: Kaupankäynti nimellä: John Doe@MetaQuotes-Demo (MetaQuotes Software Corp.)
```

### Valuutan validoija

```python
async def validate_account_currency(
    account: MT5Account,
    allowed_currencies: list[str]
) -> bool:
    """
    Validoi, että tilin valuutta on sallittujen listalla.

    Args:
        account: MT5Account-instanssi
        allowed_currencies: Lista sallituista valuuttakoodeista (esim. ["USD", "EUR"])

    Returns:
        True, jos valuutta on sallittu
    """
    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
    )

    if currency not in allowed_currencies:
        print(f"[ERROR] Valuutta {currency} ei ole sallittu. Sallitut: {allowed_currencies}")
        return False

    print(f"[OK] Valuutta {currency} on kelvollinen")
    return True

# Käyttö:
if not await validate_account_currency(account, ["USD", "EUR"]):
    raise ValueError("Tilin valuuttaa ei tueta")
```

### Palvelinympäristön tarkistin

```python
async def get_environment(account: MT5Account) -> str:
    """
    Määritä ympäristö (production/demo) palvelimen nimen perusteella.

    Returns:
        "PRODUCTION", "DEMO" tai "UNKNOWN"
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

# Käyttö:
env = await get_environment(account)
print(f"Ympäristö: {env}")

if env == "PRODUCTION":
    print("[WARNING] Kaupankäynti PRODUCTION-palvelimella!")
```

---

## 📚 Katso myös

* [account_summary](./account_summary.md) - Hae kaikki tilin ominaisuudet yhdellä kutsulla (SUOSITELTU)
* [account_info_double](./account_info_double.md) - Hae tiettyjä double-tyyppisiä tilin ominaisuuksia
* [account_info_integer](./account_info_integer.md) - Hae tiettyjä kokonaisluku-tyyppisiä tilin ominaisuuksia

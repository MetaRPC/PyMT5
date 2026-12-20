# MT5:n paluukoodien (RetCode) referenssi - Python

## 🛡️ Mikä on RetCode?

**RetCode** (Return Code, paluukoodi) on tilakoodi, jonka MT5-terminaali palauttaa kaupankäyntioperaation suorittamisen jälkeen. Koodi ilmaisee onnistumisen tai epäonnistumisen syyn.

RetCode-koodit **esiintyvät vain kaupankäyntimetodeissa**, koska vain kaupankäyntioperaatiot kulkevat brokerin kautta ja ne voidaan hylätä eri syistä (riittämätön marginaali, virheellinen hinta, markkina suljettu jne.).

### Pikaesimerkki: RetCoden oikea käsittely

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message

# Aseta toimeksianto
result = await service.place_order(request)

# ✅ Tarkista returned_code AINA eksplisiittisesti
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"✓ Kauppa onnistui! Toimeksianto #{result.order}")
else:
    print(f"✗ Kauppa epäonnistui: {get_retcode_message(result.returned_code)}")
    # Esimerkki: "Insufficient funds" (10019) tai "Market closed" (10018)
```

**Keskeinen huomio:** Ei poikkeusta = API toimi, mutta **tarkista RetCode** tietääksesi, **onnistuiko kauppa**.

---

## RetCoden lähde

RetCode-koodit ovat **standardeja MQL5-koodeja**, jotka on määritelty virallisessa MetaQuotes-dokumentaatiossa:

**MQL5-dokumentaatio**: [Trade Result Codes (ENUM_TRADE_RETCODE)](https://www.mql5.com/en/docs/constants/errorswarnings/enum_trade_return_codes)

Nämä koodit ovat:

- **Yhtenäiset kaikilla kielillä** (C#, Python, Java, Node.js, Go, PHP)
- **Yhtenäiset MT5-terminaalin kanssa** - palautetaan suoraan kaupankäyntipalvelimelta
- **Määritelty protobufissa** - palautetaan `uint32`-kenttänä `returned_code` kaupankäynnin tulosrakenteissa
- **Saatavilla Python-vakioina** - määritelty tiedostossa `package/MetaRpcMT5/helpers/errors.py`

---

## 📥 Missä RetCodea käytetään API:ssa?

RetCode palautetaan **kaikissa kaupankäyntioperaatioissa**, jotka muokkaavat positioita tai toimeksiantoja:

### 1. OrderSend (toimeksiantojen avaaminen)

```python
from MetaRpcMT5.helpers.errors import (
    ApiError,
    TRADE_RETCODE_DONE,
    get_retcode_message,
    is_retcode_success
)

# Sugar API:n käyttö
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"[OK] Toimeksianto avattu: #{ticket}")
except ApiError as e:
    # Tarkista, onko kyseessä kauppavirhe RetCoden kanssa
    retcode = e.mql_error_trade_int_code()
    print(f"RetCode: {retcode}")
    print(f"Kuvaus: {e.mql_error_trade_description()}")

# Service API:n käyttö (keskitaso)
result = await service.place_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"[OK] Toimeksianto avattu! Ticket: {result.order}")
else:
    print(f"[X] Toimeksianto epäonnistui: {get_retcode_message(result.returned_code)}")
```

### 2. OrderModify (SL/TP:n muokkaaminen)

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, is_retcode_success, get_retcode_message

# Sugar API:n käyttö
try:
    await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)
    print("[OK] SL/TP muokattu onnistuneesti")
except ApiError as e:
    print(f"[X] Muokkaus epäonnistui: {e.mql_error_trade_description()}")

# Service API:n käyttö
result = await service.modify_order(request)
if is_retcode_success(result.returned_code):
    print("[OK] SL/TP muokattu onnistuneesti")
else:
    print(f"[X] Muokkaus epäonnistui: {get_retcode_message(result.returned_code)}")
```

### 3. PositionClose (positioiden sulkeminen)

```python
from MetaRpcMT5.helpers.errors import ApiError, TRADE_RETCODE_DONE, TRADE_RETCODE_POSITION_CLOSED

# Sugar API:n käyttö
try:
    await sugar.close_position(ticket)
    print("[OK] Positio suljettu")
except ApiError as e:
    if e.mql_error_trade_int_code() == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] Positio oli jo suljettu")
    else:
        print(f"[X] Sulkeminen epäonnistui: {e}")

# Service API:n käyttö
result = await service.close_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print("[OK] Positio suljettu")
```

---

## 👁️ Miksi RetCode vain kaupankäyntimetodeissa?

**Informatiiviset metodit** (hintojen, symbolien, saldon haku) **EIVÄT palauta RetCodea**, koska:

- Ne eivät kulje brokerin kautta
- Niitä ei voi "hylätä" - joko data on olemassa tai tulee gRPC-virhe
- Ne toimivat paikallisen terminaalin datalla

**Kaupankäyntimetodit** palauttavat RetCoden, koska:

- Pyyntö lähetetään brokerille kaupankäyntipalvelimen kautta
- Broker validoi: marginaalin, symbolin säännöt, kaupankäyntiajat, rajat
- Broker voi hylätä pyynnön kymmenistä syistä
- Jokaisella syyllä on oma yksilöllinen koodinsa

---

## Täydellinen RetCode-lista

### Onnistumiskoodit

| Koodi | Python-vakio | Kuvaus | Milloin palautetaan |
|------|-----------------|-------------|---------------|
| **10009** | `TRADE_RETCODE_DONE` | **Pyyntö suoritettu onnistuneesti** | Markkinatoimeksianto avattu/suljettu |
| **10010** | `TRADE_RETCODE_DONE_PARTIAL` | **Osittainen toteutus** | Vain osa volyymistä toteutui |
| **10008** | `TRADE_RETCODE_PLACED` | **Odottava toimeksianto asetettu** | Limit/Stop-toimeksianto asetettu |

### Requote-koodit (uudelleenyritys suositeltu)

| Koodi | Python-vakio | Kuvaus | Toimenpide |
|------|-----------------|-------------|--------|
| **10004** | `TRADE_RETCODE_REQUOTE` | **Requote** | Hinta muuttui, yritä pyyntöä uudelleen |
| **10020** | `TRADE_RETCODE_PRICE_CHANGED` | **Hinta muuttui** | Samankaltainen kuin requote, yritä uudelleen |

**Apufunktio:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_requote

if is_retcode_requote(retcode):
    # Yritä uudelleen päivitetyllä hinnalla
    pass
```

### ⚠️ Pyynnön validointivirheet

| Koodi | Python-vakio | Kuvaus | Yleinen syy |
|------|-----------------|-------------|--------------|
| **10013** | `TRADE_RETCODE_INVALID_REQUEST` | **Virheellinen pyyntö** | Virheelliset parametrit |
| **10014** | `TRADE_RETCODE_INVALID_VOLUME` | **Virheellinen volyymi** | Volyymi < MinVolume tai > MaxVolume |
| **10015** | `TRADE_RETCODE_INVALID_PRICE` | **Virheellinen hinta** | Hinta ei vastaa symbolin sääntöjä |
| **10016** | `TRADE_RETCODE_INVALID_STOPS` | **Virheelliset stopit** | SL/TP liian lähellä hintaa (tarkista StopLevel) |
| **10022** | `TRADE_RETCODE_INVALID_EXPIRATION` | **Virheellinen vanheneminen** | Vanhenemisaika virheellinen |
| **10030** | `TRADE_RETCODE_INVALID_FILL` | **Virheellinen toimeksiannon täyttötyyppi** | Täyttötyyppiä ei sallita |
| **10035** | `TRADE_RETCODE_INVALID_ORDER` | **Virheellinen toimeksiantotyyppi** | Toimeksiantotyyppi kielletty symbolille |
| **10038** | `TRADE_RETCODE_INVALID_CLOSE_VOLUME` | **Virheellinen sulkemisvolyymi** | Sulkemisvolyymi ylittää position volyymin |

### 🚫 Kaupankäyntirajoitukset

| Koodi | Python-vakio | Kuvaus | Syy |
|------|-----------------|-------------|--------|
| **10017** | `TRADE_RETCODE_TRADE_DISABLED` | **Kaupankäynti poistettu käytöstä** | Kaupankäynti poistettu käytöstä symbolille |
| **10018** | `TRADE_RETCODE_MARKET_CLOSED` | **Markkina suljettu** | Kaupankäyntiaikojen ulkopuolella |
| **10026** | `TRADE_RETCODE_SERVER_DISABLES_AT` | **Automaattikaupankäynti poistettu palvelimen toimesta** | Palvelin poisti automaattikaupankäynnin käytöstä |
| **10027** | `TRADE_RETCODE_CLIENT_DISABLES_AT` | **Automaattikaupankäynti poistettu asiakkaan toimesta** | Terminaali poisti automaattikaupankäynnin käytöstä |
| **10032** | `TRADE_RETCODE_ONLY_REAL` | **Vain oikeat tilit** | Toiminto ei käytettävissä demossa |
| **10042** | `TRADE_RETCODE_LONG_ONLY` | **Vain pitkät positiot sallittu** | Lyhyet positiot kielletty |
| **10043** | `TRADE_RETCODE_SHORT_ONLY` | **Vain lyhyet positiot sallittu** | Pitkät positiot kielletty |
| **10044** | `TRADE_RETCODE_CLOSE_ONLY` | **Vain positioiden sulkeminen sallittu** | Uusien positioiden avaaminen kielletty |
| **10045** | `TRADE_RETCODE_FIFO_CLOSE` | **Position sulkeminen vain FIFO-säännöllä** | FIFO-sääntö voimassa |
| **10046** | `TRADE_RETCODE_HEDGE_PROHIBITED` | **Vastakkaiset positiot kielletty** | Hedging poistettu käytöstä |

### 💰 Resurssirajat

| Koodi | Python-vakio | Kuvaus | Ratkaisu |
|------|-----------------|-------------|----------|
| **10019** | `TRADE_RETCODE_NO_MONEY` | **Riittämättömät varat** | Tarkista vapaa marginaali |
| **10033** | `TRADE_RETCODE_LIMIT_ORDERS` | **Odottavien toimeksiantojen raja** | Sulje joitakin odottavia toimeksiantoja |
| **10034** | `TRADE_RETCODE_LIMIT_VOLUME` | **Volyymiraja** | Pienennä position volyymia |
| **10040** | `TRADE_RETCODE_LIMIT_POSITIONS` | **Positioiden raja** | Sulje joitakin positioita |

### 🔄 Tekniset ongelmat (uudelleenyritettävissä)

| Koodi | Python-vakio | Kuvaus | Uudelleenyritettävä |
|------|-----------------|-------------|-----------|
| **10011** | `TRADE_RETCODE_ERROR` | **Käsittelyvirhe** | Ei |
| **10012** | `TRADE_RETCODE_TIMEOUT` | **Pyynnön aikakatkaisu** | Kyllä |
| **10021** | `TRADE_RETCODE_NO_QUOTES` | **Ei noteerauksia** | Kyllä |
| **10024** | `TRADE_RETCODE_TOO_MANY_REQUESTS` | **Pyyntöjen rajoitus** | Kyllä (viiveellä) |
| **10028** | `TRADE_RETCODE_LOCKED` | **Pyyntö lukittu käsittelyä varten** | Kyllä |
| **10029** | `TRADE_RETCODE_FROZEN` | **Toimeksianto tai positio jäädytetty** | Kyllä |
| **10031** | `TRADE_RETCODE_NO_CONNECTION` | **Ei yhteyttä** | Kyllä |

**Apufunktio:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_retryable
import asyncio

if is_retcode_retryable(retcode):
    # Turvallista yrittää uudelleen eksponentiaalisella viiveellä
    await asyncio.sleep(2)
    # Yritä operaatiota uudelleen...
```

### Tilanhallinta

| Koodi | Python-vakio | Kuvaus | Merkitys |
|------|-----------------|-------------|---------|
| **10023** | `TRADE_RETCODE_ORDER_CHANGED` | **Toimeksiannon tila muuttui** | Toimeksianto jo muokattu/suljettu |
| **10025** | `TRADE_RETCODE_NO_CHANGES` | **Ei muutoksia** | Uudet parametrit = nykyiset parametrit |
| **10036** | `TRADE_RETCODE_POSITION_CLOSED` | **Positio suljettu** | Positiota ei ole olemassa |
| **10039** | `TRADE_RETCODE_CLOSE_ORDER_EXIST` | **Sulkemistoimeksianto olemassa** | Ei voi sulkea enempää kuin position volyymi |

### ❌ Hylkäyskoodit

| Koodi | Python-vakio | Kuvaus | Syy |
|------|-----------------|-------------|--------|
| **10006** | `TRADE_RETCODE_REJECT` | **Pyyntö hylätty** | Broker hylkäsi |
| **10007** | `TRADE_RETCODE_CANCEL` | **Pyyntö peruutettu** | Treidaajan peruuttama |
| **10041** | `TRADE_RETCODE_REJECT_CANCEL` | **Odottavan toimeksiannon aktivointi hylätty** | Aktivointi hylätty ja peruutettu |

---

## Keskitetty virheenkäsittelijä (`package/MetaRpcMT5/helpers/errors.py`)

**PyMT5 tarjoaa keskitetyn virheenkäsittelymoduulin**, joka yksinkertaistaa RetCode-koodien kanssa työskentelyä.

Sen sijaan että tarkistaisit paluukoodit manuaalisesti ja kirjoittaisit omat virheviestisi, voit käyttää valmiita apufunktioita tiedostosta `package/MetaRpcMT5/helpers/errors.py`:

### Mitä sisältää

Moduuli sisältää:

- **Kaikki RetCode-vakiot** (esim. `TRADE_RETCODE_DONE`, `TRADE_RETCODE_NO_MONEY`)

- **Apufunktiot** paluukoodien tarkistamiseen (`is_retcode_success`, `is_retcode_requote`, jne.)

- **Ihmisluettavat virheviestit** kaikille RetCode-koodeille

- **Valmis virheenkäsittelylogiikka** yleisiin tilanteisiin

### Miksi käyttää sitä?

✅ **Ei maagisia numeroita** - Käytä nimettyjä vakioita numeroiden `10009`, `10019` sijaan

✅ **Automaattiset virhekuvaukset** - Saat ihmisluettavat viestit mille tahansa RetCodelle

✅ **Älykäs luokittelu** - Tunnista helposti requotet, uudelleenyritettävät virheet jne.

✅ **Yhtenäinen virheenkäsittely** - Käytä samaa logiikkaa koko projektissasi

### Milloin RetCode tulee tarkistaa eksplisiittisesti

**KRIITTISTÄ:** Sinun **TÄYTYY tarkistaa eksplisiittisesti** `returned_code` jokaisen kaupankäyntioperaation jälkeen:

```python
# ❌ VÄÄRIN - Pelkkä poikkeusten kiinniotto EI riitä!
try:
    result = await service.place_order(request)
    print(f"Toimeksianto asetettu: {result.order}")  # ← Tämä ei tarkoita onnistumista!
except ApiError as e:
    print(f"Virhe: {e}")

# ✅ OIKEIN - Tarkista aina returned_code
try:
    result = await service.place_order(request)

    # TÄYTYY tarkistaa RetCode eksplisiittisesti
    if result.returned_code == TRADE_RETCODE_DONE:
        print(f"✓ Toimeksianto asetettu: {result.order}")
    else:
        print(f"✗ Toimeksianto epäonnistui: {get_retcode_message(result.returned_code)}")

except ApiError as e:
    print(f"API-virhe: {e}")
```

**Miksi?** Koska:

- Poikkeuksen puuttuminen tarkoittaa, että **API-kutsu onnistui** (yhteys OK, terminaali vastasi)

- Mutta se **EI** tarkoita, että **kauppa onnistui** (broker on voinut hylätä sen)

- Sinun täytyy tarkistaa `returned_code` tietääksesi **todellisen kauppatuloksen**

---

## Python-apufunktiot

`package/MetaRpcMT5/helpers/errors.py` -moduuli tarjoaa apufunktioita RetCode-koodien kanssa työskentelyyn:

### is_retcode_success()

Tarkistaa, ilmaiseeko RetCode onnistunutta kaupan toteutusta.

```python
from MetaRpcMT5.helpers.errors import is_retcode_success, TRADE_RETCODE_DONE

# Käyttö
if is_retcode_success(result.returned_code):
    print("Kauppa onnistui!")

# Palauttaa True vain, kun retcode == 10009 (TRADE_RETCODE_DONE)
```

### is_retcode_requote()

Tarkistaa, ilmaiseeko RetCode hinnanmuutosta (requote) - turvallista yrittää heti uudelleen.

```python
from MetaRpcMT5.helpers.errors import is_retcode_requote, TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED

# Käyttö
if is_retcode_requote(result.returned_code):
    print("Hinta muuttui, yritetään uudelleen...")
    # Yritä uudelleen päivitetyllä hinnalla

# Palauttaa True arvoille 10004 tai 10020
```

### is_retcode_retryable()

Tarkistaa, ilmaiseeko RetCode tilapäistä virhettä - turvallista yrittää uudelleen viiveellä.

```python
from MetaRpcMT5.helpers.errors import (
    is_retcode_retryable,
    TRADE_RETCODE_TIMEOUT,
    TRADE_RETCODE_NO_CONNECTION,
    TRADE_RETCODE_FROZEN
)
import asyncio

# Käyttö
if is_retcode_retryable(result.returned_code):
    # Nämä virheet ovat tilapäisiä, yritä uudelleen viiveellä
    await asyncio.sleep(2)
    # Yritä operaatiota uudelleen

# Palauttaa True arvoille: Timeout, NoConnection, Frozen, Locked, TooManyRequests, NoQuotes
```

### get_retcode_message()

Palauttaa ihmisluettavan kuvauksen mille tahansa RetCodelle.

```python
from MetaRpcMT5.helpers.errors import get_retcode_message, TRADE_RETCODE_DONE

# Käyttö
if result.returned_code != TRADE_RETCODE_DONE:
    print(f"Virhe: {get_retcode_message(result.returned_code)}")

# Palauttaa ihmisluettavan kuvauksen mille tahansa RetCodelle
```

### check_retcode()

Tulostaa muotoillun viestin vihjeineen ja palauttaa `True`, jos onnistui.

```python
from MetaRpcMT5.helpers.errors import check_retcode, TRADE_RETCODE_DONE

# Käyttö
result = await service.place_order(request)
if check_retcode(result.returned_code, "Toimeksiannon asettaminen"):
    print(f"Toimeksiannon ticket: {result.order}")

# Tulostaa muotoillun viestin ja hyödyllisiä vihjeitä yleisiin virheisiin
```

---

## Käyttöesimerkit

### Esimerkki 1: Toimeksiannon perusasettaminen RetCode-tarkistuksella

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

async def main():
    # Luo MT5Account-instanssi
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
        id_=uuid4()
    )

    # Yhdistä MT5-palvelimeen
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # Luo service ja sugar
        service = MT5Service(account)
        sugar = MT5Sugar(service, default_symbol="EURUSD")

        # Aseta osto-markkinatoimeksianto
        request = OrderSendRequest(
            symbol="EURUSD",
            volume=0.01,
            operation=pb_trading.TMT5_ORDER_TYPE_BUY,
            price=0.0  # Markkinatoimeksianto
        )

        result = await service.place_order(request)

        # Tarkista RetCode
        if result.returned_code == TRADE_RETCODE_DONE:
            print(f"[OK] Toimeksianto avattu onnistuneesti!")
            print(f"   Ticket: #{result.order}")
            print(f"   Volyymi: {result.volume:.2f} lots")
            print(f"   Hinta: {result.price:.5f}")
        else:
            print(f"[X] Toimeksianto epäonnistui!")
            print(f"   RetCode: {result.returned_code}")
            print(f"   Kuvaus: {get_retcode_message(result.returned_code)}")

    finally:
        await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

### Esimerkki 2: Yleisten virheiden käsittely (if/elif-rakenne)

```python
from MetaRpcMT5.helpers.errors import (
    ApiError,
    TRADE_RETCODE_NO_MONEY,
    TRADE_RETCODE_MARKET_CLOSED,
    TRADE_RETCODE_INVALID_STOPS,
    TRADE_RETCODE_INVALID_VOLUME,
    TRADE_RETCODE_REQUOTE,
    TRADE_RETCODE_PRICE_CHANGED
)
import asyncio

try:
    ticket = await sugar.buy_market("GBPUSD", 0.5)
    print(f"[OK] Toimeksianto #{ticket} avattu")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_MONEY:
        print("[WARN] Riittämättömät varat!")
        print("   Ratkaisu: Pienennä volyymia tai lisää marginaalia")

    elif retcode == TRADE_RETCODE_MARKET_CLOSED:
        print("[WARN] Markkina suljettu")
        print("   Ratkaisu: Yritä kaupankäyntiaikojen sisällä")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[WARN] SL/TP liian lähellä markkinahintaa")
        print("   Ratkaisu: Kasvata etäisyyttä (tarkista StopLevel)")

    elif retcode == TRADE_RETCODE_INVALID_VOLUME:
        print("[WARN] Virheellinen volyymi")
        # Hae symbolin rajat
        symbol_info = await sugar.get_symbol_info("GBPUSD")
        print(f"   Min: {symbol_info.volume_min:.2f}, "
              f"Max: {symbol_info.volume_max:.2f}, "
              f"Step: {symbol_info.volume_step:.2f}")

    elif retcode in (TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED):
        print("[WARN] Hinta muuttui, yritetään uudelleen...")
        await asyncio.sleep(0.1)
        # Yritä toimeksiantoa uudelleen

    else:
        print(f"[X] Virhe: {e.mql_error_trade_description()}")
```

### Esimerkki 3: Uudelleenyrityslogiikka tilapäisille virheille

```python
import asyncio
from MetaRpcMT5.helpers.errors import (
    ApiError,
    is_retcode_requote,
    is_retcode_retryable
)

async def place_order_with_retry(
    sugar,
    symbol: str,
    volume: float,
    max_retries: int = 3
):
    """Aseta toimeksianto automaattisella uudelleenyrityslogiikalla."""

    for attempt in range(1, max_retries + 1):
        try:
            ticket = await sugar.buy_market(symbol, volume)
            # Onnistui
            return ticket

        except ApiError as e:
            retcode = e.mql_error_trade_int_code()

            # Requote - yritä heti uudelleen
            if is_retcode_requote(retcode):
                print(f"Requote yrityksellä {attempt}, yritetään uudelleen...")
                await asyncio.sleep(0.1)
                continue

            # Uudelleenyritettävä virhe - eksponentiaalinen viive
            if is_retcode_retryable(retcode):
                wait_time = attempt  # 1s, 2s, 3s
                print(f"Tilapäinen virhe yrityksellä {attempt}, "
                      f"odotetaan {wait_time}s...")
                await asyncio.sleep(wait_time)
                continue

            # Pysyvä virhe - lopeta yrittäminen
            raise RuntimeError(
                f"Pysyvä virhe: {e.mql_error_trade_description()}"
            )

        except Exception as e:
            # Muu virhe (verkko jne.)
            raise

    raise RuntimeError(f"Epäonnistui {max_retries} yrityksen jälkeen")

# Käyttö
try:
    ticket = await place_order_with_retry(sugar, "EURUSD", 0.01, max_retries=3)
    print(f"Toimeksianto asetettu: #{ticket}")
except Exception as e:
    print(f"Toimeksiannon asettaminen epäonnistui: {e}")
```

### Esimerkki 4: check_retcode():n käyttö

```python
from MetaRpcMT5.helpers.errors import check_retcode

result = await service.place_order(request)

# check_retcode tulostaa muotoillun viestin ja palauttaa True onnistuessa
if check_retcode(result.returned_code, "Toimeksiannon asettaminen"):
    print(f"Toimeksiannon ticket: {result.order}")

# Tuloste onnistuessa:
#   [OK] Toimeksiannon asettaminen onnistui (RetCode: 10009)

# Tuloste epäonnistuessa (esim. markkina suljettu):
#   [FAIL] Toimeksiannon asettaminen epäonnistui (RetCode: 10018)
#      Markkina on suljettu
#      Vihje: Markkina on suljettu - tarkista kaupankäyntiajat
```

### Esimerkki 5: SL/TP:n muokkaaminen validoinnilla

```python
from MetaRpcMT5.helpers.errors import (
    TRADE_RETCODE_DONE,
    TRADE_RETCODE_NO_CHANGES,
    TRADE_RETCODE_POSITION_CLOSED,
    TRADE_RETCODE_INVALID_STOPS,
    get_retcode_message
)

try:
    await sugar.modify_position_sltp(123456, sl=1.0850, tp=1.0950)
    print("[OK] SL/TP päivitetty onnistuneesti")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_CHANGES:
        print("[WARN] Uusi SL/TP sama kuin nykyinen - ei toimenpiteitä")

    elif retcode == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] Positio jo suljettu SL/TP:n toimesta tai manuaalisesti")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[X] Virheellinen SL/TP-etäisyys")
        # Hae symbolin stop-taso
        symbol_info = await sugar.get_symbol_info("EURUSD")
        print(f"   Vähimmäisetäisyys: {symbol_info.spread} points")

    else:
        print(f"[X] Muokkaus epäonnistui: {get_retcode_message(retcode)}")
```

---

## Parhaat käytännöt

### TEE:

1. **Tarkista aina returned_code** kaupankäyntioperaatioiden jälkeen
   ```python
   if result.returned_code == TRADE_RETCODE_DONE:
       # Onnistui
       pass
   ```

2. **Käytä apufunktioita** selkeämmän koodin vuoksi
   ```python
   if is_retcode_success(retcode): ...
   if is_retcode_requote(retcode): ...
   ```

3. **Yritä requotet uudelleen** (10004, 10020)
   ```python
   if is_retcode_requote(retcode):
       # Yritä uudelleen päivitetyllä hinnalla
       pass
   ```

4. **Tarkista marginaali ennen kaupankäyntiä** välttääksesi 10019:n
   ```python
   free_margin = await sugar.get_free_margin()
   required_margin = await sugar.calculate_required_margin("EURUSD", 0.01)
   if free_margin < required_margin:
       print("Riittämätön marginaali!")
   ```

### ❌ ÄLÄ:

1. **Älä jätä returned_codea huomiotta** - pelkkä poikkeusten kiinniotto EI riitä!
   ```python
   # ❌ VÄÄRIN - Vaarallista! Tämä näyttää onnistumiselta, mutta kauppa on voinut epäonnistua!
   try:
       result = await service.place_order(request)
       print(f"Toimeksianto: {result.order}")  # ← EI! Tämä voi olla 0, jos kauppa epäonnistui
       # Puuttuva RetCode-tarkistus = hiljaisia epäonnistumisia!
   except ApiError:
       pass

   # ✅ OIKEIN - Tarkista aina returned_code
   try:
       result = await service.place_order(request)
       if result.returned_code == TRADE_RETCODE_DONE:
           # Nyt TIEDÄMME, että kauppa onnistui
           print(f"Toimeksianto: {result.order}")
       else:
           # Kauppa epäonnistui - käsittele virhe
           print(f"Epäonnistui: {get_retcode_message(result.returned_code)}")
   except ApiError as e:
       # Käsittele API-/yhteysvirhe
       print(f"API-virhe: {e}")
   ```

2. **Älä käytä maagisia numeroita** - käytä vakioita
   ```python
   # VÄÄRIN:
   if retcode == 10009: ...

   # OIKEIN:
   if retcode == TRADE_RETCODE_DONE: ...
   ```

3. **Älä yritä pysyviä virheitä uudelleen** (riittämätön marginaali, markkina suljettu)
   ```python
   # Käytä is_retcode_retryable() tarkistukseen
   if is_retcode_retryable(retcode):
       # Turvallista yrittää uudelleen
       pass
   ```

4. **Älä oleta, että ei poikkeusta = onnistuminen**
   ```python
   # Täytyy tarkistaa sekä poikkeus ETTÄ RetCode
   try:
       result = await service.place_order(request)
       if result.returned_code != TRADE_RETCODE_DONE:
           raise RuntimeError(f"Kauppa epäonnistui: {get_retcode_message(result.returned_code)}")
   except Exception as e:
       # Käsittele virhe
       pass
   ```

---

## ℹ️ Pikaviitetaulukko

| Kategoria | RetCode-koodit | Toimenpide |
|----------|----------|--------|
| **Onnistuminen** | 10008, 10009, 10010 | Jatka normaalisti |
| **Requote** | 10004, 10020 | Yritä heti uudelleen |
| **Tilapäinen** | 10012, 10021, 10024, 10028, 10029, 10031 | Yritä uudelleen viiveellä |
| **Validointi** | 10013-10016, 10022, 10030, 10035, 10038 | Korjaa parametrit |
| **Rajoitukset** | 10017, 10018, 10026, 10027, 10032, 10042-10046 | Tarkista kaupankäyntiolosuhteet |
| **Rajat** | 10019, 10033, 10034, 10040 | Pienennä volyymia/positioita |
| **Tila** | 10023, 10025, 10036, 10039 | Tarkista nykyinen tila |
| **Hylkäys** | 10006, 10007, 10041 | Tarkista pyyntö |
| **Tekninen** | 10011 | Ota yhteyttä tukeen |

---

## Vakioiden referenssi

Kaikki RetCode-vakiot on määritelty tiedostossa `package/MetaRpcMT5/helpers/errors.py`:

```python
# Onnistumiskoodit
TRADE_RETCODE_SUCCESS = 0           # Onnistuminen (geneerinen, harvoin käytetty - suosi DONEa)
TRADE_RETCODE_DONE = 10009          # Pyyntö suoritettu onnistuneesti
TRADE_RETCODE_DONE_PARTIAL = 10010  # Vain osa pyynnöstä suoritettiin
TRADE_RETCODE_PLACED = 10008        # Toimeksianto asetettu (odottava toimeksianto aktivoitu)

# Requote-koodit
TRADE_RETCODE_REQUOTE = 10004       # Requote (hinta muuttui, täytyy yrittää uudelleen)
TRADE_RETCODE_PRICE_CHANGED = 10020 # Hinnat muuttuivat (sama kuin requote)

# Pyynnön hylkäyskoodit
TRADE_RETCODE_REJECT = 10006        # Palvelin hylkäsi pyynnön
TRADE_RETCODE_CANCEL = 10007        # Treidaaja peruutti pyynnön
TRADE_RETCODE_INVALID_REQUEST = 10013       # Virheellinen pyyntö
TRADE_RETCODE_INVALID_VOLUME = 10014        # Virheellinen volyymi pyynnössä
TRADE_RETCODE_INVALID_PRICE = 10015         # Virheellinen hinta pyynnössä
TRADE_RETCODE_INVALID_STOPS = 10016         # Virheelliset stopit (SL/TP liian lähellä hintaa)
TRADE_RETCODE_INVALID_EXPIRATION = 10022    # Virheellinen toimeksiannon vanhenemispäivä
TRADE_RETCODE_INVALID_FILL = 10030          # Virheellinen toimeksiannon täyttötyyppi
TRADE_RETCODE_INVALID_ORDER = 10035         # Virheellinen tai kielletty toimeksiantotyyppi
TRADE_RETCODE_INVALID_CLOSE_VOLUME = 10038  # Virheellinen sulkemisvolyymi

# Taaksepäin yhteensopivuuden alias
TRADE_RETCODE_INVALID = TRADE_RETCODE_INVALID_REQUEST

# Kaupankäyntirajoituskoodit
TRADE_RETCODE_TRADE_DISABLED = 10017    # Kaupankäynti on poistettu käytöstä
TRADE_RETCODE_MARKET_CLOSED = 10018     # Markkina on suljettu
TRADE_RETCODE_SERVER_DISABLES_AT = 10026 # Automaattikaupankäynti poistettu palvelimen toimesta
TRADE_RETCODE_CLIENT_DISABLES_AT = 10027 # Automaattikaupankäynti poistettu asiakasterminaalin toimesta
TRADE_RETCODE_ONLY_REAL = 10032         # Operaatio sallittu vain oikeille tileille
TRADE_RETCODE_LONG_ONLY = 10042         # Vain pitkät positiot sallittu
TRADE_RETCODE_SHORT_ONLY = 10043        # Vain lyhyet positiot sallittu
TRADE_RETCODE_CLOSE_ONLY = 10044        # Vain positioiden sulkemisoperaatiot sallittu
TRADE_RETCODE_FIFO_CLOSE = 10045        # Position sulkeminen vain FIFO-säännöllä
TRADE_RETCODE_HEDGE_PROHIBITED = 10046  # Vastakkaiset positiot kielletty (hedging poistettu käytöstä)

# Resurssirajakoodit
TRADE_RETCODE_NO_MONEY = 10019          # Ei tarpeeksi rahaa (riittämätön marginaali)
TRADE_RETCODE_LIMIT_ORDERS = 10033      # Odottavien toimeksiantojen määrä saavutti rajan
TRADE_RETCODE_LIMIT_VOLUME = 10034      # Toimeksiantojen ja positioiden volyymi saavutti rajan
TRADE_RETCODE_LIMIT_POSITIONS = 10040   # Avoimien positioiden määrä saavutti rajan

# Teknisten ongelmien koodit
TRADE_RETCODE_ERROR = 10011             # Pyynnön käsittelyvirhe
TRADE_RETCODE_TIMEOUT = 10012           # Pyyntö peruutettu aikakatkaisun vuoksi
TRADE_RETCODE_NO_QUOTES = 10021         # Ei noteerauksia pyynnön käsittelemiseksi
TRADE_RETCODE_TOO_MANY_REQUESTS = 10024 # Liian tiheät pyynnöt
TRADE_RETCODE_LOCKED = 10028            # Pyyntö lukittu käsittelyä varten
TRADE_RETCODE_FROZEN = 10029            # Toimeksianto tai positio jäädytetty
TRADE_RETCODE_NO_CONNECTION = 10031     # Ei yhteyttä kaupankäyntipalvelimeen

# Taaksepäin yhteensopivuuden aliakset
TRADE_RETCODE_PRICE_OFF = TRADE_RETCODE_NO_QUOTES
TRADE_RETCODE_CONNECTION = TRADE_RETCODE_NO_CONNECTION

# Tilanhallintakoodit
TRADE_RETCODE_ORDER_CHANGED = 10023     # Toimeksiannon tila muuttui pyynnön aikana
TRADE_RETCODE_NO_CHANGES = 10025        # Ei muutoksia pyynnössä
TRADE_RETCODE_POSITION_CLOSED = 10036   # Annetulla ID:llä varustettu positio jo suljettu
TRADE_RETCODE_CLOSE_ORDER_EXIST = 10039 # Positiolle on jo olemassa sulkemistoimeksianto
TRADE_RETCODE_REJECT_CANCEL = 10041     # Odottavan toimeksiannon aktivointi hylätty ja peruutettu
```


## Tuntematon kauppatulos (kuljetusvirhe)

Kauppakutsu — `order_send`, `order_modify`, `order_close` — voi epäonnistua **kuljetustasolla** (gRPC `UNAVAILABLE`, `DEADLINE_EXCEEDED`, `UNKNOWN` tai `INTERNAL`) **sen jälkeen, kun pyyntö on mahdollisesti jo saavuttanut terminaalin**. Sen uudelleenlähettäminen voisi asettaa **kaksoiskaupan**, joten SDK **ei** yritä sitä automaattisesti uudelleen — se nostaa sen sijaan `TradeOutcomeUnknownError`-virheen. Muut kuin kauppakutsut (vain luku) yritetään/yhdistetään edelleen uudelleen läpinäkyvästi.

`TradeOutcomeUnknownError` on samanaikaisesti `ApiError` (sen `error_code` on `"TRADE_OUTCOME_UNKNOWN"`) ja `grpc.aio.AioRpcError`, jonka `code()` / `details()` kantavat alkuperäisen kuljetustilan, joten sekä `except ApiError` että `except grpc.RpcError` nappaavat sen. Sen `operation`-attribuutti nimeää epäonnistuneen kutsun.

**Älä lähetä sokeasti uudelleen.** Toimeksianto on voinut toteutua tai olla toteutumatta. Täsmäytä ensin todellista tilaa vasten (`order_history`, `opened_orders`) ja lähetä uudelleen vain, jos varmistat, että kauppa ei mennyt läpi.

```python
from MetaRpcMT5 import TradeOutcomeUnknownError

try:
    result = await account.order_send(request)
except TradeOutcomeUnknownError as e:
    # Kuljetus epäonnistui SEN JÄLKEEN, kun pyyntö on voinut saavuttaa terminaalin - ÄLÄ lähetä uudelleen.
    # Täsmäytä order_history / opened_orders -tietoihin ennen uudelleenyritystä.
    print(f"Tuntematon tulos operaatiolle {e.operation}: {e.code()} {e.details()}")
```

# PyMT5-sanasto

> Projektikohtaiset termit ja käsitteet. Tämä sanasto kattaa PyMT5:n arkkitehtuurin, komponentit ja kaupankäynnin automaation terminologian, jota käytetään koko koodikannassa.

---

## 🏗️ Arkkitehtuuritermit

### Kolmikerroksinen arkkitehtuuri

PyMT5:n keskeinen suunnittelumalli kolmella abstraktiotasolla:

- **Kerros 1 (MT5Account):** Matalan tason gRPC-kommunikaatio MT5-terminaalin kanssa
- **Kerros 2 (MT5Service):** Wrapper-metodit dataclasseilla ja Python-tyypeillä
- **Kerros 3 (MT5Sugar):** Korkean tason mukavuusmetodit valmiilla malleilla

---

### MT5Account

**🔹 Kerros 1 - Matalan tason API**

Peruskerros, joka tarjoaa suoran pääsyn MT5-terminaaliin gRPC-protokollan kautta.

**Keskeiset ominaisuudet:**

- Raa'at gRPC-kutsut MT5-terminaaliin
- Sisäänrakennettu yhteyden vikasietoisuus automaattisella uudelleenyhdistämisellä
- Toimii protobuf-Request/Response-objektien kanssa
- Täysi hallinta, maksimaalinen monimutkaisuus
- **43 asynkronista metodia**, jotka kattavat kaikki MT5-operaatiot
- Palauttaa protobuf-Data-objekteja
- Automaattinen uudelleenyhdistäminen eksponentiaalisella viiveellä
- Istunnonhallinta UUID-seurannalla

**Milloin käyttää:** Edistyneet käyttäjät, jotka tarvitsevat hienojakoista hallintaa, mukautettuja integraatioita, omien wrappereiden rakentamista.

**Sijainti:** `package/MetaRpcMT5/mt5_account.py` (~1900 riviä) — luokka, jonka `MetaRpcMT5` vie

**Dokumentaatio:** [MT5Account.Master.Overview.md](../MT5Account/MT5Account.Master.Overview.md)


---

### MT5Service
**🔸 Kerros 2 - Wrapper-API**

Keskikerros, joka tarjoaa yksinkertaistetut metodien signatuurit ilman proton monimutkaisuutta.

**Keskeiset ominaisuudet:**

- Palauttaa puhtaita Python-tyyppejä (float, int, str, datetime)
- Purkaa automaattisesti protobuf-.data-wrapperit
- Muuntaa Timestampin datetime-objekteiksi
- Tyyppimuunnos (protosta Python-primitiiveiksi/dataclasseiksi)
- Yksinkertaistetut metodinimet
- Ei automaattista normalisointia (hallitset tarkkuuden itse)
- **37 metodia** yleisiin tilanteisiin
- Ensisijainen tarkoitus: Arkkitehtoninen middleware-kerros MT5Sugarille

**Arvon jakautuminen:**

- ✅ **11 KORKEAN/ERITTÄIN KORKEAN arvon metodia** - Yhdistävät useita RPC-kutsuja, monimutkaista protobuf-purkua, datetime-muunnoksia

- ⚪ **25 EI/MATALAN arvon metodia** - Suora läpivienti tai yksinkertainen yhden kentän poiminta

**Milloin käyttää:** Omien strategioiden rakentaminen, jotka tarvitsevat enemmän hallintaa kuin Sugar mutta vähemmän monimutkaisuutta kuin MT5Account.

**Sijainti:** `src/pymt5/mt5_service.py` (1200+ riviä)

**Dokumentaatio:** [MT5Service.Overview.md](../MT5Service/MT5Service.Overview.md)


---

### MT5Sugar
**🔺 Kerros 3 - Mukavuus-API**

Korkean tason API yleisiin kaupankäyntioperaatioihin.

**Keskeiset ominaisuudet:**

- Propertyt välittömään käyttöön (`await sugar.balance`)
- Context manager -tuki (`async with MT5Sugar(service) as sugar`)
- Enumit maagisten numeroiden sijaan (`Period.TODAY`, `OrderType.BUY`)
- Yhtenäiset metodit älykkäillä oletusarvoilla
- Yhden rivin operaatiot
- Type hintit kaikkialla
- Yksinkertaisin API, käsittelee reunatapaukset
- **Paras aloituspiste** 95 %:iin käyttötapauksista
- **62 metodia + 7 propertya = 69 yhteensä**

**Keskeiset toiminnot:**

- `buy_market(symbol, volume)` - yksi rivi position avaamiseen
- `calculate_position_size(symbol, risk_percent, sl_pips)` - automaattinen volyymin laskenta riskin mukaan
- `buy_market_with_pips(symbol, volume, sl_pips, tp_pips)` - avaa SL/TP:llä pipeinä
- `get_balance()`, `get_equity()` - asynkroniset metodit tilin tiedoille
- `close_all_positions()` - hätäpoistuminen

**Milloin käyttää:** Nopea kehitys, prototyyppaus, yksinkertaiset strategiat, pikaskriptit.

**Sijainti:** `src/pymt5/mt5_sugar.py` (2100+ riviä)

**Dokumentaatio:** [MT5Sugar-yleiskatsaus](../MT5Sugar/MT5Sugar.Master.Overview.md)


---

## 🧩 Python-kohtaiset käsitteet

### Async/await-malli
Pythonin sisäänrakennettu asynkroninen ohjelmointimalli.

**Kaikki PyMT5:n metodit ovat asynkronisia:**
```python
import asyncio
from MetaRpcMT5 import MT5Account
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # Luo ja yhdistä
    account = MT5Account(user=591129415, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="FxPro-MT5 Demo", base_chart_symbol="EURUSD")

    # Täytyy käyttää 'await'-avainsanaa kaikissa asynkronisissa operaatioissa
    balance = await account.account_info_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )
    positions = await account.positions_total()

    await account.disconnect()

# Suorita asynkroninen funktio
asyncio.run(main())
```

**Miksi asynkroninen?**

- Estämätön I/O gRPC-kutsuille
- Parempi suorituskyky useille operaatioille
- Pystyy käsittelemään suoratoistodataa tehokkaasti
- Standardi Python-malli verkko-operaatioille

**Dokumentaatio:** [Python asyncio](https://docs.python.org/3/library/asyncio.html)

---

### Dataclasses
Pythonin strukturoidut datasäiliöt.

**MT5Service käyttää dataclasseja selkeisiin tietorakenteisiin:**
```python
from dataclasses import dataclass
from datetime import datetime

@dataclass
class AccountSummary:
    login: int                                      # Tilin login-numero
    balance: float                                  # Tilin saldo
    equity: float                                   # Equity (saldo + kelluva P&L)
    user_name: str                                  # Asiakkaan nimi
    leverage: int                                   # Tilin vipuvaikutus (esim. 100)
    trade_mode: Any                                 # Kauppatila (demo/real/contest)
    company_name: str                               # Brokerin yrityksen nimi
    currency: str                                   # Talletusvaluutta
    server_time: Optional[datetime]                 # Palvelimen aika
    utc_timezone_shift_minutes: int                 # UTC-aikavyöhykkeen siirtymä
    credit: float                                   # Luottolimiitti
    margin: float                                   # Käytetty marginaali
    free_margin: float                              # Vapaa marginaali
    margin_level: float                             # Marginaalitaso %
    profit: float                                   # Kelluva P&L

# Käyttö
summary = await service.get_account_summary()
print(f"Saldo: {summary.balance}")  # Selkeä attribuuttipääsy
print(f"Aika: {summary.server_time}")  # Jo datetime-objekti
```

**Hyödyt:**

- Type hintit IDE:n automaattitäydennykseen
- Selkeä attribuuttipääsy (ei dict-avaimia)
- Automaattinen __repr__ ja __eq__
- Muuttumaton frozen=True:lla

---

### Asynkroniset generaattorit
Pythonin tapa suoratoistaa dataa asynkronisesti.

**Suoratoistometodit palauttavat asynkronisia generaattoreita:**
```python
# Suoratoisto palauttaa asynkronisen generaattorin
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    tick = tick_data.symbol_tick
    print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    print(f"Aika: {tick.time}")

    # Voi keskeyttää milloin tahansa
    if some_condition:
        break

# Automaattinen siivous, kun silmukka päättyy
```

**Kriittiset säännöt:**

- Käytä `async for` datan kuluttamiseen
- Generaattori pysähtyy automaattisesti, kun keskeytät
- Manuaalista siivousta ei tarvita
- Voi käyttää `async with` rajatun suoratoiston toteuttamiseen

**Esimerkki aikakatkaisulla:**
```python
import asyncio

try:
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        await asyncio.wait_for(process_tick(tick), timeout=5.0)
except asyncio.TimeoutError:
    print("Käsittelyn aikakatkaisu")
```

---

### ➕ Propertyt
Pythonin lasketut attribuutit, jotka näyttävät yksinkertaisilta kentiltä.

**MT5Sugar käyttää propertyja välittömään käyttöön:**

```python
# Propertyt - sulkeita ei tarvita!
balance = await sugar.balance       # Ei sugar.get_balance()
equity = await sugar.equity         # Ei sugar.get_equity()
margin = await sugar.margin         # Ei sugar.get_margin()
free_margin = await sugar.free_margin
margin_level = await sugar.margin_level
profit = await sugar.profit

# Kaikki ovat asynkronisia propertyja
@property
async def balance(self) -> float:
    return await self.get_balance()
```

**Hyödyt:**

- Selkeämpi syntaksi
- Näyttää attribuuttipääsyltä
- Silti asynkroninen konepellin alla
- Parempi pikaskripteille

---

### Context managerit
Pythonin malli automaattiseen resurssien siivoukseen.

**MT5Sugar tukee async with -rakennetta:**
```python
# Luo koko pino
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="FxPro-MT5 Demo",
    base_chart_symbol="EURUSD"
)

service = MT5Service(account)

# Käytä sugaria context managerilla
async with MT5Sugar(service) as sugar:
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

# Siivoa, kun valmis
await account.disconnect()
```

**Miksi context managerit?**

- Selkeämpi koodirakenne
- Standardi Python-malli
- Rajattu resurssien käyttö

**Tärkeää: Manuaalinen siivous vaaditaan**

Kutsu `await account.disconnect()`, kun olet valmis. Se sulkee pysyvän gRPC-yhteyden (`account.channel`) ja vapauttaa resurssit:

- Sulkee pysyvän gRPC-yhteyden
- Vapauttaa verkkoresurssit
- Estää yhteysvuodot
- Välttää DEADLINE_EXCEEDED-virheet lopetuksessa

Ilman `disconnect()`-kutsua yhteys pysyy auki ja voi aiheuttaa resurssivuotoja tai virheitä ohjelman sammutuksessa.

**Suositeltu malli kunnollisella siivouksella:**

```python
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )

    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Tee työ tässä
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

finally:
    await account.disconnect()  # Siivoa aina
```

---

## 📦 Tekniset käsitteet

### Automaattinen normalisointi
Kaupankäyntiparametrien automaattinen mukauttaminen brokerin vaatimuksiin.

**Mitä normalisoidaan:**

- **Volyymit:** Pyöristetään brokerin volyymiaskeleeseen (esim. 0.01 lottia)
- **Hinnat:** Pyöristetään symbolin tick size -arvoon/numeroihin (esim. 5 desimaalia EURUSD:lle)
- **Stop Loss / Take Profit:** Mukautetaan symbolin tarkkuuteen

**Missä:** MT5-terminaali itse hoitaa normalisoinnin (sekä MT5Service että MT5Sugar hyötyvät)

**Esimerkki:**
```python
# Annat: volume=0.0234
# Terminaali normalisoi arvoon: volume=0.02 (jos brokerin askel on 0.01)
ticket = await sugar.buy_market("EURUSD", 0.0234)
```

**Manuaalinen normalisointi tarvittaessa:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# Hae volyymiaskel
volume_step = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP
)

# Pyöristä askeleeseen
volume = 0.0234
normalized_volume = round(volume / volume_step) * volume_step
# Tulos: 0.02

# Hae symbolin numerot hinnan normalisointia varten
digits = await service.get_symbol_integer(
    "EURUSD",
    market_info_pb2.SymbolInfoIntegerProperty.SYMBOL_DIGITS
)

# Pyöristä hinta numeroihin
price = 1.09876543
normalized_price = round(price, digits)
# Tulos: 1.09877 (5-numeroiselle brokerille)
```

---

### Riskiperusteinen volyymin laskenta

Laske position koko dollaririskin perusteella kiinteän lottikoon sijaan.

**Kaava:** `volume = risk_amount / (stop_loss_pips * pip_value)`

**Parametrit:**

- `risk_amount` - Dollarimäärä, jonka olet valmis riskeeraamaan (esim. $50)
- `stop_loss_pips` - Etäisyys SL:ään pipeinä (esim. 20 pips)
- Tulos: Lottikoko, joka riskeeraa tasan $50, jos SL osuu

**Metodit (MT5Sugar):**

```python
# Laske volyymi annetulle riskille
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
# 2 % riski 50 pipin SL:llä

# Osta riskiperusteisella laskennalla
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

**Käyttötapaus:** Johdonmukainen riskienhallinta kaikissa kaupoissa.

---

### Points vs pips
**Point:** Symbolin pienin hintaliike (1 tick).

**Pip:** Perinteinen forex-yksikkö (0.0001 useimmille pareille).

**Suhde:**

- **5-numeroiset brokerit:** 1 pip = 10 points (EURUSD: 1.10000 → 1.10010 = 1 pip)
- **3-numeroiset brokerit:** 1 pip = 1 point (USDJPY: 110.00 → 110.01 = 1 pip)

**PyMT5:ssä:** Kaikki API:t käyttävät **points**-yksikköä johdonmukaisuuden vuoksi.

**Muunnos:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# Hae point-koko
point = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)
# point = 0.00001 5-numeroiselle brokerille

# Muunna pips pointeiksi
pips = 20
points = pips * 10  # 5-numeroisille pareille
```

**Miksi points?** Universaali kaikille instrumenteille (forex, metallit, indeksit, krypto).

---

### Pip-pohjaiset metodit
Mukavuusmetodit, jotka toimivat pipeillä pointsien sijaan forex-treidaajille.

**Metodit (MT5Sugar):**

```python
# Markkinatoimeksiannot SL/TP:llä pipeinä
ticket = await sugar.buy_market_with_sltp("EURUSD", 0.01, sl_pips=20, tp_pips=30)
# Tai käytä aliasta:
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

ticket = await sugar.sell_market_with_sltp("GBPUSD", 0.01, sl_pips=20, tp_pips=30)
# Tai käytä aliasta:
ticket = await sugar.sell_market_with_pips("GBPUSD", 0.01, sl_pips=20, tp_pips=30)

# Odottavat toimeksiannot SL/TP:llä pipeinä (vaatii absoluuttisen hinnan)
current_ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=current_ask - 0.0020, sl_pips=15, tp_pips=30)

current_bid = await sugar.get_bid("EURUSD")
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=current_bid + 0.0020, sl_pips=15, tp_pips=30)
```

**Hyödyt:**

- SL/TP määritetään pipeinä (tuttua forex-treidaajille)
- Automaattinen muunnos hinnoiksi
- Vähemmän virheitä kuin manuaalisissa laskuissa

---

### Trailing Stop

Dynaaminen Stop Loss, joka seuraa hintaa voiton suuntaan.

**Miten se toimii:**

1. Positio avautuu alkuperäisellä SL:llä
2. Kun voitto saavuttaa kynnyksen (esim. +40 pips)
3. SL siirtyy breakeveniin tai parempaan
4. SL jatkaa hinnan seuraamista kiinteällä etäisyydellä
5. Lukitsee voiton hinnan liikkuessa suotuisasti

**Toteutusesimerkki:**

```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def trailing_stop_logic(sugar, ticket, symbol):
    # Hae positio voiton tarkistamiseksi
    position = await sugar.get_position_by_ticket(ticket)
    if not position:
        return

    current_profit = position.profit
    trailing_threshold = 40.0  # dollaria
    trailing_distance_pips = 20  # 20 pips

    point = await sugar.service.get_symbol_double(
        symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT
    )
    trailing_distance = trailing_distance_pips * 10 * point  # 5-numeroiselle

    if current_profit >= trailing_threshold:
        current_price = await sugar.get_bid(symbol)
        new_sl = current_price - trailing_distance

        # Siirrä SL vain ylöspäin (BUY-positiolle)
        if new_sl > position.sl:
            await sugar.modify_position_sltp(ticket, sl=new_sl, tp=position.tp)
```

**Käyttötapaus:** Voiton lukitseminen trendaavilla markkinoilla.

---

### Hedging
Vastakkaisen position avaaminen nykyisen voitto-/tappiotason lukitsemiseksi.

**Miten se toimii:**

1. Pääpositio auki (esim. BUY EURUSD 0.1 lottia)
2. Hinta liikkuu sinua vastaan (-50 pips)
3. Hedge laukeaa: SELL EURUSD 0.1 lottia
4. Nettopositio = 0 (tappio lukittu -50 pipsiin)

**Tarkoitus:**

- Lukitse tappiot sen sijaan, että sulkisit stop-lossilla
- Suojaa positio volatiliteetin/uutisten aikana
- Odota parempaa tilaisuutta poistua

**Toteutus:**
```python
# Pääpositio
buy_ticket = await sugar.buy_market("EURUSD", 0.1)

# ... hinta liikkuu sinua vastaan ...

# Hedge
sell_ticket = await sugar.sell_market("EURUSD", 0.1)
# Nettopositio = 0, tappio lukittu
```

**VAROITUS:** Kaikki brokerit/säännökset eivät salli hedgingiä. Yhdysvaltalaiset brokerit eivät tyypillisesti tue hedgingiä.

---

### Odottava toimeksianto
Toimeksianto, joka toteutuu automaattisesti, kun hinta saavuttaa määritetyn tason.

**Tyypit:**

- **BUY LIMIT:** Osta hinnalla, joka on nykyisen ALApuolella (odota pullbackia, sitten ylös)
- **SELL LIMIT:** Myy hinnalla, joka on nykyisen YLÄpuolella (odota ralli, sitten alas)
- **BUY STOP:** Osta hinnalla, joka on nykyisen YLÄpuolella (ylöspäinen breakout)
- **SELL STOP:** Myy hinnalla, joka on nykyisen ALApuolella (alaspäinen breakout)

**Metodit (MT5Sugar):**

```python
# Buy limit ilman SL/TP:tä
ticket = await sugar.buy_limit("EURUSD", 0.01, price=1.09950)

# Buy limit SL/TP:llä
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.09950, sl=1.09900, tp=1.10050)

# Sell stop ilman SL/TP:tä
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)

# Sell stop SL/TP:llä (ei omaa metodia, käytä sell_stop + modify)
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)
await sugar.modify_position_sltp(ticket, sl=1.10000, tp=1.09900)
```

---

## 🔌 gRPC- ja protokollatermit

### gRPC

Suorituskykyinen RPC (Remote Procedure Call) -framework, joka käyttää HTTP/2:ta.

**PyMT5:ssä:**

- MT5Account-kerros lähettää gRPC-pyyntöjä MT5-terminaaliin
- Terminaali ajaa gRPC-palvelinta (konfiguroitu gatewayn kautta)
- Request/Response-malli kaikille operaatioille
- Async/await estämättömille kutsuille

**Yhteyden muodostus:**
```python
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="FxPro-MT5 Demo",
    base_chart_symbol="EURUSD"
)
```

**Dokumentaatio:** [gRPC Python](https://grpc.io/docs/languages/python/)

---

### Protobuf

Protocol Buffers - Googlen kieliriippumaton datan serialisointiformaatti.

**PyMT5:ssä:**

- Kaikki MT5Account-metodit käyttävät protobuf-Request/Responsea
- Generoitu .proto-tiedostoista
- Tehokas binääriserialisointi
- Tyyppiturvalliset viestirakenteet

**Esimerkki:**

```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# MT5Account-taso - purkaa protobuf-vastauksen jo sisäisesti
balance = await account.account_info_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# Palauttaa: float (esim. 10000.0)
# HUOM: Metodi poimii sisäisesti res.data.requested_value ennen palautusta

# MT5Service-taso - sama tulos, vain eri metodinimi
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# Palauttaa: float (esim. 10000.0)
```

**Sekä MT5Account että MT5Service palauttavat puhtaita Python-tyyppejä (float, int, str), eivät protobuf-objekteja.**

---

### ℹ️ Paluukoodit

Protobuf-paluukoodit, jotka ilmaisevat operaation onnistumisen/epäonnistumisen.

**Yleiset koodit:**

- **10009** = Onnistuminen (TRADE_RETCODE_DONE)
- **10008** = Odottava toimeksianto asetettu (TRADE_RETCODE_PLACED)
- **10004** = Requote
- **10006** = Pyyntö hylätty
- **10013** = Virheellinen pyyntö
- **10014** = Virheellinen volyymi
- **10015** = Virheellinen hinta
- **10016** = Virheelliset stopit
- **10018** = Markkina suljettu
- **10019** = Ei tarpeeksi rahaa
- **10031** = Ei yhteyttä kaupankäyntipalvelimeen

**Tarkista aina returned_code kaupankäyntioperaatioissa.**

**Esimerkki:**

```python
result = await account.order_send(request)

if result.returned_code == 10009:  # TRADE_RETCODE_DONE
    print(f"Kauppa onnistui! Ticket: {result.order}")
elif result.returned_code == 10019:
    print("Ei tarpeeksi rahaa")
else:
    print(f"Kauppa epäonnistui: koodi {result.returned_code}")
```

**Dokumentaatio:** [Paluukoodien referenssi](RETURN_CODES_REFERENCE.md)

---

### 📡 Suoratoistomalli
Reaaliaikaiset datavirrat asynkronisia generaattoreita käyttäen.

**Suoratoistometodit:**
```python
# Suoratoista tick-dataa
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    if tick_data.symbol_tick:
        tick = tick_data.symbol_tick
        print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    if should_stop:
        break  # Automaattinen siivous

# Suoratoista kauppatapahtumia
async for trade_data in account.on_trade():
    print(f"Tyyppi: {trade_data.type}")
    if trade_data.event_data:
        print(f"Uudet toimeksiannot: {len(trade_data.event_data.new_orders)}")

# Suoratoista position voittoa (pollaa 500 ms välein)
async for profit_data in account.on_position_profit(interval_ms=500):
    for pos in profit_data.updated_positions:
        print(f"Ticket {pos.ticket}: ${pos.profit}")
```

**Kriittiset säännöt:**

- Käytä `async for` virran kuluttamiseen
- Keskeytä virran pysäyttämiseksi (automaattinen siivous)
- Manuaalista siivousta ei tarvita
- Voi käyttää asyncio.timeoutia aikarajoihin (Python 3.11+)

**Aikakatkaisun kanssa:**
```python
import asyncio

# Python 3.11+
async with asyncio.timeout(60):  # enintään 60 sekuntia
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        process(tick)

# Python 3.10 ja vanhemmat - käytä sen sijaan asyncio.wait_foria
try:
    await asyncio.wait_for(stream_processing(), timeout=60)
except asyncio.TimeoutError:
    pass
```

**Dokumentaatio:** [gRPC-suoratoiston hallinta](GRPC_STREAM_MANAGEMENT.md)

---

## 🏛️ Kaupankäyntitermit

### Kaupankäynnin perustermit

Kaupankäynnin peruskäsitteet, jotka jokaisen treidaajan on ymmärrettävä ennen MT5:n kanssa työskentelyä.

| Termi | Kuvaus | Esimerkki / Lisätiedot |
|------|-------------|-------------------|
| **Bid** | Hinta, jolla broker **ostaa** sinulta (sinä **myyt** Bidillä) | EURUSD Bid: 1.10000 |
| **Ask** | Hinta, jolla broker **myy** sinulle (sinä **ostat** Askilla) | EURUSD Ask: 1.10002 |
| **Spread** | Askin ja Bidin välinen erotus (brokerin komissio) | Ask 1.10002 - Bid 1.10000 = 2 pips spread |
| **Pitkä / Buy** | BUY-position avaaminen (voittoa hinnan noustessa) | Buy EURUSD hintaan 1.10000, sulje 1.10050 = +50 pips voittoa |
| **Lyhyt / Sell** | SELL-position avaaminen (voittoa hinnan laskiessa) | Sell EURUSD hintaan 1.10000, sulje 1.09950 = +50 pips voittoa |
| **Position** | Avoin kauppa (BUY tai SELL), joka voi tuottaa voittoa tai tappiota | BUY 0.1 lottia EURUSD hintaan 1.10000 (tällä hetkellä voitolla +$50) |
| **Order** | Komento position avaamiseen | Markkinatoimeksianto (välitön), odottava toimeksianto (tietyllä hinnalla) |
| **Markkinatoimeksianto** | Toimeksianto, joka toteutuu välittömästi nykyhinnalla | BUY EURUSD nykyisellä Ask-hinnalla |
| **Odottava toimeksianto** | Toimeksianto, joka laukeaa automaattisesti, kun hinta saavuttaa tason | BUY LIMIT hintaan 1.09950 (kun hinta laskee kyseiselle tasolle) |
| **Lot / Volyymi** | Position koko (1 lot = 100,000 perusvaluutan yksikköä) | 0.01 lottia = 1,000 yksikköä (mikrolotti) |
| **Stop Loss (SL)** | Hintataso automaattiseen tappiota rajoittavaan poistumiseen | SL arvossa 1.09950 rajoittaa tappion 50 pipsiin |
| **Take Profit (TP)** | Hintataso automaattiseen voiton kotiuttavaan poistumiseen | TP arvossa 1.10050 lukitsee 50 pipsin voiton |
| **Pip** | Hintaliikkeen standardiyksikkö (0.0001 useimmille forex) | EURUSD: 1.10000 → 1.10001 = 1 pip |
| **Point** | Pienin hintaliike (1 tick) | 5-numeroiselle brokerille: 1 pip = 10 points |
| **Vipuvaikutus** | Brokerilta lainattu pääoma (esim. 1:100) | 1:100-vivulla hallitset $100,000 $1,000 marginaalilla |
| **Marginaali** | Vakuudeksi lukitut varat avoimille positioille | Avaa 1 lot EURUSD 1:100-vivulla = $1,000 marginaali |
| **Vapaa marginaali** | Käytettävissä olevat varat uusien positioiden avaamiseen | Saldo $10,000 - Marginaali $1,000 = Vapaa marginaali $9,000 |
| **Saldo** | Tilin varat ottamatta huomioon avoimia positioita | Alkutalletus + suljettujen kauppojen voitto/tappio |
| **Equity** | Tilin nykyinen arvo (Saldo +/- kelluva voitto/tappio) | Saldo $10,000 + Kelluva voitto $500 = Equity $10,500 |
| **Kelluva P/L** | Avoimien positioiden realisoitumaton voitto/tappio | Positio tällä hetkellä +$50 voitolla (ei vielä suljettu) |
| **Marginaalitaso** | Equityn suhde marginaaliin (%) | Equity $10,500 / Marginaali $1,000 = 1050% |
| **Margin Call** | Varoitus, kun marginaalitaso laskee kynnyksen alle | Broker varoittaa 100% marginaalitasolla |
| **Stop Out** | Positioiden pakkosulkeminen, kun marginaalitaso kriittisen matala | Broker sulkee positiot 50% marginaalitasolla |
| **Drawdown** | Lasku saldon/equityn huipusta | Huippu $11,000 → nykyinen $10,000 = $1,000 drawdown (9.09%) |
| **Slippage** | Odotetun ja toteutuneen hinnan välinen erotus | Pyydetty 1.10000, toteutui 1.10003 = 3 pips slippage |

**Kriittistä API:n käytölle:**

```python
# Hae hinnat
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")

# Hae tilin tila
balance = await sugar.balance
equity = await sugar.equity
margin = await sugar.margin
free_margin = await sugar.free_margin

# Avaa positiot
buy_ticket = await sugar.buy_market("EURUSD", 0.01)
sell_ticket = await sugar.sell_market("EURUSD", 0.01)

# Sulje positiot
await sugar.close_position(buy_ticket)

# Muokkaa SL/TP
await sugar.modify_position_sltp(buy_ticket, sl=1.09950, tp=1.10050)
```

---

### Riskimäärä
Dollarimäärä, jonka olet valmis riskeeraamaan, jos Stop Loss osuu.

**Esimerkki:** $50 riski per kauppa tarkoittaa, että jos SL osuu, menetät tasan $50.

**Käytetään:**

```python
# Laske volyymi 2 %:n riskille 50 pipin SL:llä
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)

# Avaa riskiperusteisella laskennalla
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market("EURUSD", lot_size, sl_pips=50, tp_pips=100)
# Riskeeraa tasan 2 % saldosta
```

---

### Breakeven
Stop Lossin siirtäminen aloitushintaan riskin poistamiseksi.

**Esimerkki:**

- Aloitus: BUY hintaan 1.10000
- Hinta nousee arvoon 1.10050 (+50 pips voittoa)
- Siirrä SL arvosta 1.09950 arvoon 1.10000 (breakeven)
- Nyt riskitön: pahimmassa tapauksessa = breakeven

**Toteutus:**
```python
position = await sugar.get_position_by_ticket(ticket)
entry_price = position.price_open
breakeven_threshold = 40.0  # pips

current_profit = position.profit
if current_profit >= breakeven_threshold:
    await sugar.modify_position_sltp(ticket, sl=entry_price, tp=position.tp)
```

---

### Grid Trading
Strategia, joka asettaa useita odottavia toimeksiantoja tasaisin välein nykyhinnan ylä- ja alapuolelle.

**Miten se toimii:**

1. Aseta Buy Limit -toimeksiantoja nykyhinnan alapuolelle (esim. 20 pipin välein)
2. Aseta Sell Limit -toimeksiantoja nykyhinnan yläpuolelle (esim. 20 pipin välein)
3. Hinnan heilahdellessa toimeksiannot laukeavat ja sulkeutuvat TP:ssä
4. Toimii parhaiten sivuttain liikkuvilla markkinoilla

**Esimerkki:**
```
Hinta: 1.10000
Buy Limitit:  1.09980 (-20 pips), 1.09960 (-40 pips), 1.09940 (-60 pips)
Sell Limitit: 1.10020 (+20 pips), 1.10040 (+40 pips), 1.10060 (+60 pips)
```

**Toteutus:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

grid_step_pips = 20
levels = 5

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

for i in range(1, levels + 1):
    offset = i * grid_step_pips * 10 * point  # Muunna pips pointeiksi

    # Buy Limit Askin alapuolelle
    buy_price = ask - offset
    await sugar.buy_limit("EURUSD", 0.01, price=buy_price, sl=buy_price - 15*10*point, tp=buy_price + 30*10*point)

    # Sell Limit Bidin yläpuolelle
    sell_price = bid + offset
    await sugar.sell_limit("EURUSD", 0.01, price=sell_price, sl=sell_price + 15*10*point, tp=sell_price - 30*10*point)
```

**VAROITUS:** Korkea volatiliteetti voi laukaista monia toimeksiantoja ja kasvattaa altistusta.

---

### Scalping
Nopea kaupankäyntistrategia pienillä voitoilla (5-25 pips) ja tiukoilla stopeilla (10-20 pips).

**Ominaisuudet:**

- Erittäin lyhyet pitoajat (sekunteja-minuutteja)
- Korkea voittoprosentti, pieni voitto per kauppa
- Risk:Reward tyypillisesti 1:1–1:2
- Vaatii matalat spreadit

**Toteutus:**
```python
# Skalppaa 10 pipin SL:llä, 15 pipin TP:llä
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=10, tp_pips=15)
```

---

### Uutiskaupankäynti
Toimeksiantojen asettaminen hinnan molemmille puolille ennen suuria uutistapahtumia.

**Miten se toimii:**

1. Ennen uutisia: Aseta Buy Stop yläpuolelle + Sell Stop alapuolelle
2. Uutiset julkaistaan: Hinta murtautuu yhteen suuntaan
3. Yksi toimeksianto laukeaa, peruuta toinen
4. Hyödynnä volatiliteettipiikki

**Esimerkki:**
```
Nykyhinta: 1.10000
Buy Stop:  1.10030 (+30 pips)
Sell Stop: 1.09970 (-30 pips)
Uutiset -> Hinta piikittää arvoon 1.10050 -> Buy Stop laukeaa -> Peruuta Sell Stop
```

**Toteutus:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

offset = 30 * 10 * point  # 30 pips

buy_ticket = await sugar.buy_stop("EURUSD", 0.01, price=ask + offset)
sell_ticket = await sugar.sell_stop("EURUSD", 0.01, price=bid - offset)

# ... odota uutisia ...

# HUOM: MT5Sugarilla ei ole delete_order-metodia
# Peruuttaaksesi odottavat toimeksiannot käytä MT5Service- tai MT5Account-tason metodeja
```

**VAROITUS:** Slippage uutisten aikana voi laukaista molemmat toimeksiannot.

---

### Volyymirajat
Brokerin rajoitukset position koolle.

**Hae näin:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

min_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
max_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
step_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)
```

**Käytetään:** Volyymin validointiin.

**Validointi:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def validate_volume(service, symbol, volume):
    min_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
    max_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
    step_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)

    if volume < min_vol:
        volume = min_vol
    if volume > max_vol:
        volume = max_vol

    # Pyöristä askeleeseen
    volume = round(volume / step_vol) * step_vol
    return volume
```

---

## 🔑 Konfiguraatiotermit

### settings.json

Esimerkit lukevat konfiguraationsa tiedostosta **`examples/0_common/settings.json`** — tavallinen JSON, jonka `load_settings()` lataa tiedostossa `examples/0_common/demo_helpers.py`. Tässä projektissa ei ole `.env`-/ympäristömuuttujakerrosta.

**Kentät:**
```json
{
  "user": 591129415,
  "password": "YourPassword",
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "FxPro-MT5 Demo",
  "test_symbol": "EURUSD",
  "api_key": "TRIAL",
  "host": "mt5.mrpc.pro",
  "port": 443,
  "test_volume": 0.01
}
```

- **Pakolliset** (`load_settings()` validoi): `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`.
- **Valinnainen:** `api_key` — turvautuu `MRPC_API_KEY`-ympäristömuuttujaan, sitten arvoon `"TRIAL"`.
- `host`, `port` ja `test_volume` säilytetään viitteeksi, mutta `load_settings()` / `create_and_connect_mt5()` **ei** lue niitä.

`grpc_server` on MetaRPC-gatewayn osoite; `mt_cluster` on MT5-palvelimen nimi, joka välitetään `connect_by_server_name()`-kutsulle.

**Käyttö:**
```python
from demo_helpers import load_settings, create_and_connect_mt5

config = load_settings()                        # lukee settings.json-tiedoston
account = await create_and_connect_mt5(config)  # rakentaa MT5Accountin, sitten connect_by_server_name(server_name=config["mt_cluster"])
```

**VAROITUS:** `settings.json` sisältää oikeat tunnistetiedot — pidä se poissa gitistä (lisää se `.gitignore`-tiedostoon).

---

## Komponenttien väliset termit

### Eräoperaatiot
Toiminnon suorittaminen useille positioille/toimeksiannoille kerralla.

**Metodit (MT5Sugar):**
```python
# Sulje kaikki positiot
count = await sugar.close_all_positions()          # Kaikki positiot
count = await sugar.close_all_positions("EURUSD")  # Vain symbolin mukaan
```

**Huom:** Odottavien toimeksiantojen poistamiseen käytä MT5Service- tai MT5Account-tason metodeja.

**Käyttötapaus:** Hätäpoistumiset, istunnon lopun siivous, strategian nollaukset.

---

### 📝 Historiakyselyt
Menneiden toimeksiantojen ja positioiden haku analyysiä varten.

**Metodit (MT5Account):**
```python
from datetime import datetime, timedelta
from MetaRpcMT5 import mt5_term_api_account_helper_pb2 as account_helper_pb2

# Hae toimeksiantohistoria
end_date = datetime.now()
start_date = end_date - timedelta(days=30)

history = await account.order_history(
    from_dt=start_date,
    to_dt=end_date,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_OPEN_TIME_ASC,
    page_number=0,
    items_per_page=100
)

# Hae positiohistoria
positions = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=start_date,
    open_to=end_date,
    page=0,
    size=100
)
```

**Käyttötapaus:** Suorituskyvyn analysointi, kauppalokit, strategian validointi.

---

### Opetusprojekti

PyMT5:n esimerkit ja apufunktiot ovat opetusmateriaaleja ja API-esittelyjä, EIVÄT tuotantokaupankäyntijärjestelmiä.

**Seuraukset:**

- Tutki koodia ja malleja (KYLLÄ)
- Muokkaa tarpeisiisi (KYLLÄ)
- Testaa demotileillä (KYLLÄ)
- Käytä pohjana omien strategioiden rakentamiseen (KYLLÄ)
- Älä käytä sellaisenaan oikealla rahalla (EI)
- Älä odota tuotantotason riskienhallintaa (EI)
- Älä odota kunnollista virheenkäsittelyä kaikille reunatapauksille (EI)

**Muista:** Nämä ovat opetusesimerkkejä, eivät taistelussa testattuja tuotantojärjestelmiä.

---

## Python-kohtaiset mallit

### Poikkeusten käsittely
Pythonin virheenkäsittelymekanismi API-virheille.

**Mukautetut poikkeukset:**
```python
from MetaRpcMT5 import ConnectExceptionMT5, ApiExceptionMT5

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )
except ConnectExceptionMT5 as e:
    print(f"Yhteys epäonnistui: {e}")
except ApiExceptionMT5 as e:
    print(f"API-virhe: {e}")
```

**Kaupankäyntioperaatioiden virheet:**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Positio avattu: ticket {ticket}")
except RuntimeError as e:
    # MT5Sugar nostaa RuntimeErrorin, jos returned_code != 10009
    print(f"Kauppa epäonnistui: {e}")
except Exception as e:
    print(f"Odottamaton virhe: {e}")
```

---

### Type Hints
Pythonin valinnainen staattinen tyypitys paremman IDE-tuen vuoksi.

**Kaikki PyMT5-koodi käyttää type hintejä:**
```python
from typing import Optional, List
from datetime import datetime

async def get_balance(self) -> float:
    """Hae tilin saldo."""
    from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2
    return await self.service.get_account_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )

async def buy_market(
    self,
    symbol: str,
    volume: float,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> int:
    """Avaa BUY-positio markkinahinnalla.

    Returns:
        int: Ticket-numero
    """
    pass
```

**Hyödyt:**

- IDE:n automaattitäydennys
- Staattinen tyyppitarkistus (mypy)
- Parempi dokumentaatio
- Virheiden havaitseminen ennen ajonaikaa

---

### 🧱 Enumit
Pythonin enumeraatiotyypit nimetyille vakioille.

**PyMT5 käyttää enumeja maagisten numeroiden sijaan:**
```python
# MT5Sugar-enumit
from pymt5.mt5_sugar import OrderType, Period

# Protobuf-enumit
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# Maagisten numeroiden sijaan
order_type = OrderType.BUY  # Ei 0
period = Period.TODAY       # Ei 0

# Symbolin propertyt
bid = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_BID  # Ei 1
)

# Tilin propertyt
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # Ei 0
)
```

**Dokumentaatio:** [Enumien käyttöreferenssi](ENUMS_USAGE_REFERENCE.md)

---

## Katso myös

- **[MT5Account-yleiskatsaus](../MT5Account/MT5Account.Master.Overview.md)** - Täydellinen matalan tason API-referenssi
- **[MT5Service API -yleiskatsaus](../MT5Service/MT5Service.Overview.md)** - Keskitason wrapper-API
- **[MT5Sugar API -referenssi](../MT5Sugar/MT5Sugar.Master.Overview.md)** - Korkean tason Sugar-API
- **[gRPC-suoratoiston hallinta](GRPC_STREAM_MANAGEMENT.md)** - Opas suoratoistotilauksiin
- **[Paluukoodien referenssi](RETURN_CODES_REFERENCE.md)** - Täydellinen paluukoodien referenssi
- **[UserCode-sandbox-opas](USERCODE_SANDBOX_GUIDE.md)** - Kuinka kirjoittaa omaa koodia
- **[Ensimmäinen projektisi](Your_First_Project.md)** - Asennus- ja pika-aloitusopas
- **[Enumien käyttöreferenssi](ENUMS_USAGE_REFERENCE.md)** - Kaikki saatavilla olevat enumit
- **[Protobuf Inspector -opas](PROTOBUF_INSPECTOR_GUIDE.md)** - Tutustu protobuf-tyyppeihin

---

"Käy kauppaa turvallisesti, koodaa siististi, ja odottakoot asynkroniset funktiosi aina sulavasti."

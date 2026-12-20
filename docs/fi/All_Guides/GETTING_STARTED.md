# PyMT5:n aloitusopas

> **Nopea käyttöönotto ja yleiskatsaus** - Aloita tradingin automatisointi PyMT5:llä (Python MetaTrader 5:lle) minuuteissa.

---

## 🎯 Mikä on PyMT5?

**PyMT5** on teollisuustason, tyyppiturvallinen Python-asiakaskirjasto **MetaTrader 5** -terminaalien kanssa työskentelyyn tehokkaan **gRPC:n** kautta. Se poistaa monimutkaiset C++-DLL-wrapperit ja tarjoaa suoran, luotettavan ohjelmallisen tradingin.

Se on järjestetty **kolmeen kerrokseen**, joita voit yhdistellä vapaasti:

* **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** — raaka gRPC, protobuf sisään/ulos, täysi hallinta.
* **[MT5Service](../MT5Service/MT5Service.Overview.md)** — tyypitetyt oliot, tavalliset argumentit.
* **[MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** — yhden rivin apurit.

Katso [Projektin kartta](PROJECT_MAP.md), miten ne sopivat yhteen.

### 🌟 Keskeiset edut

-  **Korkea läpäisykyky**: Natiivi gRPC-streaming alle millisekunnin hintatickeille ja kaupan suoritukselle.
-  **Kolmikerroksinen arkkitehtuuri**: Matalan tason gRPC (`MT5Account`), tyypitetyt wrapper-metodit (`MT5Service`) ja korkean tason mukavuus (`MT5Sugar`).
-  **Sietokykyinen yhteys**: Automaattinen uudelleenyhdistys, eksponentiaalinen backoff ja läpinäkyvä kanavan korjaantuminen.
-  **Täysi kattavuus**: Koko MT5-terminaalin API — tili, markkinadata, trading ja reaaliaikainen streaming — kolmen kerroksen yli.

---

## 📦 Asennus ja lataukset

Kaksi tapaa käyttää PyMT5:tä — ota **valmis projektimme** tai ota **vain protobuf-stubit** ja rakenna oma asiakkaasi.

### 1 · Ota projektimme (suositeltu)

Kaikki mitä rakensimme, valmiina: kolme kerrosta (`MT5Sugar` / `MT5Service` / `MT5Account`), tyypitetyt wrapperit ja generoidut stubit — kaikki kytkettyinä yhteen. Kolmikerroksinen SDK toimitetaan **repositorion mukana**, joten kloonaa se ja asenna matalan tason asiakas kansiosta `package/`:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package     # asentaa MetaRpcMT5:n (MT5Account + protobuf-stubit)
python examples/read_account.py     # ensimmäinen vain luku -ajo
```

Tämä antaa sinulle `MT5Account`-luokan (matala taso) asennetusta `MetaRpcMT5`-paketista, **sekä** `MT5Service`- ja `MT5Sugar`-luokat (keski-/korkeat kerrokset kansiossa `src/pymt5/`) ja ajettavat `examples/`.

> 🎓 **Uusi täällä? Aloita koko repositoriosta (yllä oleva `git clone`).** Se on paras tapa päästä sisään: saat kaikki **kolme kerrosta** vierekkäin (`MT5Account` → `MT5Service` → `MT5Sugar`) ja valmiit **esimerkit, jotka on kirjoitettu jokaiselle niistä** ja joita voit ajaa ja lukea. Opettele SDK ensin näin — vasta kun olet sinut sen kanssa, kannattaa harkita oman rakentamista raaoista protoista (vaihtoehto 2 alla).

> Molemmat import-kirjoitusasut toimivat: `from MetaRpcMT5 import MT5Account` ja `from pymt5 import MT5Account, MT5Service, MT5Sugar`.

### 2 · Ota vain protot ja rakenna se itse (raaka gRPC)

**Edistyneeseen käyttöön — sen jälkeen kun tunnet SDK:n.** Ohita kerroksemme ja keskustele yhdyskäytävän kanssa suoraan generoiduista stubeista. Stubit toimitetaan kansiossa **`package/MetaRpcMT5/`** (`mt5_term_api_*_pb2.py`, `*_pb2_grpc.py` ja apurit).

**Lataa vain `package/`-kansio** (ei koko repositoriota) — esimerkiksi:

```bash
# A) nopein — hae vain alikansio (ei git-historiaa)
npx degit MetaRPC/PyMT5/package package

# B) puhdas git — sparse-checkout vain package/
git clone --depth 1 --filter=blob:none --no-checkout https://github.com/MetaRPC/PyMT5.git
cd PyMT5 && git sparse-checkout set --no-cone 'package/**' && git checkout
```

Asenna sitten gRPC- + protobuf-runtime sen viereen:

```bash
pip install grpcio grpcio-tools googleapis-common-protos
```

Raa'at **`.proto`**-lähteet (stubien uudelleengenerointiin toiselle kielelle tai versiolle) löytyvät palvelusta **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** → *Download MT5 Protos*.

> ⚠️ **Stubit eivät ole itsenäisiä — ota koko `package/MetaRpcMT5/`-kansio, ei yksittäisiä tiedostoja.** Jokainen `*_pb2.py` tuo ristiin sisariaan ja `helpers/`-alikansion. Tämä polku antaa sinulle **raa'an gRPC:n ilman kolmikerroksista SDK:ta** — katso [Protobuf-inspektori](PROTOBUF_INSPECTOR_GUIDE.md).

---

## 🔑 API-avain ja todennus

Yhdistäminen MetaRPC:n tuotantopäätepisteisiin (`mt5.mrpc.pro:443`) vaatii API-avaimen:

1. **Rekisteröidy**: Luo tili ilmaiseksi osoitteessa [https://mrpc.pro/signup](https://mrpc.pro/signup).
2. **Luo API-avain**: MetaRPC Portal -hallintapaneelissasi osoitteessa [https://mrpc.pro/my](https://mrpc.pro/my) siirry kohtaan **API Keys** luodaksesi ja kopioidaksesi henkilökohtaisen API-tokenisi.
3. **Määritä yhteys**: Välitä API-avaimesi/-tokenisi palvelimen osoitteen (`mt5.mrpc.pro:443`) kanssa yhteysasetuksissasi — tai aseta `MRPC_API_KEY`-ympäristömuuttuja sen kovakoodaamisen sijaan.

> 💡 **`TRIAL` / ilman avainta.** Eikö sinulla ole vielä tiliä? Välitä kirjaimellinen arvo `TRIAL` avaimena yhdistääksesi ensikatsausta varten. Oma avaimesi — ilmainen rekisteröitymisestä — on normaaliin käyttöön.

Tarvitset myös MT5-**demo**tilin (login / salasana / palvelin, esim. `MetaQuotes-Demo`) — katso [MT5 aloittelijoille](MT5_For_Beginners.md) luodaksesi sellaisen (yhdellä klikkauksella $1:llä tai ilmaiseksi MT5-terminaalin kautta).

### 🆔 Istunnon ID on automaattinen

Et koskaan kutsu `GetId`-metodia etkä anna `id`-headeria. `Connect`- / `ConnectEx`-kutsussa palvelin generoi terminaali-istunnon GUID:n (`terminalInstanceGuid`) ja SDK liittää sen — `APIKey`-avaimesi ohella — automaattisesti jokaiseen myöhempään pyyntöön ja streamiin.

---

## 🔌 Yhdistä ja lue tili

Matalan tason asiakas on kaikki mitä tarvitset yhdistämiseen ja lukemiseen:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(user=user, password=password, grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name("MetaQuotes-Demo", base_chart_symbol="EURUSD", timeout_seconds=30)

    summary = await account.account_summary()
    print(f"Saldo: {summary.account_balance}, Equity: {summary.account_equity}")

    await account.disconnect()

asyncio.run(main())
```

---

## 💸 Ensimmäinen kauppa (demo)

Kääri tili **Sugar**-kerrokseen yhden rivin tradingiä varten demotililläsi:

```python
from pymt5 import MT5Service, MT5Sugar

sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

ticket = await sugar.buy_market("EURUSD", 0.01)   # pieni demo-positio
print("avattu #", ticket)
await sugar.close_position(ticket)
```

Trading-apurit heittävät poikkeuksen brokerin hylätessä — kääri ne `try/except`-lohkoon. Katso [Paluukoodit ja virhemalli](RETURN_CODES_REFERENCE.md).

---

## 🪜 Pudottautuminen kerrosta alemmas

Sugar kääri Servicen, ja Service kääri Accountin — tartu alempaan kerrokseen aina kun tarvitset jotain, mitä ylempi ei tarjoa:

```python
service = sugar.service          # MT5Service — tyypitetyt oliot
account = service.get_account()  # MT5Account — raaka protobuf

quote = await service.get_symbol_tick("EURUSD")   # tyypitetty tick → .bid / .ask
tick = await account.symbol_info_tick("EURUSD")   # raaka protobuf *Data
```

---

## 🗺️ Dokumentaation tiekartta

Saadaksesi PyMT5:stä kaiken irti, noudata tätä suositeltua lukemisjärjestystä:

1.  **[Ensimmäinen projektisi](Your_First_Project.md)** - Rakenna ja aja toimiva projekti 10 minuutissa.
2.  **[Projektin kartta](PROJECT_MAP.md)** - Ymmärrä 3 arkkitehtuurikerrosta ja vuorovaikutusvirta.
3.  **[Sanasto](GLOSSARY.md)** - Keskeinen MetaTrader 5- ja algoritmisen tradingin terminologia.
4.  **[MT5 aloittelijoille](MT5_For_Beginners.md)** - Vaiheittainen terminaalin käyttöönotto- ja demotiliopas.
5.  **[gRPC-streaming](GRPC_STREAM_MANAGEMENT.md)** - Tilaa tickit, kaupat, DOM ja positiopäivitykset.
6.  **[Paluukoodit](RETURN_CODES_REFERENCE.md)** - Täydellinen viite brokerin ja yhdyskäytävän paluukoodeista.
7.  **[SDK-ekosysteemi](SDK_Ecosystem.md)** - Miten PyMT5 toimii yhdessä **Trade Copierin** ([PyCopier](https://github.com/MetaRPC/PyCopier)) kanssa peilaten kauppoja tilien välillä.

# MT5 aloittelijoille: ensiaskeleesi tradingissa

Tervetuloa! Tämä opas on tarkoitettu täysin aloittelijoille, jotka eivät ole koskaan työskennelleet MetaTrader 5:n tai tradingin parissa. Käymme läpi kaiken, mitä sinun tarvitsee tietää päästäksesi alkuun.

---

## Mikä on MetaTrader 5 (MT5)?

**MetaTrader 5** on tehokas trading-alusta, jota miljoonat traderit ympäri maailman käyttävät. Sen avulla voit:

- Käydä kauppaa forexilla, osakkeilla, hyödykkeillä ja kryptovaluutoilla
- Analysoida markkinoita kaavioiden ja indikaattorien avulla
- Suorittaa automatisoituja trading-strategioita
- Seurata positioitasi reaaliajassa

Ajattele MT5:tä "ohjaamonasi" rahoitusmarkkinoille pääsyyn. PyMT5:n avulla voit ohjata tätä ohjaamoa ohjelmallisesti Pythonilla.

---

## Demo- vs. live-tili: aloita turvallisesti

### Miksi aloittaa demotilillä?

**Demotili** on riskitön harjoittelutili virtuaalirahalla. **Suosittelemme vahvasti** aloittamaan demolla useasta syystä:

- ✅ **Nolla riskiä** - harjoittele virtuaalivaroilla (tyypillisesti $10 000 - $100 000)
- ✅ **Todelliset markkinaolosuhteet** - elävät hinnat ja markkinakäyttäytyminen
- ✅ **Opettele alusta** - ymmärrä, miten MT5 toimii ennen oikean rahan riskeeraamista
- ✅ **Testaa koodisi** - täydellinen PyMT5-sovellustesi kehittämiseen ja testaamiseen

### Live-tili

**Live-tili** käyttää oikeaa rahaasi. Siirry live-tradingiin vasta, kun:

- Ymmärrät, miten MT5 toimii
- Olet testannut strategiasi perusteellisesti demolla
- Olet tietoinen siihen liittyvistä riskeistä

---

## Pika-aloitus: demotilin luominen

Voit hankkia MT5-demotilin kahdella tavalla — **heti $1:llä** MetaRPC Explorerin kautta tai **ilmaiseksi** luomalla sellaisen MT5-terminaalissa (alla oleva vaiheittainen reitti).

### ⚡ Nopein — yksi klikkaus mrpc.pro:ssa ($1)

**[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** (elävä API-leikkikenttä) pystyttää demotilin heti — ei terminaaliasennusta:

1. Avaa **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** (kirjaudu ensin sisään). **API-avaimesi** näkyy jo yläreunassa (*Active* · **Copy key**).
2. Demon **palvelin on kiinnitetty arvoon `MetaQuotes-Demo`**. Klikkaa **Open demo account ($1)**. **$1 veloitetaan MetaRPC-saldostasi** (tililtä, jolla API-avaimesi on) — *ei* brokerilta.
3. Demo luodaan **heti** valmiilla **login / salasana / palvelin** -tiedoilla — voit jopa ajaa oikeita API-kutsuja suoraan sillä sivulla (avain liitetään automaattisesti).

Kopioi demon **login / salasana / palvelin** ja hyppää suoraan [Aloitusoppaaseen](GETTING_STARTED.md) yhdistääksesi Pythonista.

### 🖥️ Ilmainen — luo demo MT5-terminaalissa

Ilmainen reitti: luo MetaQuotes-demotili suoraan MT5-terminaalisovelluksen kautta. Tämän osion loppu käy sen läpi vaihe vaiheelta.

### Vaihe 1️⃣: Lataa ja asenna MT5-terminaali

1. Vieraile virallisella MetaTrader-sivustolla: [https://www.metatrader5.com/en/download](https://www.metatrader5.com/en/download)

2. Lataa käyttöjärjestelmäsi versio (Windows/Mac/Linux)

3. Asenna sovellus

---

### Vaihe 2️⃣: Käynnistä MT5 ja paikanna Navigaattori-paneeli

Kun avaat MetaTrader 5 -sovelluksen, näet tyypillisesti ponnahdusikkunan, joka tarjoaa mahdollisuutta:

- Rekisteröityä MQL-yhteisöön

- Avata uuden tilin tai kirjautua olemassa olevaan

Jos tämä ponnahdusikkuna ei ilmesty automaattisesti, sinun täytyy löytää **Navigaattori**-paneeli.

![Navigaattori-paneelin sijainti](../Guide_Images/1.%20NAV.png)


**Navigaattori-paneelin löytäminen:**

**Navigaattori**-paneeli sijaitsee yleensä näytön **vasemmassa reunassa**, **Market Watch** -paneelin alapuolella.

**Navigaattori-paneelin sisällä** näet useita osioita:

- Tilit
- Tilaukset
- Indikaattorit
- Expert Advisorit
- Ja muita

---

### Vaihe 3️⃣: Uuden demotilin avaaminen

1. Etsi **Navigaattori**-paneelista **Tilit**-osio
2. **Klikkaa hiiren oikealla** kohtaa "Tilit"
3. Valitse pikavalikosta **"Avaa tili"**

Tämä avaa broker-palvelimien hakupaneelin.

---

### Vaihe 4️⃣: Valitse MetaQuotes-demopalvelin

Broker-hakuikkunassa näet luettelon saatavilla olevista MT5-palvelimista.

**Ensimmäistä demotiliäsi varten käytämme yksinkertaisinta vaihtoehtoa:**

- Etsi luettelosta **"MetaQuotes-Demo"** tai **"MetaQuotes Ltd"**
- Tämä on MetaTraderin kehittäjien tarjoama vakiodemopalvelin
- Jos et näe sitä heti, käytä yläreunan hakukenttää sen löytämiseen

**Valitse MetaQuotes-palvelin** ja klikkaa **Seuraava**.

![MetaQuotes-palvelimen valinta](../Guide_Images/2.%20META.png)

---

### Vaihe 5️⃣: Tilityypin valinta

Seuraavalla näytöllä sinulla on vaihtoehtoja:

- **Avaa uusi demotili** (ylin vaihtoehto)
- Kirjaudu olemassa olevaan tiliin (demo tai live)

**Valitse "Avaa uusi demotili"** ja klikkaa **Seuraava**.

![Avaa uusi demotili](../Guide_Images/3.%20OPEN.png)


---

### Vaihe 6️⃣: Täytä henkilötietosi

Nyt näet lomakkeen, joka pyytää tietojasi:

- **Nimi**: Etunimesi
- **Sukunimi**: Sukunimesi
- **Sähköposti**: Sähköpostiosoitteesi
- **Puhelin**: Valinnainen (voi ohittaa demossa)
- **Tilityyppi**: Valitse haluamasi tiliasetukset
- **Talletus**: Virtuaalisumma (esim. $10 000)
- **Vipuvaikutus**: 1:100 on hyvä lähtökohta
- **Valuutta**: USD, EUR jne.

**Rastita ruutu** hyväksyäksesi käyttöehdot, klikkaa sitten **Seuraava**.

![Henkilötietolomake](../Guide_Images/4.%20creator.png)

---

### Vaihe 7️⃣: Tallenna tilin tunnuksesi

MT5 luo nyt demotilisi ja näyttää tunnuksesi:

**Näytettävät tärkeät tunnukset:**

- **Login**: Tilinumerosi (esim. 591129415)
- **Salasana**: Pääsalasanasi tradingiin
- **Sijoittajan salasana**: Vain luku -salasana (seurantaan)
- **Palvelin**: Palvelimen nimi (esim. "MetaQuotes-Demo")

**⚠️ ERITTÄIN TÄRKEÄÄ**: **Tallenna nämä tunnukset heti!** Tarvitset niitä:

- MT5:een takaisin kirjautumiseen
- PyMT5:n määrittämiseen tiedostossa `examples/0_common/settings.json`

Klikkaa **Valmis** viimeistelläksesi tilin luonnin.

![Tilin tunnukset](../Guide_Images/5.%20OKK.png)

---

### Vaihe 8️⃣: Määritä PyMT5 tunnuksillasi

Nyt kun sinulla on MT5-demotili, sinun täytyy määrittää PyMT5 yhdistämään siihen.

1. Avaa PyMT5-projektisi
2. Siirry tiedostoon **`examples/0_common/settings.json`**
3. Täytä juuri tallentamasi tunnukset:


```json
{
  "user": 591129415,
  "password": "YourPasswordHere",
  "host": "mt5.mrpc.pro",
  "port": 443,
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "MetaQuotes-Demo",
  "test_symbol": "EURUSD",
  "test_volume": 0.01,
  "api_key": "TRIAL"
}
```

**Tärkeitä huomioita:**

- **user**: Korvaa login-numerollasi
- **password**: Korvaa salasanallasi
- **mt_cluster**: Käytä MT5:n tarkkaa palvelimen nimeä (esim. "MetaQuotes-Demo")
- **host, port, grpc_server**: MetaRPC-tiimin antamat (jätä ennalleen)
- **api_key**: MetaRPC-avaimesi; `"TRIAL"` toimii kokeiluun (tai aseta sen sijaan `MRPC_API_KEY`)

---

### Vaihe 9️⃣: Varmista MT5-yhteys

Takaisin MT5-terminaalissa:

1. MT5:n pitäisi kirjata sinut automaattisesti uuteen demotiliisi
2. Tarkista terminaali-ikkunan **oikea alakulma** - sinun pitäisi nähdä:
   - **Vihreä yhteysindikaattori** (tarkoittaa yhteyttä palvelimeen)
   - **Tilisi saldo** (esim. $10 000)

**Olet nyt valmis testaamaan!**

---

### Vaihe 🔟: Aloita PyMT5:n testaaminen

Kun MT5-demotilisi on luotu ja `settings.json` määritetty, voit alkaa ajaa esimerkkejä:

```bash
# Siirry examples-kansioon
cd examples

# Aja ensimmäinen esimerkkisi
python main.py 1

# Tai aja interaktiivisesti
python main.py
```

Kun trading-operaatioita tapahtuu, demotilisi saldo kasvaa tai pienenee sen mukaisesti. **Kokeile vapaasti** - se on virtuaalirahaa, joten riskiä ei ole!

Kaikki PyMT5:n suorittamat kaupat näkyvät MT5-terminaalissasi reaaliajassa.

---

## 💡 Keskeiset trading-käsitteet

Ennen kuin automatisoit mitään, nämä ovat ne harvat ideat, jotka saavat muun dokumentaation loksahtamaan paikalleen.

### Rahasanat

| Termi | Yhdellä rivillä |
| ---- | ----------- |
| **Saldo** | Selvitetty rahasi (avoimia kauppoja ei lasketa). |
| **Equity** | Saldo **plus** juuri nyt avoinna olevien kauppojen voitto/tappio. |
| **Marginaali** | "Varattu" raha kaupan ollessa avoinna. |
| **Vapaa marginaali** | Se, mitä on jäljellä uusien kauppojen avaamiseen. |

Kun avaat kaupan, equity liikkuu tick tickiltä. Kun suljet sen, tulos sulautuu saldoon. PyMT5:ssä nämä ovat `sugar.get_balance()`, `sugar.get_equity()`, `sugar.get_margin()` ja `sugar.get_free_margin()`.

### Ostaminen ja myyminen

* **Buy** (pitkä positio) — voitat, jos hinta **nousee**.
* **Sell** (lyhyt positio) — voitat, jos hinta **laskee**.

Käyt kauppaa **loteilla** (volyymi). `0.01` on mikrolotti — pienin tyypillinen koko, täydellinen oppimiseen.

Kaksi tapaa mennä sisään:

* **Markkinatoimeksianto** — täyttyy **nyt** nykyhintaan (`sugar.buy_market` / `sugar.sell_market`).
* **Odottava toimeksianto** — odota hintaa. **LIMIT** odottaa parempaa hintaa; **STOP** odottaa läpimurtoa (`sugar.buy_limit` / `sugar.sell_stop`, …).

### Kaupan suojaaminen

* **Stop-Loss (SL)** — sulkee automaattisesti, jos hinta kääntyy sinua vastaan tietyn verran. Rajaa tappion.
* **Take-Profit (TP)** — sulkee automaattisesti, kun olet saavuttanut tavoitteesi.

Aseta ne hintoina tai anna SDK:n laskea ne **pip**-etäisyyksistä:

```python
# 20 pipin stop, 40 pipin tavoite, mitoitettu automaattisesti (riski 1 % saldosta)
lots = await sugar.calculate_position_size("EURUSD", risk_percent=1.0, sl_pips=20)
await sugar.buy_market_with_pips("EURUSD", lots, sl_pips=20, tp_pips=40)
```

### Toimeksiannot, positiot, kaupat

Tämä kompastuttaa uudet tulokkaat, joten muista:

* **Toimeksianto** (order) on *ohje*.
* **Positio** (position) on siitä syntyvä *avoin kauppa*.
* **Kauppa** (deal) on jokainen *suoritus* (fill), joka rakentaa position.

MT5:ssä nämä ovat **erillisiä** asioita (toisin kuin MT4:ssä). Täyttynyt markkina-BUY antaa sinulle **position**, jonka tunnistaa **tiketti** — numero, jonka `buy_market()` palauttaa ja jonka `close_position(ticket)` ottaa.

---

## 🧩 MT5:n salasanatyyppien ymmärtäminen

MT5 käyttää **kahta salasanatyyppiä** turvallisuuden ja joustavuuden vuoksi:

### Pääsalasana (Master Password)

- **Täysi pääsy** trading-tiliisi
- Voi avata/sulkea kauppoja, tallettaa/nostaa varoja, muuttaa asetuksia
- **Tämän salasanan loit** tilin rekisteröinnin yhteydessä
- Käytä tätä salasanaa:
  - Tradingiin (mukaan lukien PyMT5-sovellukset)
  - Tiliasetusten muuttamiseen
  - Varojen nostamiseen (live-tilit)

### Sijoittajan salasana (vain luku -salasana)

- **Vain katseluoikeus** tiliisi
- Voi nähdä kaupat, saldon, historian - **mutta ei voi käydä kauppaa**
- Hyödyllinen:
  - Trading-tuloksesi jakamiseen muiden kanssa (sijoittajat, ystävät)
  - Tilisi seurantaan ilman riskiä
  - Auditointi- ja analytiikkatyökaluihin

**Näin saat sijoittajan salasanasi:**

1. Mene MT5:ssä kohtaan **Työkalut → Asetukset**
2. Valitse **Palvelin**-välilehti
3. Klikkaa **Vaihda** kohdan "Sijoittajan salasana" vieressä
4. Aseta uusi sijoittajan salasana

---

## Brokerin valinta (valinnainen)

Vaikka voit käyttää MetaQuotes-demopalvelinta harjoitteluun, saatat haluta valita tietyn brokerin:

- Myöhempää live-tradingiä varten
- Parempia demo-olosuhteita varten (spreadit, instrumentit)
- Tiettyä alueellista tukea varten

### Suositut MT5-brokerit:

**Huom**: Tämä ei ole sijoitusneuvontaa. Tee aina oma tutkimuksesi ennen brokerin valintaa.

- **IC Markets** - Suosittu forexissa ja matalissa spreadeissä
- **Pepperstone** - Hyvin säännelty, aloittelijaystävällinen
- **OANDA** - Vahva maine, hyväksyy yhdysvaltalaiset asiakkaat
- **XM** - Helppo tilin avaus, monta tilityyppiä
- **RoboForex** - Hyvä automatisoituun tradingiin
- **FxPro** - Erinomaiset demo-trading-olosuhteet (käytössä PyMT5-esimerkeissä)

### Mitä kannattaa katsoa:

- ✅ **Sääntely** - Tarkista, säänteleekö sitä FCA, ASIC, CySEC tms.

- ✅ **MT5-tuki** - Varmista, että he tarjoavat MT5:n (ei vain MT4:ää).

- ✅ **Demotili** - Ilmainen demo ilman vanhenemista (vaikkakin demotilit kestävät tyypillisesti 30 päivää, minkä jälkeen ne muuttuvat passiivisiksi).

- ✅ **Hyvät spreadit** - Matalammat spreadit = matalammat trading-kustannukset.

- ✅ **Asiakastuki** - Responsiivinen tuki omalla kielelläsi.

---

## Mitä seuraavaksi?

Nyt kun sinulla on demotili ja ymmärrät perusteet, olet valmis seuraavaan:

### 1. PyMT5:n käyttöönotto

Seuraa pääaloitusopasta yhdistääksesi PyMT5:n MT5-tiliisi:

👉 **[PyMT5:n aloitusopas](GETTING_STARTED.md)**

### 2. API-arkkitehtuurin ymmärtäminen

PyMT5 on rakennettu **kolmeen tasoon**, matalasta tasosta korkeaan. Voit valita mistä aloittaa tarpeidesi mukaan:

#### Taso 1: MT5Account (matalan tason gRPC-perusta)
👉 **[MT5Account-yleiskatsaus](../MT5Account/MT5Account.Master.Overview.md)**

- **Suorat gRPC-kutsut** MT5-terminaaliin
- **Kaiken perusta** - kaikki muut tasot käyttävät tätä sisäisesti
- Maksimaalinen hallinta ja joustavuus
- Paras: Edistyneet käyttäjät, jotka tarvitsevat tarkkaa hallintaa

#### Taso 2: MT5Service (kätevät wrapperit)
👉 **[MT5Service-yleiskatsaus](../MT5Service/MT5Service.Overview.md)**

- **Wrapper-metodit** MT5Account-gRPC-kutsujen päällä
- Yksinkertaistettu virheenkäsittely ja vastausten jäsennys
- Helpompi käyttää kuin raaka gRPC
- Paras: Yleisimmät trading-skenaariot

#### Taso 3: MT5Sugar (korkean tason apurit)
👉 **[MT5Sugar API -yleiskatsaus](../MT5Sugar/MT5Sugar.Master.Overview.md)**

- **Syntaktista sokeria** ja mukavuusmetodeja
- Ketjutettavat operaatiot, älykkäät oletusarvot
- Intuitiivisin ja aloittelijaystävällisin
- Paras: Nopea prototypointi ja yksinkertaiset strategiat

---

## Tärkeitä muistutuksia

### 🛡️ Turvallisuus

- **Älä koskaan jaa pääsalasanaasi** kenellekään
- Käytä sijoittajan salasanaa seuranta-/analytiikkatyökaluihin
- Pidä tunnuksesi turvassa (käytä salasanojen hallintaohjelmia)

### 📊 Riskienhallinta

- Demotilit ovat **riskittömiä**, mutta muodosta hyvät tavat:
  - Käytä aina Stop Lossia
  - Älä riskeeraa yli 1-2 % per kauppa
  - Ymmärrä position koon laskennat

### 🧪 Testaus

- Testaa kaikki PyMT5-koodisi **ensin demolla**
- Varmista strategiat viikkojen/kuukausien, ei päivien aikana
- Paperikauppa (demo) ei takaa live-tuloksia

### 📚 Koulutus

- Tradingissä on jyrkkä oppimiskäyrä
- Keskity oppimiseen, ei ansaitsemiseen
- Harkitse kursseja, kirjoja ja yhteisöjä

---

## Hyödyllisiä Python-komentoja

### Asennus

```bash
# Asenna PyMT5-paketti kaikkine riippuvuuksineen
pip install MetaRpcMT5
```

### Esimerkkien ajaminen

```bash
# Siirry ensin examples-kansioon
cd examples

# Vaihtoehto 1: Aja tietty esimerkki numerolla
python main.py 1

# Vaihtoehto 2: Interaktiivinen valikko
python main.py

# Vaihtoehto 3: Aja esimerkkitiedosto suoraan
python 1_lowlevel/01_general_operations.py
python 3_sugar/06_sugar_basics.py
```

### Ympäristön tarkistaminen

```bash
# Varmista Python-versio (vaatii 3.8+)
python --version
```

---

**Valmis aloittamaan koodaamisen?** Suuntaa [Aloitusoppaaseen](GETTING_STARTED.md) yhdistääksesi PyMT5:n MT5-tiliisi!

**Onnea trading-matkaasi! 🚀**

# Hae symbolin kattavat parametrit

> **Pyyntö:** hae kaikki symbolin parametrit kerralla (SUOSITELTU usean ominaisuuden tehokkaaseen hakemiseen).

**API-tiedot:**

* **Matalan tason API:** `MT5Account.symbol_params_many(...)` (määritelty tiedostossa `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-palvelu:** `mt5_term_api.AccountHelper`
* **Proto-määritys:** `SymbolParamsMany` (määritelty tiedostossa `mt5-term-api-account-helper.proto`)

### RPC

* **Palvelu:** `mt5_term_api.AccountHelper`
* **Metodi:** `SymbolParamsMany(SymbolParamsManyRequest) -> SymbolParamsManyReply`
* **Matalan tason asiakas (generoitu):** `AccountHelperStub.SymbolParamsMany(request, metadata, timeout)`

## 💬 Vain olennainen

* **Mikä se on.** Hae kattavat symbolin parametrit yhdellä kutsulla (yli 100 kenttää: hinnat, spreadit, marginaalit, swapit, volyymit).
* **Miksi tarvitset sitä.** Tehokkain tapa hakea useita symbolin ominaisuuksia - yksi kutsu kymmenien `symbol_info_*`-kutsujen sijaan.
* **Milloin käyttää.** Käytä tätä symbolin täydellisten tietojen hakemiseen. Käytä `symbol_info_*`-metodeja vain yksittäisiin tiettyihin ominaisuuksiin.

---

## 🎯 Tarkoitus

Käytä tätä symbolitietojen tehokkaaseen hakemiseen:

* Hae kaikki symbolin parametrit yhdellä tehokkaalla kutsulla
* Hae tietoja yhdelle tietylle symbolille tai kaikille symboleille
* Rakenna kattavia symbolivertailutaulukoita
* Laske kaupankäyntikustannukset ja marginaalit tehokkaasti
* Suodata ja järjestä symboleja eri kriteerien mukaan
* Sivuta suuria symbolilistoja
* Vältä useita RPC-kutsuja samalle symbolille

---

## 📚 Opastus

Yksityiskohtainen rivi riviltä -selitys esimerkkeineen:
**-> [symbol_params_many - Kuinka se toimii](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## Metodin allekirjoitus

```python
async def symbol_params_many(
    self,
    request: account_helper_pb2.SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.SymbolParamsManyData
```

**Pyyntöviesti:**

```protobuf
message SymbolParamsManyRequest {
  optional string symbol_name = 1;
  optional AH_SYMBOL_PARAMS_MANY_SORT_TYPE sort_type = 2;
  optional int32 page_number = 3;
  optional int32 items_per_page = 4;
}
```

**Vastausviesti:**

```protobuf
message SymbolParamsManyReply {
  oneof response {
    SymbolParamsManyData data = 1;
    Error error = 2;
  }
}

message SymbolParamsManyData {
  repeated SymbolParameters symbol_infos = 1;
  int32 symbols_total = 2;
  optional int32 page_number = 3;
  optional int32 items_per_page = 4;
}
```

**SymbolParameters-rakenne:**

`SymbolParameters`-viesti sisältää **116 kenttää**, jotka on ryhmitelty kategorioittain:

**1. Hintatiedot (9 kenttää)**

- `bid`, `ask`, `last` - Nykyiset hinnat
- `bid_high`, `bid_low` - Bid-hinnan vaihteluväli
- `ask_high`, `ask_low` - Ask-hinnan vaihteluväli
- `last_high`, `last_low` - Last-hinnan vaihteluväli

**2. Volyymitiedot (10 kenttää)**

- `volume`, `volume_high`, `volume_low` - Volyymi loteissa
- `volume_real`, `volume_high_real`, `volume_low_real` - Todellinen volyymi
- `volume_min`, `volume_max`, `volume_step`, `volume_limit` - Volyymirajoitukset

**3. Spread ja tarkkuus (4 kenttää)**

- `spread` - Nykyinen spread pisteinä
- `spread_float` - Kelluvan spreadin lippu
- `digits` - Desimaalit
- `point` - Pisteen arvo

**4. Sopimus- ja kaupankäyntiparametrit (10 kenttää)**

- `trade_contract_size` - Sopimuskoko
- `trade_tick_size` - Tickin koko
- `trade_tick_value`, `trade_tick_value_profit`, `trade_tick_value_loss` - Tickin arvot

- `trade_accrued_interest` - Kertynyt korko
- `trade_face_value` - Nimellisarvo
- `trade_liquidity_rate` - Likviditeettikerroin
- `trade_stops_level`, `trade_freeze_level` - Stop-tasot

**5. Marginaalivaatimukset (4 kenttää)**

- `margin_initial`, `margin_maintenance` - Alku- ja ylläpitomarginaalit
- `margin_hedged` - Suojatun position marginaali
- `margin_hedged_use_leg` - Käytä legiä suojatun position marginaalissa

**6. Swap-tiedot (11 kenttää)**

- `swap_long`, `swap_short` - Pitkän/lyhyen position swap
- `swap_sunday`, `swap_monday`, `swap_tuesday`, `swap_wednesday`, `swap_thursday`, `swap_friday`, `swap_saturday` - Päivittäiset swapit
- `swap_mode` - Swapin laskentatila
- `swap_rollover_3days` - Kolminkertaisen swapin päivä

**7. Session tilastot (14 kenttää)**

- `session_volume`, `session_turnover`, `session_interest` - Session kokonaismäärät
- `session_buy_orders_volume`, `session_sell_orders_volume` - Toimeksiantojen volyymit
- `session_open`, `session_close`, `session_aw` - Session hinnat
- `session_price_settlement` - Selvityshinta
- `session_price_limit_min`, `session_price_limit_max` - Hintarajat
- `session_deals` - Kauppojen määrä
- `session_buy_orders`, `session_sell_orders` - Toimeksiantojen määrät

**8. Optiotiedot (3 kenttää)**

- `option_strike` - Toteutushinta
- `option_mode` - Option tila
- `option_right` - Option oikeus (call/put)

**9. Kreikkalaiset ja hinnoittelu (8 kenttää)**

- `price_theoretical` - Teoreettinen hinta
- `price_delta`, `price_theta`, `price_gamma`, `price_vega`, `price_rho`, `price_omega` - Kreikkalaiset
- `price_sensitivity` - Hinnan herkkyys

**10. Markkinatilastot (2 kenttää)**

- `price_change` - Hinnanmuutos
- `price_volatility` - Volatiliteetti

**11. Aikaleimat (8 kenttää)**

- `time`, `time_msc` - Viimeisimmän päivityksen aika (brokerin palvelimen aikavyöhyke)
- `start_time` - Kaupankäynnin alkuaika
- `expiration_time` - Vanhenemisaika
- `time_utc`, `time_msc_utc` - Viimeisimmän päivityksen aika UTC:ssä
- `start_time_utc`, `expiration_time_utc` - Kaupankäynnin alku- / vanhenemisaika UTC:ssä

**12. Kaupankäyntitilat (9 kenttää)**

- `trade_calc_mode` - Laskentatila
- `trade_mode` - Kaupankäyntitila
- `trade_exe_mode` - Suoritustila
- `expiration_mode` - Toimeksiannon vanhenemistila
- `filling_mode` - Toimeksiannon täyttötila
- `order_mode` - Toimeksiantotila
- `order_gtc_mode` - GTC-tila
- `chart_mode` - Kaaviotila
- `ticks_book_depth` - Kirjan syvyys

**13. Tunnisteet ja kuvaus (11 kenttää)**

- `name` - Symbolin nimi
- `sym_description` - Symbolin kuvaus (huom: kentän nimi on `sym_description`, ei `description`)
- `path` - Symbolin polku
- `currency_base`, `currency_profit`, `currency_margin` - Valuutat
- `isin` - ISIN-koodi
- `basis` - Perusta
- `category` - Kategoria
- `page` - Sivu
- `formula` - Kaava

**14. Luokittelu (6 kenttää)**

- `sector`, `sector_name` - Sektori
- `industry`, `industry_name` - Toimiala
- `country` - Maa
- `bank` - Pankki

**15. Näyttö ja tila (6 kenttää)**

- `exist` - Symboli on olemassa
- `select` - Symboli on valittu
- `visible` - Symboli on näkyvissä
- `subscription_delay` - Tilauksen viive
- `background_color` - Taustaväri
- `custom` - Mukautettu data

**16. Pörssi (1 kenttä)**

- `exchange` - Pörssin nimi

**Yhteensä: 116 kenttää**, jotka tarjoavat kattavat symbolitiedot yhdellä tehokkaalla kutsulla.

---

## 🔽 Syöte

| Parametri     | Tyyppi                                            | Kuvaus                                                          |
| ------------- | ------------------------------------------------- | --------------------------------------------------------------- |
| `request`     | `SymbolParamsManyRequest` (pakollinen)            | Pyyntöobjekti suodatus-/sivutusparametreilla                    |
| `deadline`    | `datetime` (valinnainen)                          | gRPC-kutsun määräaika (UTC-päivämäärä ja -aika)                 |
| `cancellation_event` | `asyncio.Event` (valinnainen)              | Tapahtuma operaation peruuttamiseksi                            |

### Pyynnön kentät:

| Kenttä          | Tyyppi                              | Kuvaus                                           |
| --------------- | ----------------------------------- | ------------------------------------------------ |
| `symbol_name`   | `string` (valinnainen)              | Suodata symbolin nimen mukaan (jätä pois tai tyhjä = kaikki symbolit) |
| `sort_type`     | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (valinnainen) | Tulosten järjestys                   |
| `page_number`   | `int32` (valinnainen)               | Sivunumero sivutusta varten (0-pohjainen, oletus 0)  |
| `items_per_page`| `int32` (valinnainen)               | Kohteita sivua kohti (0 tai pois = kaikki kohteet)   |

---

## ⬆️ Tuloste

| Kenttä         | Tyyppi                      | Python-tyyppi            | Kuvaus                                   |
| -------------- | --------------------------- | ------------------------ | ---------------------------------------- |
| `symbol_infos` | `repeated SymbolParameters` | `list[SymbolParameters]` | Lista symbolin parametriobjekteista      |
| `symbols_total`| `int32`                     | `int`                    | Symbolien kokonaismäärä                  |
| `page_number`  | `int32` (valinnainen)       | `int`                    | Nykyinen sivunumero                      |
| `items_per_page`| `int32` (valinnainen)      | `int`                    | Kohteita sivua kohti                     |

**Palautusarvo:** Metodi palauttaa `SymbolParamsManyData`-objektin, jossa on lista symbolin parametreista ja sivutustiedot.

---

## 🧱 Liittyvät enumit (protosta)

> **Huomautus:** Kaikkia enumeja käytetään `mt5_term_api_account_helper_pb2`-moduulista. Tämä metodi käyttää **14 enumia**, joissa on yhteensä **231 vakiota**.

### `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (pyyntöparametri)

| Vakio | Arvo | Kuvaus |
|----------|-------|-------------|
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC` | 0 | Symbolin nimi nousevasti (A-Z) |
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_DESC` | 1 | Symbolin nimi laskevasti (Z-A) |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_ASC` | 2 | MQL-indeksi nousevasti |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_DESC` | 3 | MQL-indeksi laskevasti |

### `BMT5_ENUM_SYMBOL_CHART_MODE` (kentälle `chart_mode`)

| Vakio | Arvo | Kuvaus |
|----------|-------|-------------|
| `BMT5_SYMBOL_CHART_MODE_BID` | 0 | Palkit Bid-hintojen perusteella |
| `BMT5_SYMBOL_CHART_MODE_LAST` | 1 | Palkit Last-hintojen perusteella |

### `BMT5_ENUM_ORDER_TYPE_FILLING` (kentälle `filling_mode`)

| Vakio | Arvo | Kuvaus |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill - täytä kokonaan tai peruuta |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel - täytä saatavilla oleva volyymi |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Return-suoritustila |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel - aseta toimeksianto kirjaan |

### `BMT5_ENUM_SYMBOL_INDUSTRY` (kentälle `industry`)

| Vakio | Arvo | Kuvaus |
|----------|-------|-------------|
| `BMT5_INDUSTRY_UNDEFINED` | 0 | Määrittelemätön |
| `BMT5_INDUSTRY_AGRICULTURAL_INPUTS` | 1 | Maatalouden tuotantopanokset |
| `BMT5_INDUSTRY_ALUMINIUM` | 2 | Alumiini |
| `BMT5_INDUSTRY_BUILDING_MATERIALS` | 3 | Rakennusmateriaalit |
| `BMT5_INDUSTRY_CHEMICALS` | 4 | Kemikaalit |
| `BMT5_INDUSTRY_COKING_COAL` | 5 | Koksihiili |
| `BMT5_INDUSTRY_COPPER` | 6 | Kupari |
| `BMT5_INDUSTRY_GOLD` | 7 | Kulta |
| `BMT5_INDUSTRY_LUMBER_WOOD` | 8 | Puutavara ja puu |
| `BMT5_INDUSTRY_INDUSTRIAL_METALS` | 9 | Teollisuusmetallit |
| `BMT5_INDUSTRY_PRECIOUS_METALS` | 10 | Jalometallit |
| `BMT5_INDUSTRY_PAPER` | 11 | Paperi |
| `BMT5_INDUSTRY_SILVER` | 12 | Hopea |
| `BMT5_INDUSTRY_SPECIALTY_CHEMICALS` | 13 | Erikoiskemikaalit |
| `BMT5_INDUSTRY_STEEL` | 14 | Teräs |
| `BMT5_INDUSTRY_ADVERTISING` | 15 | Mainonta |
| `BMT5_INDUSTRY_BROADCASTING` | 16 | Yleisradiotoiminta |
| `BMT5_INDUSTRY_GAMING_MULTIMEDIA` | 17 | Pelit ja multimedia |
| `BMT5_INDUSTRY_ENTERTAINMENT` | 18 | Viihde |
| `BMT5_INDUSTRY_INTERNET_CONTENT` | 19 | Internet-sisältö |
| `BMT5_INDUSTRY_PUBLISHING` | 20 | Kustannustoiminta |
| `BMT5_INDUSTRY_TELECOM` | 21 | Teleliikenne |
| `BMT5_INDUSTRY_APPAREL_MANUFACTURING` | 22 | Vaatteiden valmistus |
| `BMT5_INDUSTRY_APPAREL_RETAIL` | 23 | Vaatteiden vähittäiskauppa |
| `BMT5_INDUSTRY_AUTO_MANUFACTURERS` | 24 | Autonvalmistajat |
| `BMT5_INDUSTRY_AUTO_PARTS` | 25 | Auton osat |
| `BMT5_INDUSTRY_AUTO_DEALERSHIP` | 26 | Autoliikkeet |
| `BMT5_INDUSTRY_DEPARTMENT_STORES` | 27 | Tavaratalot |
| `BMT5_INDUSTRY_FOOTWEAR_ACCESSORIES` | 28 | Jalkineet ja asusteet |
| `BMT5_INDUSTRY_FURNISHINGS` | 29 | Sisustus |
| `BMT5_INDUSTRY_GAMBLING` | 30 | Rahapelit |
| `BMT5_INDUSTRY_HOME_IMPROV_RETAIL` | 31 | Kodin kunnostustuotteiden vähittäiskauppa |
| `BMT5_INDUSTRY_INTERNET_RETAIL` | 32 | Verkkokauppa |
| `BMT5_INDUSTRY_LEISURE` | 33 | Vapaa-aika |
| `BMT5_INDUSTRY_LODGING` | 34 | Majoitus |
| `BMT5_INDUSTRY_LUXURY_GOODS` | 35 | Ylellisyystuotteet |
| `BMT5_INDUSTRY_PACKAGING_CONTAINERS` | 36 | Pakkaukset ja säiliöt |
| `BMT5_INDUSTRY_PERSONAL_SERVICES` | 37 | Henkilökohtaiset palvelut |
| `BMT5_INDUSTRY_RECREATIONAL_VEHICLES` | 38 | Vapaa-ajan ajoneuvot |
| `BMT5_INDUSTRY_RESIDENT_CONSTRUCTION` | 39 | Asuntorakentaminen |
| `BMT5_INDUSTRY_RESORTS_CASINOS` | 40 | Lomakeskukset ja kasinot |
| `BMT5_INDUSTRY_RESTAURANTS` | 41 | Ravintolat |
| `BMT5_INDUSTRY_SPECIALTY_RETAIL` | 42 | Erikoisvähittäiskauppa |
| `BMT5_INDUSTRY_TEXTILE_MANUFACTURING` | 43 | Tekstiilien valmistus |
| `BMT5_INDUSTRY_TRAVEL_SERVICES` | 44 | Matkailupalvelut |
| `BMT5_INDUSTRY_BEVERAGES_BREWERS` | 45 | Juomat - panimot |
| `BMT5_INDUSTRY_BEVERAGES_NON_ALCO` | 46 | Juomat - alkoholittomat |
| `BMT5_INDUSTRY_BEVERAGES_WINERIES` | 47 | Juomat - viinitilat |
| `BMT5_INDUSTRY_CONFECTIONERS` | 48 | Makeisvalmistajat |
| `BMT5_INDUSTRY_DISCOUNT_STORES` | 49 | Halpahintakaupat |
| `BMT5_INDUSTRY_EDUCATION_TRAINIG` | 50 | Koulutus ja valmennus |
| `BMT5_INDUSTRY_FARM_PRODUCTS` | 51 | Maataloustuotteet |
| `BMT5_INDUSTRY_FOOD_DISTRIBUTION` | 52 | Elintarvikkeiden jakelu |
| `BMT5_INDUSTRY_GROCERY_STORES` | 53 | Ruokakaupat |
| `BMT5_INDUSTRY_HOUSEHOLD_PRODUCTS` | 54 | Kotitaloustuotteet |
| `BMT5_INDUSTRY_PACKAGED_FOODS` | 55 | Pakatut elintarvikkeet |
| `BMT5_INDUSTRY_TOBACCO` | 56 | Tupakka |
| `BMT5_INDUSTRY_OIL_GAS_DRILLING` | 57 | Öljyn ja kaasun poraus |
| `BMT5_INDUSTRY_OIL_GAS_EP` | 58 | Öljyn ja kaasun etsintä ja tuotanto |
| `BMT5_INDUSTRY_OIL_GAS_EQUIPMENT` | 59 | Öljy- ja kaasulaitteet |
| `BMT5_INDUSTRY_OIL_GAS_INTEGRATED` | 60 | Integroitu öljy ja kaasu |
| `BMT5_INDUSTRY_OIL_GAS_MIDSTREAM` | 61 | Öljyn ja kaasun kuljetus ja varastointi |
| `BMT5_INDUSTRY_OIL_GAS_REFINING` | 62 | Öljyn ja kaasun jalostus |
| `BMT5_INDUSTRY_THERMAL_COAL` | 63 | Energiahiili |
| `BMT5_INDUSTRY_URANIUM` | 64 | Uraani |
| `BMT5_INDUSTRY_EXCHANGE_TRADED_FUND` | 65 | Pörssinoteerattu rahasto (ETF) |
| `BMT5_INDUSTRY_ASSETS_MANAGEMENT` | 66 | Varainhoito |
| `BMT5_INDUSTRY_BANKS_DIVERSIFIED` | 67 | Pankit - monialaiset |
| `BMT5_INDUSTRY_BANKS_REGIONAL` | 68 | Pankit - alueelliset |
| `BMT5_INDUSTRY_CAPITAL_MARKETS` | 69 | Pääomamarkkinat |
| `BMT5_INDUSTRY_CLOSE_END_FUND_DEBT` | 70 | Suljettu rahasto - velkakirjat |
| `BMT5_INDUSTRY_CLOSE_END_FUND_EQUITY` | 71 | Suljettu rahasto - osakkeet |
| `BMT5_INDUSTRY_CLOSE_END_FUND_FOREIGN` | 72 | Suljettu rahasto - ulkomaiset |
| `BMT5_INDUSTRY_CREDIT_SERVICES` | 73 | Luottopalvelut |
| `BMT5_INDUSTRY_FINANCIAL_CONGLOMERATE` | 74 | Rahoituskonglomeraatti |
| `BMT5_INDUSTRY_FINANCIAL_DATA_EXCHANGE` | 75 | Rahoitusdata ja -pörssit |
| `BMT5_INDUSTRY_INSURANCE_BROKERS` | 76 | Vakuutusmeklarit |
| `BMT5_INDUSTRY_INSURANCE_DIVERSIFIED` | 77 | Vakuutus - monialainen |
| `BMT5_INDUSTRY_INSURANCE_LIFE` | 78 | Vakuutus - henkivakuutus |
| `BMT5_INDUSTRY_INSURANCE_PROPERTY` | 79 | Vakuutus - omaisuus ja vahinko |
| `BMT5_INDUSTRY_INSURANCE_REINSURANCE` | 80 | Vakuutus - jälleenvakuutus |
| `BMT5_INDUSTRY_INSURANCE_SPECIALTY` | 81 | Vakuutus - erikoisvakuutus |
| `BMT5_INDUSTRY_MORTGAGE_FINANCE` | 82 | Asuntoluottorahoitus |
| `BMT5_INDUSTRY_SHELL_COMPANIES` | 83 | Pöytälaatikkoyhtiöt |
| `BMT5_INDUSTRY_BIOTECHNOLOGY` | 84 | Biotekniikka |
| `BMT5_INDUSTRY_DIAGNOSTICS_RESEARCH` | 85 | Diagnostiikka ja tutkimus |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS` | 86 | Lääkevalmistajat - yleiset |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS_SPEC` | 87 | Lääkevalmistajat - erikois |
| `BMT5_INDUSTRY_HEALTHCARE_PLANS` | 88 | Terveydenhuoltosuunnitelmat |
| `BMT5_INDUSTRY_HEALTH_INFORMATION` | 89 | Terveystietopalvelut |
| `BMT5_INDUSTRY_MEDICAL_FACILITIES` | 90 | Terveydenhoitolaitokset |
| `BMT5_INDUSTRY_MEDICAL_DEVICES` | 91 | Lääkinnälliset laitteet |
| `BMT5_INDUSTRY_MEDICAL_DISTRIBUTION` | 92 | Lääkinnällisten tuotteiden jakelu |
| `BMT5_INDUSTRY_MEDICAL_INSTRUMENTS` | 93 | Lääkinnälliset instrumentit ja tarvikkeet |
| `BMT5_INDUSTRY_PHARM_RETAILERS` | 94 | Apteekkien vähittäiskauppa |
| `BMT5_INDUSTRY_AEROSPACE_DEFENSE` | 95 | Ilmailu ja puolustus |
| `BMT5_INDUSTRY_AIRLINES` | 96 | Lentoyhtiöt |
| `BMT5_INDUSTRY_AIRPORTS_SERVICES` | 97 | Lentoasemat ja lentopalvelut |
| `BMT5_INDUSTRY_BUILDING_PRODUCTS` | 98 | Rakennustuotteet ja -laitteet |
| `BMT5_INDUSTRY_BUSINESS_EQUIPMENT` | 99 | Liiketoimintalaitteet ja -tarvikkeet |
| `BMT5_INDUSTRY_CONGLOMERATES` | 100 | Konglomeraatit |
| `BMT5_INDUSTRY_CONSULTING_SERVICES` | 101 | Konsultointipalvelut |
| `BMT5_INDUSTRY_ELECTRICAL_EQUIPMENT` | 102 | Sähkölaitteet ja -osat |
| `BMT5_INDUSTRY_ENGINEERING_CONSTRUCTION` | 103 | Suunnittelu ja rakentaminen |
| `BMT5_INDUSTRY_FARM_HEAVY_MACHINERY` | 104 | Maatalous- ja raskaskoneet |
| `BMT5_INDUSTRY_INDUSTRIAL_DISTRIBUTION` | 105 | Teollinen jakelu |
| `BMT5_INDUSTRY_INFRASTRUCTURE_OPERATIONS` | 106 | Infrastruktuuritoiminta |
| `BMT5_INDUSTRY_FREIGHT_LOGISTICS` | 107 | Rahti- ja logistiikkapalvelut |
| `BMT5_INDUSTRY_MARINE_SHIPPING` | 108 | Merikuljetukset |
| `BMT5_INDUSTRY_METAL_FABRICATION` | 109 | Metallituotteiden valmistus |
| `BMT5_INDUSTRY_POLLUTION_CONTROL` | 110 | Saastumisen torjunta ja käsittely |
| `BMT5_INDUSTRY_RAILROADS` | 111 | Rautatiet |
| `BMT5_INDUSTRY_RENTAL_LEASING` | 112 | Vuokraus- ja leasingpalvelut |
| `BMT5_INDUSTRY_SECURITY_PROTECTION` | 113 | Turvallisuus- ja suojelupalvelut |
| `BMT5_INDUSTRY_SPEALITY_BUSINESS_SERVICES` | 114 | Erikoisliiketoimintapalvelut |
| `BMT5_INDUSTRY_SPEALITY_MACHINERY` | 115 | Erikoisteollisuuskoneet |
| `BMT5_INDUSTRY_STUFFING_EMPLOYMENT` | 116 | Henkilöstö- ja työllistämispalvelut |
| `BMT5_INDUSTRY_TOOLS_ACCESSORIES` | 117 | Työkalut ja tarvikkeet |
| `BMT5_INDUSTRY_TRUCKING` | 118 | Kuorma-autokuljetukset |
| `BMT5_INDUSTRY_WASTE_MANAGEMENT` | 119 | Jätehuolto |
| `BMT5_INDUSTRY_REAL_ESTATE_DEVELOPMENT` | 120 | Kiinteistöt - kehitys |
| `BMT5_INDUSTRY_REAL_ESTATE_DIVERSIFIED` | 121 | Kiinteistöt - monialaiset |
| `BMT5_INDUSTRY_REAL_ESTATE_SERVICES` | 122 | Kiinteistöpalvelut |
| `BMT5_INDUSTRY_REIT_DIVERSIFIED` | 123 | REIT - monialainen |
| `BMT5_INDUSTRY_REIT_HEALTCARE` | 124 | REIT - terveydenhoitolaitokset |
| `BMT5_INDUSTRY_REIT_HOTEL_MOTEL` | 125 | REIT - hotellit ja motellit |
| `BMT5_INDUSTRY_REIT_INDUSTRIAL` | 126 | REIT - teollisuus |
| `BMT5_INDUSTRY_REIT_MORTAGE` | 127 | REIT - asuntoluotto |
| `BMT5_INDUSTRY_REIT_OFFICE` | 128 | REIT - toimistot |
| `BMT5_INDUSTRY_REIT_RESIDENTAL` | 129 | REIT - asuminen |
| `BMT5_INDUSTRY_REIT_RETAIL` | 130 | REIT - vähittäiskauppa |
| `BMT5_INDUSTRY_REIT_SPECIALITY` | 131 | REIT - erikois |
| `BMT5_INDUSTRY_COMMUNICATION_EQUIPMENT` | 132 | Viestintälaitteet |
| `BMT5_INDUSTRY_COMPUTER_HARDWARE` | 133 | Tietokonelaitteistot |
| `BMT5_INDUSTRY_CONSUMER_ELECTRONICS` | 134 | Kulutuselektroniikka |
| `BMT5_INDUSTRY_ELECTRONIC_COMPONENTS` | 135 | Elektroniikkakomponentit |
| `BMT5_INDUSTRY_ELECTRONIC_DISTRIBUTION` | 136 | Elektroniikan ja tietokoneiden jakelu |
| `BMT5_INDUSTRY_IT_SERVICES` | 137 | Tietotekniikkapalvelut |
| `BMT5_INDUSTRY_SCIENTIFIC_INSTRUMENTS` | 138 | Tieteelliset ja tekniset instrumentit |
| `BMT5_INDUSTRY_SEMICONDUCTOR_EQUIPMENT` | 139 | Puolijohdelaitteet ja -materiaalit |
| `BMT5_INDUSTRY_SEMICONDUCTORS` | 140 | Puolijohteet |
| `BMT5_INDUSTRY_SOFTWARE_APPLICATION` | 141 | Ohjelmistot - sovellukset |
| `BMT5_INDUSTRY_SOFTWARE_INFRASTRUCTURE` | 142 | Ohjelmistot - infrastruktuuri |
| `BMT5_INDUSTRY_SOLAR` | 143 | Aurinkoenergia |
| `BMT5_INDUSTRY_UTILITIES_DIVERSIFIED` | 144 | Yleishyödylliset palvelut - monialaiset |
| `BMT5_INDUSTRY_UTILITIES_POWERPRODUCERS` | 145 | Yleishyödylliset palvelut - itsenäiset sähköntuottajat |
| `BMT5_INDUSTRY_UTILITIES_RENEWABLE` | 146 | Yleishyödylliset palvelut - uusiutuva energia |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_ELECTRIC` | 147 | Yleishyödylliset palvelut - säännelty sähkö |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_GAS` | 148 | Yleishyödylliset palvelut - säännelty kaasu |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_WATER` | 149 | Yleishyödylliset palvelut - säännelty vesi |
| `BMT5_INDUSTRY_UTILITIES_FIRST` | 150 | Yleishyödyllisten palvelujen ensimmäinen (välimerkki) |
| `BMT5_INDUSTRY_UTILITIES_LAST` | 151 | Yleishyödyllisten palvelujen viimeinen (välimerkki) |

### `BMT5_ENUM_SYMBOL_OPTION_MODE` (kentälle `option_mode`)

**Python-vakiot:**

| Vakio | Arvo | Kuvaus |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_MODE_EUROPEAN` | 0 | Eurooppalainen optio - toteutus vain erääntyessä |
| `BMT5_SYMBOL_OPTION_MODE_AMERICAN` | 1 | Amerikkalainen optio - toteutus milloin tahansa |

### `BMT5_ENUM_SYMBOL_OPTION_RIGHT` (kentälle `option_right`)

**Python-vakiot:**

| Vakio | Arvo | Kuvaus |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_RIGHT_CALL` | 0 | Call-optio - oikeus ostaa |
| `BMT5_SYMBOL_OPTION_RIGHT_PUT` | 1 | Put-optio - oikeus myydä |

### `BMT5_ENUM_SYMBOL_ORDER_GTC_MODE` (kentälle `order_gtc_mode`)

**Python-vakiot:**

| Vakio | Arvo | Kuvaus |
|----------|-------|-------------|
| `BMT5_SYMBOL_ORDERS_GTC` | 0 | Good Till Cancelled -toimeksiannot sallittu |
| `BMT5_SYMBOL_ORDERS_DAILY` | 1 | Vain päivätoimeksiannot |
| `BMT5_SYMBOL_ORDERS_DAILY_EXCLUDING_STOPS` | 2 | Päivittäin lukuun ottamatta stopeja |

### `BMT5_ENUM_ORDER_TYPE` (kentälle `order_mode`)

**Python-vakiot:**

| Vakio | Arvo | Kuvaus |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Buy-markkinatoimeksianto |
| `BMT5_ORDER_TYPE_SELL` | 1 | Sell-markkinatoimeksianto |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Odottava Buy Limit -toimeksianto |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Odottava Sell Limit -toimeksianto |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Odottava Buy Stop -toimeksianto |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Odottava Sell Stop -toimeksianto |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Odottava Buy Stop Limit -toimeksianto |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Odottava Sell Stop Limit -toimeksianto |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Close By -toimeksianto |

### `BMT5_ENUM_SYMBOL_SECTOR` (kentälle `sector`)

**Python-vakiot:**

| Vakio | Arvo | Kuvaus |
|----------|-------|-------------|
| `BMT5_SECTOR_UNDEFINED` | 0 | Määrittelemätön sektori |
| `BMT5_SECTOR_BASIC_MATERIALS` | 1 | Perusmateriaalit |
| `BMT5_SECTOR_COMMUNICATION_SERVICES` | 2 | Viestintäpalvelut |
| `BMT5_SECTOR_CONSUMER_CYCLICAL` | 3 | Syklinen kulutus |
| `BMT5_SECTOR_CONSUMER_DEFENSIVE` | 4 | Defensiivinen kulutus |
| `BMT5_SECTOR_CURRENCY` | 5 | Valuutta |
| `BMT5_SECTOR_CURRENCY_CRYPTO` | 6 | Kryptovaluutta |
| `BMT5_SECTOR_ENERGY` | 7 | Energia |
| `BMT5_SECTOR_FINANCIAL` | 8 | Rahoitus |
| `BMT5_SECTOR_HEALTHCARE` | 9 | Terveydenhuolto |
| `BMT5_SECTOR_INDUSTRIALS` | 10 | Teollisuus |
| `BMT5_SECTOR_REAL_ESTATE` | 11 | Kiinteistöt |
| `BMT5_SECTOR_TECHNOLOGY` | 12 | Teknologia |
| `BMT5_SECTOR_UTILITIES` | 13 | Yleishyödylliset palvelut |

### `BMT5_ENUM_SYMBOL_SWAP_MODE` (kentälle `swap_mode`)

**Python-vakiot:**

| Vakio | Arvo | Kuvaus |
|----------|-------|-------------|
| `BMT5_SYMBOL_SWAP_MODE_DISABLED` | 0 | Ei swapeja |
| `BMT5_SYMBOL_SWAP_MODE_POINTS` | 1 | Swapit pisteinä |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_SYMBOL` | 2 | Swapit symbolin perusvaluutassa |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_MARGIN` | 3 | Swapit marginaalivaluutassa |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_DEPOSIT` | 4 | Swapit talletusvaluutassa |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_PROFIT` | 5 | Swapit voittovaluutassa |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_CURRENT` | 6 | Vuotuinen korko nykyhinnasta |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_OPEN` | 7 | Vuotuinen korko avaushinnasta |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_CURRENT` | 8 | Uudelleenavaus nykyhinnalla |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_BID` | 9 | Uudelleenavaus Bid-hinnalla |

### `BMT5_ENUM_DAY_OF_WEEK` (kentälle `swap_rollover_3days`)

**Python-vakiot:**

| Vakio | Arvo | Kuvaus |
|----------|-------|-------------|
| `BMT5_SUNDAY` | 0 | Sunnuntai |
| `BMT5_MONDAY` | 1 | Maanantai |
| `BMT5_TUESDAY` | 2 | Tiistai |
| `BMT5_WEDNESDAY` | 3 | Keskiviikko |
| `BMT5_THURSDAY` | 4 | Torstai |
| `BMT5_FRIDAY` | 5 | Perjantai |
| `BMT5_SATURDAY` | 6 | Lauantai |

### `BMT5_ENUM_SYMBOL_CALC_MODE` (kentälle `trade_calc_mode`)

**Python-vakiot:**

| Vakio | Arvo | Kuvaus |
|----------|-------|-------------|
| `BMT5_SYMBOL_CALC_MODE_FOREX` | 0 | Forex-tila |
| `BMT5_SYMBOL_CALC_MODE_FOREX_NO_LEVERAGE` | 1 | Forex ilman vipuvaikutusta |
| `BMT5_SYMBOL_CALC_MODE_FUTURES` | 2 | Futuurit |
| `BMT5_SYMBOL_CALC_MODE_CFD` | 3 | CFD |
| `BMT5_SYMBOL_CALC_MODE_CFDINDEX` | 4 | CFD-indeksi |
| `BMT5_SYMBOL_CALC_MODE_CFDLEVERAGE` | 5 | CFD vipuvaikutuksella |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS` | 6 | Pörssiosakkeet |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES` | 7 | Pörssifutuurit |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES_FORTS` | 8 | FORTS-futuurit |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS` | 9 | Pörssijoukkovelkakirjat |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS_MOEX` | 10 | MOEX-osakkeet |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS_MOEX` | 11 | MOEX-joukkovelkakirjat |
| `BMT5_SYMBOL_CALC_MODE_SERV_COLLATERAL` | 12 | Palveluvakuus |

### `BMT5_ENUM_SYMBOL_TRADE_EXECUTION` (kentälle `trade_exe_mode`)

**Python-vakiot:**

| Vakio | Arvo | Kuvaus |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_EXECUTION_REQUEST` | 0 | Suoritus pyynnöstä |
| `BMT5_SYMBOL_TRADE_EXECUTION_INSTANT` | 1 | Välitön suoritus |
| `BMT5_SYMBOL_TRADE_EXECUTION_MARKET` | 2 | Markkinasuoritus |
| `BMT5_SYMBOL_TRADE_EXECUTION_EXCHANGE` | 3 | Pörssisuoritus |

### `BMT5_ENUM_SYMBOL_TRADE_MODE` (kentälle `trade_mode`)

**Python-vakiot:**

| Vakio | Arvo | Kuvaus |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_MODE_DISABLED` | 0 | Kaupankäynti poistettu käytöstä |
| `BMT5_SYMBOL_TRADE_MODE_LONGONLY` | 1 | Vain pitkät sallittu |
| `BMT5_SYMBOL_TRADE_MODE_SHORTONLY` | 2 | Vain lyhyet sallittu |
| `BMT5_SYMBOL_TRADE_MODE_CLOSEONLY` | 3 | Vain sulkeminen |
| `BMT5_SYMBOL_TRADE_MODE_FULL` | 4 | Täysi kaupankäyntitila |

---

## 🧩 Huomautuksia ja vinkkejä

* **Automaattinen uudelleenyhteys:** Sisäänrakennettu suojaus ohimeneviä gRPC-virheitä vastaan automaattisella uudelleenyhteydellä `execute_with_reconnect`-funktion kautta.
* **Oletusaikakatkaisu:** Jos `deadline` on `None`, metodi odottaa loputtomiin (tai palvelimen aikakatkaisuun asti).
* **SUOSITELTU metodi:** Tämä on tehokkain tapa hakea symbolitietoja - yksi kutsu palauttaa yli 100 kenttää.
* **Suorituskyky:** Kaikkien parametrien hakeminen yhdellä kutsulla on huomattavasti nopeampaa kuin useat `symbol_info_*`-kutsut.
* **Pyynnön rakentaminen:** Luo `SymbolParamsManyRequest`-objekti ja aseta halutut kentät.
* **Yhden symbolin kysely:** Aseta `symbol_name` pyyntöön hakeaksesi tietoja yhdelle tietylle symbolille.
* **Kaikkien symbolien kysely:** Jätä `symbol_name` tyhjäksi hakeaksesi kaikki symbolit.
* **Sivutus:** Käytä `page_number`- ja `items_per_page`-kenttiä suurilla symbolilistoilla payloadin koon hallitsemiseksi.
* **Järjestys:** Käytä `sort_type`-kenttää tulosten järjestyksen hallintaan (aakkosellinen tai MQL-indeksin mukaan).
* **Kenttien käyttö:** Käytä kenttiä suoraan `SymbolParameters`-objekteista (esim. `info.bid`, `info.spread`).
* **Kattavat tiedot:** Jokainen `SymbolParameters` sisältää 112 kenttää, mukaan lukien hinnat, volyymit, marginaalit, swapit, session ajat jne.
* **Nolla-arvot:** Jotkin kentät voivat olla nolla, jos ne eivät koske kyseistä symbolityyppiä.

---

## 🔗 Käyttöesimerkkejä

### 1) Hae kaikki yhden symbolin parametrit (SUOSITELTU)

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Luo pyyntö yhdelle symbolille
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# Hae kaikki EURUSD-parametrit
data = await account.symbol_params_many(request)

if data.symbol_infos:
    info = data.symbol_infos[0]

    print(f"Symboli: {info.name}")
    print(f"Kuvaus: {info.sym_description}")
    print(f"BID: {info.bid}")
    print(f"ASK: {info.ask}")
    print(f"Spread: {info.spread} pistettä")
    print(f"Desimaalit: {info.digits}")
    print(f"Sopimuskoko: {info.trade_contract_size}")
    print(f"Tickin arvo: {info.trade_tick_value}")
    print(f"Vähimmäisvolyymi: {info.volume_min}")
    print(f"Enimmäisvolyymi: {info.volume_max}")
    print(f"Volyymin askel: {info.volume_step}")
    print(f"Swap long: {info.swap_long}")
    print(f"Swap short: {info.swap_short}")
```

### 2) Hae kaikki symbolit sivutuksella

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Luo pyyntö sivutuksella
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = 0
request.items_per_page = 100
request.sort_type = account_helper_pb2.AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC

# Hae ensimmäinen sivu
data = await account.symbol_params_many(request)

print(f"Symboleja yhteensä: {data.symbols_total}")
print(f"Haettu: {len(data.symbol_infos)} symbolia sivulla {data.page_number}")
print(f"Kohteita sivua kohti: {data.items_per_page}")

# Näytä ensimmäiset 10 symbolia
for info in data.symbol_infos[:10]:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

### 3) Käy läpi kaikki sivut

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def get_all_symbols(account):
    """Hae kaikki symbolit sivutusta käyttäen"""

    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        # Luo pyyntö nykyiselle sivulle
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        # Hae sivu
        data = await account.symbol_params_many(request)

        # Lisää symbolit listaan
        all_symbols.extend(data.symbol_infos)

        print(f"Sivu {page_number}: Haettu {len(data.symbol_infos)} symbolia")

        # Tarkista, saatiinko kaikki symbolit
        if len(all_symbols) >= data.symbols_total:
            break

        # Tarkista, oliko tämä sivu tyhjä
        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"Symboleja haettu yhteensä: {len(all_symbols)}")
    return all_symbols

# Käyttö
symbols = await get_all_symbols(account)
```

### 4) Vertaa spreadeja symbolien välillä

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Hae kaikki symbolit
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# Järjestä spreadin mukaan (pienin ensin)
sorted_symbols = sorted(data.symbol_infos, key=lambda x: x.spread)

print("Symbolit, joilla pienimmät spreadit:")
print(f"{'Symboli':<10} {'Spread':<8} {'Bid':<10} {'Ask':<10}")
print("=" * 40)

for info in sorted_symbols[:20]:
    print(f"{info.name:<10} {info.spread:<8} {info.bid:<10.5f} {info.ask:<10.5f}")
```

### 5) Etsi kaupattavat symbolit tietyin kriteerein

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Hae kaikki symbolit
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# Suodata kriteerien mukaan
tradeable = []
for info in data.symbol_infos:
    # Tarkista, täyttääkö symboli kaupankäyntikriteerit
    if (info.spread < 50 and
        info.volume_min <= 0.01 and
        info.volume_max >= 1.0 and
        info.trade_contract_size > 0):

        tradeable.append({
            'name': info.name,
            'spread': info.spread,
            'min_volume': info.volume_min,
            'max_volume': info.volume_max,
            'contract_size': info.trade_contract_size
        })

print(f"Löytyi {len(tradeable)} kaupattavaa symbolia:")
for symbol in tradeable[:10]:
    print(f"{symbol['name']}: Spread={symbol['spread']}, "
          f"MinVol={symbol['min_volume']}, MaxVol={symbol['max_volume']}")
```

### 6) Rakenna symbolivertailutaulukko

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Hae tietyt symbolit
symbols_to_compare = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

for symbol in symbols_to_compare:
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if data.symbol_infos:
        info = data.symbol_infos[0]

        print(f"\n{info.name} - {info.sym_description}")
        print(f"  Spread: {info.spread} pistettä")
        print(f"  Tickin arvo: {info.trade_tick_value}")
        print(f"  Sopimuskoko: {info.trade_contract_size}")
        print(f"  Vähimmäis-/enimmäisvolyymi: {info.volume_min} / {info.volume_max}")
        print(f"  Swap long/short: {info.swap_long} / {info.swap_short}")
        print(f"  Alkumarginaali: {info.margin_initial}")
```

### 7) Hae symbolit aikakatkaisun kanssa

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone

# Luo pyyntö
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# Aseta määräaika
deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

try:
    data = await account.symbol_params_many(
        request,
        deadline=deadline
    )

    if data.symbol_infos:
        info = data.symbol_infos[0]
        print(f"{info.name}: Bid={info.bid}, Ask={info.ask}")

except Exception as e:
    print(f"Aikakatkaisu tai virhe: {e}")
```

### 8) Laske kaupankäyntikustannukset symbolin parametreista

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def calculate_trading_costs(account, symbol: str, volume: float):
    """Laske spread-kustannus ja marginaalivaatimus"""

    # Hae symbolin parametrit
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if not data.symbol_infos:
        print(f"Symbolia {symbol} ei löytynyt")
        return

    info = data.symbol_infos[0]

    # Laske spread-kustannus
    spread_points = info.spread
    tick_value = info.trade_tick_value
    spread_cost = spread_points * tick_value * volume

    # Marginaalivaatimus
    margin_initial = info.margin_initial

    print(f"\n{symbol} kaupankäyntikustannukset (Volyymi: {volume}):")
    print(f"  Spread: {spread_points} pistettä")
    print(f"  Spread-kustannus: ${spread_cost:.2f}")
    print(f"  Alkumarginaali: ${margin_initial:.2f}")
    print(f"  Tickin arvo: ${tick_value:.2f}")
    print(f"  Sopimuskoko: {info.trade_contract_size}")
    print(f"  Valuutta: {info.currency_base}/{info.currency_profit}")

    return {
        'spread_cost': spread_cost,
        'margin': margin_initial,
        'tick_value': tick_value
    }

# Käyttö
costs = await calculate_trading_costs(account, "EURUSD", 1.0)
```

---

## 📚 Katso myös

* [symbol_info_double](./symbol_info_double.md) - Hae yksittäinen double-ominaisuus
* [symbol_info_integer](./symbol_info_integer.md) - Hae yksittäinen integer-ominaisuus
* [symbol_info_string](./symbol_info_string.md) - Hae yksittäinen string-ominaisuus
* [symbol_info_tick](./symbol_info_tick.md) - Hae nykyisen tickin tiedot
* [symbol_name](./symbol_name.md) - Hae symbolin nimi indeksin perusteella

# Hente omfattende symbolparametere

> **Forespørsel:** hent alle symbolparametere på én gang (ANBEFALT for å hente flere egenskaper effektivt).

**API-informasjon:**

* **Lavnivå-API:** `MT5Account.symbol_params_many(...)` (definert i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.AccountHelper`
* **Proto-definisjon:** `SymbolParamsMany` (definert i `mt5-term-api-account-helper.proto`)

### RPC

* **Tjeneste:** `mt5_term_api.AccountHelper`
* **Metode:** `SymbolParamsMany(SymbolParamsManyRequest) -> SymbolParamsManyReply`
* **Lavnivåklient (generert):** `AccountHelperStub.SymbolParamsMany(request, metadata, timeout)`

## 💬 Det viktigste

* **Hva det er.** Hent omfattende symbolparametere i ett kall (100+ felt: priser, spread, margin, swap, volum).
* **Hvorfor du trenger det.** Den mest effektive metoden for å hente flere symbolegenskaper - ett kall i stedet for dusinvis av `symbol_info_*`-kall.
* **Når du bruker den.** Bruk denne for komplett symbolinformasjon. Bruk `symbol_info_*` bare for én bestemt egenskap.

---

## 🎯 Formål

Bruk den til å hente symboldata effektivt:

* Hent alle symbolparametere i ett effektivt kall
* Hent data for ett bestemt symbol eller alle symboler
* Bygg omfattende sammenligningstabeller for symboler
* Beregn handelskostnader og margin effektivt
* Filtrer og sorter symboler etter ulike kriterier
* Paginer gjennom store symbollister
* Unngå flere RPC-kall for samme symbol

---

## 📚 Veiledning

For en detaljert forklaring linje for linje med eksempler, se:
**-> [symbol_params_many - Slik virker det](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## Metodesignatur

```python
async def symbol_params_many(
    self,
    request: account_helper_pb2.SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.SymbolParamsManyData
```

**Forespørselsmelding:**

```protobuf
message SymbolParamsManyRequest {
  optional string symbol_name = 1;
  optional AH_SYMBOL_PARAMS_MANY_SORT_TYPE sort_type = 2;
  optional int32 page_number = 3;
  optional int32 items_per_page = 4;
}
```

**Svarsmelding:**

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

**Strukturen til SymbolParameters:**

Meldingen `SymbolParameters` inneholder **116 felt** gruppert etter kategori:

**1. Prisdata (9 felt)**

- `bid`, `ask`, `last` - Gjeldende priser
- `bid_high`, `bid_low` - Prisområde for bid
- `ask_high`, `ask_low` - Prisområde for ask
- `last_high`, `last_low` - Prisområde for last

**2. Volumdata (10 felt)**

- `volume`, `volume_high`, `volume_low` - Volum i lot
- `volume_real`, `volume_high_real`, `volume_low_real` - Reelt volum
- `volume_min`, `volume_max`, `volume_step`, `volume_limit` - Volumbegrensninger

**3. Spread og presisjon (4 felt)**

- `spread` - Gjeldende spread i punkter
- `spread_float` - Flagg for flytende spread
- `digits` - Desimalsiffer
- `point` - Punktverdi

**4. Kontrakt- og handelsparametere (10 felt)**

- `trade_contract_size` - Kontraktstørrelse
- `trade_tick_size` - Tick-størrelse
- `trade_tick_value`, `trade_tick_value_profit`, `trade_tick_value_loss` - Tick-verdier

- `trade_accrued_interest` - Påløpt rente
- `trade_face_value` - Pålydende verdi
- `trade_liquidity_rate` - Likviditetssats
- `trade_stops_level`, `trade_freeze_level` - Stoppnivåer

**5. Margin-krav (4 felt)**

- `margin_initial`, `margin_maintenance` - Innledende margin og vedlikeholdsmargin
- `margin_hedged` - Hedge-margin
- `margin_hedged_use_leg` - Bruk ben for hedge-margin

**6. Swap-data (11 felt)**

- `swap_long`, `swap_short` - Swap for long/short
- `swap_sunday`, `swap_monday`, `swap_tuesday`, `swap_wednesday`, `swap_thursday`, `swap_friday`, `swap_saturday` - Daglige swap
- `swap_mode` - Beregningsmodus for swap
- `swap_rollover_3days` - Dag for trippel swap

**7. Sesjonsstatistikk (14 felt)**

- `session_volume`, `session_turnover`, `session_interest` - Sesjonssummer
- `session_buy_orders_volume`, `session_sell_orders_volume` - Ordrevolum
- `session_open`, `session_close`, `session_aw` - Sesjonspriser
- `session_price_settlement` - Oppgjørspris
- `session_price_limit_min`, `session_price_limit_max` - Prisgrenser
- `session_deals` - Antall handler
- `session_buy_orders`, `session_sell_orders` - Antall ordre

**8. Opsjonsdata (3 felt)**

- `option_strike` - Strike-pris
- `option_mode` - Opsjonsmodus
- `option_right` - Opsjonsrett (call/put)

**9. Grekere og prising (8 felt)**

- `price_theoretical` - Teoretisk pris
- `price_delta`, `price_theta`, `price_gamma`, `price_vega`, `price_rho`, `price_omega` - Grekere
- `price_sensitivity` - Prissensitivitet

**10. Markedsstatistikk (2 felt)**

- `price_change` - Prisendring
- `price_volatility` - Volatilitet

**11. Tidsstempler (8 felt)**

- `time`, `time_msc` - Siste oppdateringstid (brokerens servertidssone)
- `start_time` - Starttid for handel
- `expiration_time` - Utløpstid
- `time_utc`, `time_msc_utc` - Siste oppdateringstid i UTC
- `start_time_utc`, `expiration_time_utc` - Starttid / utløpstid for handel i UTC

**12. Handelsmoduser (9 felt)**

- `trade_calc_mode` - Beregningsmodus
- `trade_mode` - Handelsmodus
- `trade_exe_mode` - Utførelsesmodus
- `expiration_mode` - Utløpsmodus for ordre
- `filling_mode` - Fyllingsmodus for ordre
- `order_mode` - Ordremodus
- `order_gtc_mode` - GTC-modus
- `chart_mode` - Diagrammodus
- `ticks_book_depth` - Bokdybde

**13. Identifikatorer og beskrivelse (11 felt)**

- `name` - Symbolnavn
- `sym_description` - Symbolbeskrivelse (merk: feltnavnet er `sym_description`, ikke `description`)
- `path` - Symbolsti
- `currency_base`, `currency_profit`, `currency_margin` - Valutaer
- `isin` - ISIN-kode
- `basis` - Grunnlag
- `category` - Kategori
- `page` - Side
- `formula` - Formel

**14. Klassifisering (6 felt)**

- `sector`, `sector_name` - Sektor
- `industry`, `industry_name` - Bransje
- `country` - Land
- `bank` - Bank

**15. Visning og status (6 felt)**

- `exist` - Symbolet finnes
- `select` - Symbolet er valgt
- `visible` - Symbolet er synlig
- `subscription_delay` - Abonnementsforsinkelse
- `background_color` - Bakgrunnsfarge
- `custom` - Egendefinerte data

**16. Børs (1 felt)**

- `exchange` - Børsnavn

**Totalt: 116 felt** som gir omfattende symbolinformasjon i ett effektivt kall.

---

## 🔽 Inndata

| Parameter     | Type                                              | Beskrivelse                                                     |
| ------------- | ------------------------------------------------- | --------------------------------------------------------------- |
| `request`     | `SymbolParamsManyRequest` (påkrevd)               | Forespørselsobjekt med filter-/pagineringsparametere             |
| `deadline`    | `datetime` (valgfri)                              | Deadline for gRPC-kallet (UTC datetime)                         |
| `cancellation_event` | `asyncio.Event` (valgfri)                  | Hendelse for å avbryte operasjonen                              |

### Forespørselsfelt:

| Felt            | Type                                | Beskrivelse                                      |
| --------------- | ----------------------------------- | ------------------------------------------------ |
| `symbol_name`   | `string` (valgfri)                  | Filtrer etter symbolnavn (utelatt eller tom = alle symboler) |
| `sort_type`     | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (valgfri) | Sorteringsrekkefølge for resultater     |
| `page_number`   | `int32` (valgfri)                   | Sidenummer for paginering (nullbasert, standard 0) |
| `items_per_page`| `int32` (valgfri)                   | Elementer per side (0 eller utelatt = alle elementer) |

---

## ⬆️ Utdata

| Felt           | Type                        | Python-type              | Beskrivelse                              |
| -------------- | --------------------------- | ------------------------ | ---------------------------------------- |
| `symbol_infos` | `repeated SymbolParameters` | `list[SymbolParameters]` | Liste over objekter med symbolparametere |
| `symbols_total`| `int32`                     | `int`                    | Totalt antall symboler                   |
| `page_number`  | `int32` (valgfri)           | `int`                    | Gjeldende sidenummer                     |
| `items_per_page`| `int32` (valgfri)          | `int`                    | Elementer per side                       |

**Returverdi:** Metoden returnerer et `SymbolParamsManyData`-objekt med liste over symbolparametere og pagineringsinfo.

---

## 🧱 Relaterte enum (fra proto)

> **Merknad:** Alle enum nås fra modulen `mt5_term_api_account_helper_pb2`. Denne metoden bruker **14 enum** med **231 konstanter totalt**.

### `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (forespørselsparameter)

| Konstant | Verdi | Beskrivelse |
|----------|-------|-------------|
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC` | 0 | Symbolnavn stigende (A-Å) |
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_DESC` | 1 | Symbolnavn synkende (Å-A) |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_ASC` | 2 | MQL-indeks stigende |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_DESC` | 3 | MQL-indeks synkende |

### `BMT5_ENUM_SYMBOL_CHART_MODE` (for feltet `chart_mode`)

| Konstant | Verdi | Beskrivelse |
|----------|-------|-------------|
| `BMT5_SYMBOL_CHART_MODE_BID` | 0 | Søyler basert på bid-priser |
| `BMT5_SYMBOL_CHART_MODE_LAST` | 1 | Søyler basert på last-priser |

### `BMT5_ENUM_ORDER_TYPE_FILLING` (for feltet `filling_mode`)

| Konstant | Verdi | Beskrivelse |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill - fyll helt eller avbryt |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel - fyll tilgjengelig volum |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Return-utførelsesmodus |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel - plasser ordre i boken |

### `BMT5_ENUM_SYMBOL_INDUSTRY` (for feltet `industry`)

| Konstant | Verdi | Beskrivelse |
|----------|-------|-------------|
| `BMT5_INDUSTRY_UNDEFINED` | 0 | Udefinert |
| `BMT5_INDUSTRY_AGRICULTURAL_INPUTS` | 1 | Landbruksinnsatsvarer |
| `BMT5_INDUSTRY_ALUMINIUM` | 2 | Aluminium |
| `BMT5_INDUSTRY_BUILDING_MATERIALS` | 3 | Byggematerialer |
| `BMT5_INDUSTRY_CHEMICALS` | 4 | Kjemikalier |
| `BMT5_INDUSTRY_COKING_COAL` | 5 | Kokskull |
| `BMT5_INDUSTRY_COPPER` | 6 | Kobber |
| `BMT5_INDUSTRY_GOLD` | 7 | Gull |
| `BMT5_INDUSTRY_LUMBER_WOOD` | 8 | Tømmer og tre |
| `BMT5_INDUSTRY_INDUSTRIAL_METALS` | 9 | Industrimetaller |
| `BMT5_INDUSTRY_PRECIOUS_METALS` | 10 | Edelmetaller |
| `BMT5_INDUSTRY_PAPER` | 11 | Papir |
| `BMT5_INDUSTRY_SILVER` | 12 | Sølv |
| `BMT5_INDUSTRY_SPECIALTY_CHEMICALS` | 13 | Spesialkjemikalier |
| `BMT5_INDUSTRY_STEEL` | 14 | Stål |
| `BMT5_INDUSTRY_ADVERTISING` | 15 | Reklame |
| `BMT5_INDUSTRY_BROADCASTING` | 16 | Kringkasting |
| `BMT5_INDUSTRY_GAMING_MULTIMEDIA` | 17 | Spill og multimedia |
| `BMT5_INDUSTRY_ENTERTAINMENT` | 18 | Underholdning |
| `BMT5_INDUSTRY_INTERNET_CONTENT` | 19 | Nettinnhold |
| `BMT5_INDUSTRY_PUBLISHING` | 20 | Forlagsvirksomhet |
| `BMT5_INDUSTRY_TELECOM` | 21 | Telekommunikasjon |
| `BMT5_INDUSTRY_APPAREL_MANUFACTURING` | 22 | Klesproduksjon |
| `BMT5_INDUSTRY_APPAREL_RETAIL` | 23 | Klesdetaljhandel |
| `BMT5_INDUSTRY_AUTO_MANUFACTURERS` | 24 | Bilprodusenter |
| `BMT5_INDUSTRY_AUTO_PARTS` | 25 | Bildeler |
| `BMT5_INDUSTRY_AUTO_DEALERSHIP` | 26 | Bilforhandlere |
| `BMT5_INDUSTRY_DEPARTMENT_STORES` | 27 | Varehus |
| `BMT5_INDUSTRY_FOOTWEAR_ACCESSORIES` | 28 | Fottøy og tilbehør |
| `BMT5_INDUSTRY_FURNISHINGS` | 29 | Innredning |
| `BMT5_INDUSTRY_GAMBLING` | 30 | Pengespill |
| `BMT5_INDUSTRY_HOME_IMPROV_RETAIL` | 31 | Detaljhandel for hjemmeforbedring |
| `BMT5_INDUSTRY_INTERNET_RETAIL` | 32 | Netthandel |
| `BMT5_INDUSTRY_LEISURE` | 33 | Fritid |
| `BMT5_INDUSTRY_LODGING` | 34 | Overnatting |
| `BMT5_INDUSTRY_LUXURY_GOODS` | 35 | Luksusvarer |
| `BMT5_INDUSTRY_PACKAGING_CONTAINERS` | 36 | Emballasje og beholdere |
| `BMT5_INDUSTRY_PERSONAL_SERVICES` | 37 | Personlige tjenester |
| `BMT5_INDUSTRY_RECREATIONAL_VEHICLES` | 38 | Fritidskjøretøy |
| `BMT5_INDUSTRY_RESIDENT_CONSTRUCTION` | 39 | Boligbygging |
| `BMT5_INDUSTRY_RESORTS_CASINOS` | 40 | Feriesteder og kasinoer |
| `BMT5_INDUSTRY_RESTAURANTS` | 41 | Restauranter |
| `BMT5_INDUSTRY_SPECIALTY_RETAIL` | 42 | Spesialisert detaljhandel |
| `BMT5_INDUSTRY_TEXTILE_MANUFACTURING` | 43 | Tekstilproduksjon |
| `BMT5_INDUSTRY_TRAVEL_SERVICES` | 44 | Reisetjenester |
| `BMT5_INDUSTRY_BEVERAGES_BREWERS` | 45 | Drikkevarer - bryggerier |
| `BMT5_INDUSTRY_BEVERAGES_NON_ALCO` | 46 | Drikkevarer - alkoholfritt |
| `BMT5_INDUSTRY_BEVERAGES_WINERIES` | 47 | Drikkevarer - vingårder |
| `BMT5_INDUSTRY_CONFECTIONERS` | 48 | Konfektprodusenter |
| `BMT5_INDUSTRY_DISCOUNT_STORES` | 49 | Lavprisbutikker |
| `BMT5_INDUSTRY_EDUCATION_TRAINIG` | 50 | Utdanning og opplæring |
| `BMT5_INDUSTRY_FARM_PRODUCTS` | 51 | Gårdsprodukter |
| `BMT5_INDUSTRY_FOOD_DISTRIBUTION` | 52 | Matdistribusjon |
| `BMT5_INDUSTRY_GROCERY_STORES` | 53 | Dagligvarebutikker |
| `BMT5_INDUSTRY_HOUSEHOLD_PRODUCTS` | 54 | Husholdningsprodukter |
| `BMT5_INDUSTRY_PACKAGED_FOODS` | 55 | Ferdigpakket mat |
| `BMT5_INDUSTRY_TOBACCO` | 56 | Tobakk |
| `BMT5_INDUSTRY_OIL_GAS_DRILLING` | 57 | Olje- og gassboring |
| `BMT5_INDUSTRY_OIL_GAS_EP` | 58 | Olje og gass, leting og produksjon |
| `BMT5_INDUSTRY_OIL_GAS_EQUIPMENT` | 59 | Olje- og gassutstyr |
| `BMT5_INDUSTRY_OIL_GAS_INTEGRATED` | 60 | Integrert olje og gass |
| `BMT5_INDUSTRY_OIL_GAS_MIDSTREAM` | 61 | Midstream olje og gass |
| `BMT5_INDUSTRY_OIL_GAS_REFINING` | 62 | Olje- og gassraffinering |
| `BMT5_INDUSTRY_THERMAL_COAL` | 63 | Termisk kull |
| `BMT5_INDUSTRY_URANIUM` | 64 | Uran |
| `BMT5_INDUSTRY_EXCHANGE_TRADED_FUND` | 65 | Børshandlet fond |
| `BMT5_INDUSTRY_ASSETS_MANAGEMENT` | 66 | Kapitalforvaltning |
| `BMT5_INDUSTRY_BANKS_DIVERSIFIED` | 67 | Banker - diversifiserte |
| `BMT5_INDUSTRY_BANKS_REGIONAL` | 68 | Banker - regionale |
| `BMT5_INDUSTRY_CAPITAL_MARKETS` | 69 | Kapitalmarkeder |
| `BMT5_INDUSTRY_CLOSE_END_FUND_DEBT` | 70 | Lukket fond - gjeld |
| `BMT5_INDUSTRY_CLOSE_END_FUND_EQUITY` | 71 | Lukket fond - egenkapital |
| `BMT5_INDUSTRY_CLOSE_END_FUND_FOREIGN` | 72 | Lukket fond - utenlandsk |
| `BMT5_INDUSTRY_CREDIT_SERVICES` | 73 | Kredittjenester |
| `BMT5_INDUSTRY_FINANCIAL_CONGLOMERATE` | 74 | Finanskonsern |
| `BMT5_INDUSTRY_FINANCIAL_DATA_EXCHANGE` | 75 | Finansdata og børser |
| `BMT5_INDUSTRY_INSURANCE_BROKERS` | 76 | Forsikringsmeglere |
| `BMT5_INDUSTRY_INSURANCE_DIVERSIFIED` | 77 | Forsikring - diversifisert |
| `BMT5_INDUSTRY_INSURANCE_LIFE` | 78 | Forsikring - liv |
| `BMT5_INDUSTRY_INSURANCE_PROPERTY` | 79 | Forsikring - skade |
| `BMT5_INDUSTRY_INSURANCE_REINSURANCE` | 80 | Forsikring - gjenforsikring |
| `BMT5_INDUSTRY_INSURANCE_SPECIALTY` | 81 | Forsikring - spesialisert |
| `BMT5_INDUSTRY_MORTGAGE_FINANCE` | 82 | Boliglånsfinansiering |
| `BMT5_INDUSTRY_SHELL_COMPANIES` | 83 | Skallselskaper |
| `BMT5_INDUSTRY_BIOTECHNOLOGY` | 84 | Bioteknologi |
| `BMT5_INDUSTRY_DIAGNOSTICS_RESEARCH` | 85 | Diagnostikk og forskning |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS` | 86 | Legemiddelprodusenter - generelle |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS_SPEC` | 87 | Legemiddelprodusenter - spesialiserte |
| `BMT5_INDUSTRY_HEALTHCARE_PLANS` | 88 | Helseplaner |
| `BMT5_INDUSTRY_HEALTH_INFORMATION` | 89 | Informasjonstjenester for helse |
| `BMT5_INDUSTRY_MEDICAL_FACILITIES` | 90 | Medisinske behandlingsfasiliteter |
| `BMT5_INDUSTRY_MEDICAL_DEVICES` | 91 | Medisinsk utstyr |
| `BMT5_INDUSTRY_MEDICAL_DISTRIBUTION` | 92 | Medisinsk distribusjon |
| `BMT5_INDUSTRY_MEDICAL_INSTRUMENTS` | 93 | Medisinske instrumenter og forbruksmateriell |
| `BMT5_INDUSTRY_PHARM_RETAILERS` | 94 | Apotekkjeder |
| `BMT5_INDUSTRY_AEROSPACE_DEFENSE` | 95 | Luftfart og forsvar |
| `BMT5_INDUSTRY_AIRLINES` | 96 | Flyselskaper |
| `BMT5_INDUSTRY_AIRPORTS_SERVICES` | 97 | Flyplasser og lufttjenester |
| `BMT5_INDUSTRY_BUILDING_PRODUCTS` | 98 | Byggeprodukter og utstyr |
| `BMT5_INDUSTRY_BUSINESS_EQUIPMENT` | 99 | Kontorutstyr og forbruksmateriell |
| `BMT5_INDUSTRY_CONGLOMERATES` | 100 | Konglomerater |
| `BMT5_INDUSTRY_CONSULTING_SERVICES` | 101 | Konsulenttjenester |
| `BMT5_INDUSTRY_ELECTRICAL_EQUIPMENT` | 102 | Elektrisk utstyr og deler |
| `BMT5_INDUSTRY_ENGINEERING_CONSTRUCTION` | 103 | Ingeniørarbeid og bygg |
| `BMT5_INDUSTRY_FARM_HEAVY_MACHINERY` | 104 | Landbruks- og anleggsmaskiner |
| `BMT5_INDUSTRY_INDUSTRIAL_DISTRIBUTION` | 105 | Industridistribusjon |
| `BMT5_INDUSTRY_INFRASTRUCTURE_OPERATIONS` | 106 | Infrastrukturdrift |
| `BMT5_INDUSTRY_FREIGHT_LOGISTICS` | 107 | Frakt- og logistikktjenester |
| `BMT5_INDUSTRY_MARINE_SHIPPING` | 108 | Sjøtransport |
| `BMT5_INDUSTRY_METAL_FABRICATION` | 109 | Metallbearbeiding |
| `BMT5_INDUSTRY_POLLUTION_CONTROL` | 110 | Forurensnings- og rensekontroll |
| `BMT5_INDUSTRY_RAILROADS` | 111 | Jernbane |
| `BMT5_INDUSTRY_RENTAL_LEASING` | 112 | Utleie- og leasingtjenester |
| `BMT5_INDUSTRY_SECURITY_PROTECTION` | 113 | Sikkerhets- og vakttjenester |
| `BMT5_INDUSTRY_SPEALITY_BUSINESS_SERVICES` | 114 | Spesialiserte forretningstjenester |
| `BMT5_INDUSTRY_SPEALITY_MACHINERY` | 115 | Spesialiserte industrimaskiner |
| `BMT5_INDUSTRY_STUFFING_EMPLOYMENT` | 116 | Bemanning og rekruttering |
| `BMT5_INDUSTRY_TOOLS_ACCESSORIES` | 117 | Verktøy og tilbehør |
| `BMT5_INDUSTRY_TRUCKING` | 118 | Lastebiltransport |
| `BMT5_INDUSTRY_WASTE_MANAGEMENT` | 119 | Avfallshåndtering |
| `BMT5_INDUSTRY_REAL_ESTATE_DEVELOPMENT` | 120 | Eiendom - utvikling |
| `BMT5_INDUSTRY_REAL_ESTATE_DIVERSIFIED` | 121 | Eiendom - diversifisert |
| `BMT5_INDUSTRY_REAL_ESTATE_SERVICES` | 122 | Eiendomstjenester |
| `BMT5_INDUSTRY_REIT_DIVERSIFIED` | 123 | REIT - diversifisert |
| `BMT5_INDUSTRY_REIT_HEALTCARE` | 124 | REIT - helsefasiliteter |
| `BMT5_INDUSTRY_REIT_HOTEL_MOTEL` | 125 | REIT - hotell og motell |
| `BMT5_INDUSTRY_REIT_INDUSTRIAL` | 126 | REIT - industri |
| `BMT5_INDUSTRY_REIT_MORTAGE` | 127 | REIT - boliglån |
| `BMT5_INDUSTRY_REIT_OFFICE` | 128 | REIT - kontor |
| `BMT5_INDUSTRY_REIT_RESIDENTAL` | 129 | REIT - bolig |
| `BMT5_INDUSTRY_REIT_RETAIL` | 130 | REIT - detaljhandel |
| `BMT5_INDUSTRY_REIT_SPECIALITY` | 131 | REIT - spesialisert |
| `BMT5_INDUSTRY_COMMUNICATION_EQUIPMENT` | 132 | Kommunikasjonsutstyr |
| `BMT5_INDUSTRY_COMPUTER_HARDWARE` | 133 | Datamaskinvare |
| `BMT5_INDUSTRY_CONSUMER_ELECTRONICS` | 134 | Forbrukerelektronikk |
| `BMT5_INDUSTRY_ELECTRONIC_COMPONENTS` | 135 | Elektroniske komponenter |
| `BMT5_INDUSTRY_ELECTRONIC_DISTRIBUTION` | 136 | Distribusjon av elektronikk og datamaskiner |
| `BMT5_INDUSTRY_IT_SERVICES` | 137 | IT-tjenester |
| `BMT5_INDUSTRY_SCIENTIFIC_INSTRUMENTS` | 138 | Vitenskapelige og tekniske instrumenter |
| `BMT5_INDUSTRY_SEMICONDUCTOR_EQUIPMENT` | 139 | Halvlederutstyr og materialer |
| `BMT5_INDUSTRY_SEMICONDUCTORS` | 140 | Halvledere |
| `BMT5_INDUSTRY_SOFTWARE_APPLICATION` | 141 | Programvare - applikasjon |
| `BMT5_INDUSTRY_SOFTWARE_INFRASTRUCTURE` | 142 | Programvare - infrastruktur |
| `BMT5_INDUSTRY_SOLAR` | 143 | Solenergi |
| `BMT5_INDUSTRY_UTILITIES_DIVERSIFIED` | 144 | Kraft - diversifisert |
| `BMT5_INDUSTRY_UTILITIES_POWERPRODUCERS` | 145 | Kraft - uavhengige kraftprodusenter |
| `BMT5_INDUSTRY_UTILITIES_RENEWABLE` | 146 | Kraft - fornybar |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_ELECTRIC` | 147 | Kraft - regulert elektrisitet |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_GAS` | 148 | Kraft - regulert gass |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_WATER` | 149 | Kraft - regulert vann |
| `BMT5_INDUSTRY_UTILITIES_FIRST` | 150 | Kraft først (områdemarkør) |
| `BMT5_INDUSTRY_UTILITIES_LAST` | 151 | Kraft sist (områdemarkør) |

### `BMT5_ENUM_SYMBOL_OPTION_MODE` (for feltet `option_mode`)

**Python-konstanter:**

| Konstant | Verdi | Beskrivelse |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_MODE_EUROPEAN` | 0 | Europeisk opsjon - utøves bare ved utløp |
| `BMT5_SYMBOL_OPTION_MODE_AMERICAN` | 1 | Amerikansk opsjon - kan utøves når som helst |

### `BMT5_ENUM_SYMBOL_OPTION_RIGHT` (for feltet `option_right`)

**Python-konstanter:**

| Konstant | Verdi | Beskrivelse |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_RIGHT_CALL` | 0 | Call-opsjon - rett til å kjøpe |
| `BMT5_SYMBOL_OPTION_RIGHT_PUT` | 1 | Put-opsjon - rett til å selge |

### `BMT5_ENUM_SYMBOL_ORDER_GTC_MODE` (for feltet `order_gtc_mode`)

**Python-konstanter:**

| Konstant | Verdi | Beskrivelse |
|----------|-------|-------------|
| `BMT5_SYMBOL_ORDERS_GTC` | 0 | Good Till Cancelled-ordre tillatt |
| `BMT5_SYMBOL_ORDERS_DAILY` | 1 | Bare dagsordre |
| `BMT5_SYMBOL_ORDERS_DAILY_EXCLUDING_STOPS` | 2 | Daglig, unntatt stopp |

### `BMT5_ENUM_ORDER_TYPE` (for feltet `order_mode`)

**Python-konstanter:**

| Konstant | Verdi | Beskrivelse |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Markedsordre for kjøp |
| `BMT5_ORDER_TYPE_SELL` | 1 | Markedsordre for salg |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Ventende Buy Limit-ordre |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Ventende Sell Limit-ordre |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Ventende Buy Stop-ordre |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Ventende Sell Stop-ordre |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Ventende Buy Stop Limit-ordre |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Ventende Sell Stop Limit-ordre |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Close By-ordre |

### `BMT5_ENUM_SYMBOL_SECTOR` (for feltet `sector`)

**Python-konstanter:**

| Konstant | Verdi | Beskrivelse |
|----------|-------|-------------|
| `BMT5_SECTOR_UNDEFINED` | 0 | Udefinert sektor |
| `BMT5_SECTOR_BASIC_MATERIALS` | 1 | Råvarer |
| `BMT5_SECTOR_COMMUNICATION_SERVICES` | 2 | Kommunikasjonstjenester |
| `BMT5_SECTOR_CONSUMER_CYCLICAL` | 3 | Syklisk forbruk |
| `BMT5_SECTOR_CONSUMER_DEFENSIVE` | 4 | Defensivt forbruk |
| `BMT5_SECTOR_CURRENCY` | 5 | Valuta |
| `BMT5_SECTOR_CURRENCY_CRYPTO` | 6 | Kryptovaluta |
| `BMT5_SECTOR_ENERGY` | 7 | Energi |
| `BMT5_SECTOR_FINANCIAL` | 8 | Finans |
| `BMT5_SECTOR_HEALTHCARE` | 9 | Helse |
| `BMT5_SECTOR_INDUSTRIALS` | 10 | Industri |
| `BMT5_SECTOR_REAL_ESTATE` | 11 | Eiendom |
| `BMT5_SECTOR_TECHNOLOGY` | 12 | Teknologi |
| `BMT5_SECTOR_UTILITIES` | 13 | Kraft |

### `BMT5_ENUM_SYMBOL_SWAP_MODE` (for feltet `swap_mode`)

**Python-konstanter:**

| Konstant | Verdi | Beskrivelse |
|----------|-------|-------------|
| `BMT5_SYMBOL_SWAP_MODE_DISABLED` | 0 | Ingen swap |
| `BMT5_SYMBOL_SWAP_MODE_POINTS` | 1 | Swap i punkter |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_SYMBOL` | 2 | Swap i symbolets basisvaluta |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_MARGIN` | 3 | Swap i margin-valuta |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_DEPOSIT` | 4 | Swap i innskuddsvaluta |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_PROFIT` | 5 | Swap i fortjenestevaluta |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_CURRENT` | 6 | Årlig rente fra gjeldende pris |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_OPEN` | 7 | Årlig rente fra åpningspris |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_CURRENT` | 8 | Gjenåpne til gjeldende pris |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_BID` | 9 | Gjenåpne til bid-pris |

### `BMT5_ENUM_DAY_OF_WEEK` (for feltet `swap_rollover_3days`)

**Python-konstanter:**

| Konstant | Verdi | Beskrivelse |
|----------|-------|-------------|
| `BMT5_SUNDAY` | 0 | Søndag |
| `BMT5_MONDAY` | 1 | Mandag |
| `BMT5_TUESDAY` | 2 | Tirsdag |
| `BMT5_WEDNESDAY` | 3 | Onsdag |
| `BMT5_THURSDAY` | 4 | Torsdag |
| `BMT5_FRIDAY` | 5 | Fredag |
| `BMT5_SATURDAY` | 6 | Lørdag |

### `BMT5_ENUM_SYMBOL_CALC_MODE` (for feltet `trade_calc_mode`)

**Python-konstanter:**

| Konstant | Verdi | Beskrivelse |
|----------|-------|-------------|
| `BMT5_SYMBOL_CALC_MODE_FOREX` | 0 | Forex-modus |
| `BMT5_SYMBOL_CALC_MODE_FOREX_NO_LEVERAGE` | 1 | Forex uten leverage |
| `BMT5_SYMBOL_CALC_MODE_FUTURES` | 2 | Futures |
| `BMT5_SYMBOL_CALC_MODE_CFD` | 3 | CFD |
| `BMT5_SYMBOL_CALC_MODE_CFDINDEX` | 4 | CFD-indeks |
| `BMT5_SYMBOL_CALC_MODE_CFDLEVERAGE` | 5 | CFD med leverage |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS` | 6 | Børsaksjer |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES` | 7 | Børsfutures |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES_FORTS` | 8 | FORTS-futures |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS` | 9 | Børsobligasjoner |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS_MOEX` | 10 | MOEX-aksjer |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS_MOEX` | 11 | MOEX-obligasjoner |
| `BMT5_SYMBOL_CALC_MODE_SERV_COLLATERAL` | 12 | Tjenestesikkerhet |

### `BMT5_ENUM_SYMBOL_TRADE_EXECUTION` (for feltet `trade_exe_mode`)

**Python-konstanter:**

| Konstant | Verdi | Beskrivelse |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_EXECUTION_REQUEST` | 0 | Utførelse på forespørsel |
| `BMT5_SYMBOL_TRADE_EXECUTION_INSTANT` | 1 | Øyeblikkelig utførelse |
| `BMT5_SYMBOL_TRADE_EXECUTION_MARKET` | 2 | Markedsutførelse |
| `BMT5_SYMBOL_TRADE_EXECUTION_EXCHANGE` | 3 | Børsutførelse |

### `BMT5_ENUM_SYMBOL_TRADE_MODE` (for feltet `trade_mode`)

**Python-konstanter:**

| Konstant | Verdi | Beskrivelse |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_MODE_DISABLED` | 0 | Handel deaktivert |
| `BMT5_SYMBOL_TRADE_MODE_LONGONLY` | 1 | Bare long tillatt |
| `BMT5_SYMBOL_TRADE_MODE_SHORTONLY` | 2 | Bare short tillatt |
| `BMT5_SYMBOL_TRADE_MODE_CLOSEONLY` | 3 | Bare lukking |
| `BMT5_SYMBOL_TRADE_MODE_FULL` | 4 | Full handelsmodus |

---

## 🧩 Merknader og tips

* **Automatisk ny tilkobling:** Innebygd beskyttelse mot forbigående gRPC-feil med automatisk ny tilkobling via `execute_with_reconnect`.
* **Standard tidsavbrudd:** Hvis `deadline` er `None`, venter metoden uten tidsgrense (eller til serverens tidsavbrudd).
* **ANBEFALT metode:** Dette er den mest effektive måten å hente symboldata på - ett kall returnerer 100+ felt.
* **Ytelse:** Å hente alle parametere i ett kall er vesentlig raskere enn flere `symbol_info_*`-kall.
* **Oppbygging av forespørsel:** Opprett et `SymbolParamsManyRequest`-objekt og sett ønskede felt.
* **Spørring om ett symbol:** Sett `symbol_name` i forespørselen for å hente data for ett bestemt symbol.
* **Spørring om alle symboler:** La `symbol_name` stå tomt for å hente alle symboler.
* **Paginering:** Bruk `page_number` og `items_per_page` for store symbollister for å styre nyttelaststørrelsen.
* **Sorteringsrekkefølge:** Bruk `sort_type` for å styre rekkefølgen på resultatene (alfabetisk eller etter MQL-indeks).
* **Felttilgang:** Les felt direkte fra `SymbolParameters`-objekter (f.eks. `info.bid`, `info.spread`).
* **Omfattende data:** Hver `SymbolParameters` inneholder 112 felt, blant annet priser, volum, margin, swap, sesjonstider osv.
* **Nullverdier:** Noen felt kan være null hvis de ikke gjelder for symboltypen.

---

## 🔗 Brukseksempler

### 1) Hent alle parametere for ett symbol (ANBEFALT)

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Opprett forespørsel for ett symbol
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# Hent alle EURUSD-parametere
data = await account.symbol_params_many(request)

if data.symbol_infos:
    info = data.symbol_infos[0]

    print(f"Symbol: {info.name}")
    print(f"Beskrivelse: {info.sym_description}")
    print(f"BID: {info.bid}")
    print(f"ASK: {info.ask}")
    print(f"Spread: {info.spread} punkter")
    print(f"Siffer: {info.digits}")
    print(f"Kontraktstørrelse: {info.trade_contract_size}")
    print(f"Tick-verdi: {info.trade_tick_value}")
    print(f"Minste volum: {info.volume_min}")
    print(f"Største volum: {info.volume_max}")
    print(f"Volumsteg: {info.volume_step}")
    print(f"Swap long: {info.swap_long}")
    print(f"Swap short: {info.swap_short}")
```

### 2) Hent alle symboler med paginering

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Opprett forespørsel med paginering
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = 0
request.items_per_page = 100
request.sort_type = account_helper_pb2.AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC

# Hent første side
data = await account.symbol_params_many(request)

print(f"Totalt antall symboler: {data.symbols_total}")
print(f"Hentet: {len(data.symbol_infos)} symboler på side {data.page_number}")
print(f"Elementer per side: {data.items_per_page}")

# Vis de første 10 symbolene
for info in data.symbol_infos[:10]:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

### 3) Iterer gjennom alle sider

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def get_all_symbols(account):
    """Hent alle symboler med paginering"""

    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        # Opprett forespørsel for gjeldende side
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        # Hent side
        data = await account.symbol_params_many(request)

        # Legg symboler til i listen
        all_symbols.extend(data.symbol_infos)

        print(f"Side {page_number}: Hentet {len(data.symbol_infos)} symboler")

        # Sjekk om vi har fått alle symboler
        if len(all_symbols) >= data.symbols_total:
            break

        # Sjekk om denne siden var tom
        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"Totalt hentede symboler: {len(all_symbols)}")
    return all_symbols

# Bruk
symbols = await get_all_symbols(account)
```

### 4) Sammenlign spread på tvers av symboler

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Hent alle symboler
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# Sorter etter spread (lavest først)
sorted_symbols = sorted(data.symbol_infos, key=lambda x: x.spread)

print("Symboler med lavest spread:")
print(f"{'Symbol':<10} {'Spread':<8} {'Bid':<10} {'Ask':<10}")
print("=" * 40)

for info in sorted_symbols[:20]:
    print(f"{info.name:<10} {info.spread:<8} {info.bid:<10.5f} {info.ask:<10.5f}")
```

### 5) Finn handlebare symboler med bestemte kriterier

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Hent alle symboler
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# Filtrer etter kriterier
tradeable = []
for info in data.symbol_infos:
    # Sjekk om symbolet oppfyller handelskriteriene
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

print(f"Fant {len(tradeable)} handlebare symboler:")
for symbol in tradeable[:10]:
    print(f"{symbol['name']}: Spread={symbol['spread']}, "
          f"MinVol={symbol['min_volume']}, MaxVol={symbol['max_volume']}")
```

### 6) Bygg sammenligningstabell for symboler

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Hent bestemte symboler
symbols_to_compare = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

for symbol in symbols_to_compare:
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if data.symbol_infos:
        info = data.symbol_infos[0]

        print(f"\n{info.name} - {info.sym_description}")
        print(f"  Spread: {info.spread} punkter")
        print(f"  Tick-verdi: {info.trade_tick_value}")
        print(f"  Kontraktstørrelse: {info.trade_contract_size}")
        print(f"  Min/maks volum: {info.volume_min} / {info.volume_max}")
        print(f"  Swap long/short: {info.swap_long} / {info.swap_short}")
        print(f"  Innledende margin: {info.margin_initial}")
```

### 7) Hent symboler med tidsavbrudd

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone

# Opprett forespørsel
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# Sett deadline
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
    print(f"Tidsavbrudd eller feil: {e}")
```

### 8) Beregn handelskostnader fra symbolparametere

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def calculate_trading_costs(account, symbol: str, volume: float):
    """Beregn spread-kostnad og margin-krav"""

    # Hent symbolparametere
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if not data.symbol_infos:
        print(f"Symbol {symbol} ble ikke funnet")
        return

    info = data.symbol_infos[0]

    # Beregn spread-kostnad
    spread_points = info.spread
    tick_value = info.trade_tick_value
    spread_cost = spread_points * tick_value * volume

    # Margin-krav
    margin_initial = info.margin_initial

    print(f"\n{symbol} handelskostnader (volum: {volume}):")
    print(f"  Spread: {spread_points} punkter")
    print(f"  Spread-kostnad: ${spread_cost:.2f}")
    print(f"  Innledende margin: ${margin_initial:.2f}")
    print(f"  Tick-verdi: ${tick_value:.2f}")
    print(f"  Kontraktstørrelse: {info.trade_contract_size}")
    print(f"  Valuta: {info.currency_base}/{info.currency_profit}")

    return {
        'spread_cost': spread_cost,
        'margin': margin_initial,
        'tick_value': tick_value
    }

# Bruk
costs = await calculate_trading_costs(account, "EURUSD", 1.0)
```

---

## 📚 Se også

* [symbol_info_double](./symbol_info_double.md) - Hent én double-egenskap
* [symbol_info_integer](./symbol_info_integer.md) - Hent én heltallsegenskap
* [symbol_info_string](./symbol_info_string.md) - Hent én strengegenskap
* [symbol_info_tick](./symbol_info_tick.md) - Hent gjeldende tick-data
* [symbol_name](./symbol_name.md) - Hent symbolnavn etter indeks

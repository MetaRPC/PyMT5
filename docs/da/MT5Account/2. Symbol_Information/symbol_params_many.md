# Hent omfattende symbol-parametre

> **Anmodning:** hent alle symbol-parametre på én gang (ANBEFALES til effektiv hentning af flere egenskaber).

**API-information:**

* **Lav-niveau-API:** `MT5Account.symbol_params_many(...)` (defineret i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.AccountHelper`
* **Proto-definition:** `SymbolParamsMany` (defineret i `mt5-term-api-account-helper.proto`)

### RPC

* **Service:** `mt5_term_api.AccountHelper`
* **Metode:** `SymbolParamsMany(SymbolParamsManyRequest) -> SymbolParamsManyReply`
* **Lav-niveau-klient (genereret):** `AccountHelperStub.SymbolParamsMany(request, metadata, timeout)`

## 💬 Kun det væsentlige

* **Hvad det er.** Hent omfattende symbol-parametre i ét kald (100+ felter: priser, spreads, margins, swaps, volumener).
* **Hvorfor du har brug for det.** Den mest effektive metode til at hente flere symbol-egenskaber - et enkelt kald i stedet for snesevis af `symbol_info_*`-kald.
* **Hvornår du skal bruge det.** Brug den til at hente komplet symbolinformation. Brug kun `symbol_info_*` til enkelte, specifikke egenskaber.

---

## 🎯 Formål

Brug den til effektivt at hente symboldata:

* Hent alle symbol-parametre i ét effektivt kald
* Hent data for ét specifikt symbol eller alle symboler
* Byg omfattende tabeller til sammenligning af symboler
* Beregn handelsomkostninger og margins effektivt
* Filtrér og sortér symboler efter forskellige kriterier
* Paginér gennem store symbollister
* Undgå flere RPC-kald for det samme symbol

---

## 📚 Tutorial

For en detaljeret linje-for-linje-forklaring med eksempler, se:
**-> [symbol_params_many - Sådan virker det](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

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

**Anmodningsmeddelelse:**

```protobuf
message SymbolParamsManyRequest {
  optional string symbol_name = 1;
  optional AH_SYMBOL_PARAMS_MANY_SORT_TYPE sort_type = 2;
  optional int32 page_number = 3;
  optional int32 items_per_page = 4;
}
```

**Svarmeddelelse:**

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

**SymbolParameters-strukturen:**

`SymbolParameters`-meddelelsen indeholder **116 felter** grupperet efter kategori:

**1. Prisdata (9 felter)**

- `bid`, `ask`, `last` - Aktuelle priser
- `bid_high`, `bid_low` - Bid-prisinterval
- `ask_high`, `ask_low` - Ask-prisinterval
- `last_high`, `last_low` - Last-prisinterval

**2. Volumendata (10 felter)**

- `volume`, `volume_high`, `volume_low` - Volumen i lots
- `volume_real`, `volume_high_real`, `volume_low_real` - Reel volumen
- `volume_min`, `volume_max`, `volume_step`, `volume_limit` - Volumenbegrænsninger

**3. Spread & præcision (4 felter)**

- `spread` - Aktuelt spread i points
- `spread_float` - Flag for flydende spread
- `digits` - Decimaltal
- `point` - Point-værdi

**4. Kontrakt- & handelsparametre (10 felter)**

- `trade_contract_size` - Kontraktstørrelse
- `trade_tick_size` - Tick-størrelse
- `trade_tick_value`, `trade_tick_value_profit`, `trade_tick_value_loss` - Tick-værdier

- `trade_accrued_interest` - Påløbne renter
- `trade_face_value` - Pålydende værdi
- `trade_liquidity_rate` - Likviditetsrate
- `trade_stops_level`, `trade_freeze_level` - Stop-niveauer

**5. Margin-krav (4 felter)**

- `margin_initial`, `margin_maintenance` - Initial og maintenance margin
- `margin_hedged` - Hedged margin
- `margin_hedged_use_leg` - Brug leg til hedged margin

**6. Swap-data (11 felter)**

- `swap_long`, `swap_short` - Long/short swap
- `swap_sunday`, `swap_monday`, `swap_tuesday`, `swap_wednesday`, `swap_thursday`, `swap_friday`, `swap_saturday` - Daglige swaps
- `swap_mode` - Swap-beregningstilstand
- `swap_rollover_3days` - Dag med tredobbelt swap

**7. Session-statistik (14 felter)**

- `session_volume`, `session_turnover`, `session_interest` - Session-totaler
- `session_buy_orders_volume`, `session_sell_orders_volume` - Ordrevolumener
- `session_open`, `session_close`, `session_aw` - Session-priser
- `session_price_settlement` - Afregningspris
- `session_price_limit_min`, `session_price_limit_max` - Prisgrænser
- `session_deals` - Antal handler
- `session_buy_orders`, `session_sell_orders` - Ordreantal

**8. Options-data (3 felter)**

- `option_strike` - Strike-pris
- `option_mode` - Options-tilstand
- `option_right` - Options-rettighed (call/put)

**9. Greeks & prissætning (8 felter)**

- `price_theoretical` - Teoretisk pris
- `price_delta`, `price_theta`, `price_gamma`, `price_vega`, `price_rho`, `price_omega` - Greeks
- `price_sensitivity` - Prisfølsomhed

**10. Markedsstatistik (2 felter)**

- `price_change` - Prisændring
- `price_volatility` - Volatilitet

**11. Tidsstempler (8 felter)**

- `time`, `time_msc` - Tidspunkt for seneste opdatering (broker-serverens tidszone)
- `start_time` - Handelsstarttidspunkt
- `expiration_time` - Udløbstidspunkt
- `time_utc`, `time_msc_utc` - Tidspunkt for seneste opdatering i UTC
- `start_time_utc`, `expiration_time_utc` - Handelsstart-/udløbstidspunkt i UTC

**12. Handelstilstande (9 felter)**

- `trade_calc_mode` - Beregningstilstand
- `trade_mode` - Handelstilstand
- `trade_exe_mode` - Udførelsestilstand
- `expiration_mode` - Udløbstilstand for ordrer
- `filling_mode` - Udfyldelsestilstand for ordrer
- `order_mode` - Ordretilstand
- `order_gtc_mode` - GTC-tilstand
- `chart_mode` - Chart-tilstand
- `ticks_book_depth` - Book-dybde

**13. Identifikatorer & beskrivelse (11 felter)**

- `name` - Symbolnavn
- `sym_description` - Symbolets beskrivelse (bemærk: feltnavnet er `sym_description`, ikke `description`)
- `path` - Symbolets path
- `currency_base`, `currency_profit`, `currency_margin` - Valutaer
- `isin` - ISIN-kode
- `basis` - Basis
- `category` - Kategori
- `page` - Side
- `formula` - Formel

**14. Klassifikation (6 felter)**

- `sector`, `sector_name` - Sektor
- `industry`, `industry_name` - Branche
- `country` - Land
- `bank` - Bank

**15. Visning & status (6 felter)**

- `exist` - Symbolet eksisterer
- `select` - Symbolet er valgt
- `visible` - Symbolet er synligt
- `subscription_delay` - Abonnementsforsinkelse
- `background_color` - Baggrundsfarve
- `custom` - Brugerdefinerede data

**16. Exchange (1 felt)**

- `exchange` - Exchange-navn

**I alt: 116 felter**, der giver omfattende symbolinformation i ét effektivt kald.

---

## 🔽 Input

| Parameter     | Type                                              | Beskrivelse                                                     |
| ------------- | ------------------------------------------------- | --------------------------------------------------------------- |
| `request`     | `SymbolParamsManyRequest` (påkrævet)              | Anmodningsobjekt med filter-/pagineringsparametre               |
| `deadline`    | `datetime` (valgfri)                              | Deadline for gRPC-kaldet (UTC datetime)                         |
| `cancellation_event` | `asyncio.Event` (valgfri)                  | Event til at annullere operationen                              |

### Anmodningsfelter:

| Felt            | Type                                | Beskrivelse                                      |
| --------------- | ----------------------------------- | ------------------------------------------------ |
| `symbol_name`   | `string` (valgfri)                  | Filtrér efter symbolnavn (udelad eller tomt = alle symboler) |
| `sort_type`     | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (valgfri) | Sorteringsrækkefølge for resultater     |
| `page_number`   | `int32` (valgfri)                   | Sidenummer til paginering (0-baseret, standard 0)  |
| `items_per_page`| `int32` (valgfri)                   | Elementer pr. side (0 eller udelad = alle elementer) |

---

## ⬆️ Output

| Felt           | Type                        | Python-type              | Beskrivelse                              |
| -------------- | --------------------------- | ------------------------ | ---------------------------------------- |
| `symbol_infos` | `repeated SymbolParameters` | `list[SymbolParameters]` | Liste over symbol-parameterobjekter      |
| `symbols_total`| `int32`                     | `int`                    | Samlet antal symboler                    |
| `page_number`  | `int32` (valgfri)           | `int`                    | Aktuelt sidenummer                       |
| `items_per_page`| `int32` (valgfri)          | `int`                    | Elementer pr. side                       |

**Returværdi:** Metoden returnerer et `SymbolParamsManyData`-objekt med en liste over symbol-parametre og pagineringsinformation.

---

## 🧱 Relaterede enums (fra proto)

> **Bemærk:** Alle enums tilgås fra modulet `mt5_term_api_account_helper_pb2`. Denne metode bruger **14 enums** med **231 konstanter i alt**.

### `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (anmodningsparameter)

| Konstant | Værdi | Beskrivelse |
|----------|-------|-------------|
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC` | 0 | Symbolnavn stigende (A-Z) |
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_DESC` | 1 | Symbolnavn faldende (Z-A) |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_ASC` | 2 | MQL-indeks stigende |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_DESC` | 3 | MQL-indeks faldende |

### `BMT5_ENUM_SYMBOL_CHART_MODE` (for feltet `chart_mode`)

| Konstant | Værdi | Beskrivelse |
|----------|-------|-------------|
| `BMT5_SYMBOL_CHART_MODE_BID` | 0 | Bars baseret på Bid-priser |
| `BMT5_SYMBOL_CHART_MODE_LAST` | 1 | Bars baseret på Last-priser |

### `BMT5_ENUM_ORDER_TYPE_FILLING` (for feltet `filling_mode`)

| Konstant | Værdi | Beskrivelse |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill - udfyld helt eller annullér |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel - udfyld tilgængelig volumen |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Return-udførelsestilstand |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel - placér ordre i book |

### `BMT5_ENUM_SYMBOL_INDUSTRY` (for feltet `industry`)

| Konstant | Værdi | Beskrivelse |
|----------|-------|-------------|
| `BMT5_INDUSTRY_UNDEFINED` | 0 | Udefineret |
| `BMT5_INDUSTRY_AGRICULTURAL_INPUTS` | 1 | Landbrugsinput |
| `BMT5_INDUSTRY_ALUMINIUM` | 2 | Aluminium |
| `BMT5_INDUSTRY_BUILDING_MATERIALS` | 3 | Byggematerialer |
| `BMT5_INDUSTRY_CHEMICALS` | 4 | Kemikalier |
| `BMT5_INDUSTRY_COKING_COAL` | 5 | Kokskul |
| `BMT5_INDUSTRY_COPPER` | 6 | Kobber |
| `BMT5_INDUSTRY_GOLD` | 7 | Guld |
| `BMT5_INDUSTRY_LUMBER_WOOD` | 8 | Tømmer & træ |
| `BMT5_INDUSTRY_INDUSTRIAL_METALS` | 9 | Industrimetaller |
| `BMT5_INDUSTRY_PRECIOUS_METALS` | 10 | Ædelmetaller |
| `BMT5_INDUSTRY_PAPER` | 11 | Papir |
| `BMT5_INDUSTRY_SILVER` | 12 | Sølv |
| `BMT5_INDUSTRY_SPECIALTY_CHEMICALS` | 13 | Specialkemikalier |
| `BMT5_INDUSTRY_STEEL` | 14 | Stål |
| `BMT5_INDUSTRY_ADVERTISING` | 15 | Reklame |
| `BMT5_INDUSTRY_BROADCASTING` | 16 | Broadcasting |
| `BMT5_INDUSTRY_GAMING_MULTIMEDIA` | 17 | Gaming & multimedie |
| `BMT5_INDUSTRY_ENTERTAINMENT` | 18 | Underholdning |
| `BMT5_INDUSTRY_INTERNET_CONTENT` | 19 | Internetindhold |
| `BMT5_INDUSTRY_PUBLISHING` | 20 | Forlagsvirksomhed |
| `BMT5_INDUSTRY_TELECOM` | 21 | Telekommunikation |
| `BMT5_INDUSTRY_APPAREL_MANUFACTURING` | 22 | Beklædningsproduktion |
| `BMT5_INDUSTRY_APPAREL_RETAIL` | 23 | Beklædningsdetailhandel |
| `BMT5_INDUSTRY_AUTO_MANUFACTURERS` | 24 | Bilproducenter |
| `BMT5_INDUSTRY_AUTO_PARTS` | 25 | Bildele |
| `BMT5_INDUSTRY_AUTO_DEALERSHIP` | 26 | Bilforhandlere |
| `BMT5_INDUSTRY_DEPARTMENT_STORES` | 27 | Stormagasiner |
| `BMT5_INDUSTRY_FOOTWEAR_ACCESSORIES` | 28 | Fodtøj & tilbehør |
| `BMT5_INDUSTRY_FURNISHINGS` | 29 | Boligudstyr |
| `BMT5_INDUSTRY_GAMBLING` | 30 | Spil (gambling) |
| `BMT5_INDUSTRY_HOME_IMPROV_RETAIL` | 31 | Byggemarkedsdetailhandel |
| `BMT5_INDUSTRY_INTERNET_RETAIL` | 32 | Internetdetailhandel |
| `BMT5_INDUSTRY_LEISURE` | 33 | Fritid |
| `BMT5_INDUSTRY_LODGING` | 34 | Overnatning |
| `BMT5_INDUSTRY_LUXURY_GOODS` | 35 | Luksusvarer |
| `BMT5_INDUSTRY_PACKAGING_CONTAINERS` | 36 | Emballage & beholdere |
| `BMT5_INDUSTRY_PERSONAL_SERVICES` | 37 | Personlige serviceydelser |
| `BMT5_INDUSTRY_RECREATIONAL_VEHICLES` | 38 | Fritidskøretøjer |
| `BMT5_INDUSTRY_RESIDENT_CONSTRUCTION` | 39 | Boligbyggeri |
| `BMT5_INDUSTRY_RESORTS_CASINOS` | 40 | Resorts & kasinoer |
| `BMT5_INDUSTRY_RESTAURANTS` | 41 | Restauranter |
| `BMT5_INDUSTRY_SPECIALTY_RETAIL` | 42 | Specialdetailhandel |
| `BMT5_INDUSTRY_TEXTILE_MANUFACTURING` | 43 | Tekstilproduktion |
| `BMT5_INDUSTRY_TRAVEL_SERVICES` | 44 | Rejseydelser |
| `BMT5_INDUSTRY_BEVERAGES_BREWERS` | 45 | Drikkevarer - bryggerier |
| `BMT5_INDUSTRY_BEVERAGES_NON_ALCO` | 46 | Drikkevarer - alkoholfri |
| `BMT5_INDUSTRY_BEVERAGES_WINERIES` | 47 | Drikkevarer - vingårde |
| `BMT5_INDUSTRY_CONFECTIONERS` | 48 | Konfekture |
| `BMT5_INDUSTRY_DISCOUNT_STORES` | 49 | Discountbutikker |
| `BMT5_INDUSTRY_EDUCATION_TRAINIG` | 50 | Uddannelse & træning |
| `BMT5_INDUSTRY_FARM_PRODUCTS` | 51 | Landbrugsprodukter |
| `BMT5_INDUSTRY_FOOD_DISTRIBUTION` | 52 | Fødevaredistribution |
| `BMT5_INDUSTRY_GROCERY_STORES` | 53 | Dagligvarebutikker |
| `BMT5_INDUSTRY_HOUSEHOLD_PRODUCTS` | 54 | Husholdningsprodukter |
| `BMT5_INDUSTRY_PACKAGED_FOODS` | 55 | Pakkede fødevarer |
| `BMT5_INDUSTRY_TOBACCO` | 56 | Tobak |
| `BMT5_INDUSTRY_OIL_GAS_DRILLING` | 57 | Olie & gas-boring |
| `BMT5_INDUSTRY_OIL_GAS_EP` | 58 | Olie & gas E&P |
| `BMT5_INDUSTRY_OIL_GAS_EQUIPMENT` | 59 | Olie & gas-udstyr |
| `BMT5_INDUSTRY_OIL_GAS_INTEGRATED` | 60 | Olie & gas integreret |
| `BMT5_INDUSTRY_OIL_GAS_MIDSTREAM` | 61 | Olie & gas midstream |
| `BMT5_INDUSTRY_OIL_GAS_REFINING` | 62 | Olie & gas-raffinering |
| `BMT5_INDUSTRY_THERMAL_COAL` | 63 | Termisk kul |
| `BMT5_INDUSTRY_URANIUM` | 64 | Uran |
| `BMT5_INDUSTRY_EXCHANGE_TRADED_FUND` | 65 | Børshandlet fond |
| `BMT5_INDUSTRY_ASSETS_MANAGEMENT` | 66 | Kapitalforvaltning |
| `BMT5_INDUSTRY_BANKS_DIVERSIFIED` | 67 | Banker - diversificerede |
| `BMT5_INDUSTRY_BANKS_REGIONAL` | 68 | Banker - regionale |
| `BMT5_INDUSTRY_CAPITAL_MARKETS` | 69 | Kapitalmarkeder |
| `BMT5_INDUSTRY_CLOSE_END_FUND_DEBT` | 70 | Lukket fond - gæld |
| `BMT5_INDUSTRY_CLOSE_END_FUND_EQUITY` | 71 | Lukket fond - aktier |
| `BMT5_INDUSTRY_CLOSE_END_FUND_FOREIGN` | 72 | Lukket fond - udenlandsk |
| `BMT5_INDUSTRY_CREDIT_SERVICES` | 73 | Kreditydelser |
| `BMT5_INDUSTRY_FINANCIAL_CONGLOMERATE` | 74 | Finansielt konglomerat |
| `BMT5_INDUSTRY_FINANCIAL_DATA_EXCHANGE` | 75 | Finansielle data & børser |
| `BMT5_INDUSTRY_INSURANCE_BROKERS` | 76 | Forsikringsmæglere |
| `BMT5_INDUSTRY_INSURANCE_DIVERSIFIED` | 77 | Forsikring - diversificeret |
| `BMT5_INDUSTRY_INSURANCE_LIFE` | 78 | Forsikring - liv |
| `BMT5_INDUSTRY_INSURANCE_PROPERTY` | 79 | Forsikring - ejendom & skade |
| `BMT5_INDUSTRY_INSURANCE_REINSURANCE` | 80 | Forsikring - genforsikring |
| `BMT5_INDUSTRY_INSURANCE_SPECIALTY` | 81 | Forsikring - special |
| `BMT5_INDUSTRY_MORTGAGE_FINANCE` | 82 | Realkreditfinansiering |
| `BMT5_INDUSTRY_SHELL_COMPANIES` | 83 | Skuffeselskaber |
| `BMT5_INDUSTRY_BIOTECHNOLOGY` | 84 | Bioteknologi |
| `BMT5_INDUSTRY_DIAGNOSTICS_RESEARCH` | 85 | Diagnostik & forskning |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS` | 86 | Lægemiddelproducenter - generelt |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS_SPEC` | 87 | Lægemiddelproducenter - special |
| `BMT5_INDUSTRY_HEALTHCARE_PLANS` | 88 | Sundhedsforsikringer |
| `BMT5_INDUSTRY_HEALTH_INFORMATION` | 89 | Sundhedsinformationsydelser |
| `BMT5_INDUSTRY_MEDICAL_FACILITIES` | 90 | Sundhedsfaciliteter |
| `BMT5_INDUSTRY_MEDICAL_DEVICES` | 91 | Medicinsk udstyr |
| `BMT5_INDUSTRY_MEDICAL_DISTRIBUTION` | 92 | Medicinsk distribution |
| `BMT5_INDUSTRY_MEDICAL_INSTRUMENTS` | 93 | Medicinske instrumenter & forsyninger |
| `BMT5_INDUSTRY_PHARM_RETAILERS` | 94 | Medicinaldetailhandel |
| `BMT5_INDUSTRY_AEROSPACE_DEFENSE` | 95 | Luftfart & forsvar |
| `BMT5_INDUSTRY_AIRLINES` | 96 | Flyselskaber |
| `BMT5_INDUSTRY_AIRPORTS_SERVICES` | 97 | Lufthavne & flytjenester |
| `BMT5_INDUSTRY_BUILDING_PRODUCTS` | 98 | Byggeprodukter & udstyr |
| `BMT5_INDUSTRY_BUSINESS_EQUIPMENT` | 99 | Virksomhedsudstyr & forsyninger |
| `BMT5_INDUSTRY_CONGLOMERATES` | 100 | Konglomerater |
| `BMT5_INDUSTRY_CONSULTING_SERVICES` | 101 | Konsulentydelser |
| `BMT5_INDUSTRY_ELECTRICAL_EQUIPMENT` | 102 | Elektrisk udstyr & dele |
| `BMT5_INDUSTRY_ENGINEERING_CONSTRUCTION` | 103 | Ingeniørvirksomhed & byggeri |
| `BMT5_INDUSTRY_FARM_HEAVY_MACHINERY` | 104 | Landbrugs- & tungt maskineri |
| `BMT5_INDUSTRY_INDUSTRIAL_DISTRIBUTION` | 105 | Industriel distribution |
| `BMT5_INDUSTRY_INFRASTRUCTURE_OPERATIONS` | 106 | Infrastrukturdrift |
| `BMT5_INDUSTRY_FREIGHT_LOGISTICS` | 107 | Fragt- & logistikydelser |
| `BMT5_INDUSTRY_MARINE_SHIPPING` | 108 | Søfart |
| `BMT5_INDUSTRY_METAL_FABRICATION` | 109 | Metalbearbejdning |
| `BMT5_INDUSTRY_POLLUTION_CONTROL` | 110 | Forurenings- & rensningskontrol |
| `BMT5_INDUSTRY_RAILROADS` | 111 | Jernbaner |
| `BMT5_INDUSTRY_RENTAL_LEASING` | 112 | Udlejnings- & leasingydelser |
| `BMT5_INDUSTRY_SECURITY_PROTECTION` | 113 | Sikkerheds- & beskyttelsesydelser |
| `BMT5_INDUSTRY_SPEALITY_BUSINESS_SERVICES` | 114 | Specialiserede forretningsydelser |
| `BMT5_INDUSTRY_SPEALITY_MACHINERY` | 115 | Specialiseret industrimaskineri |
| `BMT5_INDUSTRY_STUFFING_EMPLOYMENT` | 116 | Bemandings- & beskæftigelsesydelser |
| `BMT5_INDUSTRY_TOOLS_ACCESSORIES` | 117 | Værktøj & tilbehør |
| `BMT5_INDUSTRY_TRUCKING` | 118 | Lastbiltransport |
| `BMT5_INDUSTRY_WASTE_MANAGEMENT` | 119 | Affaldshåndtering |
| `BMT5_INDUSTRY_REAL_ESTATE_DEVELOPMENT` | 120 | Ejendom - udvikling |
| `BMT5_INDUSTRY_REAL_ESTATE_DIVERSIFIED` | 121 | Ejendom - diversificeret |
| `BMT5_INDUSTRY_REAL_ESTATE_SERVICES` | 122 | Ejendomsydelser |
| `BMT5_INDUSTRY_REIT_DIVERSIFIED` | 123 | REIT - diversificeret |
| `BMT5_INDUSTRY_REIT_HEALTCARE` | 124 | REIT - sundhedsfaciliteter |
| `BMT5_INDUSTRY_REIT_HOTEL_MOTEL` | 125 | REIT - hotel & motel |
| `BMT5_INDUSTRY_REIT_INDUSTRIAL` | 126 | REIT - industri |
| `BMT5_INDUSTRY_REIT_MORTAGE` | 127 | REIT - realkredit |
| `BMT5_INDUSTRY_REIT_OFFICE` | 128 | REIT - kontor |
| `BMT5_INDUSTRY_REIT_RESIDENTAL` | 129 | REIT - bolig |
| `BMT5_INDUSTRY_REIT_RETAIL` | 130 | REIT - detailhandel |
| `BMT5_INDUSTRY_REIT_SPECIALITY` | 131 | REIT - special |
| `BMT5_INDUSTRY_COMMUNICATION_EQUIPMENT` | 132 | Kommunikationsudstyr |
| `BMT5_INDUSTRY_COMPUTER_HARDWARE` | 133 | Computerhardware |
| `BMT5_INDUSTRY_CONSUMER_ELECTRONICS` | 134 | Forbrugerelektronik |
| `BMT5_INDUSTRY_ELECTRONIC_COMPONENTS` | 135 | Elektroniske komponenter |
| `BMT5_INDUSTRY_ELECTRONIC_DISTRIBUTION` | 136 | Elektronik- & computerdistribution |
| `BMT5_INDUSTRY_IT_SERVICES` | 137 | IT-serviceydelser |
| `BMT5_INDUSTRY_SCIENTIFIC_INSTRUMENTS` | 138 | Videnskabelige & tekniske instrumenter |
| `BMT5_INDUSTRY_SEMICONDUCTOR_EQUIPMENT` | 139 | Halvlederudstyr & materialer |
| `BMT5_INDUSTRY_SEMICONDUCTORS` | 140 | Halvledere |
| `BMT5_INDUSTRY_SOFTWARE_APPLICATION` | 141 | Software - applikation |
| `BMT5_INDUSTRY_SOFTWARE_INFRASTRUCTURE` | 142 | Software - infrastruktur |
| `BMT5_INDUSTRY_SOLAR` | 143 | Solenergi |
| `BMT5_INDUSTRY_UTILITIES_DIVERSIFIED` | 144 | Forsyning - diversificeret |
| `BMT5_INDUSTRY_UTILITIES_POWERPRODUCERS` | 145 | Forsyning - uafhængige elproducenter |
| `BMT5_INDUSTRY_UTILITIES_RENEWABLE` | 146 | Forsyning - vedvarende |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_ELECTRIC` | 147 | Forsyning - reguleret el |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_GAS` | 148 | Forsyning - reguleret gas |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_WATER` | 149 | Forsyning - reguleret vand |
| `BMT5_INDUSTRY_UTILITIES_FIRST` | 150 | Forsyning først (intervalmarkør) |
| `BMT5_INDUSTRY_UTILITIES_LAST` | 151 | Forsyning sidst (intervalmarkør) |

### `BMT5_ENUM_SYMBOL_OPTION_MODE` (for feltet `option_mode`)

**Python-konstanter:**

| Konstant | Værdi | Beskrivelse |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_MODE_EUROPEAN` | 0 | Europæisk option - udnyttes kun ved udløb |
| `BMT5_SYMBOL_OPTION_MODE_AMERICAN` | 1 | Amerikansk option - udnyttes når som helst |

### `BMT5_ENUM_SYMBOL_OPTION_RIGHT` (for feltet `option_right`)

**Python-konstanter:**

| Konstant | Værdi | Beskrivelse |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_RIGHT_CALL` | 0 | Call-option - ret til at købe |
| `BMT5_SYMBOL_OPTION_RIGHT_PUT` | 1 | Put-option - ret til at sælge |

### `BMT5_ENUM_SYMBOL_ORDER_GTC_MODE` (for feltet `order_gtc_mode`)

**Python-konstanter:**

| Konstant | Værdi | Beskrivelse |
|----------|-------|-------------|
| `BMT5_SYMBOL_ORDERS_GTC` | 0 | Good Till Cancelled-ordrer tilladt |
| `BMT5_SYMBOL_ORDERS_DAILY` | 1 | Kun daglige ordrer |
| `BMT5_SYMBOL_ORDERS_DAILY_EXCLUDING_STOPS` | 2 | Daglige undtagen stops |

### `BMT5_ENUM_ORDER_TYPE` (for feltet `order_mode`)

**Python-konstanter:**

| Konstant | Værdi | Beskrivelse |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Market Buy-ordre |
| `BMT5_ORDER_TYPE_SELL` | 1 | Market Sell-ordre |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Buy Limit pending-ordre |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Sell Limit pending-ordre |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Buy Stop pending-ordre |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Sell Stop pending-ordre |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Buy Stop Limit pending-ordre |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Sell Stop Limit pending-ordre |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Close By-ordre |

### `BMT5_ENUM_SYMBOL_SECTOR` (for feltet `sector`)

**Python-konstanter:**

| Konstant | Værdi | Beskrivelse |
|----------|-------|-------------|
| `BMT5_SECTOR_UNDEFINED` | 0 | Udefineret sektor |
| `BMT5_SECTOR_BASIC_MATERIALS` | 1 | Basismaterialer |
| `BMT5_SECTOR_COMMUNICATION_SERVICES` | 2 | Kommunikationsydelser |
| `BMT5_SECTOR_CONSUMER_CYCLICAL` | 3 | Cyklisk forbrug |
| `BMT5_SECTOR_CONSUMER_DEFENSIVE` | 4 | Defensivt forbrug |
| `BMT5_SECTOR_CURRENCY` | 5 | Valuta |
| `BMT5_SECTOR_CURRENCY_CRYPTO` | 6 | Kryptovaluta |
| `BMT5_SECTOR_ENERGY` | 7 | Energi |
| `BMT5_SECTOR_FINANCIAL` | 8 | Finans |
| `BMT5_SECTOR_HEALTHCARE` | 9 | Sundhedspleje |
| `BMT5_SECTOR_INDUSTRIALS` | 10 | Industri |
| `BMT5_SECTOR_REAL_ESTATE` | 11 | Ejendom |
| `BMT5_SECTOR_TECHNOLOGY` | 12 | Teknologi |
| `BMT5_SECTOR_UTILITIES` | 13 | Forsyning |

### `BMT5_ENUM_SYMBOL_SWAP_MODE` (for feltet `swap_mode`)

**Python-konstanter:**

| Konstant | Værdi | Beskrivelse |
|----------|-------|-------------|
| `BMT5_SYMBOL_SWAP_MODE_DISABLED` | 0 | Ingen swaps |
| `BMT5_SYMBOL_SWAP_MODE_POINTS` | 1 | Swaps i points |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_SYMBOL` | 2 | Swaps i symbolets basisvaluta |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_MARGIN` | 3 | Swaps i margin-valuta |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_DEPOSIT` | 4 | Swaps i indskudsvaluta |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_PROFIT` | 5 | Swaps i profitvaluta |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_CURRENT` | 6 | Årlig rente ud fra aktuel pris |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_OPEN` | 7 | Årlig rente ud fra åbningspris |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_CURRENT` | 8 | Genåbn efter aktuel pris |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_BID` | 9 | Genåbn efter Bid-pris |

### `BMT5_ENUM_DAY_OF_WEEK` (for feltet `swap_rollover_3days`)

**Python-konstanter:**

| Konstant | Værdi | Beskrivelse |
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

| Konstant | Værdi | Beskrivelse |
|----------|-------|-------------|
| `BMT5_SYMBOL_CALC_MODE_FOREX` | 0 | Forex-tilstand |
| `BMT5_SYMBOL_CALC_MODE_FOREX_NO_LEVERAGE` | 1 | Forex uden gearing |
| `BMT5_SYMBOL_CALC_MODE_FUTURES` | 2 | Futures |
| `BMT5_SYMBOL_CALC_MODE_CFD` | 3 | CFD |
| `BMT5_SYMBOL_CALC_MODE_CFDINDEX` | 4 | CFD-indeks |
| `BMT5_SYMBOL_CALC_MODE_CFDLEVERAGE` | 5 | CFD-gearing |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS` | 6 | Børsaktier |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES` | 7 | Børsfutures |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES_FORTS` | 8 | FORTS-futures |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS` | 9 | Børsobligationer |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS_MOEX` | 10 | MOEX-aktier |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS_MOEX` | 11 | MOEX-obligationer |
| `BMT5_SYMBOL_CALC_MODE_SERV_COLLATERAL` | 12 | Service-sikkerhedsstillelse |

### `BMT5_ENUM_SYMBOL_TRADE_EXECUTION` (for feltet `trade_exe_mode`)

**Python-konstanter:**

| Konstant | Værdi | Beskrivelse |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_EXECUTION_REQUEST` | 0 | Udførelse efter anmodning |
| `BMT5_SYMBOL_TRADE_EXECUTION_INSTANT` | 1 | Øjeblikkelig udførelse |
| `BMT5_SYMBOL_TRADE_EXECUTION_MARKET` | 2 | Market-udførelse |
| `BMT5_SYMBOL_TRADE_EXECUTION_EXCHANGE` | 3 | Børsudførelse |

### `BMT5_ENUM_SYMBOL_TRADE_MODE` (for feltet `trade_mode`)

**Python-konstanter:**

| Konstant | Værdi | Beskrivelse |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_MODE_DISABLED` | 0 | Handel deaktiveret |
| `BMT5_SYMBOL_TRADE_MODE_LONGONLY` | 1 | Kun long tilladt |
| `BMT5_SYMBOL_TRADE_MODE_SHORTONLY` | 2 | Kun short tilladt |
| `BMT5_SYMBOL_TRADE_MODE_CLOSEONLY` | 3 | Kun lukning |
| `BMT5_SYMBOL_TRADE_MODE_FULL` | 4 | Fuld handelstilstand |

---

## 🧩 Noter & tips

* **Automatisk genopkobling:** Indbygget beskyttelse mod forbigående gRPC-fejl med automatisk genopkobling via `execute_with_reconnect`.
* **Standard-timeout:** Hvis `deadline` er `None`, vil metoden vente uendeligt (eller indtil server-timeout).
* **ANBEFALET metode:** Dette er den mest effektive måde at hente symboldata på - ét kald returnerer 100+ felter.
* **Ydeevne:** At hente alle parametre i ét kald er betydeligt hurtigere end flere `symbol_info_*`-kald.
* **Opbygning af anmodning:** Opret et `SymbolParamsManyRequest`-objekt og sæt de ønskede felter.
* **Forespørgsel på ét symbol:** Sæt `symbol_name` i anmodningen for at hente data for ét specifikt symbol.
* **Forespørgsel på alle symboler:** Lad `symbol_name` være tomt for at hente alle symboler.
* **Paginering:** Brug `page_number` og `items_per_page` til store symbollister for at styre payload-størrelsen.
* **Sorteringsrækkefølge:** Brug `sort_type` til at styre rækkefølgen af resultater (alfabetisk eller efter MQL-indeks).
* **Feltadgang:** Tilgå felter direkte fra `SymbolParameters`-objekter (f.eks. `info.bid`, `info.spread`).
* **Omfattende data:** Hvert `SymbolParameters` indeholder 112 felter, herunder priser, volumener, margins, swaps, session-tidspunkter osv.
* **Nulværdier:** Nogle felter kan være nul, hvis de ikke er relevante for symboltypen.

---

## 🔗 Brugseksempler

### 1) Hent alle parametre for ét symbol (ANBEFALES)

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Opret anmodning for ét symbol
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# Hent alle EURUSD-parametre
data = await account.symbol_params_many(request)

if data.symbol_infos:
    info = data.symbol_infos[0]

    print(f"Symbol: {info.name}")
    print(f"Beskrivelse: {info.sym_description}")
    print(f"BID: {info.bid}")
    print(f"ASK: {info.ask}")
    print(f"Spread: {info.spread} points")
    print(f"Digits: {info.digits}")
    print(f"Kontraktstørrelse: {info.trade_contract_size}")
    print(f"Tick-værdi: {info.trade_tick_value}")
    print(f"Min. volumen: {info.volume_min}")
    print(f"Maks. volumen: {info.volume_max}")
    print(f"Volumen-step: {info.volume_step}")
    print(f"Swap Long: {info.swap_long}")
    print(f"Swap Short: {info.swap_short}")
```

### 2) Hent alle symboler med paginering

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Opret anmodning med paginering
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = 0
request.items_per_page = 100
request.sort_type = account_helper_pb2.AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC

# Hent første side
data = await account.symbol_params_many(request)

print(f"Symboler i alt: {data.symbols_total}")
print(f"Hentet: {len(data.symbol_infos)} symboler på side {data.page_number}")
print(f"Elementer pr. side: {data.items_per_page}")

# Vis de første 10 symboler
for info in data.symbol_infos[:10]:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

### 3) Iterér gennem alle sider

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def get_all_symbols(account):
    """Hent alle symboler ved hjælp af paginering"""

    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        # Opret anmodning for den aktuelle side
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        # Hent side
        data = await account.symbol_params_many(request)

        # Tilføj symboler til listen
        all_symbols.extend(data.symbol_infos)

        print(f"Side {page_number}: Hentede {len(data.symbol_infos)} symboler")

        # Tjek om vi har fået alle symboler
        if len(all_symbols) >= data.symbols_total:
            break

        # Tjek om denne side var tom
        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"Symboler hentet i alt: {len(all_symbols)}")
    return all_symbols

# Brug
symbols = await get_all_symbols(account)
```

### 4) Sammenlign spreads på tværs af symboler

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Hent alle symboler
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# Sortér efter spread (laveste først)
sorted_symbols = sorted(data.symbol_infos, key=lambda x: x.spread)

print("Symboler med laveste spreads:")
print(f"{'Symbol':<10} {'Spread':<8} {'Bid':<10} {'Ask':<10}")
print("=" * 40)

for info in sorted_symbols[:20]:
    print(f"{info.name:<10} {info.spread:<8} {info.bid:<10.5f} {info.ask:<10.5f}")
```

### 5) Find handelsbare symboler med specifikke kriterier

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Hent alle symboler
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# Filtrér efter kriterier
tradeable = []
for info in data.symbol_infos:
    # Tjek om symbolet opfylder handelskriterierne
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

print(f"Fandt {len(tradeable)} handelsbare symboler:")
for symbol in tradeable[:10]:
    print(f"{symbol['name']}: Spread={symbol['spread']}, "
          f"MinVol={symbol['min_volume']}, MaxVol={symbol['max_volume']}")
```

### 6) Byg en tabel til sammenligning af symboler

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Hent specifikke symboler
symbols_to_compare = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

for symbol in symbols_to_compare:
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if data.symbol_infos:
        info = data.symbol_infos[0]

        print(f"\n{info.name} - {info.sym_description}")
        print(f"  Spread: {info.spread} points")
        print(f"  Tick-værdi: {info.trade_tick_value}")
        print(f"  Kontraktstørrelse: {info.trade_contract_size}")
        print(f"  Min./maks. volumen: {info.volume_min} / {info.volume_max}")
        print(f"  Swap Long/Short: {info.swap_long} / {info.swap_short}")
        print(f"  Initial margin: {info.margin_initial}")
```

### 7) Hent symboler med timeout

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone

# Opret anmodning
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# Sæt deadline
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
    print(f"Timeout eller fejl: {e}")
```

### 8) Beregn handelsomkostninger ud fra symbol-parametre

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def calculate_trading_costs(account, symbol: str, volume: float):
    """Beregn spread-omkostning og margin-krav"""

    # Hent symbol-parametre
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if not data.symbol_infos:
        print(f"Symbol {symbol} ikke fundet")
        return

    info = data.symbol_infos[0]

    # Beregn spread-omkostning
    spread_points = info.spread
    tick_value = info.trade_tick_value
    spread_cost = spread_points * tick_value * volume

    # Margin-krav
    margin_initial = info.margin_initial

    print(f"\n{symbol} handelsomkostninger (volumen: {volume}):")
    print(f"  Spread: {spread_points} points")
    print(f"  Spread-omkostning: ${spread_cost:.2f}")
    print(f"  Initial margin: ${margin_initial:.2f}")
    print(f"  Tick-værdi: ${tick_value:.2f}")
    print(f"  Kontraktstørrelse: {info.trade_contract_size}")
    print(f"  Valuta: {info.currency_base}/{info.currency_profit}")

    return {
        'spread_cost': spread_cost,
        'margin': margin_initial,
        'tick_value': tick_value
    }

# Brug
costs = await calculate_trading_costs(account, "EURUSD", 1.0)
```

---

## 📚 Se også

* [symbol_info_double](./symbol_info_double.md) - Hent en enkelt double-egenskab
* [symbol_info_integer](./symbol_info_integer.md) - Hent en enkelt integer-egenskab
* [symbol_info_string](./symbol_info_string.md) - Hent en enkelt streng-egenskab
* [symbol_info_tick](./symbol_info_tick.md) - Hent aktuelle tick-data
* [symbol_name](./symbol_name.md) - Hent symbolnavn efter indeks

# Hämta omfattande symbolparametrar

> **Begäran:** hämta alla symbolparametrar på en gång (REKOMMENDERAD för att hämta flera egenskaper effektivt).

**API-information:**

* **Low-level API:** `MT5Account.symbol_params_many(...)` (definierad i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjänst:** `mt5_term_api.AccountHelper`
* **Proto-definition:** `SymbolParamsMany` (definierad i `mt5-term-api-account-helper.proto`)

### RPC

* **Tjänst:** `mt5_term_api.AccountHelper`
* **Metod:** `SymbolParamsMany(SymbolParamsManyRequest) -> SymbolParamsManyReply`
* **Lågnivåklient (genererad):** `AccountHelperStub.SymbolParamsMany(request, metadata, timeout)`

## 💬 Bara det väsentliga

* **Vad det är.** Hämta omfattande symbolparametrar i ett enda anrop (100+ fält: priser, spreads, marginaler, swappar, volymer).
* **Varför du behöver det.** Den mest effektiva metoden för att hämta flera symbolegenskaper – ett enda anrop i stället för dussintals `symbol_info_*`-anrop.
* **När du använder det.** Använd detta för att hämta fullständig symbolinformation. Använd `symbol_info_*` endast för enskilda specifika egenskaper.

---

## 🎯 Syfte

Använd den för att effektivt hämta symboldata:

* Hämta alla symbolparametrar i ett enda effektivt anrop
* Hämta data för en specifik symbol eller alla symboler
* Bygg omfattande jämförelsetabeller för symboler
* Beräkna handelskostnader och marginaler effektivt
* Filtrera och sortera symboler efter olika kriterier
* Paginera genom stora symbollistor
* Undvik flera RPC-anrop för samma symbol

---

## 📚 Tutorial

För en detaljerad rad-för-rad-förklaring med exempel, se:
**-> [symbol_params_many - Så fungerar det](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## Metodsignatur

```python
async def symbol_params_many(
    self,
    request: account_helper_pb2.SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.SymbolParamsManyData
```

**Begäranmeddelande:**

```protobuf
message SymbolParamsManyRequest {
  optional string symbol_name = 1;
  optional AH_SYMBOL_PARAMS_MANY_SORT_TYPE sort_type = 2;
  optional int32 page_number = 3;
  optional int32 items_per_page = 4;
}
```

**Svarsmeddelande:**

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

**Strukturen `SymbolParameters`:**

Meddelandet `SymbolParameters` innehåller **116 fält** grupperade efter kategori:

**1. Prisdata (9 fält)**

- `bid`, `ask`, `last` - Aktuella priser
- `bid_high`, `bid_low` - Bid-prisintervall
- `ask_high`, `ask_low` - Ask-prisintervall
- `last_high`, `last_low` - Last-prisintervall

**2. Volymdata (10 fält)**

- `volume`, `volume_high`, `volume_low` - Volym i lots
- `volume_real`, `volume_high_real`, `volume_low_real` - Verklig volym
- `volume_min`, `volume_max`, `volume_step`, `volume_limit` - Volymbegränsningar

**3. Spread och precision (4 fält)**

- `spread` - Aktuell spread i points
- `spread_float` - Flagga för rörlig spread
- `digits` - Decimalsiffror
- `point` - Point-värde

**4. Kontrakts- och handelsparametrar (10 fält)**

- `trade_contract_size` - Kontraktsstorlek
- `trade_tick_size` - Tick-storlek
- `trade_tick_value`, `trade_tick_value_profit`, `trade_tick_value_loss` - Tick-värden

- `trade_accrued_interest` - Upplupen ränta
- `trade_face_value` - Nominellt värde
- `trade_liquidity_rate` - Likviditetsgrad
- `trade_stops_level`, `trade_freeze_level` - Stop-nivåer

**5. Marginalkrav (4 fält)**

- `margin_initial`, `margin_maintenance` - Initial och underhållsmarginal
- `margin_hedged` - Hedgad marginal
- `margin_hedged_use_leg` - Använd ben för hedgad marginal

**6. Swap-data (11 fält)**

- `swap_long`, `swap_short` - Swap för långa/korta positioner
- `swap_sunday`, `swap_monday`, `swap_tuesday`, `swap_wednesday`, `swap_thursday`, `swap_friday`, `swap_saturday` - Dagliga swappar
- `swap_mode` - Beräkningsläge för swap
- `swap_rollover_3days` - Dag för trippel swap

**7. Sessionsstatistik (14 fält)**

- `session_volume`, `session_turnover`, `session_interest` - Sessionssummor
- `session_buy_orders_volume`, `session_sell_orders_volume` - Ordervolymer
- `session_open`, `session_close`, `session_aw` - Sessionspriser
- `session_price_settlement` - Avräkningspris
- `session_price_limit_min`, `session_price_limit_max` - Prisgränser
- `session_deals` - Antal affärer
- `session_buy_orders`, `session_sell_orders` - Antal order

**8. Optionsdata (3 fält)**

- `option_strike` - Lösenpris
- `option_mode` - Optionsläge
- `option_right` - Optionsrätt (call/put)

**9. Greker och prissättning (8 fält)**

- `price_theoretical` - Teoretiskt pris
- `price_delta`, `price_theta`, `price_gamma`, `price_vega`, `price_rho`, `price_omega` - Greker
- `price_sensitivity` - Priskänslighet

**10. Marknadsstatistik (2 fält)**

- `price_change` - Prisförändring
- `price_volatility` - Volatilitet

**11. Tidsstämplar (8 fält)**

- `time`, `time_msc` - Tid för senaste uppdatering (broker-serverns tidszon)
- `start_time` - Starttid för handel
- `expiration_time` - Utgångstid
- `time_utc`, `time_msc_utc` - Tid för senaste uppdatering i UTC
- `start_time_utc`, `expiration_time_utc` - Starttid för handel / utgångstid i UTC

**12. Handelslägen (9 fält)**

- `trade_calc_mode` - Beräkningsläge
- `trade_mode` - Handelsläge
- `trade_exe_mode` - Utförandeläge
- `expiration_mode` - Orderns utgångsläge
- `filling_mode` - Orderns fyllningsläge
- `order_mode` - Orderläge
- `order_gtc_mode` - GTC-läge
- `chart_mode` - Diagramläge
- `ticks_book_depth` - Orderboksdjup

**13. Identifierare och beskrivning (11 fält)**

- `name` - Symbolnamn
- `sym_description` - Symbolbeskrivning (obs: fältnamnet är `sym_description`, inte `description`)
- `path` - Symbolsökväg
- `currency_base`, `currency_profit`, `currency_margin` - Valutor
- `isin` - ISIN-kod
- `basis` - Bas
- `category` - Kategori
- `page` - Sida
- `formula` - Formel

**14. Klassificering (6 fält)**

- `sector`, `sector_name` - Sektor
- `industry`, `industry_name` - Bransch
- `country` - Land
- `bank` - Bank

**15. Visning och status (6 fält)**

- `exist` - Symbolen finns
- `select` - Symbolen är vald
- `visible` - Symbolen är synlig
- `subscription_delay` - Prenumerationsfördröjning
- `background_color` - Bakgrundsfärg
- `custom` - Anpassad data

**16. Börs (1 fält)**

- `exchange` - Börsnamn

**Totalt: 116 fält** som ger omfattande symbolinformation i ett enda effektivt anrop.

---

## 🔽 Indata

| Parameter     | Type                                              | Beskrivning                                                     |
| ------------- | ------------------------------------------------- | --------------------------------------------------------------- |
| `request`     | `SymbolParamsManyRequest` (obligatorisk)          | Begäranobjekt med filter-/pagineringsparametrar                 |
| `deadline`    | `datetime` (valfri)                               | Deadline för gRPC-anropet (UTC datetime)                        |
| `cancellation_event` | `asyncio.Event` (valfri)                   | Händelse för att avbryta operationen                            |

### Begäranfält:

| Field           | Type                                | Beskrivning                                      |
| --------------- | ----------------------------------- | ------------------------------------------------ |
| `symbol_name`   | `string` (valfri)                   | Filtrera efter symbolnamn (utelämna eller tom = alla symboler) |
| `sort_type`     | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (valfri) | Sorteringsordning för resultaten         |
| `page_number`   | `int32` (valfri)                    | Sidnummer för paginering (nollbaserat, standard 0)  |
| `items_per_page`| `int32` (valfri)                    | Objekt per sida (0 eller utelämna = alla objekt) |

---

## ⬆️ Utdata

| Field          | Type                        | Python Type              | Beskrivning                              |
| -------------- | --------------------------- | ------------------------ | ---------------------------------------- |
| `symbol_infos` | `repeated SymbolParameters` | `list[SymbolParameters]` | Lista med objekt för symbolparametrar    |
| `symbols_total`| `int32`                     | `int`                    | Totalt antal symboler                    |
| `page_number`  | `int32` (optional)          | `int`                    | Aktuellt sidnummer                       |
| `items_per_page`| `int32` (optional)         | `int`                    | Objekt per sida                          |

**Returvärde:** metoden returnerar ett `SymbolParamsManyData`-objekt med en lista över symbolparametrar och pagineringsinformation.

---

## 🧱 Relaterade enums (från proto)

> **Obs!** Alla enums används från modulen `mt5_term_api_account_helper_pb2`. Den här metoden använder **14 enums** med totalt **231 konstanter**.

### `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (begäranparameter)

| Constant | Value | Beskrivning |
|----------|-------|-------------|
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC` | 0 | Symbolnamn stigande (A-Z) |
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_DESC` | 1 | Symbolnamn fallande (Z-A) |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_ASC` | 2 | MQL-index stigande |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_DESC` | 3 | MQL-index fallande |

### `BMT5_ENUM_SYMBOL_CHART_MODE` (för fältet `chart_mode`)

| Constant | Value | Beskrivning |
|----------|-------|-------------|
| `BMT5_SYMBOL_CHART_MODE_BID` | 0 | Staplar baserade på Bid-priser |
| `BMT5_SYMBOL_CHART_MODE_LAST` | 1 | Staplar baserade på Last-priser |

### `BMT5_ENUM_ORDER_TYPE_FILLING` (för fältet `filling_mode`)

| Constant | Value | Beskrivning |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill - utför helt eller avbryt |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel - utför tillgänglig volym |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Return-utförandeläge |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel - lägg order i orderboken |

### `BMT5_ENUM_SYMBOL_INDUSTRY` (för fältet `industry`)

| Constant | Value | Beskrivning |
|----------|-------|-------------|
| `BMT5_INDUSTRY_UNDEFINED` | 0 | Odefinierad |
| `BMT5_INDUSTRY_AGRICULTURAL_INPUTS` | 1 | Jordbruksinsatsvaror |
| `BMT5_INDUSTRY_ALUMINIUM` | 2 | Aluminium |
| `BMT5_INDUSTRY_BUILDING_MATERIALS` | 3 | Byggmaterial |
| `BMT5_INDUSTRY_CHEMICALS` | 4 | Kemikalier |
| `BMT5_INDUSTRY_COKING_COAL` | 5 | Kokskol |
| `BMT5_INDUSTRY_COPPER` | 6 | Koppar |
| `BMT5_INDUSTRY_GOLD` | 7 | Guld |
| `BMT5_INDUSTRY_LUMBER_WOOD` | 8 | Timmer och trä |
| `BMT5_INDUSTRY_INDUSTRIAL_METALS` | 9 | Industrimetaller |
| `BMT5_INDUSTRY_PRECIOUS_METALS` | 10 | Ädelmetaller |
| `BMT5_INDUSTRY_PAPER` | 11 | Papper |
| `BMT5_INDUSTRY_SILVER` | 12 | Silver |
| `BMT5_INDUSTRY_SPECIALTY_CHEMICALS` | 13 | Specialkemikalier |
| `BMT5_INDUSTRY_STEEL` | 14 | Stål |
| `BMT5_INDUSTRY_ADVERTISING` | 15 | Reklam |
| `BMT5_INDUSTRY_BROADCASTING` | 16 | Radio och TV |
| `BMT5_INDUSTRY_GAMING_MULTIMEDIA` | 17 | Spel och multimedia |
| `BMT5_INDUSTRY_ENTERTAINMENT` | 18 | Underhållning |
| `BMT5_INDUSTRY_INTERNET_CONTENT` | 19 | Internetinnehåll |
| `BMT5_INDUSTRY_PUBLISHING` | 20 | Förlagsverksamhet |
| `BMT5_INDUSTRY_TELECOM` | 21 | Telekommunikation |
| `BMT5_INDUSTRY_APPAREL_MANUFACTURING` | 22 | Klädtillverkning |
| `BMT5_INDUSTRY_APPAREL_RETAIL` | 23 | Klädhandel |
| `BMT5_INDUSTRY_AUTO_MANUFACTURERS` | 24 | Biltillverkare |
| `BMT5_INDUSTRY_AUTO_PARTS` | 25 | Bildelar |
| `BMT5_INDUSTRY_AUTO_DEALERSHIP` | 26 | Bilhandlare |
| `BMT5_INDUSTRY_DEPARTMENT_STORES` | 27 | Varuhus |
| `BMT5_INDUSTRY_FOOTWEAR_ACCESSORIES` | 28 | Skor och accessoarer |
| `BMT5_INDUSTRY_FURNISHINGS` | 29 | Inredning |
| `BMT5_INDUSTRY_GAMBLING` | 30 | Spel om pengar |
| `BMT5_INDUSTRY_HOME_IMPROV_RETAIL` | 31 | Detaljhandel med heminredning |
| `BMT5_INDUSTRY_INTERNET_RETAIL` | 32 | Internethandel |
| `BMT5_INDUSTRY_LEISURE` | 33 | Fritid |
| `BMT5_INDUSTRY_LODGING` | 34 | Logi |
| `BMT5_INDUSTRY_LUXURY_GOODS` | 35 | Lyxvaror |
| `BMT5_INDUSTRY_PACKAGING_CONTAINERS` | 36 | Förpackningar och behållare |
| `BMT5_INDUSTRY_PERSONAL_SERVICES` | 37 | Personliga tjänster |
| `BMT5_INDUSTRY_RECREATIONAL_VEHICLES` | 38 | Fritidsfordon |
| `BMT5_INDUSTRY_RESIDENT_CONSTRUCTION` | 39 | Bostadsbyggande |
| `BMT5_INDUSTRY_RESORTS_CASINOS` | 40 | Resorter och kasinon |
| `BMT5_INDUSTRY_RESTAURANTS` | 41 | Restauranger |
| `BMT5_INDUSTRY_SPECIALTY_RETAIL` | 42 | Specialiserad detaljhandel |
| `BMT5_INDUSTRY_TEXTILE_MANUFACTURING` | 43 | Textiltillverkning |
| `BMT5_INDUSTRY_TRAVEL_SERVICES` | 44 | Resetjänster |
| `BMT5_INDUSTRY_BEVERAGES_BREWERS` | 45 | Drycker - Bryggerier |
| `BMT5_INDUSTRY_BEVERAGES_NON_ALCO` | 46 | Drycker - Alkoholfria |
| `BMT5_INDUSTRY_BEVERAGES_WINERIES` | 47 | Drycker - Vinproducenter |
| `BMT5_INDUSTRY_CONFECTIONERS` | 48 | Konfektyr |
| `BMT5_INDUSTRY_DISCOUNT_STORES` | 49 | Lågprisbutiker |
| `BMT5_INDUSTRY_EDUCATION_TRAINIG` | 50 | Utbildning |
| `BMT5_INDUSTRY_FARM_PRODUCTS` | 51 | Jordbruksprodukter |
| `BMT5_INDUSTRY_FOOD_DISTRIBUTION` | 52 | Livsmedelsdistribution |
| `BMT5_INDUSTRY_GROCERY_STORES` | 53 | Livsmedelsbutiker |
| `BMT5_INDUSTRY_HOUSEHOLD_PRODUCTS` | 54 | Hushållsprodukter |
| `BMT5_INDUSTRY_PACKAGED_FOODS` | 55 | Förpackade livsmedel |
| `BMT5_INDUSTRY_TOBACCO` | 56 | Tobak |
| `BMT5_INDUSTRY_OIL_GAS_DRILLING` | 57 | Olje- och gasborrning |
| `BMT5_INDUSTRY_OIL_GAS_EP` | 58 | Olje- och gasprospektering och -produktion |
| `BMT5_INDUSTRY_OIL_GAS_EQUIPMENT` | 59 | Utrustning för olja och gas |
| `BMT5_INDUSTRY_OIL_GAS_INTEGRATED` | 60 | Integrerad olja och gas |
| `BMT5_INDUSTRY_OIL_GAS_MIDSTREAM` | 61 | Olja och gas - midstream |
| `BMT5_INDUSTRY_OIL_GAS_REFINING` | 62 | Olje- och gasraffinering |
| `BMT5_INDUSTRY_THERMAL_COAL` | 63 | Termiskt kol |
| `BMT5_INDUSTRY_URANIUM` | 64 | Uran |
| `BMT5_INDUSTRY_EXCHANGE_TRADED_FUND` | 65 | Börshandlad fond (ETF) |
| `BMT5_INDUSTRY_ASSETS_MANAGEMENT` | 66 | Kapitalförvaltning |
| `BMT5_INDUSTRY_BANKS_DIVERSIFIED` | 67 | Banker - Diversifierade |
| `BMT5_INDUSTRY_BANKS_REGIONAL` | 68 | Banker - Regionala |
| `BMT5_INDUSTRY_CAPITAL_MARKETS` | 69 | Kapitalmarknader |
| `BMT5_INDUSTRY_CLOSE_END_FUND_DEBT` | 70 | Sluten fond - Skuld |
| `BMT5_INDUSTRY_CLOSE_END_FUND_EQUITY` | 71 | Sluten fond - Aktier |
| `BMT5_INDUSTRY_CLOSE_END_FUND_FOREIGN` | 72 | Sluten fond - Utländsk |
| `BMT5_INDUSTRY_CREDIT_SERVICES` | 73 | Kredittjänster |
| `BMT5_INDUSTRY_FINANCIAL_CONGLOMERATE` | 74 | Finansiellt konglomerat |
| `BMT5_INDUSTRY_FINANCIAL_DATA_EXCHANGE` | 75 | Finansiell data och börser |
| `BMT5_INDUSTRY_INSURANCE_BROKERS` | 76 | Försäkringsmäklare |
| `BMT5_INDUSTRY_INSURANCE_DIVERSIFIED` | 77 | Försäkring - Diversifierad |
| `BMT5_INDUSTRY_INSURANCE_LIFE` | 78 | Försäkring - Liv |
| `BMT5_INDUSTRY_INSURANCE_PROPERTY` | 79 | Försäkring - Egendom och skada |
| `BMT5_INDUSTRY_INSURANCE_REINSURANCE` | 80 | Försäkring - Återförsäkring |
| `BMT5_INDUSTRY_INSURANCE_SPECIALTY` | 81 | Försäkring - Specialiserad |
| `BMT5_INDUSTRY_MORTGAGE_FINANCE` | 82 | Bolånefinansiering |
| `BMT5_INDUSTRY_SHELL_COMPANIES` | 83 | Skalbolag |
| `BMT5_INDUSTRY_BIOTECHNOLOGY` | 84 | Bioteknik |
| `BMT5_INDUSTRY_DIAGNOSTICS_RESEARCH` | 85 | Diagnostik och forskning |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS` | 86 | Läkemedelstillverkare - Allmänna |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS_SPEC` | 87 | Läkemedelstillverkare - Specialiserade |
| `BMT5_INDUSTRY_HEALTHCARE_PLANS` | 88 | Sjukvårdsplaner |
| `BMT5_INDUSTRY_HEALTH_INFORMATION` | 89 | Hälsoinformationstjänster |
| `BMT5_INDUSTRY_MEDICAL_FACILITIES` | 90 | Vårdinrättningar |
| `BMT5_INDUSTRY_MEDICAL_DEVICES` | 91 | Medicintekniska produkter |
| `BMT5_INDUSTRY_MEDICAL_DISTRIBUTION` | 92 | Distribution av medicinska produkter |
| `BMT5_INDUSTRY_MEDICAL_INSTRUMENTS` | 93 | Medicinska instrument och förnödenheter |
| `BMT5_INDUSTRY_PHARM_RETAILERS` | 94 | Apotekshandel |
| `BMT5_INDUSTRY_AEROSPACE_DEFENSE` | 95 | Flyg och försvar |
| `BMT5_INDUSTRY_AIRLINES` | 96 | Flygbolag |
| `BMT5_INDUSTRY_AIRPORTS_SERVICES` | 97 | Flygplatser och flygtjänster |
| `BMT5_INDUSTRY_BUILDING_PRODUCTS` | 98 | Byggprodukter och -utrustning |
| `BMT5_INDUSTRY_BUSINESS_EQUIPMENT` | 99 | Företagsutrustning och -förnödenheter |
| `BMT5_INDUSTRY_CONGLOMERATES` | 100 | Konglomerat |
| `BMT5_INDUSTRY_CONSULTING_SERVICES` | 101 | Konsulttjänster |
| `BMT5_INDUSTRY_ELECTRICAL_EQUIPMENT` | 102 | Elektrisk utrustning och delar |
| `BMT5_INDUSTRY_ENGINEERING_CONSTRUCTION` | 103 | Teknik och byggnation |
| `BMT5_INDUSTRY_FARM_HEAVY_MACHINERY` | 104 | Jordbruks- och tunga maskiner |
| `BMT5_INDUSTRY_INDUSTRIAL_DISTRIBUTION` | 105 | Industridistribution |
| `BMT5_INDUSTRY_INFRASTRUCTURE_OPERATIONS` | 106 | Infrastrukturverksamhet |
| `BMT5_INDUSTRY_FREIGHT_LOGISTICS` | 107 | Frakt- och logistiktjänster |
| `BMT5_INDUSTRY_MARINE_SHIPPING` | 108 | Sjöfart |
| `BMT5_INDUSTRY_METAL_FABRICATION` | 109 | Metallbearbetning |
| `BMT5_INDUSTRY_POLLUTION_CONTROL` | 110 | Förorenings- och reningskontroll |
| `BMT5_INDUSTRY_RAILROADS` | 111 | Järnvägar |
| `BMT5_INDUSTRY_RENTAL_LEASING` | 112 | Uthyrnings- och leasingtjänster |
| `BMT5_INDUSTRY_SECURITY_PROTECTION` | 113 | Säkerhets- och skyddstjänster |
| `BMT5_INDUSTRY_SPEALITY_BUSINESS_SERVICES` | 114 | Specialiserade företagstjänster |
| `BMT5_INDUSTRY_SPEALITY_MACHINERY` | 115 | Specialiserade industrimaskiner |
| `BMT5_INDUSTRY_STUFFING_EMPLOYMENT` | 116 | Bemannings- och rekryteringstjänster |
| `BMT5_INDUSTRY_TOOLS_ACCESSORIES` | 117 | Verktyg och tillbehör |
| `BMT5_INDUSTRY_TRUCKING` | 118 | Lastbilstransport |
| `BMT5_INDUSTRY_WASTE_MANAGEMENT` | 119 | Avfallshantering |
| `BMT5_INDUSTRY_REAL_ESTATE_DEVELOPMENT` | 120 | Fastigheter - Utveckling |
| `BMT5_INDUSTRY_REAL_ESTATE_DIVERSIFIED` | 121 | Fastigheter - Diversifierade |
| `BMT5_INDUSTRY_REAL_ESTATE_SERVICES` | 122 | Fastighetstjänster |
| `BMT5_INDUSTRY_REIT_DIVERSIFIED` | 123 | REIT - Diversifierad |
| `BMT5_INDUSTRY_REIT_HEALTCARE` | 124 | REIT - Vårdinrättningar |
| `BMT5_INDUSTRY_REIT_HOTEL_MOTEL` | 125 | REIT - Hotell och motell |
| `BMT5_INDUSTRY_REIT_INDUSTRIAL` | 126 | REIT - Industri |
| `BMT5_INDUSTRY_REIT_MORTAGE` | 127 | REIT - Bolån |
| `BMT5_INDUSTRY_REIT_OFFICE` | 128 | REIT - Kontor |
| `BMT5_INDUSTRY_REIT_RESIDENTAL` | 129 | REIT - Bostäder |
| `BMT5_INDUSTRY_REIT_RETAIL` | 130 | REIT - Detaljhandel |
| `BMT5_INDUSTRY_REIT_SPECIALITY` | 131 | REIT - Specialiserad |
| `BMT5_INDUSTRY_COMMUNICATION_EQUIPMENT` | 132 | Kommunikationsutrustning |
| `BMT5_INDUSTRY_COMPUTER_HARDWARE` | 133 | Datorhårdvara |
| `BMT5_INDUSTRY_CONSUMER_ELECTRONICS` | 134 | Hemelektronik |
| `BMT5_INDUSTRY_ELECTRONIC_COMPONENTS` | 135 | Elektroniska komponenter |
| `BMT5_INDUSTRY_ELECTRONIC_DISTRIBUTION` | 136 | Distribution av elektronik och datorer |
| `BMT5_INDUSTRY_IT_SERVICES` | 137 | IT-tjänster |
| `BMT5_INDUSTRY_SCIENTIFIC_INSTRUMENTS` | 138 | Vetenskapliga och tekniska instrument |
| `BMT5_INDUSTRY_SEMICONDUCTOR_EQUIPMENT` | 139 | Utrustning och material för halvledare |
| `BMT5_INDUSTRY_SEMICONDUCTORS` | 140 | Halvledare |
| `BMT5_INDUSTRY_SOFTWARE_APPLICATION` | 141 | Programvara - Applikationer |
| `BMT5_INDUSTRY_SOFTWARE_INFRASTRUCTURE` | 142 | Programvara - Infrastruktur |
| `BMT5_INDUSTRY_SOLAR` | 143 | Solenergi |
| `BMT5_INDUSTRY_UTILITIES_DIVERSIFIED` | 144 | Allmännyttiga tjänster - Diversifierade |
| `BMT5_INDUSTRY_UTILITIES_POWERPRODUCERS` | 145 | Allmännyttiga tjänster - Oberoende elproducenter |
| `BMT5_INDUSTRY_UTILITIES_RENEWABLE` | 146 | Allmännyttiga tjänster - Förnybar energi |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_ELECTRIC` | 147 | Allmännyttiga tjänster - Reglerad el |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_GAS` | 148 | Allmännyttiga tjänster - Reglerad gas |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_WATER` | 149 | Allmännyttiga tjänster - Reglerat vatten |
| `BMT5_INDUSTRY_UTILITIES_FIRST` | 150 | Allmännyttiga tjänster först (intervallmarkör) |
| `BMT5_INDUSTRY_UTILITIES_LAST` | 151 | Allmännyttiga tjänster sist (intervallmarkör) |

### `BMT5_ENUM_SYMBOL_OPTION_MODE` (för fältet `option_mode`)

**Python-konstanter:**

| Constant | Value | Beskrivning |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_MODE_EUROPEAN` | 0 | Europeisk option - kan endast lösas in vid utgång |
| `BMT5_SYMBOL_OPTION_MODE_AMERICAN` | 1 | Amerikansk option - kan lösas in när som helst |

### `BMT5_ENUM_SYMBOL_OPTION_RIGHT` (för fältet `option_right`)

**Python-konstanter:**

| Constant | Value | Beskrivning |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_RIGHT_CALL` | 0 | Call-option - rätt att köpa |
| `BMT5_SYMBOL_OPTION_RIGHT_PUT` | 1 | Put-option - rätt att sälja |

### `BMT5_ENUM_SYMBOL_ORDER_GTC_MODE` (för fältet `order_gtc_mode`)

**Python-konstanter:**

| Constant | Value | Beskrivning |
|----------|-------|-------------|
| `BMT5_SYMBOL_ORDERS_GTC` | 0 | Good Till Cancelled-order tillåtna |
| `BMT5_SYMBOL_ORDERS_DAILY` | 1 | Endast dagliga order |
| `BMT5_SYMBOL_ORDERS_DAILY_EXCLUDING_STOPS` | 2 | Dagliga utom stops |

### `BMT5_ENUM_ORDER_TYPE` (för fältet `order_mode`)

**Python-konstanter:**

| Constant | Value | Beskrivning |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Market Buy-order |
| `BMT5_ORDER_TYPE_SELL` | 1 | Market Sell-order |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Väntande Buy Limit-order |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Väntande Sell Limit-order |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Väntande Buy Stop-order |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Väntande Sell Stop-order |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Väntande Buy Stop Limit-order |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Väntande Sell Stop Limit-order |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Close By-order |

### `BMT5_ENUM_SYMBOL_SECTOR` (för fältet `sector`)

**Python-konstanter:**

| Constant | Value | Beskrivning |
|----------|-------|-------------|
| `BMT5_SECTOR_UNDEFINED` | 0 | Odefinierad sektor |
| `BMT5_SECTOR_BASIC_MATERIALS` | 1 | Basmaterial |
| `BMT5_SECTOR_COMMUNICATION_SERVICES` | 2 | Kommunikationstjänster |
| `BMT5_SECTOR_CONSUMER_CYCLICAL` | 3 | Cyklisk konsumtion |
| `BMT5_SECTOR_CONSUMER_DEFENSIVE` | 4 | Defensiv konsumtion |
| `BMT5_SECTOR_CURRENCY` | 5 | Valuta |
| `BMT5_SECTOR_CURRENCY_CRYPTO` | 6 | Kryptovaluta |
| `BMT5_SECTOR_ENERGY` | 7 | Energi |
| `BMT5_SECTOR_FINANCIAL` | 8 | Finans |
| `BMT5_SECTOR_HEALTHCARE` | 9 | Hälsovård |
| `BMT5_SECTOR_INDUSTRIALS` | 10 | Industri |
| `BMT5_SECTOR_REAL_ESTATE` | 11 | Fastigheter |
| `BMT5_SECTOR_TECHNOLOGY` | 12 | Teknik |
| `BMT5_SECTOR_UTILITIES` | 13 | Allmännyttiga tjänster |

### `BMT5_ENUM_SYMBOL_SWAP_MODE` (för fältet `swap_mode`)

**Python-konstanter:**

| Constant | Value | Beskrivning |
|----------|-------|-------------|
| `BMT5_SYMBOL_SWAP_MODE_DISABLED` | 0 | Inga swappar |
| `BMT5_SYMBOL_SWAP_MODE_POINTS` | 1 | Swappar i points |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_SYMBOL` | 2 | Swappar i symbolens basvaluta |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_MARGIN` | 3 | Swappar i marginalvalutan |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_DEPOSIT` | 4 | Swappar i insättningsvalutan |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_PROFIT` | 5 | Swappar i vinstvalutan |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_CURRENT` | 6 | Årlig ränta från aktuellt pris |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_OPEN` | 7 | Årlig ränta från öppningspris |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_CURRENT` | 8 | Återöppna till aktuellt pris |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_BID` | 9 | Återöppna till Bid-pris |

### `BMT5_ENUM_DAY_OF_WEEK` (för fältet `swap_rollover_3days`)

**Python-konstanter:**

| Constant | Value | Beskrivning |
|----------|-------|-------------|
| `BMT5_SUNDAY` | 0 | Söndag |
| `BMT5_MONDAY` | 1 | Måndag |
| `BMT5_TUESDAY` | 2 | Tisdag |
| `BMT5_WEDNESDAY` | 3 | Onsdag |
| `BMT5_THURSDAY` | 4 | Torsdag |
| `BMT5_FRIDAY` | 5 | Fredag |
| `BMT5_SATURDAY` | 6 | Lördag |

### `BMT5_ENUM_SYMBOL_CALC_MODE` (för fältet `trade_calc_mode`)

**Python-konstanter:**

| Constant | Value | Beskrivning |
|----------|-------|-------------|
| `BMT5_SYMBOL_CALC_MODE_FOREX` | 0 | Forex-läge |
| `BMT5_SYMBOL_CALC_MODE_FOREX_NO_LEVERAGE` | 1 | Forex utan hävstång |
| `BMT5_SYMBOL_CALC_MODE_FUTURES` | 2 | Terminer |
| `BMT5_SYMBOL_CALC_MODE_CFD` | 3 | CFD |
| `BMT5_SYMBOL_CALC_MODE_CFDINDEX` | 4 | CFD-index |
| `BMT5_SYMBOL_CALC_MODE_CFDLEVERAGE` | 5 | CFD med hävstång |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS` | 6 | Börshandlade aktier |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES` | 7 | Börshandlade terminer |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES_FORTS` | 8 | FORTS-terminer |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS` | 9 | Börshandlade obligationer |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS_MOEX` | 10 | MOEX-aktier |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS_MOEX` | 11 | MOEX-obligationer |
| `BMT5_SYMBOL_CALC_MODE_SERV_COLLATERAL` | 12 | Säkerhet för tjänst |

### `BMT5_ENUM_SYMBOL_TRADE_EXECUTION` (för fältet `trade_exe_mode`)

**Python-konstanter:**

| Constant | Value | Beskrivning |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_EXECUTION_REQUEST` | 0 | Utförande på begäran |
| `BMT5_SYMBOL_TRADE_EXECUTION_INSTANT` | 1 | Omedelbart utförande |
| `BMT5_SYMBOL_TRADE_EXECUTION_MARKET` | 2 | Marknadsutförande |
| `BMT5_SYMBOL_TRADE_EXECUTION_EXCHANGE` | 3 | Börsutförande |

### `BMT5_ENUM_SYMBOL_TRADE_MODE` (för fältet `trade_mode`)

**Python-konstanter:**

| Constant | Value | Beskrivning |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_MODE_DISABLED` | 0 | Handel inaktiverad |
| `BMT5_SYMBOL_TRADE_MODE_LONGONLY` | 1 | Endast långa tillåtna |
| `BMT5_SYMBOL_TRADE_MODE_SHORTONLY` | 2 | Endast korta tillåtna |
| `BMT5_SYMBOL_TRADE_MODE_CLOSEONLY` | 3 | Endast stängning |
| `BMT5_SYMBOL_TRADE_MODE_FULL` | 4 | Fullständigt handelsläge |

---

## 🧩 Anteckningar och tips

* **Automatisk återanslutning:** Inbyggt skydd mot tillfälliga gRPC-fel med automatisk återanslutning via `execute_with_reconnect`.
* **Standard-timeout:** Om `deadline` är `None` väntar metoden på obestämd tid (eller tills serverns timeout inträffar).
* **REKOMMENDERAD metod:** Detta är det mest effektiva sättet att hämta symboldata – ett enda anrop returnerar 100+ fält.
* **Prestanda:** Att hämta alla parametrar i ett anrop är betydligt snabbare än flera `symbol_info_*`-anrop.
* **Konstruktion av begäran:** Skapa ett `SymbolParamsManyRequest`-objekt och ange önskade fält.
* **Fråga om en enda symbol:** Ange `symbol_name` i begäran för att hämta data för en specifik symbol.
* **Fråga om alla symboler:** Lämna `symbol_name` tomt för att hämta alla symboler.
* **Paginering:** Använd `page_number` och `items_per_page` för stora symbollistor för att styra storleken på payload.
* **Sorteringsordning:** Använd `sort_type` för att styra ordningen på resultaten (alfabetiskt eller efter MQL-index).
* **Åtkomst till fält:** Åtkomst till fält sker direkt från `SymbolParameters`-objekt (t.ex. `info.bid`, `info.spread`).
* **Omfattande data:** Varje `SymbolParameters` innehåller 112 fält inklusive priser, volymer, marginaler, swappar, sessionstider, osv.
* **Nollvärden:** Vissa fält kan vara noll om de inte är tillämpliga på symboltypen.

---

## 🔗 Användningsexempel

### 1) Hämta alla parametrar för en symbol (REKOMMENDERAD)

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Skapa begäran för en enda symbol
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# Hämta alla EURUSD-parametrar
data = await account.symbol_params_many(request)

if data.symbol_infos:
    info = data.symbol_infos[0]

    print(f"Symbol: {info.name}")
    print(f"Beskrivning: {info.sym_description}")
    print(f"BID: {info.bid}")
    print(f"ASK: {info.ask}")
    print(f"Spread: {info.spread} points")
    print(f"Siffror: {info.digits}")
    print(f"Kontraktsstorlek: {info.trade_contract_size}")
    print(f"Tick-värde: {info.trade_tick_value}")
    print(f"Minsta volym: {info.volume_min}")
    print(f"Största volym: {info.volume_max}")
    print(f"Volymsteg: {info.volume_step}")
    print(f"Swap lång: {info.swap_long}")
    print(f"Swap kort: {info.swap_short}")
```

### 2) Hämta alla symboler med paginering

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Skapa begäran med paginering
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = 0
request.items_per_page = 100
request.sort_type = account_helper_pb2.AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC

# Hämta första sidan
data = await account.symbol_params_many(request)

print(f"Totalt antal symboler: {data.symbols_total}")
print(f"Hämtade: {len(data.symbol_infos)} symboler på sidan {data.page_number}")
print(f"Objekt per sida: {data.items_per_page}")

# Visa de första 10 symbolerna
for info in data.symbol_infos[:10]:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

### 3) Iterera genom alla sidor

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def get_all_symbols(account):
    """Hämta alla symboler med paginering"""

    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        # Skapa begäran för aktuell sida
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        # Hämta sidan
        data = await account.symbol_params_many(request)

        # Lägg till symbolerna i listan
        all_symbols.extend(data.symbol_infos)

        print(f"Sida {page_number}: Hämtade {len(data.symbol_infos)} symboler")

        # Kontrollera om vi fick alla symboler
        if len(all_symbols) >= data.symbols_total:
            break

        # Kontrollera om denna sida var tom
        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"Totalt antal hämtade symboler: {len(all_symbols)}")
    return all_symbols

# Användning
symbols = await get_all_symbols(account)
```

### 4) Jämför spreads mellan symboler

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Hämta alla symboler
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# Sortera efter spread (lägst först)
sorted_symbols = sorted(data.symbol_infos, key=lambda x: x.spread)

print("Symboler med lägst spreads:")
print(f"{'Symbol':<10} {'Spread':<8} {'Bid':<10} {'Ask':<10}")
print("=" * 40)

for info in sorted_symbols[:20]:
    print(f"{info.name:<10} {info.spread:<8} {info.bid:<10.5f} {info.ask:<10.5f}")
```

### 5) Hitta handelsbara symboler med specifika kriterier

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Hämta alla symboler
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# Filtrera efter kriterier
tradeable = []
for info in data.symbol_infos:
    # Kontrollera om symbolen uppfyller handelskriterierna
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

print(f"Hittade {len(tradeable)} handelsbara symboler:")
for symbol in tradeable[:10]:
    print(f"{symbol['name']}: Spread={symbol['spread']}, "
          f"MinVol={symbol['min_volume']}, MaxVol={symbol['max_volume']}")
```

### 6) Bygg en jämförelsetabell för symboler

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Hämta specifika symboler
symbols_to_compare = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

for symbol in symbols_to_compare:
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if data.symbol_infos:
        info = data.symbol_infos[0]

        print(f"\n{info.name} - {info.sym_description}")
        print(f"  Spread: {info.spread} points")
        print(f"  Tick-värde: {info.trade_tick_value}")
        print(f"  Kontraktsstorlek: {info.trade_contract_size}")
        print(f"  Min/Max-volym: {info.volume_min} / {info.volume_max}")
        print(f"  Swap lång/kort: {info.swap_long} / {info.swap_short}")
        print(f"  Initial marginal: {info.margin_initial}")
```

### 7) Hämta symboler med timeout

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone

# Skapa begäran
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# Ställ in deadline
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
    print(f"Timeout eller fel: {e}")
```

### 8) Beräkna handelskostnader från symbolparametrar

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def calculate_trading_costs(account, symbol: str, volume: float):
    """Beräkna spread-kostnad och marginalkrav"""

    # Hämta symbolparametrar
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if not data.symbol_infos:
        print(f"Symbolen {symbol} hittades inte")
        return

    info = data.symbol_infos[0]

    # Beräkna spread-kostnad
    spread_points = info.spread
    tick_value = info.trade_tick_value
    spread_cost = spread_points * tick_value * volume

    # Marginalkrav
    margin_initial = info.margin_initial

    print(f"\nHandelskostnader för {symbol} (Volym: {volume}):")
    print(f"  Spread: {spread_points} points")
    print(f"  Spread-kostnad: ${spread_cost:.2f}")
    print(f"  Initial marginal: ${margin_initial:.2f}")
    print(f"  Tick-värde: ${tick_value:.2f}")
    print(f"  Kontraktsstorlek: {info.trade_contract_size}")
    print(f"  Valuta: {info.currency_base}/{info.currency_profit}")

    return {
        'spread_cost': spread_cost,
        'margin': margin_initial,
        'tick_value': tick_value
    }

# Användning
costs = await calculate_trading_costs(account, "EURUSD", 1.0)
```

---

## 📚 Se även

* [symbol_info_double](./symbol_info_double.md) - Hämta en enda double-egenskap
* [symbol_info_integer](./symbol_info_integer.md) - Hämta en enda integer-egenskap
* [symbol_info_string](./symbol_info_string.md) - Hämta en enda string-egenskap
* [symbol_info_tick](./symbol_info_tick.md) - Hämta aktuella tickdata
* [symbol_name](./symbol_name.md) - Hämta symbolnamn efter index

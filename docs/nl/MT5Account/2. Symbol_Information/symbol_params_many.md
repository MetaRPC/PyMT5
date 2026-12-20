# Volledige symboolparameters ophalen

> **Verzoek:** alle symboolparameters in één keer ophalen (AANBEVOLEN om efficiënt meerdere eigenschappen op te halen).

**API-informatie:**

* **Low-level API:** `MT5Account.symbol_params_many(...)` (gedefinieerd in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.AccountHelper`
* **Proto-definitie:** `SymbolParamsMany` (gedefinieerd in `mt5-term-api-account-helper.proto`)

### RPC

* **Service:** `mt5_term_api.AccountHelper`
* **Methode:** `SymbolParamsMany(SymbolParamsManyRequest) -> SymbolParamsManyReply`
* **Low-level client (gegenereerd):** `AccountHelperStub.SymbolParamsMany(request, metadata, timeout)`

## 💬 Alleen het essentiële

* **Wat het is.** Haal een volledige set symboolparameters op in één aanroep (100+ velden: prijzen, spreads, marges, swaps, volumes).
* **Waarom je het nodig hebt.** De meest efficiënte methode om meerdere symbooleigenschappen op te halen - één aanroep in plaats van tientallen `symbol_info_*`-aanroepen.
* **Wanneer te gebruiken.** Gebruik dit om volledige symboolinformatie op te halen. Gebruik `symbol_info_*` alleen voor afzonderlijke specifieke eigenschappen.

---

## 🎯 Doel

Gebruik het om symboolgegevens efficiënt op te halen:

* Haal alle symboolparameters op in één efficiënte aanroep
* Haal gegevens op voor één specifiek symbool of alle symbolen
* Bouw volledige symboolvergelijkingstabellen op
* Bereken handelskosten en marges efficiënt
* Filter en sorteer symbolen op basis van verschillende criteria
* Pagineer door grote symbolenlijsten
* Vermijd meerdere RPC-aanroepen voor hetzelfde symbool

---

## 📚 Tutorial

Voor een gedetailleerde uitleg regel voor regel met voorbeelden, zie:
**-> [symbol_params_many - Hoe het werkt](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## Methodehandtekening

```python
async def symbol_params_many(
    self,
    request: account_helper_pb2.SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.SymbolParamsManyData
```

**Verzoekbericht:**

```protobuf
message SymbolParamsManyRequest {
  optional string symbol_name = 1;
  optional AH_SYMBOL_PARAMS_MANY_SORT_TYPE sort_type = 2;
  optional int32 page_number = 3;
  optional int32 items_per_page = 4;
}
```

**Antwoordbericht:**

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

**Structuur `SymbolParameters`:**

Het `SymbolParameters`-bericht bevat **116 velden**, gegroepeerd per categorie:

**1. Prijsgegevens (9 velden)**

- `bid`, `ask`, `last` - Huidige prijzen
- `bid_high`, `bid_low` - Bid-prijsbereik
- `ask_high`, `ask_low` - Ask-prijsbereik
- `last_high`, `last_low` - Last-prijsbereik

**2. Volumegegevens (10 velden)**

- `volume`, `volume_high`, `volume_low` - Volume in lots
- `volume_real`, `volume_high_real`, `volume_low_real` - Reëel volume
- `volume_min`, `volume_max`, `volume_step`, `volume_limit` - Volumebeperkingen

**3. Spread en precisie (4 velden)**

- `spread` - Huidige spread in points
- `spread_float` - Indicator voor variabele spread
- `digits` - Decimale cijfers
- `point` - Point-waarde

**4. Contract- en handelsparameters (10 velden)**

- `trade_contract_size` - Contractgrootte
- `trade_tick_size` - Tickgrootte
- `trade_tick_value`, `trade_tick_value_profit`, `trade_tick_value_loss` - Tickwaarden

- `trade_accrued_interest` - Opgebouwde rente
- `trade_face_value` - Nominale waarde
- `trade_liquidity_rate` - Liquiditeitsratio
- `trade_stops_level`, `trade_freeze_level` - Stop-niveaus

**5. Margevereisten (4 velden)**

- `margin_initial`, `margin_maintenance` - Initiële en onderhoudsmarges
- `margin_hedged` - Hedged marge
- `margin_hedged_use_leg` - Leg gebruiken voor hedged marge

**6. Swapgegevens (11 velden)**

- `swap_long`, `swap_short` - Long-/short-swap
- `swap_sunday`, `swap_monday`, `swap_tuesday`, `swap_wednesday`, `swap_thursday`, `swap_friday`, `swap_saturday` - Dagelijkse swaps
- `swap_mode` - Berekeningsmodus voor swap
- `swap_rollover_3days` - Dag van de drievoudige swap

**7. Sessiestatistieken (14 velden)**

- `session_volume`, `session_turnover`, `session_interest` - Sessietotalen
- `session_buy_orders_volume`, `session_sell_orders_volume` - Ordervolumes
- `session_open`, `session_close`, `session_aw` - Sessieprijzen
- `session_price_settlement` - Afwikkelingsprijs
- `session_price_limit_min`, `session_price_limit_max` - Prijslimieten
- `session_deals` - Aantal deals
- `session_buy_orders`, `session_sell_orders` - Aantal orders

**8. Optiegegevens (3 velden)**

- `option_strike` - Uitoefenprijs
- `option_mode` - Optiemodus
- `option_right` - Optierecht (call/put)

**9. Grieken en prijsstelling (8 velden)**

- `price_theoretical` - Theoretische prijs
- `price_delta`, `price_theta`, `price_gamma`, `price_vega`, `price_rho`, `price_omega` - Grieken
- `price_sensitivity` - Prijsgevoeligheid

**10. Marktstatistieken (2 velden)**

- `price_change` - Prijswijziging
- `price_volatility` - Volatiliteit

**11. Tijdstempels (8 velden)**

- `time`, `time_msc` - Tijd van laatste update (tijdzone van de broker-server)
- `start_time` - Starttijd van de handel
- `expiration_time` - Vervaltijd
- `time_utc`, `time_msc_utc` - Tijd van laatste update in UTC
- `start_time_utc`, `expiration_time_utc` - Starttijd van de handel / vervaltijd in UTC

**12. Handelsmodi (9 velden)**

- `trade_calc_mode` - Berekeningsmodus
- `trade_mode` - Handelsmodus
- `trade_exe_mode` - Uitvoeringsmodus
- `expiration_mode` - Vervalmodus voor orders
- `filling_mode` - Filling-modus voor orders
- `order_mode` - Ordermodus
- `order_gtc_mode` - GTC-modus
- `chart_mode` - Grafiekmodus
- `ticks_book_depth` - Orderboekdiepte

**13. Identificatoren en beschrijving (11 velden)**

- `name` - Symboolnaam
- `sym_description` - Symboolbeschrijving (let op: de veldnaam is `sym_description`, niet `description`)
- `path` - Symboolpad
- `currency_base`, `currency_profit`, `currency_margin` - Valuta's
- `isin` - ISIN-code
- `basis` - Basis
- `category` - Categorie
- `page` - Pagina
- `formula` - Formule

**14. Classificatie (6 velden)**

- `sector`, `sector_name` - Sector
- `industry`, `industry_name` - Industrie
- `country` - Land
- `bank` - Bank

**15. Weergave en status (6 velden)**

- `exist` - Symbool bestaat
- `select` - Symbool geselecteerd
- `visible` - Symbool zichtbaar
- `subscription_delay` - Abonnementsvertraging
- `background_color` - Achtergrondkleur
- `custom` - Aangepaste gegevens

**16. Beurs (1 veld)**

- `exchange` - Naam van de beurs

**Totaal: 116 velden** die volledige symboolinformatie bieden in één efficiënte aanroep.

---

## 🔽 Invoer

| Parameter     | Type                                              | Beschrijving                                                    |
| ------------- | ------------------------------------------------- | --------------------------------------------------------------- |
| `request`     | `SymbolParamsManyRequest` (vereist)               | Verzoekobject met filter-/pagineringsparameters                 |
| `deadline`    | `datetime` (optioneel)                            | Deadline voor de gRPC-aanroep (UTC-datetime)                    |
| `cancellation_event` | `asyncio.Event` (optioneel)                | Gebeurtenis om de operatie te annuleren                         |

### Verzoekvelden:

| Veld            | Type                                | Beschrijving                                     |
| --------------- | ----------------------------------- | ------------------------------------------------ |
| `symbol_name`   | `string` (optioneel)                | Filteren op symboolnaam (weglaten of leeg = alle symbolen) |
| `sort_type`     | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (optioneel) | Sorteervolgorde voor de resultaten        |
| `page_number`   | `int32` (optioneel)                 | Paginanummer voor paginering (nulgebaseerd, standaard 0) |
| `items_per_page`| `int32` (optioneel)                 | Items per pagina (0 of weglaten = alle items)    |

---

## ⬆️ Uitvoer

| Veld           | Type                        | Python-type              | Beschrijving                             |
| -------------- | --------------------------- | ------------------------ | ---------------------------------------- |
| `symbol_infos` | `repeated SymbolParameters` | `list[SymbolParameters]` | Lijst met objecten met symboolparameters |
| `symbols_total`| `int32`                     | `int`                    | Totaal aantal symbolen                   |
| `page_number`  | `int32` (optioneel)         | `int`                    | Huidig paginanummer                      |
| `items_per_page`| `int32` (optioneel)        | `int`                    | Items per pagina                         |

**Retourwaarde:** De methode geeft een `SymbolParamsManyData`-object terug met een lijst van symboolparameters en pagineringsinformatie.

---

## 🧱 Gerelateerde enums (uit proto)

> **Opmerking:** Alle enums worden benaderd via de `mt5_term_api_account_helper_pb2`-module. Deze methode gebruikt **14 enums** met in totaal **231 constanten**.

### `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (verzoekparameter)

| Constante | Waarde | Beschrijving |
|----------|-------|-------------|
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC` | 0 | Symboolnaam oplopend (A-Z) |
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_DESC` | 1 | Symboolnaam aflopend (Z-A) |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_ASC` | 2 | MQL-index oplopend |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_DESC` | 3 | MQL-index aflopend |

### `BMT5_ENUM_SYMBOL_CHART_MODE` (voor veld `chart_mode`)

| Constante | Waarde | Beschrijving |
|----------|-------|-------------|
| `BMT5_SYMBOL_CHART_MODE_BID` | 0 | Bars gebaseerd op Bid-prijzen |
| `BMT5_SYMBOL_CHART_MODE_LAST` | 1 | Bars gebaseerd op Last-prijzen |

### `BMT5_ENUM_ORDER_TYPE_FILLING` (voor veld `filling_mode`)

| Constante | Waarde | Beschrijving |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill - volledig uitvoeren of annuleren |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel - beschikbaar volume uitvoeren |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Return-uitvoeringsmodus |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel - order in het boek plaatsen |

### `BMT5_ENUM_SYMBOL_INDUSTRY` (voor veld `industry`)

| Constante | Waarde | Beschrijving |
|----------|-------|-------------|
| `BMT5_INDUSTRY_UNDEFINED` | 0 | Niet gedefinieerd |
| `BMT5_INDUSTRY_AGRICULTURAL_INPUTS` | 1 | Landbouwbenodigdheden |
| `BMT5_INDUSTRY_ALUMINIUM` | 2 | Aluminium |
| `BMT5_INDUSTRY_BUILDING_MATERIALS` | 3 | Bouwmaterialen |
| `BMT5_INDUSTRY_CHEMICALS` | 4 | Chemicaliën |
| `BMT5_INDUSTRY_COKING_COAL` | 5 | Cokeskool |
| `BMT5_INDUSTRY_COPPER` | 6 | Koper |
| `BMT5_INDUSTRY_GOLD` | 7 | Goud |
| `BMT5_INDUSTRY_LUMBER_WOOD` | 8 | Hout en houtproducten |
| `BMT5_INDUSTRY_INDUSTRIAL_METALS` | 9 | Industriële metalen |
| `BMT5_INDUSTRY_PRECIOUS_METALS` | 10 | Edelmetalen |
| `BMT5_INDUSTRY_PAPER` | 11 | Papier |
| `BMT5_INDUSTRY_SILVER` | 12 | Zilver |
| `BMT5_INDUSTRY_SPECIALTY_CHEMICALS` | 13 | Speciaalchemicaliën |
| `BMT5_INDUSTRY_STEEL` | 14 | Staal |
| `BMT5_INDUSTRY_ADVERTISING` | 15 | Reclame |
| `BMT5_INDUSTRY_BROADCASTING` | 16 | Omroep |
| `BMT5_INDUSTRY_GAMING_MULTIMEDIA` | 17 | Games en multimedia |
| `BMT5_INDUSTRY_ENTERTAINMENT` | 18 | Entertainment |
| `BMT5_INDUSTRY_INTERNET_CONTENT` | 19 | Internetcontent |
| `BMT5_INDUSTRY_PUBLISHING` | 20 | Uitgeverij |
| `BMT5_INDUSTRY_TELECOM` | 21 | Telecommunicatie |
| `BMT5_INDUSTRY_APPAREL_MANUFACTURING` | 22 | Kledingfabricage |
| `BMT5_INDUSTRY_APPAREL_RETAIL` | 23 | Kledingdetailhandel |
| `BMT5_INDUSTRY_AUTO_MANUFACTURERS` | 24 | Autofabrikanten |
| `BMT5_INDUSTRY_AUTO_PARTS` | 25 | Auto-onderdelen |
| `BMT5_INDUSTRY_AUTO_DEALERSHIP` | 26 | Autodealers |
| `BMT5_INDUSTRY_DEPARTMENT_STORES` | 27 | Warenhuizen |
| `BMT5_INDUSTRY_FOOTWEAR_ACCESSORIES` | 28 | Schoeisel en accessoires |
| `BMT5_INDUSTRY_FURNISHINGS` | 29 | Woninginrichting |
| `BMT5_INDUSTRY_GAMBLING` | 30 | Gokken |
| `BMT5_INDUSTRY_HOME_IMPROV_RETAIL` | 31 | Detailhandel in woningverbetering |
| `BMT5_INDUSTRY_INTERNET_RETAIL` | 32 | Internetdetailhandel |
| `BMT5_INDUSTRY_LEISURE` | 33 | Vrije tijd |
| `BMT5_INDUSTRY_LODGING` | 34 | Accommodatie |
| `BMT5_INDUSTRY_LUXURY_GOODS` | 35 | Luxegoederen |
| `BMT5_INDUSTRY_PACKAGING_CONTAINERS` | 36 | Verpakkingen en containers |
| `BMT5_INDUSTRY_PERSONAL_SERVICES` | 37 | Persoonlijke diensten |
| `BMT5_INDUSTRY_RECREATIONAL_VEHICLES` | 38 | Recreatievoertuigen |
| `BMT5_INDUSTRY_RESIDENT_CONSTRUCTION` | 39 | Woningbouw |
| `BMT5_INDUSTRY_RESORTS_CASINOS` | 40 | Resorts en casino's |
| `BMT5_INDUSTRY_RESTAURANTS` | 41 | Restaurants |
| `BMT5_INDUSTRY_SPECIALTY_RETAIL` | 42 | Gespecialiseerde detailhandel |
| `BMT5_INDUSTRY_TEXTILE_MANUFACTURING` | 43 | Textielfabricage |
| `BMT5_INDUSTRY_TRAVEL_SERVICES` | 44 | Reisdiensten |
| `BMT5_INDUSTRY_BEVERAGES_BREWERS` | 45 | Dranken - brouwerijen |
| `BMT5_INDUSTRY_BEVERAGES_NON_ALCO` | 46 | Dranken - niet-alcoholisch |
| `BMT5_INDUSTRY_BEVERAGES_WINERIES` | 47 | Dranken - wijnmakerijen |
| `BMT5_INDUSTRY_CONFECTIONERS` | 48 | Zoetwaren |
| `BMT5_INDUSTRY_DISCOUNT_STORES` | 49 | Discountwinkels |
| `BMT5_INDUSTRY_EDUCATION_TRAINIG` | 50 | Onderwijs en opleiding |
| `BMT5_INDUSTRY_FARM_PRODUCTS` | 51 | Landbouwproducten |
| `BMT5_INDUSTRY_FOOD_DISTRIBUTION` | 52 | Voedseldistributie |
| `BMT5_INDUSTRY_GROCERY_STORES` | 53 | Levensmiddelenwinkels |
| `BMT5_INDUSTRY_HOUSEHOLD_PRODUCTS` | 54 | Huishoudelijke producten |
| `BMT5_INDUSTRY_PACKAGED_FOODS` | 55 | Verpakte levensmiddelen |
| `BMT5_INDUSTRY_TOBACCO` | 56 | Tabak |
| `BMT5_INDUSTRY_OIL_GAS_DRILLING` | 57 | Olie- en gasboring |
| `BMT5_INDUSTRY_OIL_GAS_EP` | 58 | Olie- en gasexploratie en -productie |
| `BMT5_INDUSTRY_OIL_GAS_EQUIPMENT` | 59 | Olie- en gasapparatuur |
| `BMT5_INDUSTRY_OIL_GAS_INTEGRATED` | 60 | Geïntegreerde olie en gas |
| `BMT5_INDUSTRY_OIL_GAS_MIDSTREAM` | 61 | Olie en gas midstream |
| `BMT5_INDUSTRY_OIL_GAS_REFINING` | 62 | Olie- en gasraffinage |
| `BMT5_INDUSTRY_THERMAL_COAL` | 63 | Thermische kool |
| `BMT5_INDUSTRY_URANIUM` | 64 | Uranium |
| `BMT5_INDUSTRY_EXCHANGE_TRADED_FUND` | 65 | Beursgenoteerd fonds (ETF) |
| `BMT5_INDUSTRY_ASSETS_MANAGEMENT` | 66 | Vermogensbeheer |
| `BMT5_INDUSTRY_BANKS_DIVERSIFIED` | 67 | Banken - gediversifieerd |
| `BMT5_INDUSTRY_BANKS_REGIONAL` | 68 | Banken - regionaal |
| `BMT5_INDUSTRY_CAPITAL_MARKETS` | 69 | Kapitaalmarkten |
| `BMT5_INDUSTRY_CLOSE_END_FUND_DEBT` | 70 | Closed-end fonds - schuld |
| `BMT5_INDUSTRY_CLOSE_END_FUND_EQUITY` | 71 | Closed-end fonds - aandelen |
| `BMT5_INDUSTRY_CLOSE_END_FUND_FOREIGN` | 72 | Closed-end fonds - buitenlands |
| `BMT5_INDUSTRY_CREDIT_SERVICES` | 73 | Kredietdiensten |
| `BMT5_INDUSTRY_FINANCIAL_CONGLOMERATE` | 74 | Financieel conglomeraat |
| `BMT5_INDUSTRY_FINANCIAL_DATA_EXCHANGE` | 75 | Financiële gegevens en beurzen |
| `BMT5_INDUSTRY_INSURANCE_BROKERS` | 76 | Verzekeringsmakelaars |
| `BMT5_INDUSTRY_INSURANCE_DIVERSIFIED` | 77 | Verzekeringen - gediversifieerd |
| `BMT5_INDUSTRY_INSURANCE_LIFE` | 78 | Verzekeringen - leven |
| `BMT5_INDUSTRY_INSURANCE_PROPERTY` | 79 | Verzekeringen - schade en ongevallen |
| `BMT5_INDUSTRY_INSURANCE_REINSURANCE` | 80 | Verzekeringen - herverzekering |
| `BMT5_INDUSTRY_INSURANCE_SPECIALTY` | 81 | Verzekeringen - specialiteit |
| `BMT5_INDUSTRY_MORTGAGE_FINANCE` | 82 | Hypotheekfinanciering |
| `BMT5_INDUSTRY_SHELL_COMPANIES` | 83 | Lege vennootschappen |
| `BMT5_INDUSTRY_BIOTECHNOLOGY` | 84 | Biotechnologie |
| `BMT5_INDUSTRY_DIAGNOSTICS_RESEARCH` | 85 | Diagnostiek en onderzoek |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS` | 86 | Geneesmiddelenfabrikanten - algemeen |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS_SPEC` | 87 | Geneesmiddelenfabrikanten - specialiteit |
| `BMT5_INDUSTRY_HEALTHCARE_PLANS` | 88 | Zorgverzekeringen |
| `BMT5_INDUSTRY_HEALTH_INFORMATION` | 89 | Gezondheidsinformatiediensten |
| `BMT5_INDUSTRY_MEDICAL_FACILITIES` | 90 | Medische zorginstellingen |
| `BMT5_INDUSTRY_MEDICAL_DEVICES` | 91 | Medische apparaten |
| `BMT5_INDUSTRY_MEDICAL_DISTRIBUTION` | 92 | Medische distributie |
| `BMT5_INDUSTRY_MEDICAL_INSTRUMENTS` | 93 | Medische instrumenten en benodigdheden |
| `BMT5_INDUSTRY_PHARM_RETAILERS` | 94 | Farmaceutische detailhandel |
| `BMT5_INDUSTRY_AEROSPACE_DEFENSE` | 95 | Lucht- en ruimtevaart en defensie |
| `BMT5_INDUSTRY_AIRLINES` | 96 | Luchtvaartmaatschappijen |
| `BMT5_INDUSTRY_AIRPORTS_SERVICES` | 97 | Luchthavens en luchtdiensten |
| `BMT5_INDUSTRY_BUILDING_PRODUCTS` | 98 | Bouwproducten en -apparatuur |
| `BMT5_INDUSTRY_BUSINESS_EQUIPMENT` | 99 | Bedrijfsapparatuur en -benodigdheden |
| `BMT5_INDUSTRY_CONGLOMERATES` | 100 | Conglomeraten |
| `BMT5_INDUSTRY_CONSULTING_SERVICES` | 101 | Adviesdiensten |
| `BMT5_INDUSTRY_ELECTRICAL_EQUIPMENT` | 102 | Elektrische apparatuur en onderdelen |
| `BMT5_INDUSTRY_ENGINEERING_CONSTRUCTION` | 103 | Engineering en bouw |
| `BMT5_INDUSTRY_FARM_HEAVY_MACHINERY` | 104 | Landbouw- en zware machines |
| `BMT5_INDUSTRY_INDUSTRIAL_DISTRIBUTION` | 105 | Industriële distributie |
| `BMT5_INDUSTRY_INFRASTRUCTURE_OPERATIONS` | 106 | Infrastructuurexploitatie |
| `BMT5_INDUSTRY_FREIGHT_LOGISTICS` | 107 | Vracht- en logistieke diensten |
| `BMT5_INDUSTRY_MARINE_SHIPPING` | 108 | Zeescheepvaart |
| `BMT5_INDUSTRY_METAL_FABRICATION` | 109 | Metaalbewerking |
| `BMT5_INDUSTRY_POLLUTION_CONTROL` | 110 | Vervuilings- en zuiveringscontroles |
| `BMT5_INDUSTRY_RAILROADS` | 111 | Spoorwegen |
| `BMT5_INDUSTRY_RENTAL_LEASING` | 112 | Verhuur- en leasediensten |
| `BMT5_INDUSTRY_SECURITY_PROTECTION` | 113 | Beveiligings- en beschermingsdiensten |
| `BMT5_INDUSTRY_SPEALITY_BUSINESS_SERVICES` | 114 | Gespecialiseerde zakelijke diensten |
| `BMT5_INDUSTRY_SPEALITY_MACHINERY` | 115 | Gespecialiseerde industriële machines |
| `BMT5_INDUSTRY_STUFFING_EMPLOYMENT` | 116 | Uitzend- en arbeidsbemiddelingsdiensten |
| `BMT5_INDUSTRY_TOOLS_ACCESSORIES` | 117 | Gereedschap en accessoires |
| `BMT5_INDUSTRY_TRUCKING` | 118 | Wegtransport |
| `BMT5_INDUSTRY_WASTE_MANAGEMENT` | 119 | Afvalbeheer |
| `BMT5_INDUSTRY_REAL_ESTATE_DEVELOPMENT` | 120 | Vastgoed - ontwikkeling |
| `BMT5_INDUSTRY_REAL_ESTATE_DIVERSIFIED` | 121 | Vastgoed - gediversifieerd |
| `BMT5_INDUSTRY_REAL_ESTATE_SERVICES` | 122 | Vastgoeddiensten |
| `BMT5_INDUSTRY_REIT_DIVERSIFIED` | 123 | REIT - gediversifieerd |
| `BMT5_INDUSTRY_REIT_HEALTCARE` | 124 | REIT - zorginstellingen |
| `BMT5_INDUSTRY_REIT_HOTEL_MOTEL` | 125 | REIT - hotels en motels |
| `BMT5_INDUSTRY_REIT_INDUSTRIAL` | 126 | REIT - industrieel |
| `BMT5_INDUSTRY_REIT_MORTAGE` | 127 | REIT - hypotheek |
| `BMT5_INDUSTRY_REIT_OFFICE` | 128 | REIT - kantoor |
| `BMT5_INDUSTRY_REIT_RESIDENTAL` | 129 | REIT - residentieel |
| `BMT5_INDUSTRY_REIT_RETAIL` | 130 | REIT - detailhandel |
| `BMT5_INDUSTRY_REIT_SPECIALITY` | 131 | REIT - specialiteit |
| `BMT5_INDUSTRY_COMMUNICATION_EQUIPMENT` | 132 | Communicatieapparatuur |
| `BMT5_INDUSTRY_COMPUTER_HARDWARE` | 133 | Computerhardware |
| `BMT5_INDUSTRY_CONSUMER_ELECTRONICS` | 134 | Consumentenelektronica |
| `BMT5_INDUSTRY_ELECTRONIC_COMPONENTS` | 135 | Elektronische componenten |
| `BMT5_INDUSTRY_ELECTRONIC_DISTRIBUTION` | 136 | Elektronica- en computerdistributie |
| `BMT5_INDUSTRY_IT_SERVICES` | 137 | Informatietechnologiediensten |
| `BMT5_INDUSTRY_SCIENTIFIC_INSTRUMENTS` | 138 | Wetenschappelijke en technische instrumenten |
| `BMT5_INDUSTRY_SEMICONDUCTOR_EQUIPMENT` | 139 | Halfgeleiderapparatuur en -materialen |
| `BMT5_INDUSTRY_SEMICONDUCTORS` | 140 | Halfgeleiders |
| `BMT5_INDUSTRY_SOFTWARE_APPLICATION` | 141 | Software - applicaties |
| `BMT5_INDUSTRY_SOFTWARE_INFRASTRUCTURE` | 142 | Software - infrastructuur |
| `BMT5_INDUSTRY_SOLAR` | 143 | Zonne-energie |
| `BMT5_INDUSTRY_UTILITIES_DIVERSIFIED` | 144 | Nutsbedrijven - gediversifieerd |
| `BMT5_INDUSTRY_UTILITIES_POWERPRODUCERS` | 145 | Nutsbedrijven - onafhankelijke energieproducenten |
| `BMT5_INDUSTRY_UTILITIES_RENEWABLE` | 146 | Nutsbedrijven - hernieuwbaar |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_ELECTRIC` | 147 | Nutsbedrijven - gereguleerde elektriciteit |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_GAS` | 148 | Nutsbedrijven - gereguleerd gas |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_WATER` | 149 | Nutsbedrijven - gereguleerd water |
| `BMT5_INDUSTRY_UTILITIES_FIRST` | 150 | Nutsbedrijven eerste (bereikmarkering) |
| `BMT5_INDUSTRY_UTILITIES_LAST` | 151 | Nutsbedrijven laatste (bereikmarkering) |

### `BMT5_ENUM_SYMBOL_OPTION_MODE` (voor veld `option_mode`)

**Python-constanten:**

| Constante | Waarde | Beschrijving |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_MODE_EUROPEAN` | 0 | Europese optie - alleen uitoefenbaar bij vervaldatum |
| `BMT5_SYMBOL_OPTION_MODE_AMERICAN` | 1 | Amerikaanse optie - op elk moment uitoefenbaar |

### `BMT5_ENUM_SYMBOL_OPTION_RIGHT` (voor veld `option_right`)

**Python-constanten:**

| Constante | Waarde | Beschrijving |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_RIGHT_CALL` | 0 | Call-optie - recht om te kopen |
| `BMT5_SYMBOL_OPTION_RIGHT_PUT` | 1 | Put-optie - recht om te verkopen |

### `BMT5_ENUM_SYMBOL_ORDER_GTC_MODE` (voor veld `order_gtc_mode`)

**Python-constanten:**

| Constante | Waarde | Beschrijving |
|----------|-------|-------------|
| `BMT5_SYMBOL_ORDERS_GTC` | 0 | Good Till Cancelled-orders toegestaan |
| `BMT5_SYMBOL_ORDERS_DAILY` | 1 | Alleen dagelijkse orders |
| `BMT5_SYMBOL_ORDERS_DAILY_EXCLUDING_STOPS` | 2 | Dagelijks, exclusief stops |

### `BMT5_ENUM_ORDER_TYPE` (voor veld `order_mode`)

**Python-constanten:**

| Constante | Waarde | Beschrijving |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | BUY-marktorder |
| `BMT5_ORDER_TYPE_SELL` | 1 | SELL-marktorder |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Openstaande Buy Limit-order |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Openstaande Sell Limit-order |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Openstaande Buy Stop-order |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Openstaande Sell Stop-order |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Openstaande Buy Stop Limit-order |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Openstaande Sell Stop Limit-order |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Close By-order |

### `BMT5_ENUM_SYMBOL_SECTOR` (voor veld `sector`)

**Python-constanten:**

| Constante | Waarde | Beschrijving |
|----------|-------|-------------|
| `BMT5_SECTOR_UNDEFINED` | 0 | Niet-gedefinieerde sector |
| `BMT5_SECTOR_BASIC_MATERIALS` | 1 | Basismaterialen |
| `BMT5_SECTOR_COMMUNICATION_SERVICES` | 2 | Communicatiediensten |
| `BMT5_SECTOR_CONSUMER_CYCLICAL` | 3 | Cyclische consumptiegoederen |
| `BMT5_SECTOR_CONSUMER_DEFENSIVE` | 4 | Defensieve consumptiegoederen |
| `BMT5_SECTOR_CURRENCY` | 5 | Valuta |
| `BMT5_SECTOR_CURRENCY_CRYPTO` | 6 | Cryptovaluta |
| `BMT5_SECTOR_ENERGY` | 7 | Energie |
| `BMT5_SECTOR_FINANCIAL` | 8 | Financieel |
| `BMT5_SECTOR_HEALTHCARE` | 9 | Gezondheidszorg |
| `BMT5_SECTOR_INDUSTRIALS` | 10 | Industrie |
| `BMT5_SECTOR_REAL_ESTATE` | 11 | Vastgoed |
| `BMT5_SECTOR_TECHNOLOGY` | 12 | Technologie |
| `BMT5_SECTOR_UTILITIES` | 13 | Nutsbedrijven |

### `BMT5_ENUM_SYMBOL_SWAP_MODE` (voor veld `swap_mode`)

**Python-constanten:**

| Constante | Waarde | Beschrijving |
|----------|-------|-------------|
| `BMT5_SYMBOL_SWAP_MODE_DISABLED` | 0 | Geen swaps |
| `BMT5_SYMBOL_SWAP_MODE_POINTS` | 1 | Swaps in points |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_SYMBOL` | 2 | Swaps in de basisvaluta van het symbool |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_MARGIN` | 3 | Swaps in de margevaluta |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_DEPOSIT` | 4 | Swaps in de stortingsvaluta |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_PROFIT` | 5 | Swaps in de winstvaluta |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_CURRENT` | 6 | Jaarlijkse rente op basis van de huidige prijs |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_OPEN` | 7 | Jaarlijkse rente op basis van de openingsprijs |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_CURRENT` | 8 | Heropenen tegen de huidige prijs |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_BID` | 9 | Heropenen tegen de Bid-prijs |

### `BMT5_ENUM_DAY_OF_WEEK` (voor veld `swap_rollover_3days`)

**Python-constanten:**

| Constante | Waarde | Beschrijving |
|----------|-------|-------------|
| `BMT5_SUNDAY` | 0 | Zondag |
| `BMT5_MONDAY` | 1 | Maandag |
| `BMT5_TUESDAY` | 2 | Dinsdag |
| `BMT5_WEDNESDAY` | 3 | Woensdag |
| `BMT5_THURSDAY` | 4 | Donderdag |
| `BMT5_FRIDAY` | 5 | Vrijdag |
| `BMT5_SATURDAY` | 6 | Zaterdag |

### `BMT5_ENUM_SYMBOL_CALC_MODE` (voor veld `trade_calc_mode`)

**Python-constanten:**

| Constante | Waarde | Beschrijving |
|----------|-------|-------------|
| `BMT5_SYMBOL_CALC_MODE_FOREX` | 0 | Forex-modus |
| `BMT5_SYMBOL_CALC_MODE_FOREX_NO_LEVERAGE` | 1 | Forex zonder hefboom |
| `BMT5_SYMBOL_CALC_MODE_FUTURES` | 2 | Futures |
| `BMT5_SYMBOL_CALC_MODE_CFD` | 3 | CFD |
| `BMT5_SYMBOL_CALC_MODE_CFDINDEX` | 4 | CFD-index |
| `BMT5_SYMBOL_CALC_MODE_CFDLEVERAGE` | 5 | CFD met hefboom |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS` | 6 | Beursgenoteerde aandelen |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES` | 7 | Beursgenoteerde futures |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES_FORTS` | 8 | FORTS-futures |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS` | 9 | Beursgenoteerde obligaties |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS_MOEX` | 10 | MOEX-aandelen |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS_MOEX` | 11 | MOEX-obligaties |
| `BMT5_SYMBOL_CALC_MODE_SERV_COLLATERAL` | 12 | Serviceonderpand |

### `BMT5_ENUM_SYMBOL_TRADE_EXECUTION` (voor veld `trade_exe_mode`)

**Python-constanten:**

| Constante | Waarde | Beschrijving |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_EXECUTION_REQUEST` | 0 | Uitvoering op verzoek |
| `BMT5_SYMBOL_TRADE_EXECUTION_INSTANT` | 1 | Directe uitvoering |
| `BMT5_SYMBOL_TRADE_EXECUTION_MARKET` | 2 | Marktuitvoering |
| `BMT5_SYMBOL_TRADE_EXECUTION_EXCHANGE` | 3 | Beursuitvoering |

### `BMT5_ENUM_SYMBOL_TRADE_MODE` (voor veld `trade_mode`)

**Python-constanten:**

| Constante | Waarde | Beschrijving |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_MODE_DISABLED` | 0 | Handel uitgeschakeld |
| `BMT5_SYMBOL_TRADE_MODE_LONGONLY` | 1 | Alleen long toegestaan |
| `BMT5_SYMBOL_TRADE_MODE_SHORTONLY` | 2 | Alleen short toegestaan |
| `BMT5_SYMBOL_TRADE_MODE_CLOSEONLY` | 3 | Alleen sluiten |
| `BMT5_SYMBOL_TRADE_MODE_FULL` | 4 | Volledige handelsmodus |

---

## 🧩 Opmerkingen en tips

* **Automatische herverbinding:** Ingebouwde bescherming tegen tijdelijke gRPC-fouten met automatische herverbinding via `execute_with_reconnect`.
* **Standaard timeout:** Als `deadline` `None` is, wacht de methode voor onbepaalde tijd (of totdat de server-timeout verstrijkt).
* **AANBEVOLEN methode:** Dit is de meest efficiënte manier om symboolgegevens op te halen - één aanroep geeft 100+ velden terug.
* **Prestaties:** Alle parameters in één aanroep ophalen is aanzienlijk sneller dan meerdere `symbol_info_*`-aanroepen.
* **Verzoek opbouwen:** Maak een `SymbolParamsManyRequest`-object en stel de gewenste velden in.
* **Opvraging van één symbool:** Stel `symbol_name` in het verzoek in om gegevens voor één specifiek symbool op te halen.
* **Opvraging van alle symbolen:** Laat `symbol_name` leeg om alle symbolen op te halen.
* **Paginering:** Gebruik `page_number` en `items_per_page` voor grote symbolenlijsten om de payloadgrootte te beheersen.
* **Sorteervolgorde:** Gebruik `sort_type` om de volgorde van de resultaten te bepalen (alfabetisch of op MQL-index).
* **Toegang tot velden:** Benader velden rechtstreeks via `SymbolParameters`-objecten (bijv. `info.bid`, `info.spread`).
* **Volledige gegevens:** Elk `SymbolParameters`-object bevat 112 velden, waaronder prijzen, volumes, marges, swaps, sessietijden, enz.
* **Nulwaarden:** Sommige velden kunnen nul zijn als ze niet van toepassing zijn op het symbooltype.

---

## 🔗 Gebruiksvoorbeelden

### 1) Alle parameters voor één symbool ophalen (AANBEVOLEN)

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Verzoek maken voor één symbool
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# Alle EURUSD-parameters ophalen
data = await account.symbol_params_many(request)

if data.symbol_infos:
    info = data.symbol_infos[0]

    print(f"Symbool: {info.name}")
    print(f"Beschrijving: {info.sym_description}")
    print(f"BID: {info.bid}")
    print(f"ASK: {info.ask}")
    print(f"Spread: {info.spread} points")
    print(f"Digits: {info.digits}")
    print(f"Contractgrootte: {info.trade_contract_size}")
    print(f"Tickwaarde: {info.trade_tick_value}")
    print(f"Min. volume: {info.volume_min}")
    print(f"Max. volume: {info.volume_max}")
    print(f"Volumestap: {info.volume_step}")
    print(f"Swap long: {info.swap_long}")
    print(f"Swap short: {info.swap_short}")
```

### 2) Alle symbolen ophalen met paginering

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Verzoek met paginering maken
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = 0
request.items_per_page = 100
request.sort_type = account_helper_pb2.AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC

# Eerste pagina ophalen
data = await account.symbol_params_many(request)

print(f"Totaal aantal symbolen: {data.symbols_total}")
print(f"Opgehaald: {len(data.symbol_infos)} symbolen op pagina {data.page_number}")
print(f"Items per pagina: {data.items_per_page}")

# Eerste 10 symbolen weergeven
for info in data.symbol_infos[:10]:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

### 3) Alle pagina's doorlopen

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def get_all_symbols(account):
    """Haalt alle symbolen op met behulp van paginering"""

    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        # Verzoek maken voor de huidige pagina
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        # Pagina ophalen
        data = await account.symbol_params_many(request)

        # Symbolen toevoegen aan de lijst
        all_symbols.extend(data.symbol_infos)

        print(f"Pagina {page_number}: {len(data.symbol_infos)} symbolen opgehaald")

        # Controleren of we alle symbolen hebben
        if len(all_symbols) >= data.symbols_total:
            break

        # Controleren of deze pagina leeg was
        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"Totaal aantal opgehaalde symbolen: {len(all_symbols)}")
    return all_symbols

# Gebruik
symbols = await get_all_symbols(account)
```

### 4) Spreads tussen symbolen vergelijken

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Alle symbolen ophalen
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# Sorteren op spread (laagste eerst)
sorted_symbols = sorted(data.symbol_infos, key=lambda x: x.spread)

print("Symbolen met de laagste spreads:")
print(f"{'Symbool':<10} {'Spread':<8} {'Bid':<10} {'Ask':<10}")
print("=" * 40)

for info in sorted_symbols[:20]:
    print(f"{info.name:<10} {info.spread:<8} {info.bid:<10.5f} {info.ask:<10.5f}")
```

### 5) Verhandelbare symbolen vinden met specifieke criteria

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Alle symbolen ophalen
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# Filteren op criteria
tradeable = []
for info in data.symbol_infos:
    # Controleren of het symbool voldoet aan de handelscriteria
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

print(f"{len(tradeable)} verhandelbare symbolen gevonden:")
for symbol in tradeable[:10]:
    print(f"{symbol['name']}: Spread={symbol['spread']}, "
          f"MinVol={symbol['min_volume']}, MaxVol={symbol['max_volume']}")
```

### 6) Een symboolvergelijkingstabel maken

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Specifieke symbolen ophalen
symbols_to_compare = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

for symbol in symbols_to_compare:
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if data.symbol_infos:
        info = data.symbol_infos[0]

        print(f"\n{info.name} - {info.sym_description}")
        print(f"  Spread: {info.spread} points")
        print(f"  Tickwaarde: {info.trade_tick_value}")
        print(f"  Contractgrootte: {info.trade_contract_size}")
        print(f"  Min./max. volume: {info.volume_min} / {info.volume_max}")
        print(f"  Swap long/short: {info.swap_long} / {info.swap_short}")
        print(f"  Initiële marge: {info.margin_initial}")
```

### 7) Symbolen ophalen met timeout

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone

# Verzoek maken
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# Deadline instellen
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
    print(f"Timeout of fout: {e}")
```

### 8) Handelskosten berekenen op basis van de symboolparameters

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def calculate_trading_costs(account, symbol: str, volume: float):
    """Berekent de spread-kosten en de margevereiste"""

    # Symboolparameters ophalen
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if not data.symbol_infos:
        print(f"Symbool {symbol} niet gevonden")
        return

    info = data.symbol_infos[0]

    # Spread-kosten berekenen
    spread_points = info.spread
    tick_value = info.trade_tick_value
    spread_cost = spread_points * tick_value * volume

    # Margevereiste
    margin_initial = info.margin_initial

    print(f"\nHandelskosten van {symbol} (Volume: {volume}):")
    print(f"  Spread: {spread_points} points")
    print(f"  Spread-kosten: ${spread_cost:.2f}")
    print(f"  Initiële marge: ${margin_initial:.2f}")
    print(f"  Tickwaarde: ${tick_value:.2f}")
    print(f"  Contractgrootte: {info.trade_contract_size}")
    print(f"  Valuta: {info.currency_base}/{info.currency_profit}")

    return {
        'spread_cost': spread_cost,
        'margin': margin_initial,
        'tick_value': tick_value
    }

# Gebruik
costs = await calculate_trading_costs(account, "EURUSD", 1.0)
```

---

## 📚 Zie ook

* [symbol_info_double](./symbol_info_double.md) - Eén double-eigenschap ophalen
* [symbol_info_integer](./symbol_info_integer.md) - Eén geheel getal-eigenschap ophalen
* [symbol_info_string](./symbol_info_string.md) - Eén tekst-eigenschap ophalen
* [symbol_info_tick](./symbol_info_tick.md) - Huidige tickgegevens ophalen
* [symbol_name](./symbol_name.md) - Symboolnaam ophalen op index

# Citirea parametrilor mai multor instrumente

> Obține într-un singur apel un set detaliat de proprietăți pentru unul sau mai multe instrumente.

**Date despre API:**

* **API de nivel jos:** `MT5Account.symbol_params_many(...)` (definit în `package/MetaRpcMT5/mt5_account.py`)
* **Serviciu gRPC:** `mt5_term_api.AccountHelper`
* **Definiție Protobuf:** `SymbolParamsMany` (definit în `mt5-term-api-account-helper.proto`)

### RPC

* **Serviciu:** `mt5_term_api.AccountHelper`
* **Metodă:** `SymbolParamsMany(SymbolParamsManyRequest) -> SymbolParamsManyReply`
* **Client generat de nivel jos:** `AccountHelperStub.SymbolParamsMany(request, metadata, timeout)`

## 💬 Pe scurt

* **Ce face.** Returnează parametrii instrumentelor, inclusiv prețuri, spread-uri, marje, swap și volume.
* **De ce e utilă.** Poți citi simultan mai multe proprietăți care altfel ar necesita apeluri separate.
* **Când o folosești.** Pentru o imagine de ansamblu a instrumentelor. Pentru o singură valoare, folosește metoda `symbol_info_*` corespunzătoare.

---

## 🎯 Scop

Poți folosi metoda pentru a:

* citi parametrii unui instrument într-un singur apel;
* prelua date pentru un singur instrument sau pentru toate;
* construi tabele comparative;
* estima costurile de tranzacționare și marja;
* filtra și sorta instrumentele;
* parcurge liste lungi pe pagini;
* reduce numărul de apeluri RPC.

---

## 📚 Tutorial

Tutorialul explică fiecare linie și include exemple:
**-> [symbol_params_many— cum funcționează](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## Semnătura metodei

```python
async def symbol_params_many(
    self,
    request: account_helper_pb2.SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.SymbolParamsManyData
```

**Mesajul cererii:**

```protobuf
message SymbolParamsManyRequest {
  optional string symbol_name = 1;
  optional AH_SYMBOL_PARAMS_MANY_SORT_TYPE sort_type = 2;
  optional int32 page_number = 3;
  optional int32 items_per_page = 4;
}
```

**Mesajul răspunsului:**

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

**Structura SymbolParameters:**

Mesajul `SymbolParameters` grupează câmpurile în categoriile de mai jos.

**1. Prețuri (9 câmpuri)**

- `bid`, `ask`, `last` — cotațiile curente și prețul ultimei execuții.
- `bid_high`, `bid_low` — maximul și minimul Bid.
- `ask_high`, `ask_low` — maximul și minimul Ask.
- `last_high`, `last_low` — maximul și minimul prețurilor de execuție.

**2. Volume (10 câmpuri)**

- `volume`, `volume_high`, `volume_low` — volumul și extremele sale.
- `volume_real`, `volume_high_real`, `volume_low_real` — volumul real și extremele sale.
- `volume_min`, `volume_max`, `volume_step`, `volume_limit` — limitele și pasul volumului.

**3. Spread și precizie (4 câmpuri)**

- `spread` — spread-ul curent în puncte.
- `spread_float` — indică dacă spread-ul este variabil.
- `digits` — numărul de zecimale.
- `point` — mărimea unui punct.

**4. Contract și condiții de tranzacționare (10 câmpuri)**

- `trade_contract_size` — mărimea contractului.
- `trade_tick_size` — pasul de preț.
- `trade_tick_value`, `trade_tick_value_profit`, `trade_tick_value_loss` — valorile pasului de preț.

- `trade_accrued_interest` — dobânda acumulată.
- `trade_face_value` — valoarea nominală.
- `trade_liquidity_rate` — coeficientul de lichiditate.
- `trade_stops_level`, `trade_freeze_level` — distanța minimă pentru nivelurile de protecție și nivelul de blocare.

**5. Cerințe de marjă (4 câmpuri)**

- `margin_initial`, `margin_maintenance` — marja inițială și marja de menținere.
- `margin_hedged` — marja pentru poziții acoperite.
- `margin_hedged_use_leg` — indică dacă se folosește poziția mai mare la calculul marjei pentru hedging.

**6. Swap (11 câmpuri)**

- `swap_long`, `swap_short` — valorile swap pentru poziții long și short.
- `swap_sunday`, `swap_monday`, `swap_tuesday`, `swap_wednesday`, `swap_thursday`, `swap_friday`, `swap_saturday` — multiplicatorii swap pe zile.
- `swap_mode` — modul de calcul al swap-ului.
- `swap_rollover_3days` — ziua în care se percepe swap pentru trei zile.

**7. Statistici ale sesiunii (14 câmpuri)**

- `session_volume`, `session_turnover`, `session_interest` — volumul, rulajul și pozițiile deschise din sesiune.
- `session_buy_orders_volume`, `session_sell_orders_volume` — volumele ordinelor de cumpărare și de vânzare.
- `session_open`, `session_close`, `session_aw` — prețurile de deschidere, de închidere și media ponderată.
- `session_price_settlement` — prețul de decontare.
- `session_price_limit_min`, `session_price_limit_max` — limitele de preț.
- `session_deals` — numărul de execuții.
- `session_buy_orders`, `session_sell_orders` — numărul ordinelor de cumpărare și de vânzare.

**8. Opțiuni (3 câmpuri)**

- `option_strike` — prețul de exercitare.
- `option_mode` — tipul opțiunii.
- `option_right` — dreptul de cumpărare sau de vânzare (Call sau Put).

**9. Preț și sensibilități ale opțiunilor (8 câmpuri)**

- `price_theoretical` — prețul teoretic.
- `price_delta`, `price_theta`, `price_gamma`, `price_vega`, `price_rho`, `price_omega` — indicatorii greci ai opțiunii.
- `price_sensitivity` — sensibilitatea prețului.

**10. Statistici de piață (2 câmpuri)**

- `price_change` — variația prețului.
- `price_volatility` — volatilitatea prețului.

**11. Marcaje de timp (8 câmpuri)**

- `time`, `time_msc` — ora ultimei actualizări în fusul serverului brokerului.
- `start_time` — momentul începerii tranzacționării.
- `expiration_time` — momentul expirării.
- `time_utc`, `time_msc_utc` — ora ultimei actualizări în UTC.
- `start_time_utc`, `expiration_time_utc` — începutul tranzacționării și expirarea, în UTC.

**12. Moduri de tranzacționare (9 câmpuri)**

- `trade_calc_mode` — modul de calcul.
- `trade_mode` — modul de tranzacționare.
- `trade_exe_mode` — modul de execuție.
- `expiration_mode` — modul de expirare a ordinelor.
- `filling_mode` — politica de executare a ordinelor.
- `order_mode` — tipurile de ordin permise.
- `order_gtc_mode` — regimul de valabilitate GTC.
- `chart_mode` — modul de construire a graficului.
- `ticks_book_depth` — adâncimea registrului de ordine.

**13. Identificatori și descriere (11 câmpuri)**

- `name` — numele instrumentului.
- `sym_description` — descrierea instrumentului.
- `path` — calea instrumentului în arborele de categorii.
- `currency_base`, `currency_profit`, `currency_margin` — monedele de bază, de profit și de marjă.
- `isin` — codul ISIN.
- `basis` — activul suport.
- `category` — categoria.
- `page` — pagina web.
- `formula` — formula.

**14. Clasificare (6 câmpuri)**

- `sector`, `sector_name` — sectorul.
- `industry`, `industry_name` — industria.
- `country` — țara.
- `bank` — banca.

**15. Afișare și stare (6 câmpuri)**

- `exist` — indică dacă instrumentul există.
- `select` — indică dacă este selectat.
- `visible` — indică dacă este vizibil.
- `subscription_delay` — întârzierea abonamentului.
- `background_color` — culoarea de fundal.
- `custom` — indică dacă instrumentul este personalizat.

**16. Bursă (1 câmp)**

- `exchange` — numele bursei.

Rezultatul reunește aceste date într-un singur răspuns.

---

## 🔽 Parametri

| Parametru     | Tip                                               | Descriere                                                     |
| ------------- | ------------------------------------------------- | --------------------------------------------------------------- |
| `request` | `SymbolParamsManyRequest` (obligatoriu) | Cererea, cu parametrii de filtrare și paginare |
| `deadline`    | `datetime` (opțional)                             | Termen-limită pentru apelul gRPC (dată și oră în UTC)                       |
| `cancellation_event` | `asyncio.Event` (opțional)                 | Eveniment pentru anularea operațiunii                                   |

### Câmpurile cererii

| Câmp            | Tip                                 | Descriere                                      |
| --------------- | ----------------------------------- | ------------------------------------------------ |
| `symbol_name` | `string` (opțional) | Filtru după nume. Lasă câmpul gol pentru toate instrumentele. |
| `sort_type` | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (opțional) | Ordinea de sortare a rezultatelor |
| `page_number` | `int32` (opțional) | Numărul paginii, începând de la 0, valoarea implicită |
| `items_per_page` | `int32` (opțional) | Elemente pe pagină. Folosește 0 sau omite câmpul pentru toate elementele. |

---

## ⬆️ Rezultat

| Câmp           | Tip                         | Tip în Python              | Descriere                              |
| -------------- | --------------------------- | ------------------------ | ---------------------------------------- |
| `symbol_infos` | `repeated SymbolParameters` | `list[SymbolParameters]` | Lista obiectelor cu parametrii instrumentelor |
| `symbols_total`| `int32`                     | `int`                    | Numărul total de instrumente |
| `page_number` | `int32` (opțional) | `int` | Numărul paginii curente |
| `items_per_page` | `int32` (opțional) | `int` | Numărul de elemente pe pagină |

**Valoare returnată:** Obiectul `SymbolParamsManyData` conține lista parametrilor și datele de paginare.

---

## 🧱 Enumerări din definițiile Protobuf

> Enumerările sunt disponibile în modulul `mt5_term_api_account_helper_pb2`. Metoda folosește 14 enumerări cu 231 de constante în total.

### `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (parametru al cererii)

| Constantă | Valoare | Descriere |
|----------|-------|-------------|
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC` | 0 | Nume în ordine crescătoare (A–Z) |
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_DESC` | 1 | Nume în ordine descrescătoare (Z–A) |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_ASC` | 2 | Index MQL în ordine crescătoare |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_DESC` | 3 | Index MQL în ordine descrescătoare |

### `BMT5_ENUM_SYMBOL_CHART_MODE` (pentru câmpul `chart_mode`)

| Constantă | Valoare | Descriere |
|----------|-------|-------------|
| `BMT5_SYMBOL_CHART_MODE_BID` | 0 | Bare construite din prețurile Bid |
| `BMT5_SYMBOL_CHART_MODE_LAST` | 1 | Bare construite din prețurile ultimelor execuții |

### `BMT5_ENUM_ORDER_TYPE_FILLING` (pentru câmpul `filling_mode`)

| Constantă | Valoare | Descriere |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill: execută integral sau anulează |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel: execută imediat volumul disponibil |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Return: păstrează pentru procesare volumul rămas |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel: înscrie ordinul pasiv în registru |

### `BMT5_ENUM_SYMBOL_INDUSTRY` (pentru câmpul `industry`)

| Constantă | Valoare | Descriere |
|----------|-------|-------------|
| `BMT5_INDUSTRY_UNDEFINED` | 0 | Nedefinit |
| `BMT5_INDUSTRY_AGRICULTURAL_INPUTS` | 1 | Furnituri agricole |
| `BMT5_INDUSTRY_ALUMINIUM` | 2 | Aluminiu |
| `BMT5_INDUSTRY_BUILDING_MATERIALS` | 3 | Materiale de construcții |
| `BMT5_INDUSTRY_CHEMICALS` | 4 | Produse chimice |
| `BMT5_INDUSTRY_COKING_COAL` | 5 | Cărbune cocsificabil |
| `BMT5_INDUSTRY_COPPER` | 6 | Cupru |
| `BMT5_INDUSTRY_GOLD` | 7 | Aur |
| `BMT5_INDUSTRY_LUMBER_WOOD` | 8 | Cherestea și lemn |
| `BMT5_INDUSTRY_INDUSTRIAL_METALS` | 9 | Metale industriale |
| `BMT5_INDUSTRY_PRECIOUS_METALS` | 10 | Metale prețioase |
| `BMT5_INDUSTRY_PAPER` | 11 | Hârtie |
| `BMT5_INDUSTRY_SILVER` | 12 | Argint |
| `BMT5_INDUSTRY_SPECIALTY_CHEMICALS` | 13 | Produse chimice de specialitate |
| `BMT5_INDUSTRY_STEEL` | 14 | Oțel |
| `BMT5_INDUSTRY_ADVERTISING` | 15 | Publicitate |
| `BMT5_INDUSTRY_BROADCASTING` | 16 | Radiodifuziune și televiziune |
| `BMT5_INDUSTRY_GAMING_MULTIMEDIA` | 17 | Jocuri video și multimedia |
| `BMT5_INDUSTRY_ENTERTAINMENT` | 18 | Divertisment |
| `BMT5_INDUSTRY_INTERNET_CONTENT` | 19 | Conținut online |
| `BMT5_INDUSTRY_PUBLISHING` | 20 | Edituri |
| `BMT5_INDUSTRY_TELECOM` | 21 | Telecomunicații |
| `BMT5_INDUSTRY_APPAREL_MANUFACTURING` | 22 | Fabricarea articolelor de îmbrăcăminte |
| `BMT5_INDUSTRY_APPAREL_RETAIL` | 23 | Comerț cu îmbrăcăminte |
| `BMT5_INDUSTRY_AUTO_MANUFACTURERS` | 24 | Producători auto |
| `BMT5_INDUSTRY_AUTO_PARTS` | 25 | Piese auto |
| `BMT5_INDUSTRY_AUTO_DEALERSHIP` | 26 | Dealeri auto |
| `BMT5_INDUSTRY_DEPARTMENT_STORES` | 27 | Magazine universale |
| `BMT5_INDUSTRY_FOOTWEAR_ACCESSORIES` | 28 | Încălțăminte și accesorii |
| `BMT5_INDUSTRY_FURNISHINGS` | 29 | Mobilier și amenajări |
| `BMT5_INDUSTRY_GAMBLING` | 30 | Jocuri de noroc |
| `BMT5_INDUSTRY_HOME_IMPROV_RETAIL` | 31 | Comerț cu produse pentru amenajarea locuinței |
| `BMT5_INDUSTRY_INTERNET_RETAIL` | 32 | Comerț online |
| `BMT5_INDUSTRY_LEISURE` | 33 | Recreere |
| `BMT5_INDUSTRY_LODGING` | 34 | Cazare |
| `BMT5_INDUSTRY_LUXURY_GOODS` | 35 | Bunuri de lux |
| `BMT5_INDUSTRY_PACKAGING_CONTAINERS` | 36 | Ambalaje și recipiente |
| `BMT5_INDUSTRY_PERSONAL_SERVICES` | 37 | Servicii personale |
| `BMT5_INDUSTRY_RECREATIONAL_VEHICLES` | 38 | Vehicule de agrement |
| `BMT5_INDUSTRY_RESIDENT_CONSTRUCTION` | 39 | Construcții rezidențiale |
| `BMT5_INDUSTRY_RESORTS_CASINOS` | 40 | Stațiuni și cazinouri |
| `BMT5_INDUSTRY_RESTAURANTS` | 41 | Restaurante |
| `BMT5_INDUSTRY_SPECIALTY_RETAIL` | 42 | Comerț cu amănuntul specializat |
| `BMT5_INDUSTRY_TEXTILE_MANUFACTURING` | 43 | Industria textilă |
| `BMT5_INDUSTRY_TRAVEL_SERVICES` | 44 | Servicii turistice |
| `BMT5_INDUSTRY_BEVERAGES_BREWERS` | 45 | Producători de bere |
| `BMT5_INDUSTRY_BEVERAGES_NON_ALCO` | 46 | Băuturi nealcoolice |
| `BMT5_INDUSTRY_BEVERAGES_WINERIES` | 47 | Producători de vin |
| `BMT5_INDUSTRY_CONFECTIONERS` | 48 | Produse de cofetărie |
| `BMT5_INDUSTRY_DISCOUNT_STORES` | 49 | Magazine cu preț redus |
| `BMT5_INDUSTRY_EDUCATION_TRAINIG` | 50 | Educație și formare |
| `BMT5_INDUSTRY_FARM_PRODUCTS` | 51 | Produse agricole |
| `BMT5_INDUSTRY_FOOD_DISTRIBUTION` | 52 | Distribuție de alimente |
| `BMT5_INDUSTRY_GROCERY_STORES` | 53 | Magazine alimentare |
| `BMT5_INDUSTRY_HOUSEHOLD_PRODUCTS` | 54 | Produse pentru uz casnic |
| `BMT5_INDUSTRY_PACKAGED_FOODS` | 55 | Alimente ambalate |
| `BMT5_INDUSTRY_TOBACCO` | 56 | Tutun |
| `BMT5_INDUSTRY_OIL_GAS_DRILLING` | 57 | Foraj de petrol și gaze |
| `BMT5_INDUSTRY_OIL_GAS_EP` | 58 | Explorare și producție de petrol și gaze |
| `BMT5_INDUSTRY_OIL_GAS_EQUIPMENT` | 59 | Echipamente pentru petrol și gaze |
| `BMT5_INDUSTRY_OIL_GAS_INTEGRATED` | 60 | Companii integrate de petrol și gaze |
| `BMT5_INDUSTRY_OIL_GAS_MIDSTREAM` | 61 | Transport și depozitare de petrol și gaze |
| `BMT5_INDUSTRY_OIL_GAS_REFINING` | 62 | Rafinarea petrolului și gazelor |
| `BMT5_INDUSTRY_THERMAL_COAL` | 63 | Cărbune energetic |
| `BMT5_INDUSTRY_URANIUM` | 64 | Uraniu |
| `BMT5_INDUSTRY_EXCHANGE_TRADED_FUND` | 65 | Fonduri tranzacționate la bursă (ETF) |
| `BMT5_INDUSTRY_ASSETS_MANAGEMENT` | 66 | Administrarea activelor |
| `BMT5_INDUSTRY_BANKS_DIVERSIFIED` | 67 | Bănci diversificate |
| `BMT5_INDUSTRY_BANKS_REGIONAL` | 68 | Bănci regionale |
| `BMT5_INDUSTRY_CAPITAL_MARKETS` | 69 | Piețe de capital |
| `BMT5_INDUSTRY_CLOSE_END_FUND_DEBT` | 70 | Fonduri închise de obligațiuni |
| `BMT5_INDUSTRY_CLOSE_END_FUND_EQUITY` | 71 | Fonduri închise de acțiuni |
| `BMT5_INDUSTRY_CLOSE_END_FUND_FOREIGN` | 72 | Fonduri închise cu investiții externe |
| `BMT5_INDUSTRY_CREDIT_SERVICES` | 73 | Servicii de creditare |
| `BMT5_INDUSTRY_FINANCIAL_CONGLOMERATE` | 74 | Conglomerate financiare |
| `BMT5_INDUSTRY_FINANCIAL_DATA_EXCHANGE` | 75 | Date financiare și burse |
| `BMT5_INDUSTRY_INSURANCE_BROKERS` | 76 | Brokeri de asigurări |
| `BMT5_INDUSTRY_INSURANCE_DIVERSIFIED` | 77 | Asigurări diversificate |
| `BMT5_INDUSTRY_INSURANCE_LIFE` | 78 | Asigurări de viață |
| `BMT5_INDUSTRY_INSURANCE_PROPERTY` | 79 | Asigurări de bunuri și răspundere civilă |
| `BMT5_INDUSTRY_INSURANCE_REINSURANCE` | 80 | Reasigurări |
| `BMT5_INDUSTRY_INSURANCE_SPECIALTY` | 81 | Asigurări de specialitate |
| `BMT5_INDUSTRY_MORTGAGE_FINANCE` | 82 | Finanțare ipotecară |
| `BMT5_INDUSTRY_SHELL_COMPANIES` | 83 | Companii fără activitate operațională |
| `BMT5_INDUSTRY_BIOTECHNOLOGY` | 84 | Biotehnologie |
| `BMT5_INDUSTRY_DIAGNOSTICS_RESEARCH` | 85 | Diagnostic și cercetare |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS` | 86 | Producători de medicamente de uz general |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS_SPEC` | 87 | Producători de medicamente de specialitate |
| `BMT5_INDUSTRY_HEALTHCARE_PLANS` | 88 | Planuri de sănătate |
| `BMT5_INDUSTRY_HEALTH_INFORMATION` | 89 | Servicii informatice pentru sănătate |
| `BMT5_INDUSTRY_MEDICAL_FACILITIES` | 90 | Unități medicale |
| `BMT5_INDUSTRY_MEDICAL_DEVICES` | 91 | Dispozitive medicale |
| `BMT5_INDUSTRY_MEDICAL_DISTRIBUTION` | 92 | Distribuție de produse medicale |
| `BMT5_INDUSTRY_MEDICAL_INSTRUMENTS` | 93 | Instrumente și consumabile medicale |
| `BMT5_INDUSTRY_PHARM_RETAILERS` | 94 | Comerț farmaceutic |
| `BMT5_INDUSTRY_AEROSPACE_DEFENSE` | 95 | Industria aerospațială și de apărare |
| `BMT5_INDUSTRY_AIRLINES` | 96 | Companii aeriene |
| `BMT5_INDUSTRY_AIRPORTS_SERVICES` | 97 | Aeroporturi și servicii aeriene |
| `BMT5_INDUSTRY_BUILDING_PRODUCTS` | 98 | Produse și echipamente pentru construcții |
| `BMT5_INDUSTRY_BUSINESS_EQUIPMENT` | 99 | Echipamente și consumabile pentru companii |
| `BMT5_INDUSTRY_CONGLOMERATES` | 100 | Conglomerate |
| `BMT5_INDUSTRY_CONSULTING_SERVICES` | 101 | Servicii de consultanță |
| `BMT5_INDUSTRY_ELECTRICAL_EQUIPMENT` | 102 | Echipamente și componente electrice |
| `BMT5_INDUSTRY_ENGINEERING_CONSTRUCTION` | 103 | Inginerie și construcții |
| `BMT5_INDUSTRY_FARM_HEAVY_MACHINERY` | 104 | Utilaje agricole și utilaje grele |
| `BMT5_INDUSTRY_INDUSTRIAL_DISTRIBUTION` | 105 | Distribuție industrială |
| `BMT5_INDUSTRY_INFRASTRUCTURE_OPERATIONS` | 106 | Operarea infrastructurii |
| `BMT5_INDUSTRY_FREIGHT_LOGISTICS` | 107 | Transport de marfă și logistică |
| `BMT5_INDUSTRY_MARINE_SHIPPING` | 108 | Transport maritim |
| `BMT5_INDUSTRY_METAL_FABRICATION` | 109 | Prelucrarea metalelor |
| `BMT5_INDUSTRY_POLLUTION_CONTROL` | 110 | Controlul poluării și tratarea deșeurilor |
| `BMT5_INDUSTRY_RAILROADS` | 111 | Transport feroviar |
| `BMT5_INDUSTRY_RENTAL_LEASING` | 112 | Închiriere și leasing |
| `BMT5_INDUSTRY_SECURITY_PROTECTION` | 113 | Servicii de securitate și protecție |
| `BMT5_INDUSTRY_SPEALITY_BUSINESS_SERVICES` | 114 | Servicii specializate pentru companii |
| `BMT5_INDUSTRY_SPEALITY_MACHINERY` | 115 | Utilaje industriale specializate |
| `BMT5_INDUSTRY_STUFFING_EMPLOYMENT` | 116 | Recrutare și plasare de personal |
| `BMT5_INDUSTRY_TOOLS_ACCESSORIES` | 117 | Unelte și accesorii |
| `BMT5_INDUSTRY_TRUCKING` | 118 | Transport rutier de marfă |
| `BMT5_INDUSTRY_WASTE_MANAGEMENT` | 119 | Gestionarea deșeurilor |
| `BMT5_INDUSTRY_REAL_ESTATE_DEVELOPMENT` | 120 | Dezvoltare imobiliară |
| `BMT5_INDUSTRY_REAL_ESTATE_DIVERSIFIED` | 121 | Activități imobiliare diversificate |
| `BMT5_INDUSTRY_REAL_ESTATE_SERVICES` | 122 | Servicii imobiliare |
| `BMT5_INDUSTRY_REIT_DIVERSIFIED` | 123 | REIT diversificate |
| `BMT5_INDUSTRY_REIT_HEALTCARE` | 124 | REIT pentru unități medicale |
| `BMT5_INDUSTRY_REIT_HOTEL_MOTEL` | 125 | REIT pentru hoteluri și moteluri |
| `BMT5_INDUSTRY_REIT_INDUSTRIAL` | 126 | REIT industriale |
| `BMT5_INDUSTRY_REIT_MORTAGE` | 127 | REIT ipotecare |
| `BMT5_INDUSTRY_REIT_OFFICE` | 128 | REIT pentru spații de birouri |
| `BMT5_INDUSTRY_REIT_RESIDENTAL` | 129 | REIT rezidențiale |
| `BMT5_INDUSTRY_REIT_RETAIL` | 130 | REIT pentru spații comerciale |
| `BMT5_INDUSTRY_REIT_SPECIALITY` | 131 | REIT specializate |
| `BMT5_INDUSTRY_COMMUNICATION_EQUIPMENT` | 132 | Echipamente de comunicații |
| `BMT5_INDUSTRY_COMPUTER_HARDWARE` | 133 | Echipamente informatice |
| `BMT5_INDUSTRY_CONSUMER_ELECTRONICS` | 134 | Electronice de consum |
| `BMT5_INDUSTRY_ELECTRONIC_COMPONENTS` | 135 | Componente electronice |
| `BMT5_INDUSTRY_ELECTRONIC_DISTRIBUTION` | 136 | Distribuție de electronice și echipamente informatice |
| `BMT5_INDUSTRY_IT_SERVICES` | 137 | Servicii IT |
| `BMT5_INDUSTRY_SCIENTIFIC_INSTRUMENTS` | 138 | Instrumente științifice și tehnice |
| `BMT5_INDUSTRY_SEMICONDUCTOR_EQUIPMENT` | 139 | Echipamente și materiale pentru semiconductori |
| `BMT5_INDUSTRY_SEMICONDUCTORS` | 140 | Semiconductori |
| `BMT5_INDUSTRY_SOFTWARE_APPLICATION` | 141 | Aplicații software |
| `BMT5_INDUSTRY_SOFTWARE_INFRASTRUCTURE` | 142 | Software de infrastructură |
| `BMT5_INDUSTRY_SOLAR` | 143 | Energie solară |
| `BMT5_INDUSTRY_UTILITIES_DIVERSIFIED` | 144 | Utilități diversificate |
| `BMT5_INDUSTRY_UTILITIES_POWERPRODUCERS` | 145 | Producători independenți de energie |
| `BMT5_INDUSTRY_UTILITIES_RENEWABLE` | 146 | Utilități bazate pe energie regenerabilă |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_ELECTRIC` | 147 | Electricitate în regim reglementat |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_GAS` | 148 | Gaze în regim reglementat |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_WATER` | 149 | Apă în regim reglementat |
| `BMT5_INDUSTRY_UTILITIES_FIRST` | 150 | Începutul intervalului rezervat utilităților |
| `BMT5_INDUSTRY_UTILITIES_LAST` | 151 | Sfârșitul intervalului rezervat utilităților |

### `BMT5_ENUM_SYMBOL_OPTION_MODE` (pentru câmpul `option_mode`)

**Constante Python:**

| Constantă | Valoare | Descriere |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_MODE_EUROPEAN` | 0 | Opțiune europeană, exercitabilă doar la expirare |
| `BMT5_SYMBOL_OPTION_MODE_AMERICAN` | 1 | Opțiune americană, exercitabilă oricând până la expirare |

### `BMT5_ENUM_SYMBOL_OPTION_RIGHT` (pentru câmpul `option_right`)

**Constante Python:**

| Constantă | Valoare | Descriere |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_RIGHT_CALL` | 0 | Opțiune Call, drept de cumpărare |
| `BMT5_SYMBOL_OPTION_RIGHT_PUT` | 1 | Opțiune Put, drept de vânzare |

### `BMT5_ENUM_SYMBOL_ORDER_GTC_MODE` (pentru câmpul `order_gtc_mode`)

**Constante Python:**

| Constantă | Valoare | Descriere |
|----------|-------|-------------|
| `BMT5_SYMBOL_ORDERS_GTC` | 0 | Ordine valabile până la anulare |
| `BMT5_SYMBOL_ORDERS_DAILY` | 1 | Doar ordine valabile în ziua curentă |
| `BMT5_SYMBOL_ORDERS_DAILY_EXCLUDING_STOPS` | 2 | Valabilitate zilnică, cu excepția nivelurilor de protecție |

### `BMT5_ENUM_ORDER_TYPE` (pentru câmpul `order_mode`)

**Constante Python:**

| Constantă | Valoare | Descriere |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Ordin de cumpărare la piață |
| `BMT5_ORDER_TYPE_SELL` | 1 | Ordin de vânzare la piață |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Ordin în așteptare Buy Limit |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Ordin în așteptare Sell Limit |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Ordin în așteptare Buy Stop |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Ordin în așteptare Sell Stop |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Ordin în așteptare Buy Stop Limit |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Ordin în așteptare Sell Stop Limit |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Ordin de închidere prin poziție opusă |

### `BMT5_ENUM_SYMBOL_SECTOR` (pentru câmpul `sector`)

**Constante Python:**

| Constantă | Valoare | Descriere |
|----------|-------|-------------|
| `BMT5_SECTOR_UNDEFINED` | 0 | Sector nedefinit |
| `BMT5_SECTOR_BASIC_MATERIALS` | 1 | Materiale de bază |
| `BMT5_SECTOR_COMMUNICATION_SERVICES` | 2 | Servicii de comunicații |
| `BMT5_SECTOR_CONSUMER_CYCLICAL` | 3 | Bunuri de consum ciclice |
| `BMT5_SECTOR_CONSUMER_DEFENSIVE` | 4 | Bunuri de consum de bază |
| `BMT5_SECTOR_CURRENCY` | 5 | Valute |
| `BMT5_SECTOR_CURRENCY_CRYPTO` | 6 | Criptomonede |
| `BMT5_SECTOR_ENERGY` | 7 | Energie |
| `BMT5_SECTOR_FINANCIAL` | 8 | Servicii financiare |
| `BMT5_SECTOR_HEALTHCARE` | 9 | Sănătate |
| `BMT5_SECTOR_INDUSTRIALS` | 10 | Industrie |
| `BMT5_SECTOR_REAL_ESTATE` | 11 | Imobiliare |
| `BMT5_SECTOR_TECHNOLOGY` | 12 | Tehnologie |
| `BMT5_SECTOR_UTILITIES` | 13 | Utilități |

### `BMT5_ENUM_SYMBOL_SWAP_MODE` (pentru câmpul `swap_mode`)

**Constante Python:**

| Constantă | Valoare | Descriere |
|----------|-------|-------------|
| `BMT5_SYMBOL_SWAP_MODE_DISABLED` | 0 | Fără swap |
| `BMT5_SYMBOL_SWAP_MODE_POINTS` | 1 | Swap exprimat în puncte |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_SYMBOL` | 2 | Swap în moneda de bază a instrumentului |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_MARGIN` | 3 | Swap în moneda de marjă |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_DEPOSIT` | 4 | Swap în moneda de depozit |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_PROFIT` | 5 | Swap în moneda de profit |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_CURRENT` | 6 | Dobândă anuală calculată la prețul curent |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_OPEN` | 7 | Dobândă anuală calculată la prețul de deschidere |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_CURRENT` | 8 | Redeschidere la prețul curent |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_BID` | 9 | Redeschidere la prețul Bid |

### `BMT5_ENUM_DAY_OF_WEEK` (pentru câmpul `swap_rollover_3days`)

**Constante Python:**

| Constantă | Valoare | Descriere |
|----------|-------|-------------|
| `BMT5_SUNDAY` | 0 | Duminică |
| `BMT5_MONDAY` | 1 | Luni |
| `BMT5_TUESDAY` | 2 | Marți |
| `BMT5_WEDNESDAY` | 3 | Miercuri |
| `BMT5_THURSDAY` | 4 | Joi |
| `BMT5_FRIDAY` | 5 | Vineri |
| `BMT5_SATURDAY` | 6 | Sâmbătă |

### `BMT5_ENUM_SYMBOL_CALC_MODE` (pentru câmpul `trade_calc_mode`)

**Constante Python:**

| Constantă | Valoare | Descriere |
|----------|-------|-------------|
| `BMT5_SYMBOL_CALC_MODE_FOREX` | 0 | Forex |
| `BMT5_SYMBOL_CALC_MODE_FOREX_NO_LEVERAGE` | 1 | Forex fără levier |
| `BMT5_SYMBOL_CALC_MODE_FUTURES` | 2 | Contracte futures |
| `BMT5_SYMBOL_CALC_MODE_CFD` | 3 | Contracte pentru diferență (CFD) |
| `BMT5_SYMBOL_CALC_MODE_CFDINDEX` | 4 | CFD pe indici |
| `BMT5_SYMBOL_CALC_MODE_CFDLEVERAGE` | 5 | CFD cu levier |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS` | 6 | Acțiuni tranzacționate la bursă |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES` | 7 | Contracte futures tranzacționate la bursă |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES_FORTS` | 8 | Contracte futures FORTS |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS` | 9 | Obligațiuni tranzacționate la bursă |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS_MOEX` | 10 | Acțiuni MOEX |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS_MOEX` | 11 | Obligațiuni MOEX |
| `BMT5_SYMBOL_CALC_MODE_SERV_COLLATERAL` | 12 | Instrument folosit drept garanție |

### `BMT5_ENUM_SYMBOL_TRADE_EXECUTION` (pentru câmpul `trade_exe_mode`)

**Constante Python:**

| Constantă | Valoare | Descriere |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_EXECUTION_REQUEST` | 0 | Execuție la cerere |
| `BMT5_SYMBOL_TRADE_EXECUTION_INSTANT` | 1 | Execuție instantanee |
| `BMT5_SYMBOL_TRADE_EXECUTION_MARKET` | 2 | Execuție la piață |
| `BMT5_SYMBOL_TRADE_EXECUTION_EXCHANGE` | 3 | Execuție la bursă |

### `BMT5_ENUM_SYMBOL_TRADE_MODE` (pentru câmpul `trade_mode`)

**Constante Python:**

| Constantă | Valoare | Descriere |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_MODE_DISABLED` | 0 | Tranzacționare dezactivată |
| `BMT5_SYMBOL_TRADE_MODE_LONGONLY` | 1 | Doar poziții long |
| `BMT5_SYMBOL_TRADE_MODE_SHORTONLY` | 2 | Doar poziții short |
| `BMT5_SYMBOL_TRADE_MODE_CLOSEONLY` | 3 | Doar închiderea pozițiilor |
| `BMT5_SYMBOL_TRADE_MODE_FULL` | 4 | Tranzacționare permisă în ambele direcții |

---

## 🧩 Detalii de utilizare

* **Reconectare automată:** `execute_with_reconnect` poate restabili conexiunea după erori gRPC temporare.
* **Limită de timp:** Dacă `deadline` este `None`, apelul poate aștepta până la limita impusă de server, dacă există.
* **Metoda recomandată pentru mai multe proprietăți:** Obții peste 100 de câmpuri printr-un singur apel.
* **Performanță:** Un răspuns cu mai multe proprietăți reduce numărul de apeluri RPC.
* **Construirea cererii:** Creează un obiect `SymbolParamsManyRequest` și completează câmpurile necesare.
* **Un singur instrument:** Completează `symbol_name` cu numele instrumentului.
* **Toate instrumentele:** Lasă `symbol_name` gol.
* **Paginare:** Folosește `page_number` și `items_per_page` pentru a limita dimensiunea răspunsului.
* **Sortare:** Alege în `sort_type` ordinea alfabetică sau ordinea după indexul MQL.
* **Acces la câmpuri:** Citește atributele obiectelor `SymbolParameters`, de exemplu `info.bid` și `info.spread`.
* **Date disponibile:** Obiectul include prețuri, volume, marje, swap și date despre sesiune.
* **Valori zero:** Câmpurile care nu se aplică instrumentului pot avea valoarea zero.

---

## 🔗 Exemple de utilizare

### 1) Citește parametrii unui singur instrument

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Construiește cererea pentru un singur instrument
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# Citește parametrii EURUSD
data = await account.symbol_params_many(request)

if data.symbol_infos:
    info = data.symbol_infos[0]

    print(f"Instrument: {info.name}")
    print(f"Descriere: {info.sym_description}")
    print(f"Preț de vânzare (Bid): {info.bid}")
    print(f"Preț de cumpărare (Ask): {info.ask}")
    print(f"Spread: {info.spread} puncte")
    print(f"Zecimale: {info.digits}")
    print(f"Mărimea contractului: {info.trade_contract_size}")
    print(f"Valoarea pasului de preț: {info.trade_tick_value}")
    print(f"Volum minim: {info.volume_min}")
    print(f"Volum maxim: {info.volume_max}")
    print(f"Pas de volum: {info.volume_step}")
    print(f"Swap pentru poziție long: {info.swap_long}")
    print(f"Swap pentru poziție short: {info.swap_short}")
```

### 2) Citește instrumentele cu paginare

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Construiește cererea cu parametri de paginare
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = 0
request.items_per_page = 100
request.sort_type = account_helper_pb2.AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC

# Citește prima pagină
data = await account.symbol_params_many(request)

print(f"Număr total de instrumente: {data.symbols_total}")
print(f"Am citit {len(data.symbol_infos)} instrumente pe pagina {data.page_number}")
print(f"Elemente pe pagină: {data.items_per_page}")

# Afișează primele 10 instrumente
for info in data.symbol_infos[:10]:
    print(f"{info.name}: Bid={info.bid}, Ask={info.ask}, spread={info.spread}")
```

### 3) Parcurge toate paginile

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def get_all_symbols(account):
    """Citește toate instrumentele pe pagini."""

    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        # Construiește cererea pentru pagina curentă
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        # Citește pagina
        data = await account.symbol_params_many(request)

        # Adaugă instrumentele în listă
        all_symbols.extend(data.symbol_infos)

        print(f"Pagina {page_number}: {len(data.symbol_infos)} instrumente citite")

        # Verifică dacă ai citit toate instrumentele
        if len(all_symbols) >= data.symbols_total:
            break

        # Verifică dacă pagina este goală
        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"Număr total de instrumente citite: {len(all_symbols)}")
    return all_symbols

# Exemplu de utilizare
symbols = await get_all_symbols(account)
```

### 4) Compară spread-urile

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Citește toate instrumentele
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# Sortează crescător după spread
sorted_symbols = sorted(data.symbol_infos, key=lambda x: x.spread)

print("Instrumentele cu cele mai mici spread-uri:")
print(f"{'Simbol':<10} {'Spread':<8} {'Bid':<10} {'Ask':<10}")
print("=" * 40)

for info in sorted_symbols[:20]:
    print(f"{info.name:<10} {info.spread:<8} {info.bid:<10.5f} {info.ask:<10.5f}")
```

### 5) Filtrează instrumentele după condițiile de tranzacționare

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Citește toate instrumentele
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# Aplică filtrele
tradeable = []
for info in data.symbol_infos:
    # Verifică dacă instrumentul îndeplinește condițiile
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

print(f"Am găsit {len(tradeable)} instrumente eligibile:")
for symbol in tradeable[:10]:
    print(f"{symbol['name']}: spread={symbol['spread']}, "
          f"volum minim={symbol['min_volume']}, volum maxim={symbol['max_volume']}")
```

### 6) Construiește un tabel comparativ

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Citește instrumentele alese
symbols_to_compare = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

for symbol in symbols_to_compare:
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if data.symbol_infos:
        info = data.symbol_infos[0]

        print(f"\n{info.name} - {info.sym_description}")
        print(f"  Spread: {info.spread} puncte")
        print(f"  Valoarea pasului de preț: {info.trade_tick_value}")
        print(f"  Mărimea contractului: {info.trade_contract_size}")
        print(f"  Volum minim/maxim: {info.volume_min} / {info.volume_max}")
        print(f"  Swap pentru long/short: {info.swap_long} / {info.swap_short}")
        print(f"  Marjă inițială: {info.margin_initial}")
```

### 7) Citește instrumentele cu termen-limită

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone

# Construiește cererea
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# Stabilește termenul-limită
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
    print(f"Termen-limită depășit sau eroare: {e}")
```

### 8) Estimează costurile pe baza parametrilor instrumentului

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def calculate_trading_costs(account, symbol: str, volume: float):
    """Estimează costul spread-ului și marja necesară."""

    # Citește parametrii instrumentului
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if not data.symbol_infos:
        print(f"Instrumentul {symbol} nu a fost găsit")
        return

    info = data.symbol_infos[0]

    # Calculează costul spread-ului
    spread_points = info.spread
    tick_value = info.trade_tick_value
    spread_cost = spread_points * tick_value * volume

    # Estimează marja
    margin_initial = info.margin_initial

    print(f"\nCosturi de tranzacționare pentru {symbol} (volum: {volume}):")
    print(f"  Spread: {spread_points} puncte")
    print(f"  Costul spread-ului: ${spread_cost:.2f}")
    print(f"  Marjă inițială: ${margin_initial:.2f}")
    print(f"  Valoarea pasului de preț: ${tick_value:.2f}")
    print(f"  Mărimea contractului: {info.trade_contract_size}")
    print(f"  Monede de bază și de profit: {info.currency_base}/{info.currency_profit}")

    return {
        'spread_cost': spread_cost,
        'margin': margin_initial,
        'tick_value': tick_value
    }

# Exemplu de utilizare
costs = await calculate_trading_costs(account, "EURUSD", 1.0)
```

---

## 📚 Vezi și

* [symbol_info_double](./symbol_info_double.md) — citește o proprietate de tip `double`.
* [symbol_info_integer](./symbol_info_integer.md) — citește o proprietate întreagă.
* [symbol_info_string](./symbol_info_string.md) — citește o proprietate text.
* [symbol_info_tick](./symbol_info_tick.md) — citește ultima cotație.
* [symbol_name](./symbol_name.md) — citește numele instrumentului după index.

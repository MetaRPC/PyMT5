# Teljes szimbólum paraméterek lekérése

> **Kérés:** minden szimbólum paraméter egyszerre (AJÁNLOTT több tulajdonsághoz hatékonyan).

**API információk:**

* **Alacsony szintű API:** `MT5Account.symbol_params_many(...)` (definiálva: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC szolgáltatás:** `mt5_term_api.AccountHelper`
* **Proto definíció:** `SymbolParamsMany` (definiálva: `mt5-term-api-account-helper.proto`)

### RPC

* **Service:** `mt5_term_api.AccountHelper`
* **Method:** `SymbolParamsMany(SymbolParamsManyRequest) -> SymbolParamsManyReply`
* **Alacsony szintű kliens (generált):** `AccountHelperStub.SymbolParamsMany(request, metadata, timeout)`

## 💬 Lényeg röviden

* **Mi ez.** Teljes szimbólum paraméterek egy hívásban (100+ mező: árak, spreadek, margin, swap, volumen).
* **Miért kell.** Leghatékonyabb több tulajdonság lekérésére – egy hívás sok `symbol_info_*` helyett.
* **Mikor használd.** Teljes szimbóluminformációhoz. Egy konkrét értékhez `symbol_info_*`.

---

## 🎯 Cél

Hatékony szimbólumadat-lekérésre:

* Minden paraméter egy hatékony hívásban
* Egy szimbólum vagy az összes szimbólum adata
* Összehasonlító táblázatok készítése
* Kereskedési költség és margin számítás
* Szűrés és rendezés különböző kritériumok szerint
* Lapozás nagy szimbólumlistáknál
* Kevesebb ismétlődő RPC ugyanarra a szimbólumra

---

## 📚 Oktatóanyag

Részletes, sorról sorra magyarázat példákkal:
**-> [symbol_params_many – hogyan működik](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## Metódus szignatúra

```python
async def symbol_params_many(
    self,
    request: account_helper_pb2.SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.SymbolParamsManyData
```

**Kérés üzenet:**

```protobuf
message SymbolParamsManyRequest {
  optional string symbol_name = 1;
  optional AH_SYMBOL_PARAMS_MANY_SORT_TYPE sort_type = 2;
  optional int32 page_number = 3;
  optional int32 items_per_page = 4;
}
```

**Válasz üzenet:**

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

**SymbolParameters struktúra:**

A `SymbolParameters` üzenet **116 mezőt** tartalmaz kategóriák szerint:

**1. Áradat (9 mező)**

- `bid`, `ask`, `last` – aktuális árak
- `bid_high`, `bid_low` – Bid tartomány
- `ask_high`, `ask_low` – Ask tartomány
- `last_high`, `last_low` – Last tartomány

**2. Volumenadatok (10 mező)**

- `volume`, `volume_high`, `volume_low` – volumen lotban
- `volume_real`, `volume_high_real`, `volume_low_real` – valós volumen
- `volume_min`, `volume_max`, `volume_step`, `volume_limit` – volumenkorlátok

**3. Spread és pontosság (4 mező)**

- `spread` – aktuális spread pontokban
- `spread_float` – lebegő spread jelző
- `digits` – tizedesjegyek
- `point` – pont értéke

**4. Szerződés- és kereskedési paraméterek (10 mező)**

- `trade_contract_size` – szerződésméret
- `trade_tick_size` – tick méret
- `trade_tick_value`, `trade_tick_value_profit`, `trade_tick_value_loss` – tick értékek

- `trade_accrued_interest` – felhalmozott kamat
- `trade_face_value` – névérték
- `trade_liquidity_rate` – likviditási ráta
- `trade_stops_level`, `trade_freeze_level` – stop szintek

**5. Margin követelmények (4 mező)**

- `margin_initial`, `margin_maintenance` – kezdeti és fenntartási margin
- `margin_hedged` – fedezett margin
- `margin_hedged_use_leg` – lábat használ a fedezett marginhoz

**6. Swap adatok (11 mező)**

- `swap_long`, `swap_short` – long/short swap
- `swap_sunday`, `swap_monday`, `swap_tuesday`, `swap_wednesday`, `swap_thursday`, `swap_friday`, `swap_saturday` – napi swapok
- `swap_mode` – swap számítási mód
- `swap_rollover_3days` – hármas swap nap

**7. Session statisztika (14 mező)**

- `session_volume`, `session_turnover`, `session_interest` – session összesítők
- `session_buy_orders_volume`, `session_sell_orders_volume` – megbízás volumenek
- `session_open`, `session_close`, `session_aw` – session árak
- `session_price_settlement` – elszámolóár
- `session_price_limit_min`, `session_price_limit_max` – árkorlátok
- `session_deals` – deal-ek száma
- `session_buy_orders`, `session_sell_orders` – megbízásszámok

**8. Opcióadatok (3 mező)**

- `option_strike` – strike ár
- `option_mode` – opció mód
- `option_right` – opció jog (call/put)

**9. Greekei és árazás (8 mező)**

- `price_theoretical` – elméleti ár
- `price_delta`, `price_theta`, `price_gamma`, `price_vega`, `price_rho`, `price_omega` – greekei
- `price_sensitivity` – árerzékenység

**10. Piaci statisztika (2 mező)**

- `price_change` – árváltozás
- `price_volatility` – volatilitás

**11. Időbélyegek (8 mező)**

- `time`, `time_msc` – utolsó frissítés (bróker szerver időzóna)
- `start_time` – kereskedés kezdési ideje
- `expiration_time` – lejárati idő
- `time_utc`, `time_msc_utc` – utolsó frissítés UTC-ben
- `start_time_utc`, `expiration_time_utc` – kereskedés kezdete / lejárat UTC-ben

**12. Kereskedési módok (9 mező)**

- `trade_calc_mode` – számítási mód
- `trade_mode` – kereskedési mód
- `trade_exe_mode` – végrehajtási mód
- `expiration_mode` – megbízás lejárati mód
- `filling_mode` – kitöltési mód
- `order_mode` – megbízás mód
- `order_gtc_mode` – GTC mód
- `chart_mode` – chart mód
- `ticks_book_depth` – könyv mélysége

**13. Azonosítók és leírás (11 mező)**

- `name` – szimbólumnév
- `sym_description` – szimbólumleírás (a mező neve `sym_description`, nem `description`)
- `path` – szimbólumútvonal
- `currency_base`, `currency_profit`, `currency_margin` – pénznemek
- `isin` – ISIN kód
- `basis` – basis
- `category` – kategória
- `page` – oldal
- `formula` – képlet

**14. Osztályozás (6 mező)**

- `sector`, `sector_name` – szektor
- `industry`, `industry_name` – iparág
- `country` – ország
- `bank` – bank

**15. Megjelenítés és állapot (6 mező)**

- `exist` – a szimbólum létezik
- `select` – a szimbólum ki van választva
- `visible` – a szimbólum látható
- `subscription_delay` – feliratkozási késleltetés
- `background_color` – háttérszín
- `custom` – egyéni adat

**16. Tőzsde (1 mező)**

- `exchange` – tőzsdenév

**Összesen: 116 mező** – teljes szimbóluminformáció egy hatékony hívásban.

---

## 🔽 Bemenet

| Paraméter     | Típus                                              | Leírás                                                     |
| ------------- | ------------------------------------------------- | --------------------------------------------------------------- |
| `request`     | `SymbolParamsManyRequest` (kötelező)              | Kérésobjektum szűrővel és lapozással                |
| `deadline`    | `datetime` (opcionális)                             | A gRPC hívás határideje (UTC datetime)                       |
| `cancellation_event` | `asyncio.Event` (opcionális)                 | Művelet megszakítására szolgáló esemény                                   |

### Kérés mezők:

| Mező           | Típus                                | Leírás                                      |
| --------------- | ----------------------------------- | ------------------------------------------------ |
| `symbol_name`   | `string` (opcionális)                 | Szűrés szimbólumnévre (üres/kihagyva = összes szimbólum) |
| `sort_type`     | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (opcionális) | Eredmények rendezési sorrendje                  |
| `page_number`   | `int32` (opcionális)                  | Lapozási oldalszám (0-alapú, alapértelmezés 0)  |
| `items_per_page`| `int32` (opcionális)                  | Elemek oldalanként (0 vagy kihagyva = összes)           |

---

## ⬆️ Kimenet

| Mező          | Típus                        | Python típus              | Leírás                              |
| -------------- | --------------------------- | ------------------------ | ---------------------------------------- |
| `symbol_infos` | `repeated SymbolParameters` | `list[SymbolParameters]` | Szimbólumparaméter-objektumok listája         |
| `symbols_total`| `int32`                     | `int`                    | Szimbólumok összes száma                  |
| `page_number`  | `int32` (opcionális)          | `int`                    | Aktuális oldalszám                      |
| `items_per_page`| `int32` (opcionális)         | `int`                    | Elemek oldalanként                           |

**Visszatérési érték:** A metódus `SymbolParamsManyData` objektumot ad vissza szimbólumlistával és lapozási adatokkal.

---

## 🧱 Kapcsolódó enumok (a proto-ból)

> **Megjegyzés:** Minden enum a `mt5_term_api_account_helper_pb2` modulból érhető el. Ez a metódus **14 enumot** használ, összesen **231 konstanssal**.

### `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (kérési paraméter)

| Konstans | Érték | Leírás |
|----------|-------|-------------|
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC` | 0 | Szimbólumnév növekvő (A–Z) |
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_DESC` | 1 | Szimbólumnév csökkenő (Z–A) |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_ASC` | 2 | MQL index növekvő |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_DESC` | 3 | MQL index csökkenő |

### `BMT5_ENUM_SYMBOL_CHART_MODE` (`chart_mode` mezőhöz)

| Konstans | Érték | Leírás |
|----------|-------|-------------|
| `BMT5_SYMBOL_CHART_MODE_BID` | 0 | Bid árakon alapuló gyertyák |
| `BMT5_SYMBOL_CHART_MODE_LAST` | 1 | Last árakon alapuló gyertyák |

### `BMT5_ENUM_ORDER_TYPE_FILLING` (`filling_mode` mezőhöz)

| Konstans | Érték | Leírás |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill – teljes kitöltés vagy törlés |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel – elérhető volumen kitöltése |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Return végrehajtási mód |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel – megbízás a könyvbe |

### `BMT5_ENUM_SYMBOL_INDUSTRY` (`industry` mezőhöz)

| Konstans | Érték | Leírás |
|----------|-------|-------------|
| `BMT5_INDUSTRY_UNDEFINED` | 0 | Meghatározatlan |
| `BMT5_INDUSTRY_AGRICULTURAL_INPUTS` | 1 | Mezőgazdasági inputok |
| `BMT5_INDUSTRY_ALUMINIUM` | 2 | Alumínium |
| `BMT5_INDUSTRY_BUILDING_MATERIALS` | 3 | Építőanyagok |
| `BMT5_INDUSTRY_CHEMICALS` | 4 | Vegyipar |
| `BMT5_INDUSTRY_COKING_COAL` | 5 | Kokszszén |
| `BMT5_INDUSTRY_COPPER` | 6 | Réz |
| `BMT5_INDUSTRY_GOLD` | 7 | Arany |
| `BMT5_INDUSTRY_LUMBER_WOOD` | 8 | Faanyag |
| `BMT5_INDUSTRY_INDUSTRIAL_METALS` | 9 | Ipari fémek |
| `BMT5_INDUSTRY_PRECIOUS_METALS` | 10 | Nemesfémek |
| `BMT5_INDUSTRY_PAPER` | 11 | Papír |
| `BMT5_INDUSTRY_SILVER` | 12 | Ezüst |
| `BMT5_INDUSTRY_SPECIALTY_CHEMICALS` | 13 | Speciális vegyszerek |
| `BMT5_INDUSTRY_STEEL` | 14 | Acél |
| `BMT5_INDUSTRY_ADVERTISING` | 15 | Reklám |
| `BMT5_INDUSTRY_BROADCASTING` | 16 | Műsorszórás |
| `BMT5_INDUSTRY_GAMING_MULTIMEDIA` | 17 | Játék és multimédia |
| `BMT5_INDUSTRY_ENTERTAINMENT` | 18 | Szórakoztatás |
| `BMT5_INDUSTRY_INTERNET_CONTENT` | 19 | Internetes tartalom |
| `BMT5_INDUSTRY_PUBLISHING` | 20 | Kiadói tevékenység |
| `BMT5_INDUSTRY_TELECOM` | 21 | Távközlés |
| `BMT5_INDUSTRY_APPAREL_MANUFACTURING` | 22 | Ruhagyártás |
| `BMT5_INDUSTRY_APPAREL_RETAIL` | 23 | Ruházati kiskereskedelem |
| `BMT5_INDUSTRY_AUTO_MANUFACTURERS` | 24 | Autógyártók |
| `BMT5_INDUSTRY_AUTO_PARTS` | 25 | Autóalkatrészek |
| `BMT5_INDUSTRY_AUTO_DEALERSHIP` | 26 | Autókereskedések |
| `BMT5_INDUSTRY_DEPARTMENT_STORES` | 27 | Áruházak |
| `BMT5_INDUSTRY_FOOTWEAR_ACCESSORIES` | 28 | Lábbeli és kiegészítők |
| `BMT5_INDUSTRY_FURNISHINGS` | 29 | Bútorok és berendezés |
| `BMT5_INDUSTRY_GAMBLING` | 30 | Szerencsejáték |
| `BMT5_INDUSTRY_HOME_IMPROV_RETAIL` | 31 | Barkács kiskereskedelem |
| `BMT5_INDUSTRY_INTERNET_RETAIL` | 32 | Internetes kiskereskedelem |
| `BMT5_INDUSTRY_LEISURE` | 33 | Szabadidő |
| `BMT5_INDUSTRY_LODGING` | 34 | Szálláshely |
| `BMT5_INDUSTRY_LUXURY_GOODS` | 35 | Luxuscikkek |
| `BMT5_INDUSTRY_PACKAGING_CONTAINERS` | 36 | Csomagolás és konténerek |
| `BMT5_INDUSTRY_PERSONAL_SERVICES` | 37 | Személyi szolgáltatások |
| `BMT5_INDUSTRY_RECREATIONAL_VEHICLES` | 38 | Szabadidő-járművek |
| `BMT5_INDUSTRY_RESIDENT_CONSTRUCTION` | 39 | Lakásépítés |
| `BMT5_INDUSTRY_RESORTS_CASINOS` | 40 | Üdülőhelyek és kaszinók |
| `BMT5_INDUSTRY_RESTAURANTS` | 41 | Éttermek |
| `BMT5_INDUSTRY_SPECIALTY_RETAIL` | 42 | Speciális kiskereskedelem |
| `BMT5_INDUSTRY_TEXTILE_MANUFACTURING` | 43 | Textilgyártás |
| `BMT5_INDUSTRY_TRAVEL_SERVICES` | 44 | Utazási szolgáltatások |
| `BMT5_INDUSTRY_BEVERAGES_BREWERS` | 45 | Italok – sörgyártás |
| `BMT5_INDUSTRY_BEVERAGES_NON_ALCO` | 46 | Italok – alkoholmentes |
| `BMT5_INDUSTRY_BEVERAGES_WINERIES` | 47 | Italok – borászat |
| `BMT5_INDUSTRY_CONFECTIONERS` | 48 | Édességipar |
| `BMT5_INDUSTRY_DISCOUNT_STORES` | 49 | Diszkontáruházak |
| `BMT5_INDUSTRY_EDUCATION_TRAINIG` | 50 | Oktatás és képzés |
| `BMT5_INDUSTRY_FARM_PRODUCTS` | 51 | Mezőgazdasági termékek |
| `BMT5_INDUSTRY_FOOD_DISTRIBUTION` | 52 | Élelmiszer-nagykereskedelem |
| `BMT5_INDUSTRY_GROCERY_STORES` | 53 | Élelmiszerboltok |
| `BMT5_INDUSTRY_HOUSEHOLD_PRODUCTS` | 54 | Háztartási termékek |
| `BMT5_INDUSTRY_PACKAGED_FOODS` | 55 | Csomagolt élelmiszerek |
| `BMT5_INDUSTRY_TOBACCO` | 56 | Dohány |
| `BMT5_INDUSTRY_OIL_GAS_DRILLING` | 57 | Olaj és gáz – fúrás |
| `BMT5_INDUSTRY_OIL_GAS_EP` | 58 | Oil & Gas E&P |
| `BMT5_INDUSTRY_OIL_GAS_EQUIPMENT` | 59 | Olaj és gáz – berendezések |
| `BMT5_INDUSTRY_OIL_GAS_INTEGRATED` | 60 | Olaj és gáz – integrált |
| `BMT5_INDUSTRY_OIL_GAS_MIDSTREAM` | 61 | Olaj és gáz – midstream |
| `BMT5_INDUSTRY_OIL_GAS_REFINING` | 62 | Olaj és gáz – finomítás |
| `BMT5_INDUSTRY_THERMAL_COAL` | 63 | Energetikai szén |
| `BMT5_INDUSTRY_URANIUM` | 64 | Urán |
| `BMT5_INDUSTRY_EXCHANGE_TRADED_FUND` | 65 | Tőzsdén kereskedett alap (ETF) |
| `BMT5_INDUSTRY_ASSETS_MANAGEMENT` | 66 | Vagyonkezelés |
| `BMT5_INDUSTRY_BANKS_DIVERSIFIED` | 67 | Bankok – diverzifikált |
| `BMT5_INDUSTRY_BANKS_REGIONAL` | 68 | Bankok – regionális |
| `BMT5_INDUSTRY_CAPITAL_MARKETS` | 69 | Tőkepiacok |
| `BMT5_INDUSTRY_CLOSE_END_FUND_DEBT` | 70 | Zártvégű alap – kötvény |
| `BMT5_INDUSTRY_CLOSE_END_FUND_EQUITY` | 71 | Zártvégű alap – részvény |
| `BMT5_INDUSTRY_CLOSE_END_FUND_FOREIGN` | 72 | Zártvégű alap – külföldi |
| `BMT5_INDUSTRY_CREDIT_SERVICES` | 73 | Hitel szolgáltatás |
| `BMT5_INDUSTRY_FINANCIAL_CONGLOMERATE` | 74 | Pénzügyi konglomerátum |
| `BMT5_INDUSTRY_FINANCIAL_DATA_EXCHANGE` | 75 | Pénzügyi adatok és tőzsdék |
| `BMT5_INDUSTRY_INSURANCE_BROKERS` | 76 | Biztosítási brókerek |
| `BMT5_INDUSTRY_INSURANCE_DIVERSIFIED` | 77 | Biztosítás – diverzifikált |
| `BMT5_INDUSTRY_INSURANCE_LIFE` | 78 | Biztosítás – élet |
| `BMT5_INDUSTRY_INSURANCE_PROPERTY` | 79 | Biztosítás – vagyon és baleset |
| `BMT5_INDUSTRY_INSURANCE_REINSURANCE` | 80 | Biztosítás – viszontbiztosítás |
| `BMT5_INDUSTRY_INSURANCE_SPECIALTY` | 81 | Biztosítás – speciális |
| `BMT5_INDUSTRY_MORTGAGE_FINANCE` | 82 | Jelzáloghitelezés |
| `BMT5_INDUSTRY_SHELL_COMPANIES` | 83 | Shell cégek |
| `BMT5_INDUSTRY_BIOTECHNOLOGY` | 84 | Biotechnológia |
| `BMT5_INDUSTRY_DIAGNOSTICS_RESEARCH` | 85 | Diagnosztika és kutatás |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS` | 86 | Gyógyszergyártók – általános |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS_SPEC` | 87 | Gyógyszergyártók – speciális |
| `BMT5_INDUSTRY_HEALTHCARE_PLANS` | 88 | Egészségügyi tervek |
| `BMT5_INDUSTRY_HEALTH_INFORMATION` | 89 | Egészségügyi információs szolgáltatások |
| `BMT5_INDUSTRY_MEDICAL_FACILITIES` | 90 | Egészségügyi intézmények |
| `BMT5_INDUSTRY_MEDICAL_DEVICES` | 91 | Orvostechnikai eszközök |
| `BMT5_INDUSTRY_MEDICAL_DISTRIBUTION` | 92 | Orvosi nagykereskedelem |
| `BMT5_INDUSTRY_MEDICAL_INSTRUMENTS` | 93 | Orvosi műszerek és kellékek |
| `BMT5_INDUSTRY_PHARM_RETAILERS` | 94 | Gyógyszerészeti kiskereskedelem |
| `BMT5_INDUSTRY_AEROSPACE_DEFENSE` | 95 | Repülés és védelem |
| `BMT5_INDUSTRY_AIRLINES` | 96 | Légitársaságok |
| `BMT5_INDUSTRY_AIRPORTS_SERVICES` | 97 | Repülőterek és légi szolgáltatások |
| `BMT5_INDUSTRY_BUILDING_PRODUCTS` | 98 | Építőipari termékek és berendezések |
| `BMT5_INDUSTRY_BUSINESS_EQUIPMENT` | 99 | Üzleti berendezések és kellékek |
| `BMT5_INDUSTRY_CONGLOMERATES` | 100 | Konglomerátumok |
| `BMT5_INDUSTRY_CONSULTING_SERVICES` | 101 | Tanácsadás |
| `BMT5_INDUSTRY_ELECTRICAL_EQUIPMENT` | 102 | Villamos berendezések és alkatrészek |
| `BMT5_INDUSTRY_ENGINEERING_CONSTRUCTION` | 103 | Mérnöki tevékenység és építés |
| `BMT5_INDUSTRY_FARM_HEAVY_MACHINERY` | 104 | Mezőgazdasági és nehézgépek |
| `BMT5_INDUSTRY_INDUSTRIAL_DISTRIBUTION` | 105 | Ipari nagykereskedelem |
| `BMT5_INDUSTRY_INFRASTRUCTURE_OPERATIONS` | 106 | Infrastruktúra-üzemeltetés |
| `BMT5_INDUSTRY_FREIGHT_LOGISTICS` | 107 | Szállítmányozás és logisztika |
| `BMT5_INDUSTRY_MARINE_SHIPPING` | 108 | Tengeri szállítás |
| `BMT5_INDUSTRY_METAL_FABRICATION` | 109 | Fémfeldolgozás |
| `BMT5_INDUSTRY_POLLUTION_CONTROL` | 110 | Környezetvédelem és kezelés |
| `BMT5_INDUSTRY_RAILROADS` | 111 | Vasutak |
| `BMT5_INDUSTRY_RENTAL_LEASING` | 112 | Bérlés és lízing |
| `BMT5_INDUSTRY_SECURITY_PROTECTION` | 113 | Biztonsági és védelmi szolgáltatások |
| `BMT5_INDUSTRY_SPEALITY_BUSINESS_SERVICES` | 114 | Speciális üzleti szolgáltatások |
| `BMT5_INDUSTRY_SPEALITY_MACHINERY` | 115 | Speciális ipari gépek |
| `BMT5_INDUSTRY_STUFFING_EMPLOYMENT` | 116 | Munkaerő-közvetítés |
| `BMT5_INDUSTRY_TOOLS_ACCESSORIES` | 117 | Szerszámok és kiegészítők |
| `BMT5_INDUSTRY_TRUCKING` | 118 | Közúti áruszállítás |
| `BMT5_INDUSTRY_WASTE_MANAGEMENT` | 119 | Hulladékgazdálkodás |
| `BMT5_INDUSTRY_REAL_ESTATE_DEVELOPMENT` | 120 | Ingatlan – fejlesztés |
| `BMT5_INDUSTRY_REAL_ESTATE_DIVERSIFIED` | 121 | Ingatlan – diverzifikált |
| `BMT5_INDUSTRY_REAL_ESTATE_SERVICES` | 122 | Ingatlanszolgáltatások |
| `BMT5_INDUSTRY_REIT_DIVERSIFIED` | 123 | REIT – diverzifikált |
| `BMT5_INDUSTRY_REIT_HEALTCARE` | 124 | REIT – egészségügyi létesítmények |
| `BMT5_INDUSTRY_REIT_HOTEL_MOTEL` | 125 | REIT – hotel és motel |
| `BMT5_INDUSTRY_REIT_INDUSTRIAL` | 126 | REIT – ipari |
| `BMT5_INDUSTRY_REIT_MORTAGE` | 127 | REIT – jelzálog |
| `BMT5_INDUSTRY_REIT_OFFICE` | 128 | REIT – iroda |
| `BMT5_INDUSTRY_REIT_RESIDENTAL` | 129 | REIT – lakóingatlan |
| `BMT5_INDUSTRY_REIT_RETAIL` | 130 | REIT – kiskereskedelem |
| `BMT5_INDUSTRY_REIT_SPECIALITY` | 131 | REIT – speciális |
| `BMT5_INDUSTRY_COMMUNICATION_EQUIPMENT` | 132 | Kommunikációs berendezések |
| `BMT5_INDUSTRY_COMPUTER_HARDWARE` | 133 | Számítógép-hardver |
| `BMT5_INDUSTRY_CONSUMER_ELECTRONICS` | 134 | Fogyasztói elektronika |
| `BMT5_INDUSTRY_ELECTRONIC_COMPONENTS` | 135 | Elektronikai alkatrészek |
| `BMT5_INDUSTRY_ELECTRONIC_DISTRIBUTION` | 136 | Elektronikai és számítógép-nagykereskedelem |
| `BMT5_INDUSTRY_IT_SERVICES` | 137 | Informatikai szolgáltatások |
| `BMT5_INDUSTRY_SCIENTIFIC_INSTRUMENTS` | 138 | Tudományos és műszaki műszerek |
| `BMT5_INDUSTRY_SEMICONDUCTOR_EQUIPMENT` | 139 | Félvezető-berendezések és anyagok |
| `BMT5_INDUSTRY_SEMICONDUCTORS` | 140 | Félvezetők |
| `BMT5_INDUSTRY_SOFTWARE_APPLICATION` | 141 | Szoftver – alkalmazás |
| `BMT5_INDUSTRY_SOFTWARE_INFRASTRUCTURE` | 142 | Szoftver – infrastruktúra |
| `BMT5_INDUSTRY_SOLAR` | 143 | Napenergia |
| `BMT5_INDUSTRY_UTILITIES_DIVERSIFIED` | 144 | Közművek – diverzifikált |
| `BMT5_INDUSTRY_UTILITIES_POWERPRODUCERS` | 145 | Közművek – független áramtermelők |
| `BMT5_INDUSTRY_UTILITIES_RENEWABLE` | 146 | Közművek – megújuló |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_ELECTRIC` | 147 | Közművek – szabályozott villamos |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_GAS` | 148 | Közművek – szabályozott gáz |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_WATER` | 149 | Közművek – szabályozott víz |
| `BMT5_INDUSTRY_UTILITIES_FIRST` | 150 | Közművek első (tartományjelölő) |
| `BMT5_INDUSTRY_UTILITIES_LAST` | 151 | Közművek utolsó (tartományjelölő) |

### `BMT5_ENUM_SYMBOL_OPTION_MODE` (`option_mode` mezőhöz)

**Python konstansok:**

| Konstans | Érték | Leírás |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_MODE_EUROPEAN` | 0 | Európai opció – csak lejáratkor gyakorolható |
| `BMT5_SYMBOL_OPTION_MODE_AMERICAN` | 1 | Amerikai opció – bármikor gyakorolható |

### `BMT5_ENUM_SYMBOL_OPTION_RIGHT` (`option_right` mezőhöz)

**Python konstansok:**

| Konstans | Érték | Leírás |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_RIGHT_CALL` | 0 | Call opció – vásárlási jog |
| `BMT5_SYMBOL_OPTION_RIGHT_PUT` | 1 | Put opció – eladási jog |

### `BMT5_ENUM_SYMBOL_ORDER_GTC_MODE` (`order_gtc_mode` mezőhöz)

**Python konstansok:**

| Konstans | Érték | Leírás |
|----------|-------|-------------|
| `BMT5_SYMBOL_ORDERS_GTC` | 0 | GTC megbízások engedélyezettek |
| `BMT5_SYMBOL_ORDERS_DAILY` | 1 | Csak napi megbízások |
| `BMT5_SYMBOL_ORDERS_DAILY_EXCLUDING_STOPS` | 2 | Napi, stopok nélkül |

### `BMT5_ENUM_ORDER_TYPE` (`order_mode` mezőhöz)

**Python konstansok:**

| Konstans | Érték | Leírás |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Piaci BUY megbízás |
| `BMT5_ORDER_TYPE_SELL` | 1 | Piaci SELL megbízás |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | BUY LIMIT függő megbízás |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | SELL LIMIT függő megbízás |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | BUY STOP függő megbízás |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | SELL STOP függő megbízás |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | BUY STOP LIMIT függő megbízás |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | SELL STOP LIMIT függő megbízás |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Close By megbízás |

### `BMT5_ENUM_SYMBOL_SECTOR` (`sector` mezőhöz)

**Python konstansok:**

| Konstans | Érték | Leírás |
|----------|-------|-------------|
| `BMT5_SECTOR_UNDEFINED` | 0 | Meghatározatlan szektor |
| `BMT5_SECTOR_BASIC_MATERIALS` | 1 | Alapanyagok |
| `BMT5_SECTOR_COMMUNICATION_SERVICES` | 2 | Kommunikációs szolgáltatások |
| `BMT5_SECTOR_CONSUMER_CYCLICAL` | 3 | Ciklikus fogyasztási javak |
| `BMT5_SECTOR_CONSUMER_DEFENSIVE` | 4 | Defenzív fogyasztási javak |
| `BMT5_SECTOR_CURRENCY` | 5 | Deviza |
| `BMT5_SECTOR_CURRENCY_CRYPTO` | 6 | Kriptovaluta |
| `BMT5_SECTOR_ENERGY` | 7 | Energia |
| `BMT5_SECTOR_FINANCIAL` | 8 | Pénzügy |
| `BMT5_SECTOR_HEALTHCARE` | 9 | Egészségügy |
| `BMT5_SECTOR_INDUSTRIALS` | 10 | Ipar |
| `BMT5_SECTOR_REAL_ESTATE` | 11 | Ingatlan |
| `BMT5_SECTOR_TECHNOLOGY` | 12 | Technológia |
| `BMT5_SECTOR_UTILITIES` | 13 | Közművek |

### `BMT5_ENUM_SYMBOL_SWAP_MODE` (`swap_mode` mezőhöz)

**Python konstansok:**

| Konstans | Érték | Leírás |
|----------|-------|-------------|
| `BMT5_SYMBOL_SWAP_MODE_DISABLED` | 0 | Nincs swap |
| `BMT5_SYMBOL_SWAP_MODE_POINTS` | 1 | Swap pontokban |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_SYMBOL` | 2 | Swap a szimbólum alapdevizájában |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_MARGIN` | 3 | Swap a margin pénznemében |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_DEPOSIT` | 4 | Swap a betét pénznemében |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_PROFIT` | 5 | Swap a profit pénznemében |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_CURRENT` | 6 | Éves kamat az aktuális árból |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_OPEN` | 7 | Éves kamat a nyitóárból |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_CURRENT` | 8 | Újanyitás aktuális áron |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_BID` | 9 | Újanyitás Bid áron |

### `BMT5_ENUM_DAY_OF_WEEK` (`swap_rollover_3days` mezőhöz)

**Python konstansok:**

| Konstans | Érték | Leírás |
|----------|-------|-------------|
| `BMT5_SUNDAY` | 0 | Vasárnap |
| `BMT5_MONDAY` | 1 | Hétfő |
| `BMT5_TUESDAY` | 2 | Kedd |
| `BMT5_WEDNESDAY` | 3 | Szerda |
| `BMT5_THURSDAY` | 4 | Csütörtök |
| `BMT5_FRIDAY` | 5 | Péntek |
| `BMT5_SATURDAY` | 6 | Szombat |

### `BMT5_ENUM_SYMBOL_CALC_MODE` (`trade_calc_mode` mezőhöz)

**Python konstansok:**

| Konstans | Érték | Leírás |
|----------|-------|-------------|
| `BMT5_SYMBOL_CALC_MODE_FOREX` | 0 | Forex mód |
| `BMT5_SYMBOL_CALC_MODE_FOREX_NO_LEVERAGE` | 1 | Forex tőkeáttétel nélkül |
| `BMT5_SYMBOL_CALC_MODE_FUTURES` | 2 | Határidős |
| `BMT5_SYMBOL_CALC_MODE_CFD` | 3 | CFD |
| `BMT5_SYMBOL_CALC_MODE_CFDINDEX` | 4 | CFD index |
| `BMT5_SYMBOL_CALC_MODE_CFDLEVERAGE` | 5 | CFD tőkeáttétel |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS` | 6 | Tőzsdei részvények |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES` | 7 | Tőzsdei határidős |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES_FORTS` | 8 | FORTS határidős |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS` | 9 | Tőzsdei kötvények |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS_MOEX` | 10 | MOEX részvények |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS_MOEX` | 11 | MOEX kötvények |
| `BMT5_SYMBOL_CALC_MODE_SERV_COLLATERAL` | 12 | Szolgáltatási fedezet |

### `BMT5_ENUM_SYMBOL_TRADE_EXECUTION` (`trade_exe_mode` mezőhöz)

**Python konstansok:**

| Konstans | Érték | Leírás |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_EXECUTION_REQUEST` | 0 | Végrehajtás kérésre |
| `BMT5_SYMBOL_TRADE_EXECUTION_INSTANT` | 1 | Azonnali végrehajtás |
| `BMT5_SYMBOL_TRADE_EXECUTION_MARKET` | 2 | Piaci végrehajtás |
| `BMT5_SYMBOL_TRADE_EXECUTION_EXCHANGE` | 3 | Tőzsdei végrehajtás |

### `BMT5_ENUM_SYMBOL_TRADE_MODE` (`trade_mode` mezőhöz)

**Python konstansok:**

| Konstans | Érték | Leírás |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_MODE_DISABLED` | 0 | Kereskedés letiltva |
| `BMT5_SYMBOL_TRADE_MODE_LONGONLY` | 1 | Csak long engedélyezett |
| `BMT5_SYMBOL_TRADE_MODE_SHORTONLY` | 2 | Csak short engedélyezett |
| `BMT5_SYMBOL_TRADE_MODE_CLOSEONLY` | 3 | Csak zárás |
| `BMT5_SYMBOL_TRADE_MODE_FULL` | 4 | Teljes kereskedési mód |

---

## 🧩 Megjegyzések és tippek

* **Automatikus újracsatlakozás:** Beépített védelem átmeneti gRPC hibák ellen az `execute_with_reconnect` révén.
* **Alap timeout:** Ha a `deadline` `None`, a metódus határozatlan ideig vár (vagy a szerver timeoutjáig).
* **AJÁNLOTT metódus:** a leghatékonyabb mód szimbólumadatra – egy hívás 100+ mezőt ad.
* **Teljesítmény:** egy hívás sokkal gyorsabb, mint több `symbol_info_*`.
* **Kérés összeállítása:** hozz létre `SymbolParamsManyRequest` objektumot, és állítsd be a mezőket.
* **Egy szimbólum:** állítsd be a `symbol_name` mezőt.
* **Összes szimbólum:** hagyd üresen a `symbol_name` mezőt.
* **Lapozás:** `page_number` és `items_per_page` a nagy listák méretéhez.
* **Rendezés:** a `sort_type` ABC vagy MQL index szerint rendez.
* **Mezőelérés:** közvetlenül a `SymbolParameters` objektumból (pl. `info.bid`, `info.spread`).
* **Átfogó adat:** minden `SymbolParameters` ~112 mezőt tartalmaz (árak, volumen, margin, swap, session stb.).
* **Nulla értékek:** egyes mezők 0-k lehetnek, ha a szimbólumtípusra nem érvényesek.

---

## 🔗 Használati példák

### 1) Minden paraméter egy szimbólumhoz (AJÁNLOTT)

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Create request for single symbol
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# Get all EURUSD parameters
data = await account.symbol_params_many(request)

if data.symbol_infos:
    info = data.symbol_infos[0]

    print(f"Symbol: {info.name}")
    print(f"Description: {info.sym_description}")
    print(f"BID: {info.bid}")
    print(f"ASK: {info.ask}")
    print(f"Spread: {info.spread} points")
    print(f"Digits: {info.digits}")
    print(f"Contract Size: {info.trade_contract_size}")
    print(f"Tick Value: {info.trade_tick_value}")
    print(f"Min Volume: {info.volume_min}")
    print(f"Max Volume: {info.volume_max}")
    print(f"Volume Step: {info.volume_step}")
    print(f"Swap Long: {info.swap_long}")
    print(f"Swap Short: {info.swap_short}")
```

### 2) Összes szimbólum lapozással

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Create request with pagination
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = 0
request.items_per_page = 100
request.sort_type = account_helper_pb2.AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC

# Get first page
data = await account.symbol_params_many(request)

print(f"Total symbols: {data.symbols_total}")
print(f"Retrieved: {len(data.symbol_infos)} symbols on page {data.page_number}")
print(f"Elemek oldalanként: {data.items_per_page}")

# Display first 10 symbols
for info in data.symbol_infos[:10]:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

### 3) Összes oldal bejárása

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def get_all_symbols(account):
    """Retrieve all symbols using pagination"""

    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        # Create request for current page
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        # Get page
        data = await account.symbol_params_many(request)

        # Add symbols to list
        all_symbols.extend(data.symbol_infos)

        print(f"Page {page_number}: Retrieved {len(data.symbol_infos)} symbols")

        # Check if we got all symbols
        if len(all_symbols) >= data.symbols_total:
            break

        # Check if this page was empty
        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"Total symbols retrieved: {len(all_symbols)}")
    return all_symbols

# Usage
symbols = await get_all_symbols(account)
```

### 4) Spreadek összehasonlítása szimbólumok között

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Get all symbols
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# Sort by spread (lowest first)
sorted_symbols = sorted(data.symbol_infos, key=lambda x: x.spread)

print("Symbols with lowest spreads:")
print(f"{'Symbol':<10} {'Spread':<8} {'Bid':<10} {'Ask':<10}")
print("=" * 40)

for info in sorted_symbols[:20]:
    print(f"{info.name:<10} {info.spread:<8} {info.bid:<10.5f} {info.ask:<10.5f}")
```

### 5) Kereskedhető szimbólumok szűrése kritériumok szerint

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Get all symbols
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# Filter by criteria
tradeable = []
for info in data.symbol_infos:
    # Check if symbol meets trading criteria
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

print(f"Found {len(tradeable)} tradeable symbols:")
for symbol in tradeable[:10]:
    print(f"{symbol['name']}: Spread={symbol['spread']}, "
          f"MinVol={symbol['min_volume']}, MaxVol={symbol['max_volume']}")
```

### 6) Szimbólum-összehasonlító tábla

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Get specific symbols
symbols_to_compare = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

for symbol in symbols_to_compare:
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if data.symbol_infos:
        info = data.symbol_infos[0]

        print(f"\n{info.name} - {info.sym_description}")
        print(f"  Spread: {info.spread} points")
        print(f"  Tick Value: {info.trade_tick_value}")
        print(f"  Contract Size: {info.trade_contract_size}")
        print(f"  Min/Max Volume: {info.volume_min} / {info.volume_max}")
        print(f"  Swap Long/Short: {info.swap_long} / {info.swap_short}")
        print(f"  Margin Initial: {info.margin_initial}")
```

### 7) Szimbólumok timeouttal

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone

# Create request
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# Set deadline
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
    print(f"Timeout or error: {e}")
```

### 8) Kereskedési költségek a szimbólumparaméterekből

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def calculate_trading_costs(account, symbol: str, volume: float):
    """Calculate spread cost and margin requirement"""

    # Get symbol parameters
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if not data.symbol_infos:
        print(f"Symbol {symbol} not found")
        return

    info = data.symbol_infos[0]

    # Calculate spread cost
    spread_points = info.spread
    tick_value = info.trade_tick_value
    spread_cost = spread_points * tick_value * volume

    # Margin requirement
    margin_initial = info.margin_initial

    print(f"\n{symbol} Trading Costs (Volume: {volume}):")
    print(f"  Spread: {spread_points} points")
    print(f"  Spread Cost: ${spread_cost:.2f}")
    print(f"  Initial Margin: ${margin_initial:.2f}")
    print(f"  Tick Value: ${tick_value:.2f}")
    print(f"  Contract Size: {info.trade_contract_size}")
    print(f"  Deviza: {info.currency_base}/{info.currency_profit}")

    return {
        'spread_cost': spread_cost,
        'margin': margin_initial,
        'tick_value': tick_value
    }

# Usage
costs = await calculate_trading_costs(account, "EURUSD", 1.0)
```

---

## 📚 Lásd még

* [symbol_info_double](./symbol_info_double.md) – egy double tulajdonság
* [symbol_info_integer](./symbol_info_integer.md) – egy egész tulajdonság
* [symbol_info_string](./symbol_info_string.md) – egy szöveges tulajdonság
* [symbol_info_tick](./symbol_info_tick.md) – aktuális tick adat
* [symbol_name](./symbol_name.md) – szimbólumnév index alapján

# Získání kompletních parametrů symbolu

> **Požadavek:** získání všech parametrů symbolu najednou (DOPORUČENO pro efektivní získání více vlastností).

**Informace o API:**

* **API nízké úrovně:** `MT5Account.symbol_params_many(...)` (definováno v `package/MetaRpcMT5/mt5_account.py`)
* **Služba gRPC:** `mt5_term_api.AccountHelper`
* **Definice proto:** `SymbolParamsMany` (definováno v `mt5-term-api-account-helper.proto`)

### RPC

* **Služba:** `mt5_term_api.AccountHelper`
* **Metoda:** `SymbolParamsMany(SymbolParamsManyRequest) -> SymbolParamsManyReply`
* **Klient nízké úrovně (vygenerovaný):** `AccountHelperStub.SymbolParamsMany(request, metadata, timeout)`

## 💬 Jen to nejdůležitější

* **Co to je.** Získání kompletních parametrů symbolu v jednom volání (100+ polí: ceny, spready, marže, swapy, objemy).
* **Proč to potřebujete.** Nejefektivnější metoda pro získání více vlastností symbolu – jediné volání místo desítek volání `symbol_info_*`.
* **Kdy použít.** Použijte ji pro získání kompletních informací o symbolu. `symbol_info_*` použijte pouze pro jednotlivé konkrétní vlastnosti.

---

## 🎯 Účel

Použijte ji pro efektivní získávání dat symbolu:

* Získání všech parametrů symbolu v jednom efektivním volání
* Získání dat jednoho konkrétního symbolu nebo všech symbolů
* Sestavení kompletních srovnávacích tabulek symbolů
* Efektivní výpočet obchodních nákladů a marží
* Filtrování a řazení symbolů podle různých kritérií
* Stránkování rozsáhlých seznamů symbolů
* Vyhnutí se více voláním RPC pro stejný symbol

---

## 📚 Tutoriál

Podrobné vysvětlení řádek po řádku s příklady najdete zde:
**-> [symbol_params_many - Jak to funguje](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## Signatura metody

```python
async def symbol_params_many(
    self,
    request: account_helper_pb2.SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.SymbolParamsManyData
```

**Zpráva požadavku:**

```protobuf
message SymbolParamsManyRequest {
  optional string symbol_name = 1;
  optional AH_SYMBOL_PARAMS_MANY_SORT_TYPE sort_type = 2;
  optional int32 page_number = 3;
  optional int32 items_per_page = 4;
}
```

**Zpráva odpovědi:**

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

**Struktura SymbolParameters:**

Zpráva `SymbolParameters` obsahuje **116 polí** seskupených podle kategorií:

**1. Cenová data (9 polí)**

- `bid`, `ask`, `last` - Aktuální ceny
- `bid_high`, `bid_low` - Rozsah ceny bid
- `ask_high`, `ask_low` - Rozsah ceny ask
- `last_high`, `last_low` - Rozsah ceny last

**2. Data objemu (10 polí)**

- `volume`, `volume_high`, `volume_low` - Objem v lotech
- `volume_real`, `volume_high_real`, `volume_low_real` - Reálný objem
- `volume_min`, `volume_max`, `volume_step`, `volume_limit` - Omezení objemu

**3. Spread a přesnost (4 pole)**

- `spread` - Aktuální spread v points
- `spread_float` - Flag plovoucího spreadu
- `digits` - Desetinná místa (digits)
- `point` - Hodnota pointu

**4. Parametry kontraktu a obchodu (10 polí)**

- `trade_contract_size` - Velikost kontraktu
- `trade_tick_size` - Velikost ticku
- `trade_tick_value`, `trade_tick_value_profit`, `trade_tick_value_loss` - Hodnoty ticku

- `trade_accrued_interest` - Naběhlý úrok
- `trade_face_value` - Nominální hodnota
- `trade_liquidity_rate` - Míra likvidity
- `trade_stops_level`, `trade_freeze_level` - Úrovně stop

**5. Požadavky na marži (4 pole)**

- `margin_initial`, `margin_maintenance` - Počáteční a udržovací marže
- `margin_hedged` - Marže pro hedge
- `margin_hedged_use_leg` - Použití nohy (leg) pro marži hedge

**6. Data swapů (11 polí)**

- `swap_long`, `swap_short` - Swap long/short
- `swap_sunday`, `swap_monday`, `swap_tuesday`, `swap_wednesday`, `swap_thursday`, `swap_friday`, `swap_saturday` - Denní swapy
- `swap_mode` - Režim výpočtu swapu
- `swap_rollover_3days` - Den trojitého swapu

**7. Statistika session (14 polí)**

- `session_volume`, `session_turnover`, `session_interest` - Souhrny session
- `session_buy_orders_volume`, `session_sell_orders_volume` - Objemy pokynů
- `session_open`, `session_close`, `session_aw` - Ceny session
- `session_price_settlement` - Zúčtovací cena
- `session_price_limit_min`, `session_price_limit_max` - Cenové limity
- `session_deals` - Počet obchodů
- `session_buy_orders`, `session_sell_orders` - Počty pokynů

**8. Data opcí (3 pole)**

- `option_strike` - Realizační cena (strike)
- `option_mode` - Režim opce
- `option_right` - Právo opce (call/put)

**9. Greeks a oceňování (8 polí)**

- `price_theoretical` - Teoretická cena
- `price_delta`, `price_theta`, `price_gamma`, `price_vega`, `price_rho`, `price_omega` - Greeks
- `price_sensitivity` - Citlivost ceny

**10. Tržní statistika (2 pole)**

- `price_change` - Změna ceny
- `price_volatility` - Volatilita

**11. Časové značky (8 polí)**

- `time`, `time_msc` - Čas poslední aktualizace (časové pásmo serveru brokera)
- `start_time` - Čas zahájení obchodování
- `expiration_time` - Čas expirace
- `time_utc`, `time_msc_utc` - Čas poslední aktualizace v UTC
- `start_time_utc`, `expiration_time_utc` - Čas zahájení obchodování / expirace v UTC

**12. Režimy obchodování (9 polí)**

- `trade_calc_mode` - Režim výpočtu
- `trade_mode` - Režim obchodování
- `trade_exe_mode` - Režim exekuce
- `expiration_mode` - Režim expirace pokynu
- `filling_mode` - Režim plnění pokynu
- `order_mode` - Režim pokynu
- `order_gtc_mode` - Režim GTC
- `chart_mode` - Režim grafu
- `ticks_book_depth` - Hloubka knihy (book depth)

**13. Identifikátory a popis (11 polí)**

- `name` - Název symbolu
- `sym_description` - Popis symbolu (pozn.: pole se jmenuje `sym_description`, nikoli `description`)
- `path` - Cesta symbolu
- `currency_base`, `currency_profit`, `currency_margin` - Měny
- `isin` - Kód ISIN
- `basis` - Základ
- `category` - Kategorie
- `page` - Stránka
- `formula` - Vzorec

**14. Klasifikace (6 polí)**

- `sector`, `sector_name` - Sektor
- `industry`, `industry_name` - Odvětví
- `country` - Země
- `bank` - Banka

**15. Zobrazení a stav (6 polí)**

- `exist` - Symbol existuje
- `select` - Symbol vybrán
- `visible` - Symbol viditelný
- `subscription_delay` - Zpoždění odběru
- `background_color` - Barva pozadí
- `custom` - Vlastní data

**16. Burza (1 pole)**

- `exchange` - Název burzy

**Celkem: 116 polí** poskytujících kompletní informace o symbolu v jediném efektivním volání.

---

## 🔽 Vstup

| Parametr      | Typ                                               | Popis                                                           |
| ------------- | ------------------------------------------------- | --------------------------------------------------------------- |
| `request`     | `SymbolParamsManyRequest` (povinné)               | Objekt požadavku s parametry filtru/stránkování                 |
| `deadline`    | `datetime` (volitelné)                            | Deadline pro volání gRPC (UTC datetime)                         |
| `cancellation_event` | `asyncio.Event` (volitelné)                | Událost pro zrušení operace                                     |

### Pole požadavku:

| Pole            | Typ                                 | Popis                                            |
| --------------- | ----------------------------------- | ------------------------------------------------ |
| `symbol_name`   | `string` (volitelné)                | Filtrování podle názvu symbolu (vynechání nebo prázdné = všechny symboly) |
| `sort_type`     | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (volitelné) | Pořadí řazení výsledků                 |
| `page_number`   | `int32` (volitelné)                 | Číslo stránky pro stránkování (číslováno od 0, výchozí 0)  |
| `items_per_page`| `int32` (volitelné)                 | Položek na stránku (0 nebo vynechání = všechny položky)           |

---

## ⬆️ Výstup

| Pole           | Typ                         | Typ v Pythonu            | Popis                                    |
| -------------- | --------------------------- | ------------------------ | ---------------------------------------- |
| `symbol_infos` | `repeated SymbolParameters` | `list[SymbolParameters]` | Seznam objektů parametrů symbolů         |
| `symbols_total`| `int32`                     | `int`                    | Celkový počet symbolů                    |
| `page_number`  | `int32` (volitelné)         | `int`                    | Aktuální číslo stránky                   |
| `items_per_page`| `int32` (volitelné)        | `int`                    | Položek na stránku                       |

**Návratová hodnota:** Metoda vrací objekt `SymbolParamsManyData` se seznamem parametrů symbolů a informacemi o stránkování.

---

## 🧱 Související enumy (z proto)

> **Poznámka:** Všechny enumy jsou dostupné z modulu `mt5_term_api_account_helper_pb2`. Tato metoda používá **14 enumů** s celkem **231 konstantami**.

### `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (parametr požadavku)

| Konstanta | Hodnota | Popis |
|----------|-------|-------------|
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC` | 0 | Název symbolu vzestupně (A-Z) |
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_DESC` | 1 | Název symbolu sestupně (Z-A) |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_ASC` | 2 | Index MQL vzestupně |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_DESC` | 3 | Index MQL sestupně |

### `BMT5_ENUM_SYMBOL_CHART_MODE` (pro pole `chart_mode`)

| Konstanta | Hodnota | Popis |
|----------|-------|-------------|
| `BMT5_SYMBOL_CHART_MODE_BID` | 0 | Bary založené na cenách Bid |
| `BMT5_SYMBOL_CHART_MODE_LAST` | 1 | Bary založené na cenách Last |

### `BMT5_ENUM_ORDER_TYPE_FILLING` (pro pole `filling_mode`)

| Konstanta | Hodnota | Popis |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill – vyplnit úplně, nebo zrušit |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel – vyplnit dostupný objem |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Režim exekuce Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel – umístit pokyn do knihy |

### `BMT5_ENUM_SYMBOL_INDUSTRY` (pro pole `industry`)

| Konstanta | Hodnota | Popis |
|----------|-------|-------------|
| `BMT5_INDUSTRY_UNDEFINED` | 0 | Nedefinováno |
| `BMT5_INDUSTRY_AGRICULTURAL_INPUTS` | 1 | Zemědělské vstupy |
| `BMT5_INDUSTRY_ALUMINIUM` | 2 | Hliník |
| `BMT5_INDUSTRY_BUILDING_MATERIALS` | 3 | Stavební materiály |
| `BMT5_INDUSTRY_CHEMICALS` | 4 | Chemikálie |
| `BMT5_INDUSTRY_COKING_COAL` | 5 | Koksovatelné uhlí |
| `BMT5_INDUSTRY_COPPER` | 6 | Měď |
| `BMT5_INDUSTRY_GOLD` | 7 | Zlato |
| `BMT5_INDUSTRY_LUMBER_WOOD` | 8 | Řezivo a dřevo |
| `BMT5_INDUSTRY_INDUSTRIAL_METALS` | 9 | Průmyslové kovy |
| `BMT5_INDUSTRY_PRECIOUS_METALS` | 10 | Drahé kovy |
| `BMT5_INDUSTRY_PAPER` | 11 | Papír |
| `BMT5_INDUSTRY_SILVER` | 12 | Stříbro |
| `BMT5_INDUSTRY_SPECIALTY_CHEMICALS` | 13 | Speciální chemikálie |
| `BMT5_INDUSTRY_STEEL` | 14 | Ocel |
| `BMT5_INDUSTRY_ADVERTISING` | 15 | Reklama |
| `BMT5_INDUSTRY_BROADCASTING` | 16 | Vysílání |
| `BMT5_INDUSTRY_GAMING_MULTIMEDIA` | 17 | Hry a multimédia |
| `BMT5_INDUSTRY_ENTERTAINMENT` | 18 | Zábava |
| `BMT5_INDUSTRY_INTERNET_CONTENT` | 19 | Internetový obsah |
| `BMT5_INDUSTRY_PUBLISHING` | 20 | Vydavatelství |
| `BMT5_INDUSTRY_TELECOM` | 21 | Telekomunikace |
| `BMT5_INDUSTRY_APPAREL_MANUFACTURING` | 22 | Výroba oděvů |
| `BMT5_INDUSTRY_APPAREL_RETAIL` | 23 | Maloobchod s oděvy |
| `BMT5_INDUSTRY_AUTO_MANUFACTURERS` | 24 | Výrobci automobilů |
| `BMT5_INDUSTRY_AUTO_PARTS` | 25 | Autodíly |
| `BMT5_INDUSTRY_AUTO_DEALERSHIP` | 26 | Prodejci automobilů |
| `BMT5_INDUSTRY_DEPARTMENT_STORES` | 27 | Obchodní domy |
| `BMT5_INDUSTRY_FOOTWEAR_ACCESSORIES` | 28 | Obuv a doplňky |
| `BMT5_INDUSTRY_FURNISHINGS` | 29 | Bytové zařízení |
| `BMT5_INDUSTRY_GAMBLING` | 30 | Hazardní hry |
| `BMT5_INDUSTRY_HOME_IMPROV_RETAIL` | 31 | Maloobchod pro kutily |
| `BMT5_INDUSTRY_INTERNET_RETAIL` | 32 | Internetový maloobchod |
| `BMT5_INDUSTRY_LEISURE` | 33 | Volný čas |
| `BMT5_INDUSTRY_LODGING` | 34 | Ubytování |
| `BMT5_INDUSTRY_LUXURY_GOODS` | 35 | Luxusní zboží |
| `BMT5_INDUSTRY_PACKAGING_CONTAINERS` | 36 | Obaly a kontejnery |
| `BMT5_INDUSTRY_PERSONAL_SERVICES` | 37 | Osobní služby |
| `BMT5_INDUSTRY_RECREATIONAL_VEHICLES` | 38 | Rekreační vozidla |
| `BMT5_INDUSTRY_RESIDENT_CONSTRUCTION` | 39 | Výstavba bytů |
| `BMT5_INDUSTRY_RESORTS_CASINOS` | 40 | Resorty a kasina |
| `BMT5_INDUSTRY_RESTAURANTS` | 41 | Restaurace |
| `BMT5_INDUSTRY_SPECIALTY_RETAIL` | 42 | Specializovaný maloobchod |
| `BMT5_INDUSTRY_TEXTILE_MANUFACTURING` | 43 | Výroba textilu |
| `BMT5_INDUSTRY_TRAVEL_SERVICES` | 44 | Cestovní služby |
| `BMT5_INDUSTRY_BEVERAGES_BREWERS` | 45 | Nápoje – pivovary |
| `BMT5_INDUSTRY_BEVERAGES_NON_ALCO` | 46 | Nápoje – nealkoholické |
| `BMT5_INDUSTRY_BEVERAGES_WINERIES` | 47 | Nápoje – vinařství |
| `BMT5_INDUSTRY_CONFECTIONERS` | 48 | Cukrovinky |
| `BMT5_INDUSTRY_DISCOUNT_STORES` | 49 | Diskontní obchody |
| `BMT5_INDUSTRY_EDUCATION_TRAINIG` | 50 | Vzdělávání a školení |
| `BMT5_INDUSTRY_FARM_PRODUCTS` | 51 | Zemědělské produkty |
| `BMT5_INDUSTRY_FOOD_DISTRIBUTION` | 52 | Distribuce potravin |
| `BMT5_INDUSTRY_GROCERY_STORES` | 53 | Potravinové obchody |
| `BMT5_INDUSTRY_HOUSEHOLD_PRODUCTS` | 54 | Produkty pro domácnost |
| `BMT5_INDUSTRY_PACKAGED_FOODS` | 55 | Balené potraviny |
| `BMT5_INDUSTRY_TOBACCO` | 56 | Tabák |
| `BMT5_INDUSTRY_OIL_GAS_DRILLING` | 57 | Ropné a plynové vrty |
| `BMT5_INDUSTRY_OIL_GAS_EP` | 58 | Ropa a plyn – průzkum a těžba (E&P) |
| `BMT5_INDUSTRY_OIL_GAS_EQUIPMENT` | 59 | Ropné a plynové zařízení |
| `BMT5_INDUSTRY_OIL_GAS_INTEGRATED` | 60 | Ropa a plyn – integrované |
| `BMT5_INDUSTRY_OIL_GAS_MIDSTREAM` | 61 | Ropa a plyn – midstream |
| `BMT5_INDUSTRY_OIL_GAS_REFINING` | 62 | Rafinace ropy a plynu |
| `BMT5_INDUSTRY_THERMAL_COAL` | 63 | Energetické uhlí |
| `BMT5_INDUSTRY_URANIUM` | 64 | Uran |
| `BMT5_INDUSTRY_EXCHANGE_TRADED_FUND` | 65 | Fond obchodovaný na burze (ETF) |
| `BMT5_INDUSTRY_ASSETS_MANAGEMENT` | 66 | Správa aktiv |
| `BMT5_INDUSTRY_BANKS_DIVERSIFIED` | 67 | Banky – diverzifikované |
| `BMT5_INDUSTRY_BANKS_REGIONAL` | 68 | Banky – regionální |
| `BMT5_INDUSTRY_CAPITAL_MARKETS` | 69 | Kapitálové trhy |
| `BMT5_INDUSTRY_CLOSE_END_FUND_DEBT` | 70 | Uzavřený fond – dluhový |
| `BMT5_INDUSTRY_CLOSE_END_FUND_EQUITY` | 71 | Uzavřený fond – akciový |
| `BMT5_INDUSTRY_CLOSE_END_FUND_FOREIGN` | 72 | Uzavřený fond – zahraniční |
| `BMT5_INDUSTRY_CREDIT_SERVICES` | 73 | Úvěrové služby |
| `BMT5_INDUSTRY_FINANCIAL_CONGLOMERATE` | 74 | Finanční konglomerát |
| `BMT5_INDUSTRY_FINANCIAL_DATA_EXCHANGE` | 75 | Finanční data a burzy |
| `BMT5_INDUSTRY_INSURANCE_BROKERS` | 76 | Pojišťovací makléři |
| `BMT5_INDUSTRY_INSURANCE_DIVERSIFIED` | 77 | Pojištění – diverzifikované |
| `BMT5_INDUSTRY_INSURANCE_LIFE` | 78 | Pojištění – životní |
| `BMT5_INDUSTRY_INSURANCE_PROPERTY` | 79 | Pojištění – majetkové a odpovědnostní |
| `BMT5_INDUSTRY_INSURANCE_REINSURANCE` | 80 | Pojištění – zajištění |
| `BMT5_INDUSTRY_INSURANCE_SPECIALTY` | 81 | Pojištění – specializované |
| `BMT5_INDUSTRY_MORTGAGE_FINANCE` | 82 | Hypoteční financování |
| `BMT5_INDUSTRY_SHELL_COMPANIES` | 83 | Prázdné společnosti (shell) |
| `BMT5_INDUSTRY_BIOTECHNOLOGY` | 84 | Biotechnologie |
| `BMT5_INDUSTRY_DIAGNOSTICS_RESEARCH` | 85 | Diagnostika a výzkum |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS` | 86 | Výrobci léčiv – obecní |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS_SPEC` | 87 | Výrobci léčiv – specializovaní |
| `BMT5_INDUSTRY_HEALTHCARE_PLANS` | 88 | Zdravotní plány |
| `BMT5_INDUSTRY_HEALTH_INFORMATION` | 89 | Služby zdravotních informací |
| `BMT5_INDUSTRY_MEDICAL_FACILITIES` | 90 | Zdravotnická zařízení |
| `BMT5_INDUSTRY_MEDICAL_DEVICES` | 91 | Zdravotnické přístroje |
| `BMT5_INDUSTRY_MEDICAL_DISTRIBUTION` | 92 | Distribuce zdravotnických potřeb |
| `BMT5_INDUSTRY_MEDICAL_INSTRUMENTS` | 93 | Zdravotnické nástroje a potřeby |
| `BMT5_INDUSTRY_PHARM_RETAILERS` | 94 | Lékárenský maloobchod |
| `BMT5_INDUSTRY_AEROSPACE_DEFENSE` | 95 | Letectví a obrana |
| `BMT5_INDUSTRY_AIRLINES` | 96 | Letecké společnosti |
| `BMT5_INDUSTRY_AIRPORTS_SERVICES` | 97 | Letiště a letecké služby |
| `BMT5_INDUSTRY_BUILDING_PRODUCTS` | 98 | Stavební produkty a zařízení |
| `BMT5_INDUSTRY_BUSINESS_EQUIPMENT` | 99 | Kancelářské vybavení a potřeby |
| `BMT5_INDUSTRY_CONGLOMERATES` | 100 | Konglomeráty |
| `BMT5_INDUSTRY_CONSULTING_SERVICES` | 101 | Poradenské služby |
| `BMT5_INDUSTRY_ELECTRICAL_EQUIPMENT` | 102 | Elektrická zařízení a součásti |
| `BMT5_INDUSTRY_ENGINEERING_CONSTRUCTION` | 103 | Inženýrství a stavebnictví |
| `BMT5_INDUSTRY_FARM_HEAVY_MACHINERY` | 104 | Zemědělské a těžké stroje |
| `BMT5_INDUSTRY_INDUSTRIAL_DISTRIBUTION` | 105 | Průmyslová distribuce |
| `BMT5_INDUSTRY_INFRASTRUCTURE_OPERATIONS` | 106 | Provoz infrastruktury |
| `BMT5_INDUSTRY_FREIGHT_LOGISTICS` | 107 | Nákladní a logistické služby |
| `BMT5_INDUSTRY_MARINE_SHIPPING` | 108 | Námořní doprava |
| `BMT5_INDUSTRY_METAL_FABRICATION` | 109 | Zpracování kovů |
| `BMT5_INDUSTRY_POLLUTION_CONTROL` | 110 | Kontrola znečištění a úpravy |
| `BMT5_INDUSTRY_RAILROADS` | 111 | Železnice |
| `BMT5_INDUSTRY_RENTAL_LEASING` | 112 | Pronájem a leasing |
| `BMT5_INDUSTRY_SECURITY_PROTECTION` | 113 | Bezpečnostní a ochranné služby |
| `BMT5_INDUSTRY_SPEALITY_BUSINESS_SERVICES` | 114 | Specializované podnikové služby |
| `BMT5_INDUSTRY_SPEALITY_MACHINERY` | 115 | Specializované průmyslové stroje |
| `BMT5_INDUSTRY_STUFFING_EMPLOYMENT` | 116 | Personální a pracovní služby |
| `BMT5_INDUSTRY_TOOLS_ACCESSORIES` | 117 | Nástroje a příslušenství |
| `BMT5_INDUSTRY_TRUCKING` | 118 | Nákladní autodoprava |
| `BMT5_INDUSTRY_WASTE_MANAGEMENT` | 119 | Nakládání s odpady |
| `BMT5_INDUSTRY_REAL_ESTATE_DEVELOPMENT` | 120 | Nemovitosti – developerství |
| `BMT5_INDUSTRY_REAL_ESTATE_DIVERSIFIED` | 121 | Nemovitosti – diverzifikované |
| `BMT5_INDUSTRY_REAL_ESTATE_SERVICES` | 122 | Realitní služby |
| `BMT5_INDUSTRY_REIT_DIVERSIFIED` | 123 | REIT – diverzifikovaný |
| `BMT5_INDUSTRY_REIT_HEALTCARE` | 124 | REIT – zdravotnická zařízení |
| `BMT5_INDUSTRY_REIT_HOTEL_MOTEL` | 125 | REIT – hotely a motely |
| `BMT5_INDUSTRY_REIT_INDUSTRIAL` | 126 | REIT – průmyslový |
| `BMT5_INDUSTRY_REIT_MORTAGE` | 127 | REIT – hypoteční |
| `BMT5_INDUSTRY_REIT_OFFICE` | 128 | REIT – kancelářský |
| `BMT5_INDUSTRY_REIT_RESIDENTAL` | 129 | REIT – rezidenční |
| `BMT5_INDUSTRY_REIT_RETAIL` | 130 | REIT – maloobchodní |
| `BMT5_INDUSTRY_REIT_SPECIALITY` | 131 | REIT – specializovaný |
| `BMT5_INDUSTRY_COMMUNICATION_EQUIPMENT` | 132 | Komunikační zařízení |
| `BMT5_INDUSTRY_COMPUTER_HARDWARE` | 133 | Počítačový hardware |
| `BMT5_INDUSTRY_CONSUMER_ELECTRONICS` | 134 | Spotřební elektronika |
| `BMT5_INDUSTRY_ELECTRONIC_COMPONENTS` | 135 | Elektronické součástky |
| `BMT5_INDUSTRY_ELECTRONIC_DISTRIBUTION` | 136 | Distribuce elektroniky a počítačů |
| `BMT5_INDUSTRY_IT_SERVICES` | 137 | Služby informačních technologií |
| `BMT5_INDUSTRY_SCIENTIFIC_INSTRUMENTS` | 138 | Vědecké a technické přístroje |
| `BMT5_INDUSTRY_SEMICONDUCTOR_EQUIPMENT` | 139 | Polovodičové zařízení a materiály |
| `BMT5_INDUSTRY_SEMICONDUCTORS` | 140 | Polovodiče |
| `BMT5_INDUSTRY_SOFTWARE_APPLICATION` | 141 | Software – aplikační |
| `BMT5_INDUSTRY_SOFTWARE_INFRASTRUCTURE` | 142 | Software – infrastrukturní |
| `BMT5_INDUSTRY_SOLAR` | 143 | Solární energie |
| `BMT5_INDUSTRY_UTILITIES_DIVERSIFIED` | 144 | Veřejné služby – diverzifikované |
| `BMT5_INDUSTRY_UTILITIES_POWERPRODUCERS` | 145 | Veřejné služby – nezávislí výrobci energie |
| `BMT5_INDUSTRY_UTILITIES_RENEWABLE` | 146 | Veřejné služby – obnovitelné |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_ELECTRIC` | 147 | Veřejné služby – regulovaná elektřina |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_GAS` | 148 | Veřejné služby – regulovaný plyn |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_WATER` | 149 | Veřejné služby – regulovaná voda |
| `BMT5_INDUSTRY_UTILITIES_FIRST` | 150 | Veřejné služby – první (značka rozsahu) |
| `BMT5_INDUSTRY_UTILITIES_LAST` | 151 | Veřejné služby – poslední (značka rozsahu) |

### `BMT5_ENUM_SYMBOL_OPTION_MODE` (pro pole `option_mode`)

**Konstanty v Pythonu:**

| Konstanta | Hodnota | Popis |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_MODE_EUROPEAN` | 0 | Evropská opce – uplatnění pouze při expiraci |
| `BMT5_SYMBOL_OPTION_MODE_AMERICAN` | 1 | Americká opce – uplatnění kdykoli |

### `BMT5_ENUM_SYMBOL_OPTION_RIGHT` (pro pole `option_right`)

**Konstanty v Pythonu:**

| Konstanta | Hodnota | Popis |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_RIGHT_CALL` | 0 | Opce call – právo koupit |
| `BMT5_SYMBOL_OPTION_RIGHT_PUT` | 1 | Opce put – právo prodat |

### `BMT5_ENUM_SYMBOL_ORDER_GTC_MODE` (pro pole `order_gtc_mode`)

**Konstanty v Pythonu:**

| Konstanta | Hodnota | Popis |
|----------|-------|-------------|
| `BMT5_SYMBOL_ORDERS_GTC` | 0 | Povoleny pokyny Good Till Cancelled |
| `BMT5_SYMBOL_ORDERS_DAILY` | 1 | Pouze denní pokyny |
| `BMT5_SYMBOL_ORDERS_DAILY_EXCLUDING_STOPS` | 2 | Denní s výjimkou stop |

### `BMT5_ENUM_ORDER_TYPE` (pro pole `order_mode`)

**Konstanty v Pythonu:**

| Konstanta | Hodnota | Popis |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Pokyn Market Buy |
| `BMT5_ORDER_TYPE_SELL` | 1 | Pokyn Market Sell |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Čekající pokyn Buy Limit |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Čekající pokyn Sell Limit |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Čekající pokyn Buy Stop |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Čekající pokyn Sell Stop |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Čekající pokyn Buy Stop Limit |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Čekající pokyn Sell Stop Limit |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Pokyn Close By |

### `BMT5_ENUM_SYMBOL_SECTOR` (pro pole `sector`)

**Konstanty v Pythonu:**

| Konstanta | Hodnota | Popis |
|----------|-------|-------------|
| `BMT5_SECTOR_UNDEFINED` | 0 | Nedefinovaný sektor |
| `BMT5_SECTOR_BASIC_MATERIALS` | 1 | Základní materiály |
| `BMT5_SECTOR_COMMUNICATION_SERVICES` | 2 | Komunikační služby |
| `BMT5_SECTOR_CONSUMER_CYCLICAL` | 3 | Cyklické spotřební zboží |
| `BMT5_SECTOR_CONSUMER_DEFENSIVE` | 4 | Defenzivní spotřební zboží |
| `BMT5_SECTOR_CURRENCY` | 5 | Měna |
| `BMT5_SECTOR_CURRENCY_CRYPTO` | 6 | Kryptoměna |
| `BMT5_SECTOR_ENERGY` | 7 | Energetika |
| `BMT5_SECTOR_FINANCIAL` | 8 | Finance |
| `BMT5_SECTOR_HEALTHCARE` | 9 | Zdravotnictví |
| `BMT5_SECTOR_INDUSTRIALS` | 10 | Průmysl |
| `BMT5_SECTOR_REAL_ESTATE` | 11 | Nemovitosti |
| `BMT5_SECTOR_TECHNOLOGY` | 12 | Technologie |
| `BMT5_SECTOR_UTILITIES` | 13 | Veřejné služby |

### `BMT5_ENUM_SYMBOL_SWAP_MODE` (pro pole `swap_mode`)

**Konstanty v Pythonu:**

| Konstanta | Hodnota | Popis |
|----------|-------|-------------|
| `BMT5_SYMBOL_SWAP_MODE_DISABLED` | 0 | Žádné swapy |
| `BMT5_SYMBOL_SWAP_MODE_POINTS` | 1 | Swapy v points |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_SYMBOL` | 2 | Swapy v základní měně symbolu |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_MARGIN` | 3 | Swapy v měně marže |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_DEPOSIT` | 4 | Swapy v měně vkladu |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_PROFIT` | 5 | Swapy v ziskové měně |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_CURRENT` | 6 | Roční úrok z aktuální ceny |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_OPEN` | 7 | Roční úrok z otevírací ceny |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_CURRENT` | 8 | Znovuotevření podle aktuální ceny |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_BID` | 9 | Znovuotevření podle ceny Bid |

### `BMT5_ENUM_DAY_OF_WEEK` (pro pole `swap_rollover_3days`)

**Konstanty v Pythonu:**

| Konstanta | Hodnota | Popis |
|----------|-------|-------------|
| `BMT5_SUNDAY` | 0 | Neděle |
| `BMT5_MONDAY` | 1 | Pondělí |
| `BMT5_TUESDAY` | 2 | Úterý |
| `BMT5_WEDNESDAY` | 3 | Středa |
| `BMT5_THURSDAY` | 4 | Čtvrtek |
| `BMT5_FRIDAY` | 5 | Pátek |
| `BMT5_SATURDAY` | 6 | Sobota |

### `BMT5_ENUM_SYMBOL_CALC_MODE` (pro pole `trade_calc_mode`)

**Konstanty v Pythonu:**

| Konstanta | Hodnota | Popis |
|----------|-------|-------------|
| `BMT5_SYMBOL_CALC_MODE_FOREX` | 0 | Režim Forex |
| `BMT5_SYMBOL_CALC_MODE_FOREX_NO_LEVERAGE` | 1 | Forex bez pákového efektu |
| `BMT5_SYMBOL_CALC_MODE_FUTURES` | 2 | Futures |
| `BMT5_SYMBOL_CALC_MODE_CFD` | 3 | CFD |
| `BMT5_SYMBOL_CALC_MODE_CFDINDEX` | 4 | CFD index |
| `BMT5_SYMBOL_CALC_MODE_CFDLEVERAGE` | 5 | CFD s pákovým efektem |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS` | 6 | Burzovní akcie |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES` | 7 | Burzovní futures |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES_FORTS` | 8 | FORTS futures |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS` | 9 | Burzovní dluhopisy |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS_MOEX` | 10 | Akcie MOEX |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS_MOEX` | 11 | Dluhopisy MOEX |
| `BMT5_SYMBOL_CALC_MODE_SERV_COLLATERAL` | 12 | Servisní zajištění (kolaterál) |

### `BMT5_ENUM_SYMBOL_TRADE_EXECUTION` (pro pole `trade_exe_mode`)

**Konstanty v Pythonu:**

| Konstanta | Hodnota | Popis |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_EXECUTION_REQUEST` | 0 | Exekuce na požádání |
| `BMT5_SYMBOL_TRADE_EXECUTION_INSTANT` | 1 | Okamžitá exekuce |
| `BMT5_SYMBOL_TRADE_EXECUTION_MARKET` | 2 | Tržní exekuce |
| `BMT5_SYMBOL_TRADE_EXECUTION_EXCHANGE` | 3 | Burzovní exekuce |

### `BMT5_ENUM_SYMBOL_TRADE_MODE` (pro pole `trade_mode`)

**Konstanty v Pythonu:**

| Konstanta | Hodnota | Popis |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_MODE_DISABLED` | 0 | Obchodování zakázáno |
| `BMT5_SYMBOL_TRADE_MODE_LONGONLY` | 1 | Povoleno pouze long |
| `BMT5_SYMBOL_TRADE_MODE_SHORTONLY` | 2 | Povoleno pouze short |
| `BMT5_SYMBOL_TRADE_MODE_CLOSEONLY` | 3 | Pouze zavírání |
| `BMT5_SYMBOL_TRADE_MODE_FULL` | 4 | Plný režim obchodování |

---

## 🧩 Poznámky a tipy

* **Automatické opětovné připojení:** Vestavěná ochrana proti přechodným chybám gRPC s automatickým opětovným připojením přes `execute_with_reconnect`.
* **Výchozí timeout:** Pokud je `deadline` `None`, metoda bude čekat neomezeně dlouho (nebo do vypršení časového limitu serveru).
* **DOPORUČENÁ metoda:** Toto je nejefektivnější způsob, jak získat data symbolu – jediné volání vrací 100+ polí.
* **Výkon:** Získání všech parametrů v jednom volání je výrazně rychlejší než několik volání `symbol_info_*`.
* **Sestavení požadavku:** Vytvořte objekt `SymbolParamsManyRequest` a nastavte požadovaná pole.
* **Dotaz na jeden symbol:** Nastavte `symbol_name` v požadavku pro získání dat jednoho konkrétního symbolu.
* **Dotaz na všechny symboly:** Ponechte `symbol_name` prázdné pro získání všech symbolů.
* **Stránkování:** Pro velké seznamy symbolů použijte `page_number` a `items_per_page` pro kontrolu velikosti payloadu.
* **Pořadí řazení:** Použijte `sort_type` pro řízení pořadí výsledků (abecedně nebo podle indexu MQL).
* **Přístup k polím:** K polím přistupujte přímo z objektů `SymbolParameters` (např. `info.bid`, `info.spread`).
* **Kompletní data:** Každý `SymbolParameters` obsahuje 112 polí včetně cen, objemů, marží, swapů, časů session atd.
* **Nulové hodnoty:** Některá pole mohou být nulová, pokud se na daný typ symbolu nevztahují.

---

## 🔗 Příklady použití

### 1) Získání všech parametrů pro jeden symbol (DOPORUČENO)

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Vytvoření požadavku pro jeden symbol
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# Získání všech parametrů EURUSD
data = await account.symbol_params_many(request)

if data.symbol_infos:
    info = data.symbol_infos[0]

    print(f"Symbol: {info.name}")
    print(f"Popis: {info.sym_description}")
    print(f"BID: {info.bid}")
    print(f"ASK: {info.ask}")
    print(f"Spread: {info.spread} points")
    print(f"Digits: {info.digits}")
    print(f"Velikost kontraktu: {info.trade_contract_size}")
    print(f"Hodnota ticku: {info.trade_tick_value}")
    print(f"Min. objem: {info.volume_min}")
    print(f"Max. objem: {info.volume_max}")
    print(f"Krok objemu: {info.volume_step}")
    print(f"Swap long: {info.swap_long}")
    print(f"Swap short: {info.swap_short}")
```

### 2) Získání všech symbolů se stránkováním

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Vytvoření požadavku se stránkováním
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = 0
request.items_per_page = 100
request.sort_type = account_helper_pb2.AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC

# Získání první stránky
data = await account.symbol_params_many(request)

print(f"Celkem symbolů: {data.symbols_total}")
print(f"Získáno: {len(data.symbol_infos)} symbolů na stránce {data.page_number}")
print(f"Položek na stránku: {data.items_per_page}")

# Zobrazení prvních 10 symbolů
for info in data.symbol_infos[:10]:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

### 3) Procházení všech stránek

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def get_all_symbols(account):
    """Získá všechny symboly pomocí stránkování"""

    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        # Vytvoření požadavku pro aktuální stránku
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        # Získání stránky
        data = await account.symbol_params_many(request)

        # Přidání symbolů do seznamu
        all_symbols.extend(data.symbol_infos)

        print(f"Stránka {page_number}: Získáno {len(data.symbol_infos)} symbolů")

        # Kontrola, zda máme všechny symboly
        if len(all_symbols) >= data.symbols_total:
            break

        # Kontrola, zda byla tato stránka prázdná
        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"Celkem získaných symbolů: {len(all_symbols)}")
    return all_symbols

# Použití
symbols = await get_all_symbols(account)
```

### 4) Porovnání spreadů mezi symboly

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Získání všech symbolů
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# Řazení podle spreadu (nejnižší první)
sorted_symbols = sorted(data.symbol_infos, key=lambda x: x.spread)

print("Symboly s nejnižšími spready:")
print(f"{'Symbol':<10} {'Spread':<8} {'Bid':<10} {'Ask':<10}")
print("=" * 40)

for info in sorted_symbols[:20]:
    print(f"{info.name:<10} {info.spread:<8} {info.bid:<10.5f} {info.ask:<10.5f}")
```

### 5) Vyhledání obchodovatelných symbolů podle konkrétních kritérií

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Získání všech symbolů
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# Filtrování podle kritérií
tradeable = []
for info in data.symbol_infos:
    # Kontrola, zda symbol splňuje obchodní kritéria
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

print(f"Nalezeno {len(tradeable)} obchodovatelných symbolů:")
for symbol in tradeable[:10]:
    print(f"{symbol['name']}: Spread={symbol['spread']}, "
          f"MinVol={symbol['min_volume']}, MaxVol={symbol['max_volume']}")
```

### 6) Sestavení srovnávací tabulky symbolů

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Získání konkrétních symbolů
symbols_to_compare = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

for symbol in symbols_to_compare:
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if data.symbol_infos:
        info = data.symbol_infos[0]

        print(f"\n{info.name} - {info.sym_description}")
        print(f"  Spread: {info.spread} points")
        print(f"  Hodnota ticku: {info.trade_tick_value}")
        print(f"  Velikost kontraktu: {info.trade_contract_size}")
        print(f"  Min./max. objem: {info.volume_min} / {info.volume_max}")
        print(f"  Swap long/short: {info.swap_long} / {info.swap_short}")
        print(f"  Počáteční marže: {info.margin_initial}")
```

### 7) Získání symbolů s timeoutem

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone

# Vytvoření požadavku
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# Nastavení deadline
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
    print(f"Timeout nebo chyba: {e}")
```

### 8) Výpočet obchodních nákladů z parametrů symbolu

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def calculate_trading_costs(account, symbol: str, volume: float):
    """Vypočítá náklady na spread a požadavek na marži"""

    # Získání parametrů symbolu
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if not data.symbol_infos:
        print(f"Symbol {symbol} nebyl nalezen")
        return

    info = data.symbol_infos[0]

    # Výpočet nákladů na spread
    spread_points = info.spread
    tick_value = info.trade_tick_value
    spread_cost = spread_points * tick_value * volume

    # Požadavek na marži
    margin_initial = info.margin_initial

    print(f"\nObchodní náklady {symbol} (objem: {volume}):")
    print(f"  Spread: {spread_points} points")
    print(f"  Náklady na spread: ${spread_cost:.2f}")
    print(f"  Počáteční marže: ${margin_initial:.2f}")
    print(f"  Hodnota ticku: ${tick_value:.2f}")
    print(f"  Velikost kontraktu: {info.trade_contract_size}")
    print(f"  Měna: {info.currency_base}/{info.currency_profit}")

    return {
        'spread_cost': spread_cost,
        'margin': margin_initial,
        'tick_value': tick_value
    }

# Použití
costs = await calculate_trading_costs(account, "EURUSD", 1.0)
```

---

## 📚 Související

* [symbol_info_double](./symbol_info_double.md) - Získání jedné vlastnosti typu double
* [symbol_info_integer](./symbol_info_integer.md) - Získání jedné vlastnosti typu integer
* [symbol_info_string](./symbol_info_string.md) - Získání jedné vlastnosti typu string
* [symbol_info_tick](./symbol_info_tick.md) - Získání aktuálních dat ticku
* [symbol_name](./symbol_name.md) - Získání názvu symbolu podle indexu

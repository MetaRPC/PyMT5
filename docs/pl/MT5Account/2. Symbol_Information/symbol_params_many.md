# Pobieranie kompleksowych parametrów symbolu

> **Żądanie:** pobierz wszystkie parametry symbolu naraz (ZALECANE do wydajnego pobierania wielu właściwości).

**Informacje o API:**

* **API niskiego poziomu:** `MT5Account.symbol_params_many(...)` (zdefiniowano w `package/MetaRpcMT5/mt5_account.py`)
* **Usługa gRPC:** `mt5_term_api.AccountHelper`
* **Definicja Proto:** `SymbolParamsMany` (zdefiniowano w `mt5-term-api-account-helper.proto`)

### RPC

* **Usługa:** `mt5_term_api.AccountHelper`
* **Metoda:** `SymbolParamsMany(SymbolParamsManyRequest) -> SymbolParamsManyReply`
* **Klient niskiego poziomu (wygenerowany):** `AccountHelperStub.SymbolParamsMany(request, metadata, timeout)`

## 💬 Tylko to, co najważniejsze

* **Czym jest.** Pobierz kompleksowe parametry symbolu w jednym wywołaniu (ponad 100 pól: ceny, spready, depozyty, swapy, wolumeny).
* **Dlaczego jest potrzebna.** Najbardziej wydajna metoda na pobranie wielu właściwości symbolu - jedno wywołanie zamiast dziesiątek wywołań `symbol_info_*`.
* **Kiedy używać.** Użyj jej do pobrania pełnych informacji o symbolu. Użyj `symbol_info_*` tylko dla pojedynczych konkretnych właściwości.

---

## 🎯 Cel

Użyj jej, aby wydajnie pobierać dane symboli:

* Pobierz wszystkie parametry symbolu w jednym wydajnym wywołaniu
* Pobierz dane dla jednego konkretnego symbolu lub wszystkich symboli
* Buduj kompleksowe tabele porównawcze symboli
* Wydajnie obliczaj koszty handlu i depozyty
* Filtruj i sortuj symbole według różnych kryteriów
* Paginuj duże listy symboli
* Unikaj wielu wywołań RPC dla tego samego symbolu

---

## 📚 Samouczek

Aby uzyskać szczegółowe wyjaśnienie linia po linii z przykładami, zobacz:
**-> [symbol_params_many - Jak to działa](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## Sygnatura metody

```python
async def symbol_params_many(
    self,
    request: account_helper_pb2.SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.SymbolParamsManyData
```

**Wiadomość żądania:**

```protobuf
message SymbolParamsManyRequest {
  optional string symbol_name = 1;
  optional AH_SYMBOL_PARAMS_MANY_SORT_TYPE sort_type = 2;
  optional int32 page_number = 3;
  optional int32 items_per_page = 4;
}
```

**Wiadomość odpowiedzi:**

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

Wiadomość `SymbolParameters` zawiera **116 pól** pogrupowanych według kategorii:

**1. Dane cenowe (9 pól)**

- `bid`, `ask`, `last` - Bieżące ceny
- `bid_high`, `bid_low` - Zakres cen Bid
- `ask_high`, `ask_low` - Zakres cen Ask
- `last_high`, `last_low` - Zakres cen Last

**2. Dane wolumenu (10 pól)**

- `volume`, `volume_high`, `volume_low` - Wolumen w lots
- `volume_real`, `volume_high_real`, `volume_low_real` - Rzeczywisty wolumen
- `volume_min`, `volume_max`, `volume_step`, `volume_limit` - Ograniczenia wolumenu

**3. Spread i precyzja (4 pola)**

- `spread` - Bieżący spread w points
- `spread_float` - Flaga pływającego spreadu
- `digits` - Cyfry dziesiętne
- `point` - Wartość punktu

**4. Parametry kontraktu i handlu (10 pól)**

- `trade_contract_size` - Rozmiar kontraktu
- `trade_tick_size` - Rozmiar tick
- `trade_tick_value`, `trade_tick_value_profit`, `trade_tick_value_loss` - Wartości tick

- `trade_accrued_interest` - Narosłe odsetki
- `trade_face_value` - Wartość nominalna
- `trade_liquidity_rate` - Stopa płynności
- `trade_stops_level`, `trade_freeze_level` - Poziomy stop

**5. Wymagania depozytowe (4 pola)**

- `margin_initial`, `margin_maintenance` - Depozyt początkowy i utrzymaniowy
- `margin_hedged` - Depozyt zabezpieczony
- `margin_hedged_use_leg` - Użyj nogi do depozytu zabezpieczonego

**6. Dane swap (11 pól)**

- `swap_long`, `swap_short` - Swap długi/krótki
- `swap_sunday`, `swap_monday`, `swap_tuesday`, `swap_wednesday`, `swap_thursday`, `swap_friday`, `swap_saturday` - Swapy dzienne
- `swap_mode` - Tryb obliczania swap
- `swap_rollover_3days` - Dzień potrójnego swap

**7. Statystyki sesji (14 pól)**

- `session_volume`, `session_turnover`, `session_interest` - Sumy sesji
- `session_buy_orders_volume`, `session_sell_orders_volume` - Wolumeny zleceń
- `session_open`, `session_close`, `session_aw` - Ceny sesji
- `session_price_settlement` - Cena rozliczeniowa
- `session_price_limit_min`, `session_price_limit_max` - Limity cen
- `session_deals` - Liczba transakcji
- `session_buy_orders`, `session_sell_orders` - Liczby zleceń

**8. Dane opcji (3 pola)**

- `option_strike` - Cena wykonania
- `option_mode` - Tryb opcji
- `option_right` - Prawo opcji (call/put)

**9. Współczynniki greckie i wycena (8 pól)**

- `price_theoretical` - Cena teoretyczna
- `price_delta`, `price_theta`, `price_gamma`, `price_vega`, `price_rho`, `price_omega` - Współczynniki greckie
- `price_sensitivity` - Wrażliwość ceny

**10. Statystyki rynku (2 pola)**

- `price_change` - Zmiana ceny
- `price_volatility` - Zmienność

**11. Znaczniki czasu (8 pól)**

- `time`, `time_msc` - Czas ostatniej aktualizacji (strefa czasowa serwera brokera)
- `start_time` - Czas rozpoczęcia handlu
- `expiration_time` - Czas wygaśnięcia
- `time_utc`, `time_msc_utc` - Czas ostatniej aktualizacji w UTC
- `start_time_utc`, `expiration_time_utc` - Czas rozpoczęcia handlu / wygaśnięcia w UTC

**12. Tryby handlu (9 pól)**

- `trade_calc_mode` - Tryb obliczania
- `trade_mode` - Tryb handlu
- `trade_exe_mode` - Tryb realizacji
- `expiration_mode` - Tryb wygaśnięcia zleceń
- `filling_mode` - Tryb realizacji zleceń
- `order_mode` - Tryb zleceń
- `order_gtc_mode` - Tryb GTC
- `chart_mode` - Tryb wykresu
- `ticks_book_depth` - Głębokość księgi

**13. Identyfikatory i opis (11 pól)**

- `name` - Nazwa symbolu
- `sym_description` - Opis symbolu (uwaga: nazwa pola to `sym_description`, nie `description`)
- `path` - Ścieżka symbolu
- `currency_base`, `currency_profit`, `currency_margin` - Waluty
- `isin` - Kod ISIN
- `basis` - Instrument bazowy
- `category` - Kategoria
- `page` - Strona
- `formula` - Formuła

**14. Klasyfikacja (6 pól)**

- `sector`, `sector_name` - Sektor
- `industry`, `industry_name` - Branża
- `country` - Kraj
- `bank` - Bank

**15. Wyświetlanie i status (6 pól)**

- `exist` - Symbol istnieje
- `select` - Symbol wybrany
- `visible` - Symbol widoczny
- `subscription_delay` - Opóźnienie subskrypcji
- `background_color` - Kolor tła
- `custom` - Dane niestandardowe

**16. Giełda (1 pole)**

- `exchange` - Nazwa giełdy

**Łącznie: 116 pól** zapewniających kompleksowe informacje o symbolu w jednym wydajnym wywołaniu.

---

## 🔽 Dane wejściowe

| Parametr      | Typ                                               | Opis                                                            |
| ------------- | ------------------------------------------------- | --------------------------------------------------------------- |
| `request`     | `SymbolParamsManyRequest` (required)              | Obiekt żądania z parametrami filtrowania/paginacji              |
| `deadline`    | `datetime` (optional)                             | Deadline dla wywołania gRPC (data i czas UTC)                   |
| `cancellation_event` | `asyncio.Event` (optional)                 | Zdarzenie do anulowania operacji                                |

### Pola żądania:

| Pole            | Typ                                 | Opis                                             |
| --------------- | ----------------------------------- | ------------------------------------------------ |
| `symbol_name`   | `string` (optional)                 | Filtruj według nazwy symbolu (pominięcie lub puste = wszystkie symbole) |
| `sort_type`     | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (optional) | Kolejność sortowania wyników            |
| `page_number`   | `int32` (optional)                  | Numer strony dla paginacji (liczony od 0, domyślnie 0) |
| `items_per_page`| `int32` (optional)                  | Elementy na stronę (0 lub pominięcie = wszystkie elementy) |

---

## ⬆️ Wynik

| Pole           | Typ                         | Typ Python               | Opis                                     |
| -------------- | --------------------------- | ------------------------ | ---------------------------------------- |
| `symbol_infos` | `repeated SymbolParameters` | `list[SymbolParameters]` | Lista obiektów z parametrami symboli     |
| `symbols_total`| `int32`                     | `int`                    | Łączna liczba symboli                    |
| `page_number`  | `int32` (optional)          | `int`                    | Numer bieżącej strony                    |
| `items_per_page`| `int32` (optional)         | `int`                    | Elementy na stronę                       |

**Wartość zwracana:** Metoda zwraca obiekt `SymbolParamsManyData` z listą parametrów symboli i informacjami o paginacji.

---

## 🧱 Powiązane wyliczenia (z Proto)

> **Uwaga:** Wszystkie wyliczenia są dostępne z modułu `mt5_term_api_account_helper_pb2`. Ta metoda używa **14 wyliczeń** z łącznie **231 stałymi**.

### `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (parametr żądania)

| Stała | Wartość | Opis |
|----------|-------|-------------|
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC` | 0 | Nazwa symbolu rosnąco (A-Z) |
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_DESC` | 1 | Nazwa symbolu malejąco (Z-A) |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_ASC` | 2 | Indeks MQL rosnąco |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_DESC` | 3 | Indeks MQL malejąco |

### `BMT5_ENUM_SYMBOL_CHART_MODE` (dla pola `chart_mode`)

| Stała | Wartość | Opis |
|----------|-------|-------------|
| `BMT5_SYMBOL_CHART_MODE_BID` | 0 | Słupki na podstawie cen Bid |
| `BMT5_SYMBOL_CHART_MODE_LAST` | 1 | Słupki na podstawie cen Last |

### `BMT5_ENUM_ORDER_TYPE_FILLING` (dla pola `filling_mode`)

| Stała | Wartość | Opis |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill - zrealizuj całkowicie lub anuluj |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel - zrealizuj dostępny wolumen |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Tryb realizacji Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel - umieść zlecenie w księdze |

### `BMT5_ENUM_SYMBOL_INDUSTRY` (dla pola `industry`)

| Stała | Wartość | Opis |
|----------|-------|-------------|
| `BMT5_INDUSTRY_UNDEFINED` | 0 | Niezdefiniowane |
| `BMT5_INDUSTRY_AGRICULTURAL_INPUTS` | 1 | Środki produkcji rolnej |
| `BMT5_INDUSTRY_ALUMINIUM` | 2 | Aluminium |
| `BMT5_INDUSTRY_BUILDING_MATERIALS` | 3 | Materiały budowlane |
| `BMT5_INDUSTRY_CHEMICALS` | 4 | Chemikalia |
| `BMT5_INDUSTRY_COKING_COAL` | 5 | Węgiel koksowy |
| `BMT5_INDUSTRY_COPPER` | 6 | Miedź |
| `BMT5_INDUSTRY_GOLD` | 7 | Złoto |
| `BMT5_INDUSTRY_LUMBER_WOOD` | 8 | Drewno i wyroby z drewna |
| `BMT5_INDUSTRY_INDUSTRIAL_METALS` | 9 | Metale przemysłowe |
| `BMT5_INDUSTRY_PRECIOUS_METALS` | 10 | Metale szlachetne |
| `BMT5_INDUSTRY_PAPER` | 11 | Papier |
| `BMT5_INDUSTRY_SILVER` | 12 | Srebro |
| `BMT5_INDUSTRY_SPECIALTY_CHEMICALS` | 13 | Chemikalia specjalistyczne |
| `BMT5_INDUSTRY_STEEL` | 14 | Stal |
| `BMT5_INDUSTRY_ADVERTISING` | 15 | Reklama |
| `BMT5_INDUSTRY_BROADCASTING` | 16 | Radio i telewizja |
| `BMT5_INDUSTRY_GAMING_MULTIMEDIA` | 17 | Gry i multimedia |
| `BMT5_INDUSTRY_ENTERTAINMENT` | 18 | Rozrywka |
| `BMT5_INDUSTRY_INTERNET_CONTENT` | 19 | Treści internetowe |
| `BMT5_INDUSTRY_PUBLISHING` | 20 | Wydawnictwa |
| `BMT5_INDUSTRY_TELECOM` | 21 | Telekomunikacja |
| `BMT5_INDUSTRY_APPAREL_MANUFACTURING` | 22 | Produkcja odzieży |
| `BMT5_INDUSTRY_APPAREL_RETAIL` | 23 | Sprzedaż detaliczna odzieży |
| `BMT5_INDUSTRY_AUTO_MANUFACTURERS` | 24 | Producenci samochodów |
| `BMT5_INDUSTRY_AUTO_PARTS` | 25 | Części samochodowe |
| `BMT5_INDUSTRY_AUTO_DEALERSHIP` | 26 | Salony samochodowe |
| `BMT5_INDUSTRY_DEPARTMENT_STORES` | 27 | Domy towarowe |
| `BMT5_INDUSTRY_FOOTWEAR_ACCESSORIES` | 28 | Obuwie i akcesoria |
| `BMT5_INDUSTRY_FURNISHINGS` | 29 | Wyposażenie wnętrz |
| `BMT5_INDUSTRY_GAMBLING` | 30 | Hazard |
| `BMT5_INDUSTRY_HOME_IMPROV_RETAIL` | 31 | Sprzedaż detaliczna artykułów do domu |
| `BMT5_INDUSTRY_INTERNET_RETAIL` | 32 | Handel detaliczny przez Internet |
| `BMT5_INDUSTRY_LEISURE` | 33 | Rekreacja |
| `BMT5_INDUSTRY_LODGING` | 34 | Zakwaterowanie |
| `BMT5_INDUSTRY_LUXURY_GOODS` | 35 | Dobra luksusowe |
| `BMT5_INDUSTRY_PACKAGING_CONTAINERS` | 36 | Opakowania i pojemniki |
| `BMT5_INDUSTRY_PERSONAL_SERVICES` | 37 | Usługi osobiste |
| `BMT5_INDUSTRY_RECREATIONAL_VEHICLES` | 38 | Pojazdy rekreacyjne |
| `BMT5_INDUSTRY_RESIDENT_CONSTRUCTION` | 39 | Budownictwo mieszkaniowe |
| `BMT5_INDUSTRY_RESORTS_CASINOS` | 40 | Ośrodki wypoczynkowe i kasyna |
| `BMT5_INDUSTRY_RESTAURANTS` | 41 | Restauracje |
| `BMT5_INDUSTRY_SPECIALTY_RETAIL` | 42 | Specjalistyczny handel detaliczny |
| `BMT5_INDUSTRY_TEXTILE_MANUFACTURING` | 43 | Produkcja wyrobów włókienniczych |
| `BMT5_INDUSTRY_TRAVEL_SERVICES` | 44 | Usługi turystyczne |
| `BMT5_INDUSTRY_BEVERAGES_BREWERS` | 45 | Napoje - browary |
| `BMT5_INDUSTRY_BEVERAGES_NON_ALCO` | 46 | Napoje bezalkoholowe |
| `BMT5_INDUSTRY_BEVERAGES_WINERIES` | 47 | Napoje - winiarnie |
| `BMT5_INDUSTRY_CONFECTIONERS` | 48 | Wyroby cukiernicze |
| `BMT5_INDUSTRY_DISCOUNT_STORES` | 49 | Sklepy dyskontowe |
| `BMT5_INDUSTRY_EDUCATION_TRAINIG` | 50 | Edukacja i szkolenia |
| `BMT5_INDUSTRY_FARM_PRODUCTS` | 51 | Produkty rolne |
| `BMT5_INDUSTRY_FOOD_DISTRIBUTION` | 52 | Dystrybucja żywności |
| `BMT5_INDUSTRY_GROCERY_STORES` | 53 | Sklepy spożywcze |
| `BMT5_INDUSTRY_HOUSEHOLD_PRODUCTS` | 54 | Artykuły gospodarstwa domowego |
| `BMT5_INDUSTRY_PACKAGED_FOODS` | 55 | Żywność paczkowana |
| `BMT5_INDUSTRY_TOBACCO` | 56 | Tytoń |
| `BMT5_INDUSTRY_OIL_GAS_DRILLING` | 57 | Wiertnictwo naftowe i gazowe |
| `BMT5_INDUSTRY_OIL_GAS_EP` | 58 | Poszukiwanie i wydobycie ropy i gazu |
| `BMT5_INDUSTRY_OIL_GAS_EQUIPMENT` | 59 | Sprzęt dla przemysłu naftowego i gazowego |
| `BMT5_INDUSTRY_OIL_GAS_INTEGRATED` | 60 | Zintegrowany sektor naftowo-gazowy |
| `BMT5_INDUSTRY_OIL_GAS_MIDSTREAM` | 61 | Transport i magazynowanie ropy i gazu |
| `BMT5_INDUSTRY_OIL_GAS_REFINING` | 62 | Rafinacja ropy i gazu |
| `BMT5_INDUSTRY_THERMAL_COAL` | 63 | Węgiel energetyczny |
| `BMT5_INDUSTRY_URANIUM` | 64 | Uran |
| `BMT5_INDUSTRY_EXCHANGE_TRADED_FUND` | 65 | Fundusz notowany na giełdzie (ETF) |
| `BMT5_INDUSTRY_ASSETS_MANAGEMENT` | 66 | Zarządzanie aktywami |
| `BMT5_INDUSTRY_BANKS_DIVERSIFIED` | 67 | Banki - zdywersyfikowane |
| `BMT5_INDUSTRY_BANKS_REGIONAL` | 68 | Banki - regionalne |
| `BMT5_INDUSTRY_CAPITAL_MARKETS` | 69 | Rynki kapitałowe |
| `BMT5_INDUSTRY_CLOSE_END_FUND_DEBT` | 70 | Fundusz zamknięty - dłużny |
| `BMT5_INDUSTRY_CLOSE_END_FUND_EQUITY` | 71 | Fundusz zamknięty - akcyjny |
| `BMT5_INDUSTRY_CLOSE_END_FUND_FOREIGN` | 72 | Fundusz zamknięty - zagraniczny |
| `BMT5_INDUSTRY_CREDIT_SERVICES` | 73 | Usługi kredytowe |
| `BMT5_INDUSTRY_FINANCIAL_CONGLOMERATE` | 74 | Konglomerat finansowy |
| `BMT5_INDUSTRY_FINANCIAL_DATA_EXCHANGE` | 75 | Dane finansowe i giełdy |
| `BMT5_INDUSTRY_INSURANCE_BROKERS` | 76 | Brokerzy ubezpieczeniowi |
| `BMT5_INDUSTRY_INSURANCE_DIVERSIFIED` | 77 | Ubezpieczenia - zdywersyfikowane |
| `BMT5_INDUSTRY_INSURANCE_LIFE` | 78 | Ubezpieczenia na życie |
| `BMT5_INDUSTRY_INSURANCE_PROPERTY` | 79 | Ubezpieczenia majątkowe i osobowe |
| `BMT5_INDUSTRY_INSURANCE_REINSURANCE` | 80 | Ubezpieczenia - reasekuracja |
| `BMT5_INDUSTRY_INSURANCE_SPECIALTY` | 81 | Ubezpieczenia specjalistyczne |
| `BMT5_INDUSTRY_MORTGAGE_FINANCE` | 82 | Finansowanie hipoteczne |
| `BMT5_INDUSTRY_SHELL_COMPANIES` | 83 | Spółki fasadowe |
| `BMT5_INDUSTRY_BIOTECHNOLOGY` | 84 | Biotechnologia |
| `BMT5_INDUSTRY_DIAGNOSTICS_RESEARCH` | 85 | Diagnostyka i badania |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS` | 86 | Producenci leków - ogólni |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS_SPEC` | 87 | Producenci leków - specjalistyczni |
| `BMT5_INDUSTRY_HEALTHCARE_PLANS` | 88 | Plany opieki zdrowotnej |
| `BMT5_INDUSTRY_HEALTH_INFORMATION` | 89 | Usługi informacji zdrowotnej |
| `BMT5_INDUSTRY_MEDICAL_FACILITIES` | 90 | Placówki opieki medycznej |
| `BMT5_INDUSTRY_MEDICAL_DEVICES` | 91 | Urządzenia medyczne |
| `BMT5_INDUSTRY_MEDICAL_DISTRIBUTION` | 92 | Dystrybucja produktów medycznych |
| `BMT5_INDUSTRY_MEDICAL_INSTRUMENTS` | 93 | Instrumenty i materiały medyczne |
| `BMT5_INDUSTRY_PHARM_RETAILERS` | 94 | Detaliczna sprzedaż farmaceutyków |
| `BMT5_INDUSTRY_AEROSPACE_DEFENSE` | 95 | Lotnictwo i obronność |
| `BMT5_INDUSTRY_AIRLINES` | 96 | Linie lotnicze |
| `BMT5_INDUSTRY_AIRPORTS_SERVICES` | 97 | Lotniska i usługi lotnicze |
| `BMT5_INDUSTRY_BUILDING_PRODUCTS` | 98 | Produkty i sprzęt budowlany |
| `BMT5_INDUSTRY_BUSINESS_EQUIPMENT` | 99 | Sprzęt i materiały biurowe |
| `BMT5_INDUSTRY_CONGLOMERATES` | 100 | Konglomeraty |
| `BMT5_INDUSTRY_CONSULTING_SERVICES` | 101 | Usługi doradcze |
| `BMT5_INDUSTRY_ELECTRICAL_EQUIPMENT` | 102 | Sprzęt i części elektryczne |
| `BMT5_INDUSTRY_ENGINEERING_CONSTRUCTION` | 103 | Inżynieria i budownictwo |
| `BMT5_INDUSTRY_FARM_HEAVY_MACHINERY` | 104 | Maszyny rolnicze i ciężkie |
| `BMT5_INDUSTRY_INDUSTRIAL_DISTRIBUTION` | 105 | Dystrybucja przemysłowa |
| `BMT5_INDUSTRY_INFRASTRUCTURE_OPERATIONS` | 106 | Operacje infrastrukturalne |
| `BMT5_INDUSTRY_FREIGHT_LOGISTICS` | 107 | Usługi transportu towarów i logistyki |
| `BMT5_INDUSTRY_MARINE_SHIPPING` | 108 | Transport morski |
| `BMT5_INDUSTRY_METAL_FABRICATION` | 109 | Obróbka metali |
| `BMT5_INDUSTRY_POLLUTION_CONTROL` | 110 | Kontrola zanieczyszczeń i oczyszczanie |
| `BMT5_INDUSTRY_RAILROADS` | 111 | Koleje |
| `BMT5_INDUSTRY_RENTAL_LEASING` | 112 | Usługi wynajmu i leasingu |
| `BMT5_INDUSTRY_SECURITY_PROTECTION` | 113 | Usługi ochrony i zabezpieczeń |
| `BMT5_INDUSTRY_SPEALITY_BUSINESS_SERVICES` | 114 | Specjalistyczne usługi biznesowe |
| `BMT5_INDUSTRY_SPEALITY_MACHINERY` | 115 | Specjalistyczne maszyny przemysłowe |
| `BMT5_INDUSTRY_STUFFING_EMPLOYMENT` | 116 | Usługi rekrutacji i zatrudnienia |
| `BMT5_INDUSTRY_TOOLS_ACCESSORIES` | 117 | Narzędzia i akcesoria |
| `BMT5_INDUSTRY_TRUCKING` | 118 | Transport samochodowy |
| `BMT5_INDUSTRY_WASTE_MANAGEMENT` | 119 | Gospodarka odpadami |
| `BMT5_INDUSTRY_REAL_ESTATE_DEVELOPMENT` | 120 | Nieruchomości - deweloperka |
| `BMT5_INDUSTRY_REAL_ESTATE_DIVERSIFIED` | 121 | Nieruchomości - zdywersyfikowane |
| `BMT5_INDUSTRY_REAL_ESTATE_SERVICES` | 122 | Usługi nieruchomości |
| `BMT5_INDUSTRY_REIT_DIVERSIFIED` | 123 | REIT - zdywersyfikowany |
| `BMT5_INDUSTRY_REIT_HEALTCARE` | 124 | REIT - placówki opieki zdrowotnej |
| `BMT5_INDUSTRY_REIT_HOTEL_MOTEL` | 125 | REIT - hotele i motele |
| `BMT5_INDUSTRY_REIT_INDUSTRIAL` | 126 | REIT - przemysłowy |
| `BMT5_INDUSTRY_REIT_MORTAGE` | 127 | REIT - hipoteczny |
| `BMT5_INDUSTRY_REIT_OFFICE` | 128 | REIT - biurowy |
| `BMT5_INDUSTRY_REIT_RESIDENTAL` | 129 | REIT - mieszkaniowy |
| `BMT5_INDUSTRY_REIT_RETAIL` | 130 | REIT - handlowy |
| `BMT5_INDUSTRY_REIT_SPECIALITY` | 131 | REIT - specjalistyczny |
| `BMT5_INDUSTRY_COMMUNICATION_EQUIPMENT` | 132 | Sprzęt komunikacyjny |
| `BMT5_INDUSTRY_COMPUTER_HARDWARE` | 133 | Sprzęt komputerowy |
| `BMT5_INDUSTRY_CONSUMER_ELECTRONICS` | 134 | Elektronika użytkowa |
| `BMT5_INDUSTRY_ELECTRONIC_COMPONENTS` | 135 | Komponenty elektroniczne |
| `BMT5_INDUSTRY_ELECTRONIC_DISTRIBUTION` | 136 | Dystrybucja elektroniki i sprzętu komputerowego |
| `BMT5_INDUSTRY_IT_SERVICES` | 137 | Usługi informatyczne |
| `BMT5_INDUSTRY_SCIENTIFIC_INSTRUMENTS` | 138 | Instrumenty naukowe i techniczne |
| `BMT5_INDUSTRY_SEMICONDUCTOR_EQUIPMENT` | 139 | Sprzęt i materiały półprzewodnikowe |
| `BMT5_INDUSTRY_SEMICONDUCTORS` | 140 | Półprzewodniki |
| `BMT5_INDUSTRY_SOFTWARE_APPLICATION` | 141 | Oprogramowanie - aplikacyjne |
| `BMT5_INDUSTRY_SOFTWARE_INFRASTRUCTURE` | 142 | Oprogramowanie - infrastrukturalne |
| `BMT5_INDUSTRY_SOLAR` | 143 | Energia słoneczna |
| `BMT5_INDUSTRY_UTILITIES_DIVERSIFIED` | 144 | Media - zdywersyfikowane |
| `BMT5_INDUSTRY_UTILITIES_POWERPRODUCERS` | 145 | Media - niezależni producenci energii |
| `BMT5_INDUSTRY_UTILITIES_RENEWABLE` | 146 | Media - odnawialne |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_ELECTRIC` | 147 | Media - regulowana energia elektryczna |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_GAS` | 148 | Media - regulowany gaz |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_WATER` | 149 | Media - regulowana woda |
| `BMT5_INDUSTRY_UTILITIES_FIRST` | 150 | Media pierwszy (znacznik zakresu) |
| `BMT5_INDUSTRY_UTILITIES_LAST` | 151 | Media ostatni (znacznik zakresu) |

### `BMT5_ENUM_SYMBOL_OPTION_MODE` (dla pola `option_mode`)

**Stałe Python:**

| Stała | Wartość | Opis |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_MODE_EUROPEAN` | 0 | Opcja europejska - wykonanie tylko w terminie wygaśnięcia |
| `BMT5_SYMBOL_OPTION_MODE_AMERICAN` | 1 | Opcja amerykańska - wykonanie w dowolnym momencie |

### `BMT5_ENUM_SYMBOL_OPTION_RIGHT` (dla pola `option_right`)

**Stałe Python:**

| Stała | Wartość | Opis |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_RIGHT_CALL` | 0 | Opcja Call - prawo do kupna |
| `BMT5_SYMBOL_OPTION_RIGHT_PUT` | 1 | Opcja Put - prawo do sprzedaży |

### `BMT5_ENUM_SYMBOL_ORDER_GTC_MODE` (dla pola `order_gtc_mode`)

**Stałe Python:**

| Stała | Wartość | Opis |
|----------|-------|-------------|
| `BMT5_SYMBOL_ORDERS_GTC` | 0 | Dozwolone zlecenia Good Till Cancelled |
| `BMT5_SYMBOL_ORDERS_DAILY` | 1 | Tylko zlecenia dzienne |
| `BMT5_SYMBOL_ORDERS_DAILY_EXCLUDING_STOPS` | 2 | Dzienne z wyłączeniem stopów |

### `BMT5_ENUM_ORDER_TYPE` (dla pola `order_mode`)

**Stałe Python:**

| Stała | Wartość | Opis |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Zlecenie rynkowe kupna |
| `BMT5_ORDER_TYPE_SELL` | 1 | Zlecenie rynkowe sprzedaży |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Zlecenie oczekujące Buy Limit |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Zlecenie oczekujące Sell Limit |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Zlecenie oczekujące Buy Stop |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Zlecenie oczekujące Sell Stop |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Zlecenie oczekujące Buy Stop Limit |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Zlecenie oczekujące Sell Stop Limit |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Zlecenie Close By |

### `BMT5_ENUM_SYMBOL_SECTOR` (dla pola `sector`)

**Stałe Python:**

| Stała | Wartość | Opis |
|----------|-------|-------------|
| `BMT5_SECTOR_UNDEFINED` | 0 | Niezdefiniowany sektor |
| `BMT5_SECTOR_BASIC_MATERIALS` | 1 | Materiały podstawowe |
| `BMT5_SECTOR_COMMUNICATION_SERVICES` | 2 | Usługi komunikacyjne |
| `BMT5_SECTOR_CONSUMER_CYCLICAL` | 3 | Konsumpcja cykliczna |
| `BMT5_SECTOR_CONSUMER_DEFENSIVE` | 4 | Konsumpcja defensywna |
| `BMT5_SECTOR_CURRENCY` | 5 | Waluty |
| `BMT5_SECTOR_CURRENCY_CRYPTO` | 6 | Kryptowaluty |
| `BMT5_SECTOR_ENERGY` | 7 | Energia |
| `BMT5_SECTOR_FINANCIAL` | 8 | Finanse |
| `BMT5_SECTOR_HEALTHCARE` | 9 | Opieka zdrowotna |
| `BMT5_SECTOR_INDUSTRIALS` | 10 | Przemysł |
| `BMT5_SECTOR_REAL_ESTATE` | 11 | Nieruchomości |
| `BMT5_SECTOR_TECHNOLOGY` | 12 | Technologia |
| `BMT5_SECTOR_UTILITIES` | 13 | Media |

### `BMT5_ENUM_SYMBOL_SWAP_MODE` (dla pola `swap_mode`)

**Stałe Python:**

| Stała | Wartość | Opis |
|----------|-------|-------------|
| `BMT5_SYMBOL_SWAP_MODE_DISABLED` | 0 | Brak swapów |
| `BMT5_SYMBOL_SWAP_MODE_POINTS` | 1 | Swapy w points |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_SYMBOL` | 2 | Swapy w walucie bazowej symbolu |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_MARGIN` | 3 | Swapy w walucie depozytu zabezpieczającego |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_DEPOSIT` | 4 | Swapy w walucie depozytu |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_PROFIT` | 5 | Swapy w walucie zysku |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_CURRENT` | 6 | Roczne odsetki od ceny bieżącej |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_OPEN` | 7 | Roczne odsetki od ceny otwarcia |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_CURRENT` | 8 | Ponowne otwarcie po cenie bieżącej |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_BID` | 9 | Ponowne otwarcie po cenie Bid |

### `BMT5_ENUM_DAY_OF_WEEK` (dla pola `swap_rollover_3days`)

**Stałe Python:**

| Stała | Wartość | Opis |
|----------|-------|-------------|
| `BMT5_SUNDAY` | 0 | Niedziela |
| `BMT5_MONDAY` | 1 | Poniedziałek |
| `BMT5_TUESDAY` | 2 | Wtorek |
| `BMT5_WEDNESDAY` | 3 | Środa |
| `BMT5_THURSDAY` | 4 | Czwartek |
| `BMT5_FRIDAY` | 5 | Piątek |
| `BMT5_SATURDAY` | 6 | Sobota |

### `BMT5_ENUM_SYMBOL_CALC_MODE` (dla pola `trade_calc_mode`)

**Stałe Python:**

| Stała | Wartość | Opis |
|----------|-------|-------------|
| `BMT5_SYMBOL_CALC_MODE_FOREX` | 0 | Tryb Forex |
| `BMT5_SYMBOL_CALC_MODE_FOREX_NO_LEVERAGE` | 1 | Forex bez dźwigni |
| `BMT5_SYMBOL_CALC_MODE_FUTURES` | 2 | Kontrakty futures |
| `BMT5_SYMBOL_CALC_MODE_CFD` | 3 | CFD |
| `BMT5_SYMBOL_CALC_MODE_CFDINDEX` | 4 | Indeks CFD |
| `BMT5_SYMBOL_CALC_MODE_CFDLEVERAGE` | 5 | CFD z dźwignią |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS` | 6 | Akcje giełdowe |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES` | 7 | Kontrakty futures giełdowe |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES_FORTS` | 8 | Kontrakty futures FORTS |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS` | 9 | Obligacje giełdowe |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS_MOEX` | 10 | Akcje MOEX |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS_MOEX` | 11 | Obligacje MOEX |
| `BMT5_SYMBOL_CALC_MODE_SERV_COLLATERAL` | 12 | Zabezpieczenie serwisowe |

### `BMT5_ENUM_SYMBOL_TRADE_EXECUTION` (dla pola `trade_exe_mode`)

**Stałe Python:**

| Stała | Wartość | Opis |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_EXECUTION_REQUEST` | 0 | Realizacja na żądanie |
| `BMT5_SYMBOL_TRADE_EXECUTION_INSTANT` | 1 | Realizacja natychmiastowa |
| `BMT5_SYMBOL_TRADE_EXECUTION_MARKET` | 2 | Realizacja rynkowa |
| `BMT5_SYMBOL_TRADE_EXECUTION_EXCHANGE` | 3 | Realizacja giełdowa |

### `BMT5_ENUM_SYMBOL_TRADE_MODE` (dla pola `trade_mode`)

**Stałe Python:**

| Stała | Wartość | Opis |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_MODE_DISABLED` | 0 | Handel wyłączony |
| `BMT5_SYMBOL_TRADE_MODE_LONGONLY` | 1 | Dozwolone tylko pozycje długie |
| `BMT5_SYMBOL_TRADE_MODE_SHORTONLY` | 2 | Dozwolone tylko pozycje krótkie |
| `BMT5_SYMBOL_TRADE_MODE_CLOSEONLY` | 3 | Tylko zamykanie |
| `BMT5_SYMBOL_TRADE_MODE_FULL` | 4 | Pełny tryb handlu |

---

## 🧩 Uwagi i wskazówki

* **Automatyczne ponowne połączenie:** Wbudowana ochrona przed przejściowymi błędami gRPC z automatycznym ponownym połączeniem przez `execute_with_reconnect`.
* **Domyślny timeout:** Jeśli `deadline` ma wartość `None`, metoda będzie czekać w nieskończoność (lub do przekroczenia timeout serwera).
* **ZALECANA metoda:** To najbardziej wydajny sposób na uzyskanie danych symbolu - jedno wywołanie zwraca ponad 100 pól.
* **Wydajność:** Pobranie wszystkich parametrów w jednym wywołaniu jest znacznie szybsze niż wiele wywołań `symbol_info_*`.
* **Konstrukcja żądania:** Utwórz obiekt `SymbolParamsManyRequest` i ustaw żądane pola.
* **Zapytanie o pojedynczy symbol:** Ustaw `symbol_name` w żądaniu, aby pobrać dane jednego konkretnego symbolu.
* **Zapytanie o wszystkie symbole:** Pozostaw `symbol_name` puste, aby pobrać wszystkie symbole.
* **Paginacja:** Użyj `page_number` i `items_per_page` dla dużych list symboli, aby kontrolować rozmiar payload.
* **Kolejność sortowania:** Użyj `sort_type`, aby kontrolować kolejność wyników (alfabetycznie lub według indeksu MQL).
* **Dostęp do pól:** Uzyskuj dostęp do pól bezpośrednio z obiektów `SymbolParameters` (np. `info.bid`, `info.spread`).
* **Pełne dane:** Każdy `SymbolParameters` zawiera 112 pól, w tym ceny, wolumeny, depozyty, swapy, godziny sesji itd.
* **Wartości zerowe:** Niektóre pola mogą być zerowe, jeśli nie dotyczą danego typu symbolu.

---

## 🔗 Przykłady użycia

### 1) Pobierz wszystkie parametry dla jednego symbolu (ZALECANE)

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Utwórz żądanie dla pojedynczego symbolu
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# Pobierz wszystkie parametry EURUSD
data = await account.symbol_params_many(request)

if data.symbol_infos:
    info = data.symbol_infos[0]

    print(f"Symbol: {info.name}")
    print(f"Opis: {info.sym_description}")
    print(f"BID: {info.bid}")
    print(f"ASK: {info.ask}")
    print(f"Spread: {info.spread} points")
    print(f"Cyfry: {info.digits}")
    print(f"Rozmiar kontraktu: {info.trade_contract_size}")
    print(f"Wartość tick: {info.trade_tick_value}")
    print(f"Wolumen min: {info.volume_min}")
    print(f"Wolumen max: {info.volume_max}")
    print(f"Krok wolumenu: {info.volume_step}")
    print(f"Swap długi: {info.swap_long}")
    print(f"Swap krótki: {info.swap_short}")
```

### 2) Pobierz wszystkie symbole z paginacją

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Utwórz żądanie z paginacją
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = 0
request.items_per_page = 100
request.sort_type = account_helper_pb2.AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC

# Pobierz pierwszą stronę
data = await account.symbol_params_many(request)

print(f"Łączna liczba symboli: {data.symbols_total}")
print(f"Pobrano: {len(data.symbol_infos)} symboli na stronie {data.page_number}")
print(f"Elementy na stronę: {data.items_per_page}")

# Wyświetl pierwszych 10 symboli
for info in data.symbol_infos[:10]:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

### 3) Iteruj przez wszystkie strony

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def get_all_symbols(account):
    """Pobierz wszystkie symbole przy użyciu paginacji"""

    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        # Utwórz żądanie dla bieżącej strony
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        # Pobierz stronę
        data = await account.symbol_params_many(request)

        # Dodaj symbole do listy
        all_symbols.extend(data.symbol_infos)

        print(f"Strona {page_number}: Pobrano {len(data.symbol_infos)} symboli")

        # Sprawdź, czy pobraliśmy wszystkie symbole
        if len(all_symbols) >= data.symbols_total:
            break

        # Sprawdź, czy ta strona była pusta
        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"Łącznie pobrano symboli: {len(all_symbols)}")
    return all_symbols

# Użycie
symbols = await get_all_symbols(account)
```

### 4) Porównaj spready między symbolami

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Pobierz wszystkie symbole
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# Sortuj według spreadu (najniższy pierwszy)
sorted_symbols = sorted(data.symbol_infos, key=lambda x: x.spread)

print("Symbole z najniższymi spreadami:")
print(f"{'Symbol':<10} {'Spread':<8} {'Bid':<10} {'Ask':<10}")
print("=" * 40)

for info in sorted_symbols[:20]:
    print(f"{info.name:<10} {info.spread:<8} {info.bid:<10.5f} {info.ask:<10.5f}")
```

### 5) Znajdź symbole handlowe spełniające określone kryteria

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Pobierz wszystkie symbole
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# Filtruj według kryteriów
tradeable = []
for info in data.symbol_infos:
    # Sprawdź, czy symbol spełnia kryteria handlowe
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

print(f"Znaleziono {len(tradeable)} symboli handlowych:")
for symbol in tradeable[:10]:
    print(f"{symbol['name']}: Spread={symbol['spread']}, "
          f"MinVol={symbol['min_volume']}, MaxVol={symbol['max_volume']}")
```

### 6) Zbuduj tabelę porównawczą symboli

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Pobierz konkretne symbole
symbols_to_compare = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

for symbol in symbols_to_compare:
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if data.symbol_infos:
        info = data.symbol_infos[0]

        print(f"\n{info.name} - {info.sym_description}")
        print(f"  Spread: {info.spread} points")
        print(f"  Wartość tick: {info.trade_tick_value}")
        print(f"  Rozmiar kontraktu: {info.trade_contract_size}")
        print(f"  Wolumen min/max: {info.volume_min} / {info.volume_max}")
        print(f"  Swap długi/krótki: {info.swap_long} / {info.swap_short}")
        print(f"  Depozyt początkowy: {info.margin_initial}")
```

### 7) Pobierz symbole z timeout

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone

# Utwórz żądanie
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# Ustaw deadline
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
    print(f"Timeout lub błąd: {e}")
```

### 8) Oblicz koszty handlu z parametrów symbolu

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def calculate_trading_costs(account, symbol: str, volume: float):
    """Oblicz koszt spreadu i wymaganie depozytowe"""

    # Pobierz parametry symbolu
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if not data.symbol_infos:
        print(f"Symbol {symbol} nie znaleziony")
        return

    info = data.symbol_infos[0]

    # Oblicz koszt spreadu
    spread_points = info.spread
    tick_value = info.trade_tick_value
    spread_cost = spread_points * tick_value * volume

    # Wymaganie depozytowe
    margin_initial = info.margin_initial

    print(f"\nKoszty handlu {symbol} (Wolumen: {volume}):")
    print(f"  Spread: {spread_points} points")
    print(f"  Koszt spreadu: ${spread_cost:.2f}")
    print(f"  Depozyt początkowy: ${margin_initial:.2f}")
    print(f"  Wartość tick: ${tick_value:.2f}")
    print(f"  Rozmiar kontraktu: {info.trade_contract_size}")
    print(f"  Waluta: {info.currency_base}/{info.currency_profit}")

    return {
        'spread_cost': spread_cost,
        'margin': margin_initial,
        'tick_value': tick_value
    }

# Użycie
costs = await calculate_trading_costs(account, "EURUSD", 1.0)
```

---

## 📚 Zobacz także

* [symbol_info_double](./symbol_info_double.md) - Pobierz pojedynczą właściwość double
* [symbol_info_integer](./symbol_info_integer.md) - Pobierz pojedynczą właściwość całkowitą
* [symbol_info_string](./symbol_info_string.md) - Pobierz pojedynczą właściwość tekstową
* [symbol_info_tick](./symbol_info_tick.md) - Pobierz bieżące dane tick
* [symbol_name](./symbol_name.md) - Pobierz nazwę symbolu według indeksu

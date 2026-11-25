# Vollständigen Satz von Symbol-Parametern abrufen

> **Anfrage:** alle Symbol-Parameter in einem Aufruf abrufen (EMPFOHLEN, um mehrere Eigenschaften effizient abzurufen).

**API-Informationen:**

* **Low-Level-API:** `MT5Account.symbol_params_many(...)` (definiert in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-Service:** `mt5_term_api.AccountHelper`
* **Proto-Definition:** `SymbolParamsMany` (definiert in `mt5-term-api-account-helper.proto`)

### RPC

* **Service:** `mt5_term_api.AccountHelper`
* **Methode:** `SymbolParamsMany(SymbolParamsManyRequest) -> SymbolParamsManyReply`
* **Low-Level-Client (generiert):** `AccountHelperStub.SymbolParamsMany(request, metadata, timeout)`

## 💬 Nur das Wesentliche

* **Worum es geht.** Den vollständigen Satz von Symbol-Parametern in einem Aufruf abrufen (100+ Felder: Kurse, Spreads, Margin, Swaps, Volumina).
* **Wozu es dient.** Die effizienteste Methode, um mehrere Symbol-Eigenschaften abzurufen - ein Aufruf statt Dutzender `symbol_info_*`-Aufrufe.
* **Wann verwenden.** Verwenden Sie dies, um vollständige Symbolinformationen abzurufen. Verwenden Sie `symbol_info_*` nur für einzelne bestimmte Eigenschaften.

---

## 🎯 Zweck

Verwenden Sie es zum effizienten Abrufen von Symboldaten:

* Alle Symbol-Parameter in einem effizienten Aufruf abrufen
* Daten für ein bestimmtes Symbol oder alle Symbole abrufen
* Vollständige Symbol-Vergleichstabellen erstellen
* Handelskosten und Margin effizient berechnen
* Symbole nach verschiedenen Kriterien filtern und sortieren
* Große Symbollisten seitenweise verarbeiten
* Mehrfache RPC-Aufrufe für dasselbe Symbol vermeiden

---

## 📚 Anleitung

Eine detaillierte zeilenweise Erklärung mit Beispielen siehe:
**-> [symbol_params_many - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## Methoden-Signatur

```python
async def symbol_params_many(
    self,
    request: account_helper_pb2.SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.SymbolParamsManyData
```

**Anfrage-Nachricht:**

```protobuf
message SymbolParamsManyRequest {
  optional string symbol_name = 1;
  optional AH_SYMBOL_PARAMS_MANY_SORT_TYPE sort_type = 2;
  optional int32 page_number = 3;
  optional int32 items_per_page = 4;
}
```

**Antwort-Nachricht:**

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

**Struktur SymbolParameters:**

Die Nachricht `SymbolParameters` enthält **116 Felder**, gruppiert nach Kategorien:

**1. Kursdaten (9 Felder)**

- `bid`, `ask`, `last` - Aktuelle Kurse
- `bid_high`, `bid_low` - Bereich des Bid-Kurses
- `ask_high`, `ask_low` - Bereich des Ask-Kurses
- `last_high`, `last_low` - Bereich des letzten Kurses

**2. Volumendaten (10 Felder)**

- `volume`, `volume_high`, `volume_low` - Volumen in Lot
- `volume_real`, `volume_high_real`, `volume_low_real` - Reales Volumen
- `volume_min`, `volume_max`, `volume_step`, `volume_limit` - Volumen-Einschränkungen

**3. Spread und Genauigkeit (4 Felder)**

- `spread` - Aktueller Spread in Points
- `spread_float` - Flag für variablen Spread
- `digits` - Anzahl der Nachkommastellen
- `point` - Point-Wert

**4. Kontrakt- und Handelsparameter (10 Felder)**

- `trade_contract_size` - Kontraktgröße
- `trade_tick_size` - Tick-Größe
- `trade_tick_value`, `trade_tick_value_profit`, `trade_tick_value_loss` - Tick-Werte

- `trade_accrued_interest` - Aufgelaufene Zinsen
- `trade_face_value` - Nennwert
- `trade_liquidity_rate` - Liquiditätsrate
- `trade_stops_level`, `trade_freeze_level` - Stop-Level

**5. Margin-Anforderungen (4 Felder)**

- `margin_initial`, `margin_maintenance` - Initiale und Erhaltungsmargin
- `margin_hedged` - Margin für Hedging
- `margin_hedged_use_leg` - Leg für die Hedging-Margin verwenden

**6. Swap-Daten (11 Felder)**

- `swap_long`, `swap_short` - Swap für Long-/Short-Positionen
- `swap_sunday`, `swap_monday`, `swap_tuesday`, `swap_wednesday`, `swap_thursday`, `swap_friday`, `swap_saturday` - Tägliche Swaps
- `swap_mode` - Modus der Swap-Berechnung
- `swap_rollover_3days` - Tag des dreifachen Swaps

**7. Session-Statistik (14 Felder)**

- `session_volume`, `session_turnover`, `session_interest` - Session-Summen
- `session_buy_orders_volume`, `session_sell_orders_volume` - Order-Volumina
- `session_open`, `session_close`, `session_aw` - Session-Kurse
- `session_price_settlement` - Abrechnungskurs
- `session_price_limit_min`, `session_price_limit_max` - Kurslimits
- `session_deals` - Anzahl der Deals
- `session_buy_orders`, `session_sell_orders` - Anzahl der Orders

**8. Optionsdaten (3 Felder)**

- `option_strike` - Strike-Kurs
- `option_mode` - Options-Modus
- `option_right` - Options-Recht (call/put)

**9. Griechen und Preisbildung (8 Felder)**

- `price_theoretical` - Theoretischer Kurs
- `price_delta`, `price_theta`, `price_gamma`, `price_vega`, `price_rho`, `price_omega` - Griechen
- `price_sensitivity` - Kurssensitivität

**10. Marktstatistik (2 Felder)**

- `price_change` - Kursänderung
- `price_volatility` - Volatilität

**11. Zeitstempel (8 Felder)**

- `time`, `time_msc` - Zeit der letzten Aktualisierung (in der Zeitzone des Broker-Servers)
- `start_time` - Startzeit des Handels
- `expiration_time` - Verfallszeit
- `time_utc`, `time_msc_utc` - Zeit der letzten Aktualisierung in UTC
- `start_time_utc`, `expiration_time_utc` - Startzeit des Handels / Verfallszeit in UTC

**12. Handelsmodi (9 Felder)**

- `trade_calc_mode` - Berechnungsmodus
- `trade_mode` - Handelsmodus
- `trade_exe_mode` - Ausführungsmodus
- `expiration_mode` - Verfallsmodus der Order
- `filling_mode` - Füllmodus der Order
- `order_mode` - Order-Modus
- `order_gtc_mode` - GTC-Modus
- `chart_mode` - Chart-Modus
- `ticks_book_depth` - Markttiefe (Book Depth)

**13. Identifikatoren und Beschreibung (11 Felder)**

- `name` - Symbolname
- `sym_description` - Symbolbeschreibung (Hinweis: der Feldname ist `sym_description`, nicht `description`)
- `path` - Symbolpfad
- `currency_base`, `currency_profit`, `currency_margin` - Währungen
- `isin` - ISIN-Code
- `basis` - Basis
- `category` - Kategorie
- `page` - Seite
- `formula` - Formel

**14. Klassifizierung (6 Felder)**

- `sector`, `sector_name` - Sektor
- `industry`, `industry_name` - Branche
- `country` - Land
- `bank` - Bank

**15. Anzeige und Status (6 Felder)**

- `exist` - Symbol existiert
- `select` - Symbol ausgewählt
- `visible` - Symbol sichtbar
- `subscription_delay` - Abonnement-Verzögerung
- `background_color` - Hintergrundfarbe
- `custom` - Benutzerdefinierte Daten

**16. Börse (1 Feld)**

- `exchange` - Name der Börse

**Insgesamt: 116 Felder**, die vollständige Symbolinformationen in einem einzigen effizienten Aufruf liefern.

---

## 🔽 Eingabe

| Parameter     | Typ                                               | Beschreibung                                                    |
| ------------- | ------------------------------------------------- | --------------------------------------------------------------- |
| `request`     | `SymbolParamsManyRequest` (erforderlich)          | Anfrage-Objekt mit Filter-/Paginierungsparametern              |
| `deadline`    | `datetime` (optional)                             | Deadline für den gRPC-Aufruf (UTC datetime)                    |
| `cancellation_event` | `asyncio.Event` (optional)                 | Event zum Abbrechen der Operation                              |

### Anfrage-Felder:

| Feld            | Typ                                 | Beschreibung                                     |
| --------------- | ----------------------------------- | ------------------------------------------------ |
| `symbol_name`   | `string` (optional)                 | Filter nach Symbolname (fehlt oder leer = alle Symbole) |
| `sort_type`     | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (optional) | Sortierreihenfolge der Ergebnisse        |
| `page_number`   | `int32` (optional)                  | Seitennummer für die Paginierung (nullbasiert, Standard 0)  |
| `items_per_page`| `int32` (optional)                  | Elemente pro Seite (0 oder fehlt = alle Elemente)           |

---

## ⬆️ Ausgabe

| Feld           | Typ                         | Python-Typ               | Beschreibung                             |
| -------------- | --------------------------- | ------------------------ | ---------------------------------------- |
| `symbol_infos` | `repeated SymbolParameters` | `list[SymbolParameters]` | Liste von Symbol-Parameter-Objekten       |
| `symbols_total`| `int32`                     | `int`                    | Gesamtzahl der Symbole                   |
| `page_number`  | `int32` (optional)          | `int`                    | Aktuelle Seitennummer                    |
| `items_per_page`| `int32` (optional)         | `int`                    | Elemente pro Seite                       |

**Rückgabewert:** Die Methode gibt ein `SymbolParamsManyData`-Objekt mit einer Liste von Symbol-Parametern und Paginierungsinformationen zurück.

---

## 🧱 Zugehörige Enums (aus proto)

> **Hinweis:** Alle Enums sind über das Modul `mt5_term_api_account_helper_pb2` zugänglich. Diese Methode verwendet **14 Enums** mit insgesamt **231 Konstanten**.

### `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (Anfrage-Parameter)

| Konstante | Wert | Beschreibung |
|----------|-------|-------------|
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC` | 0 | Symbolname aufsteigend (A-Z) |
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_DESC` | 1 | Symbolname absteigend (Z-A) |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_ASC` | 2 | MQL-Index aufsteigend |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_DESC` | 3 | MQL-Index absteigend |

### `BMT5_ENUM_SYMBOL_CHART_MODE` (für Feld `chart_mode`)

| Konstante | Wert | Beschreibung |
|----------|-------|-------------|
| `BMT5_SYMBOL_CHART_MODE_BID` | 0 | Bars basierend auf Bid-Kursen |
| `BMT5_SYMBOL_CHART_MODE_LAST` | 1 | Bars basierend auf Last-Kursen |

### `BMT5_ENUM_ORDER_TYPE_FILLING` (für Feld `filling_mode`)

| Konstante | Wert | Beschreibung |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill - vollständig ausführen oder stornieren |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel - verfügbares Volumen ausführen |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Ausführungsmodus Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel - Order ins Orderbuch stellen |

### `BMT5_ENUM_SYMBOL_INDUSTRY` (für Feld `industry`)

| Konstante | Wert | Beschreibung |
|----------|-------|-------------|
| `BMT5_INDUSTRY_UNDEFINED` | 0 | Nicht definiert |
| `BMT5_INDUSTRY_AGRICULTURAL_INPUTS` | 1 | Landwirtschaftliche Betriebsmittel |
| `BMT5_INDUSTRY_ALUMINIUM` | 2 | Aluminium |
| `BMT5_INDUSTRY_BUILDING_MATERIALS` | 3 | Baustoffe |
| `BMT5_INDUSTRY_CHEMICALS` | 4 | Chemische Produkte |
| `BMT5_INDUSTRY_COKING_COAL` | 5 | Kokskohle |
| `BMT5_INDUSTRY_COPPER` | 6 | Kupfer |
| `BMT5_INDUSTRY_GOLD` | 7 | Gold |
| `BMT5_INDUSTRY_LUMBER_WOOD` | 8 | Schnittholz und Holz |
| `BMT5_INDUSTRY_INDUSTRIAL_METALS` | 9 | Industriemetalle |
| `BMT5_INDUSTRY_PRECIOUS_METALS` | 10 | Edelmetalle |
| `BMT5_INDUSTRY_PAPER` | 11 | Papier |
| `BMT5_INDUSTRY_SILVER` | 12 | Silber |
| `BMT5_INDUSTRY_SPECIALTY_CHEMICALS` | 13 | Spezialchemie |
| `BMT5_INDUSTRY_STEEL` | 14 | Stahl |
| `BMT5_INDUSTRY_ADVERTISING` | 15 | Werbung |
| `BMT5_INDUSTRY_BROADCASTING` | 16 | Rundfunk |
| `BMT5_INDUSTRY_GAMING_MULTIMEDIA` | 17 | Gaming und Multimedia |
| `BMT5_INDUSTRY_ENTERTAINMENT` | 18 | Unterhaltung |
| `BMT5_INDUSTRY_INTERNET_CONTENT` | 19 | Internet-Content |
| `BMT5_INDUSTRY_PUBLISHING` | 20 | Verlagswesen |
| `BMT5_INDUSTRY_TELECOM` | 21 | Telekommunikation |
| `BMT5_INDUSTRY_APPAREL_MANUFACTURING` | 22 | Bekleidungsherstellung |
| `BMT5_INDUSTRY_APPAREL_RETAIL` | 23 | Bekleidungseinzelhandel |
| `BMT5_INDUSTRY_AUTO_MANUFACTURERS` | 24 | Automobilhersteller |
| `BMT5_INDUSTRY_AUTO_PARTS` | 25 | Autoteile |
| `BMT5_INDUSTRY_AUTO_DEALERSHIP` | 26 | Autohändler |
| `BMT5_INDUSTRY_DEPARTMENT_STORES` | 27 | Kaufhäuser |
| `BMT5_INDUSTRY_FOOTWEAR_ACCESSORIES` | 28 | Schuhe und Accessoires |
| `BMT5_INDUSTRY_FURNISHINGS` | 29 | Möbel und Einrichtungsgegenstände |
| `BMT5_INDUSTRY_GAMBLING` | 30 | Glücksspiel |
| `BMT5_INDUSTRY_HOME_IMPROV_RETAIL` | 31 | Einzelhandel für Heimwerkerbedarf |
| `BMT5_INDUSTRY_INTERNET_RETAIL` | 32 | Internet-Handel |
| `BMT5_INDUSTRY_LEISURE` | 33 | Freizeit |
| `BMT5_INDUSTRY_LODGING` | 34 | Beherbergung/Unterkunft |
| `BMT5_INDUSTRY_LUXURY_GOODS` | 35 | Luxusgüter |
| `BMT5_INDUSTRY_PACKAGING_CONTAINERS` | 36 | Verpackungen und Behälter |
| `BMT5_INDUSTRY_PERSONAL_SERVICES` | 37 | Persönliche Dienstleistungen |
| `BMT5_INDUSTRY_RECREATIONAL_VEHICLES` | 38 | Freizeitfahrzeuge |
| `BMT5_INDUSTRY_RESIDENT_CONSTRUCTION` | 39 | Wohnungsbau |
| `BMT5_INDUSTRY_RESORTS_CASINOS` | 40 | Resorts und Casinos |
| `BMT5_INDUSTRY_RESTAURANTS` | 41 | Restaurants |
| `BMT5_INDUSTRY_SPECIALTY_RETAIL` | 42 | Spezialisierter Einzelhandel |
| `BMT5_INDUSTRY_TEXTILE_MANUFACTURING` | 43 | Textilherstellung |
| `BMT5_INDUSTRY_TRAVEL_SERVICES` | 44 | Reisedienstleistungen |
| `BMT5_INDUSTRY_BEVERAGES_BREWERS` | 45 | Getränke - Brauereien |
| `BMT5_INDUSTRY_BEVERAGES_NON_ALCO` | 46 | Getränke - alkoholfrei |
| `BMT5_INDUSTRY_BEVERAGES_WINERIES` | 47 | Getränke - Weingüter |
| `BMT5_INDUSTRY_CONFECTIONERS` | 48 | Süßwarenhersteller |
| `BMT5_INDUSTRY_DISCOUNT_STORES` | 49 | Discounter |
| `BMT5_INDUSTRY_EDUCATION_TRAINIG` | 50 | Bildung und Ausbildung |
| `BMT5_INDUSTRY_FARM_PRODUCTS` | 51 | Landwirtschaftliche Erzeugnisse |
| `BMT5_INDUSTRY_FOOD_DISTRIBUTION` | 52 | Lebensmittelvertrieb |
| `BMT5_INDUSTRY_GROCERY_STORES` | 53 | Lebensmittelgeschäfte |
| `BMT5_INDUSTRY_HOUSEHOLD_PRODUCTS` | 54 | Haushaltswaren |
| `BMT5_INDUSTRY_PACKAGED_FOODS` | 55 | Verpackte Lebensmittel |
| `BMT5_INDUSTRY_TOBACCO` | 56 | Tabak |
| `BMT5_INDUSTRY_OIL_GAS_DRILLING` | 57 | Öl- und Gasbohrungen |
| `BMT5_INDUSTRY_OIL_GAS_EP` | 58 | Öl und Gas: Exploration und Förderung |
| `BMT5_INDUSTRY_OIL_GAS_EQUIPMENT` | 59 | Öl- und Gasausrüstung |
| `BMT5_INDUSTRY_OIL_GAS_INTEGRATED` | 60 | Öl und Gas: integriert |
| `BMT5_INDUSTRY_OIL_GAS_MIDSTREAM` | 61 | Öl und Gas: Transport |
| `BMT5_INDUSTRY_OIL_GAS_REFINING` | 62 | Öl und Gas: Raffinierung |
| `BMT5_INDUSTRY_THERMAL_COAL` | 63 | Kraftwerkskohle |
| `BMT5_INDUSTRY_URANIUM` | 64 | Uran |
| `BMT5_INDUSTRY_EXCHANGE_TRADED_FUND` | 65 | Börsengehandelter Fonds (ETF) |
| `BMT5_INDUSTRY_ASSETS_MANAGEMENT` | 66 | Vermögensverwaltung |
| `BMT5_INDUSTRY_BANKS_DIVERSIFIED` | 67 | Banken - diversifiziert |
| `BMT5_INDUSTRY_BANKS_REGIONAL` | 68 | Banken - regional |
| `BMT5_INDUSTRY_CAPITAL_MARKETS` | 69 | Kapitalmärkte |
| `BMT5_INDUSTRY_CLOSE_END_FUND_DEBT` | 70 | Geschlossener Fonds - Anleihen |
| `BMT5_INDUSTRY_CLOSE_END_FUND_EQUITY` | 71 | Geschlossener Fonds - Aktien |
| `BMT5_INDUSTRY_CLOSE_END_FUND_FOREIGN` | 72 | Geschlossener Fonds - ausländisch |
| `BMT5_INDUSTRY_CREDIT_SERVICES` | 73 | Kreditdienstleistungen |
| `BMT5_INDUSTRY_FINANCIAL_CONGLOMERATE` | 74 | Finanzkonglomerat |
| `BMT5_INDUSTRY_FINANCIAL_DATA_EXCHANGE` | 75 | Finanzdaten und Börsen |
| `BMT5_INDUSTRY_INSURANCE_BROKERS` | 76 | Versicherungsmakler |
| `BMT5_INDUSTRY_INSURANCE_DIVERSIFIED` | 77 | Versicherung - diversifiziert |
| `BMT5_INDUSTRY_INSURANCE_LIFE` | 78 | Versicherung - Leben |
| `BMT5_INDUSTRY_INSURANCE_PROPERTY` | 79 | Versicherung - Sach- und Schadenversicherung |
| `BMT5_INDUSTRY_INSURANCE_REINSURANCE` | 80 | Versicherung - Rückversicherung |
| `BMT5_INDUSTRY_INSURANCE_SPECIALTY` | 81 | Versicherung - spezialisiert |
| `BMT5_INDUSTRY_MORTGAGE_FINANCE` | 82 | Hypothekenfinanzierung |
| `BMT5_INDUSTRY_SHELL_COMPANIES` | 83 | Mantelgesellschaften |
| `BMT5_INDUSTRY_BIOTECHNOLOGY` | 84 | Biotechnologie |
| `BMT5_INDUSTRY_DIAGNOSTICS_RESEARCH` | 85 | Diagnostik und Forschung |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS` | 86 | Arzneimittelhersteller - allgemein |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS_SPEC` | 87 | Arzneimittelhersteller - spezialisiert |
| `BMT5_INDUSTRY_HEALTHCARE_PLANS` | 88 | Krankenversicherungspläne |
| `BMT5_INDUSTRY_HEALTH_INFORMATION` | 89 | Informationsdienste im Gesundheitswesen |
| `BMT5_INDUSTRY_MEDICAL_FACILITIES` | 90 | Medizinische Einrichtungen |
| `BMT5_INDUSTRY_MEDICAL_DEVICES` | 91 | Medizingeräte |
| `BMT5_INDUSTRY_MEDICAL_DISTRIBUTION` | 92 | Medizinvertrieb |
| `BMT5_INDUSTRY_MEDICAL_INSTRUMENTS` | 93 | Medizinische Instrumente und Verbrauchsmaterialien |
| `BMT5_INDUSTRY_PHARM_RETAILERS` | 94 | Pharma-Einzelhändler |
| `BMT5_INDUSTRY_AEROSPACE_DEFENSE` | 95 | Luft- und Raumfahrt und Verteidigung |
| `BMT5_INDUSTRY_AIRLINES` | 96 | Fluggesellschaften |
| `BMT5_INDUSTRY_AIRPORTS_SERVICES` | 97 | Flughäfen und Flugdienste |
| `BMT5_INDUSTRY_BUILDING_PRODUCTS` | 98 | Bauprodukte und Ausrüstung |
| `BMT5_INDUSTRY_BUSINESS_EQUIPMENT` | 99 | Geschäftsausrüstung und Verbrauchsmaterialien |
| `BMT5_INDUSTRY_CONGLOMERATES` | 100 | Konglomerate |
| `BMT5_INDUSTRY_CONSULTING_SERVICES` | 101 | Beratungsdienstleistungen |
| `BMT5_INDUSTRY_ELECTRICAL_EQUIPMENT` | 102 | Elektroausrüstung und Komponenten |
| `BMT5_INDUSTRY_ENGINEERING_CONSTRUCTION` | 103 | Ingenieurwesen und Bau |
| `BMT5_INDUSTRY_FARM_HEAVY_MACHINERY` | 104 | Landwirtschafts- und Schwermaschinen |
| `BMT5_INDUSTRY_INDUSTRIAL_DISTRIBUTION` | 105 | Industrievertrieb |
| `BMT5_INDUSTRY_INFRASTRUCTURE_OPERATIONS` | 106 | Infrastrukturbetrieb |
| `BMT5_INDUSTRY_FREIGHT_LOGISTICS` | 107 | Fracht- und Logistikdienstleistungen |
| `BMT5_INDUSTRY_MARINE_SHIPPING` | 108 | Seetransport |
| `BMT5_INDUSTRY_METAL_FABRICATION` | 109 | Metallverarbeitung |
| `BMT5_INDUSTRY_POLLUTION_CONTROL` | 110 | Umweltschutz und Aufbereitung |
| `BMT5_INDUSTRY_RAILROADS` | 111 | Eisenbahnen |
| `BMT5_INDUSTRY_RENTAL_LEASING` | 112 | Vermietungs- und Leasingdienste |
| `BMT5_INDUSTRY_SECURITY_PROTECTION` | 113 | Sicherheits- und Schutzdienste |
| `BMT5_INDUSTRY_SPEALITY_BUSINESS_SERVICES` | 114 | Spezialisierte Geschäftsdienstleistungen |
| `BMT5_INDUSTRY_SPEALITY_MACHINERY` | 115 | Spezialisierte Industriemaschinen |
| `BMT5_INDUSTRY_STUFFING_EMPLOYMENT` | 116 | Personalvermittlungs- und Beschäftigungsdienste |
| `BMT5_INDUSTRY_TOOLS_ACCESSORIES` | 117 | Werkzeuge und Zubehör |
| `BMT5_INDUSTRY_TRUCKING` | 118 | Lkw-Transport |
| `BMT5_INDUSTRY_WASTE_MANAGEMENT` | 119 | Abfallwirtschaft |
| `BMT5_INDUSTRY_REAL_ESTATE_DEVELOPMENT` | 120 | Immobilien - Entwicklung |
| `BMT5_INDUSTRY_REAL_ESTATE_DIVERSIFIED` | 121 | Immobilien - diversifiziert |
| `BMT5_INDUSTRY_REAL_ESTATE_SERVICES` | 122 | Immobiliendienstleistungen |
| `BMT5_INDUSTRY_REIT_DIVERSIFIED` | 123 | REIT - diversifiziert |
| `BMT5_INDUSTRY_REIT_HEALTCARE` | 124 | REIT - Gesundheitseinrichtungen |
| `BMT5_INDUSTRY_REIT_HOTEL_MOTEL` | 125 | REIT - Hotels und Motels |
| `BMT5_INDUSTRY_REIT_INDUSTRIAL` | 126 | REIT - Industrie |
| `BMT5_INDUSTRY_REIT_MORTAGE` | 127 | REIT - Hypotheken |
| `BMT5_INDUSTRY_REIT_OFFICE` | 128 | REIT - Büro |
| `BMT5_INDUSTRY_REIT_RESIDENTAL` | 129 | REIT - Wohnen |
| `BMT5_INDUSTRY_REIT_RETAIL` | 130 | REIT - Einzelhandel |
| `BMT5_INDUSTRY_REIT_SPECIALITY` | 131 | REIT - spezialisiert |
| `BMT5_INDUSTRY_COMMUNICATION_EQUIPMENT` | 132 | Kommunikationsausrüstung |
| `BMT5_INDUSTRY_COMPUTER_HARDWARE` | 133 | Computer-Hardware |
| `BMT5_INDUSTRY_CONSUMER_ELECTRONICS` | 134 | Unterhaltungselektronik |
| `BMT5_INDUSTRY_ELECTRONIC_COMPONENTS` | 135 | Elektronische Komponenten |
| `BMT5_INDUSTRY_ELECTRONIC_DISTRIBUTION` | 136 | Vertrieb von Elektronik und Computern |
| `BMT5_INDUSTRY_IT_SERVICES` | 137 | IT-Dienstleistungen |
| `BMT5_INDUSTRY_SCIENTIFIC_INSTRUMENTS` | 138 | Wissenschaftliche und technische Instrumente |
| `BMT5_INDUSTRY_SEMICONDUCTOR_EQUIPMENT` | 139 | Halbleiterausrüstung und -materialien |
| `BMT5_INDUSTRY_SEMICONDUCTORS` | 140 | Halbleiter |
| `BMT5_INDUSTRY_SOFTWARE_APPLICATION` | 141 | Software - Anwendungen |
| `BMT5_INDUSTRY_SOFTWARE_INFRASTRUCTURE` | 142 | Software - Infrastruktur |
| `BMT5_INDUSTRY_SOLAR` | 143 | Solarenergie |
| `BMT5_INDUSTRY_UTILITIES_DIVERSIFIED` | 144 | Versorger - diversifiziert |
| `BMT5_INDUSTRY_UTILITIES_POWERPRODUCERS` | 145 | Versorger - unabhängige Energieerzeuger |
| `BMT5_INDUSTRY_UTILITIES_RENEWABLE` | 146 | Versorger - erneuerbare Energien |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_ELECTRIC` | 147 | Versorger - regulierte Stromversorgung |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_GAS` | 148 | Versorger - regulierte Gasversorgung |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_WATER` | 149 | Versorger - regulierte Wasserversorgung |
| `BMT5_INDUSTRY_UTILITIES_FIRST` | 150 | Versorger - erster (Bereichsmarkierung) |
| `BMT5_INDUSTRY_UTILITIES_LAST` | 151 | Versorger - letzter (Bereichsmarkierung) |

### `BMT5_ENUM_SYMBOL_OPTION_MODE` (für Feld `option_mode`)

**Python-Konstanten:**

| Konstante | Wert | Beschreibung |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_MODE_EUROPEAN` | 0 | Europäische Option - Ausübung nur bei Verfall |
| `BMT5_SYMBOL_OPTION_MODE_AMERICAN` | 1 | Amerikanische Option - Ausübung jederzeit |

### `BMT5_ENUM_SYMBOL_OPTION_RIGHT` (für Feld `option_right`)

**Python-Konstanten:**

| Konstante | Wert | Beschreibung |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_RIGHT_CALL` | 0 | Call-Option - Recht zu kaufen |
| `BMT5_SYMBOL_OPTION_RIGHT_PUT` | 1 | Put-Option - Recht zu verkaufen |

### `BMT5_ENUM_SYMBOL_ORDER_GTC_MODE` (für Feld `order_gtc_mode`)

**Python-Konstanten:**

| Konstante | Wert | Beschreibung |
|----------|-------|-------------|
| `BMT5_SYMBOL_ORDERS_GTC` | 0 | Good-Till-Cancelled-Orders erlaubt |
| `BMT5_SYMBOL_ORDERS_DAILY` | 1 | Nur Tages-Orders |
| `BMT5_SYMBOL_ORDERS_DAILY_EXCLUDING_STOPS` | 2 | Täglich, außer Stops |

### `BMT5_ENUM_ORDER_TYPE` (für Feld `order_mode`)

**Python-Konstanten:**

| Konstante | Wert | Beschreibung |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Market-Buy-Order |
| `BMT5_ORDER_TYPE_SELL` | 1 | Market-Sell-Order |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Buy-Limit-Pending-Order |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Sell-Limit-Pending-Order |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Buy-Stop-Pending-Order |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Sell-Stop-Pending-Order |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Buy-Stop-Limit-Pending-Order |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Sell-Stop-Limit-Pending-Order |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Close-By-Order |

### `BMT5_ENUM_SYMBOL_SECTOR` (für Feld `sector`)

**Python-Konstanten:**

| Konstante | Wert | Beschreibung |
|----------|-------|-------------|
| `BMT5_SECTOR_UNDEFINED` | 0 | Sektor nicht definiert |
| `BMT5_SECTOR_BASIC_MATERIALS` | 1 | Grundstoffe |
| `BMT5_SECTOR_COMMUNICATION_SERVICES` | 2 | Kommunikationsdienste |
| `BMT5_SECTOR_CONSUMER_CYCLICAL` | 3 | Zyklische Konsumgüter |
| `BMT5_SECTOR_CONSUMER_DEFENSIVE` | 4 | Defensive Konsumgüter |
| `BMT5_SECTOR_CURRENCY` | 5 | Währung |
| `BMT5_SECTOR_CURRENCY_CRYPTO` | 6 | Kryptowährung |
| `BMT5_SECTOR_ENERGY` | 7 | Energie |
| `BMT5_SECTOR_FINANCIAL` | 8 | Finanzen |
| `BMT5_SECTOR_HEALTHCARE` | 9 | Gesundheitswesen |
| `BMT5_SECTOR_INDUSTRIALS` | 10 | Industrie |
| `BMT5_SECTOR_REAL_ESTATE` | 11 | Immobilien |
| `BMT5_SECTOR_TECHNOLOGY` | 12 | Technologie |
| `BMT5_SECTOR_UTILITIES` | 13 | Versorger |

### `BMT5_ENUM_SYMBOL_SWAP_MODE` (für Feld `swap_mode`)

**Python-Konstanten:**

| Konstante | Wert | Beschreibung |
|----------|-------|-------------|
| `BMT5_SYMBOL_SWAP_MODE_DISABLED` | 0 | Keine Swaps |
| `BMT5_SYMBOL_SWAP_MODE_POINTS` | 1 | Swaps in Points |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_SYMBOL` | 2 | Swaps in der Basiswährung des Symbols |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_MARGIN` | 3 | Swaps in der Margin-Währung |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_DEPOSIT` | 4 | Swaps in der Einzahlungswährung |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_PROFIT` | 5 | Swaps in der Gewinnwährung |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_CURRENT` | 6 | Jährlicher Zins vom aktuellen Kurs |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_OPEN` | 7 | Jährlicher Zins vom Eröffnungskurs |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_CURRENT` | 8 | Wiedereröffnung zum aktuellen Kurs |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_BID` | 9 | Wiedereröffnung zum Bid-Kurs |

### `BMT5_ENUM_DAY_OF_WEEK` (für Feld `swap_rollover_3days`)

**Python-Konstanten:**

| Konstante | Wert | Beschreibung |
|----------|-------|-------------|
| `BMT5_SUNDAY` | 0 | Sonntag |
| `BMT5_MONDAY` | 1 | Montag |
| `BMT5_TUESDAY` | 2 | Dienstag |
| `BMT5_WEDNESDAY` | 3 | Mittwoch |
| `BMT5_THURSDAY` | 4 | Donnerstag |
| `BMT5_FRIDAY` | 5 | Freitag |
| `BMT5_SATURDAY` | 6 | Samstag |

### `BMT5_ENUM_SYMBOL_CALC_MODE` (für Feld `trade_calc_mode`)

**Python-Konstanten:**

| Konstante | Wert | Beschreibung |
|----------|-------|-------------|
| `BMT5_SYMBOL_CALC_MODE_FOREX` | 0 | Forex-Modus |
| `BMT5_SYMBOL_CALC_MODE_FOREX_NO_LEVERAGE` | 1 | Forex ohne Hebel |
| `BMT5_SYMBOL_CALC_MODE_FUTURES` | 2 | Futures |
| `BMT5_SYMBOL_CALC_MODE_CFD` | 3 | CFD |
| `BMT5_SYMBOL_CALC_MODE_CFDINDEX` | 4 | CFD auf Index |
| `BMT5_SYMBOL_CALC_MODE_CFDLEVERAGE` | 5 | CFD mit Hebel |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS` | 6 | Börsenaktien |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES` | 7 | Börsen-Futures |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES_FORTS` | 8 | FORTS-Futures |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS` | 9 | Börsenanleihen |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS_MOEX` | 10 | MOEX-Aktien |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS_MOEX` | 11 | MOEX-Anleihen |
| `BMT5_SYMBOL_CALC_MODE_SERV_COLLATERAL` | 12 | Sicherheitenhinterlegung |

### `BMT5_ENUM_SYMBOL_TRADE_EXECUTION` (für Feld `trade_exe_mode`)

**Python-Konstanten:**

| Konstante | Wert | Beschreibung |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_EXECUTION_REQUEST` | 0 | Ausführung auf Anfrage |
| `BMT5_SYMBOL_TRADE_EXECUTION_INSTANT` | 1 | Sofortige Ausführung |
| `BMT5_SYMBOL_TRADE_EXECUTION_MARKET` | 2 | Market-Ausführung |
| `BMT5_SYMBOL_TRADE_EXECUTION_EXCHANGE` | 3 | Börsen-Ausführung |

### `BMT5_ENUM_SYMBOL_TRADE_MODE` (für Feld `trade_mode`)

**Python-Konstanten:**

| Konstante | Wert | Beschreibung |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_MODE_DISABLED` | 0 | Handel deaktiviert |
| `BMT5_SYMBOL_TRADE_MODE_LONGONLY` | 1 | Nur Long-Positionen erlaubt |
| `BMT5_SYMBOL_TRADE_MODE_SHORTONLY` | 2 | Nur Short-Positionen erlaubt |
| `BMT5_SYMBOL_TRADE_MODE_CLOSEONLY` | 3 | Nur Schließen |
| `BMT5_SYMBOL_TRADE_MODE_FULL` | 4 | Voller Handelsmodus |

---

## 🧩 Hinweise & Tipps

* **Automatische Wiederverbindung:** Eingebauter Schutz gegen vorübergehende gRPC-Fehler mit automatischer Wiederverbindung über `execute_with_reconnect`.
* **Standard-Timeout:** Wenn `deadline` gleich `None` ist, wartet die Methode unbegrenzt (oder bis zum Server-Timeout).
* **EMPFOHLENE Methode:** Dies ist der effizienteste Weg, um Symboldaten abzurufen - ein Aufruf gibt 100+ Felder zurück.
* **Performance:** Alle Parameter in einem Aufruf abzurufen ist deutlich schneller als mehrere `symbol_info_*`-Aufrufe.
* **Aufbau der Anfrage:** Erstellen Sie ein `SymbolParamsManyRequest`-Objekt und setzen Sie die gewünschten Felder.
* **Abfrage eines einzelnen Symbols:** Setzen Sie `symbol_name` in der Anfrage, um Daten für ein bestimmtes Symbol zu erhalten.
* **Abfrage aller Symbole:** Lassen Sie `symbol_name` leer, um alle Symbole zu erhalten.
* **Paginierung:** Verwenden Sie `page_number` und `items_per_page` für große Symbollisten, um die Größe der Nutzlast zu steuern.
* **Sortierreihenfolge:** Verwenden Sie `sort_type`, um die Reihenfolge der Ergebnisse zu steuern (alphabetisch oder nach MQL-Index).
* **Zugriff auf Felder:** Greifen Sie direkt auf die Felder der `SymbolParameters`-Objekte zu (z. B. `info.bid`, `info.spread`).
* **Vollständige Daten:** Jedes `SymbolParameters` enthält 112 Felder, darunter Kurse, Volumina, Margin, Swaps, Session-Zeiten usw.
* **Nullwerte:** Einige Felder können null sein, wenn sie für den Symboltyp nicht zutreffen.

---

## 🔗 Anwendungsbeispiele

### 1) Alle Parameter für ein Symbol abrufen (EMPFOHLEN)

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Anfrage für ein einzelnes Symbol erstellen
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# Alle Parameter von EURUSD abrufen
data = await account.symbol_params_many(request)

if data.symbol_infos:
    info = data.symbol_infos[0]

    print(f"Symbol: {info.name}")
    print(f"Beschreibung: {info.sym_description}")
    print(f"BID: {info.bid}")
    print(f"ASK: {info.ask}")
    print(f"Spread: {info.spread} points")
    print(f"Nachkommastellen: {info.digits}")
    print(f"Kontraktgröße: {info.trade_contract_size}")
    print(f"Tick-Wert: {info.trade_tick_value}")
    print(f"Min. Volumen: {info.volume_min}")
    print(f"Max. Volumen: {info.volume_max}")
    print(f"Volumen-Schritt: {info.volume_step}")
    print(f"Swap Long: {info.swap_long}")
    print(f"Swap Short: {info.swap_short}")
```

### 2) Alle Symbole mit Paginierung abrufen

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Anfrage mit Paginierung erstellen
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = 0
request.items_per_page = 100
request.sort_type = account_helper_pb2.AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC

# Erste Seite abrufen
data = await account.symbol_params_many(request)

print(f"Symbole gesamt: {data.symbols_total}")
print(f"Abgerufen: {len(data.symbol_infos)} Symbole auf Seite {data.page_number}")
print(f"Einträge pro Seite: {data.items_per_page}")

# Erste 10 Symbole anzeigen
for info in data.symbol_infos[:10]:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

### 3) Alle Seiten durchlaufen

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def get_all_symbols(account):
    """Alle Symbole mithilfe der Paginierung abrufen"""

    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        # Anfrage für die aktuelle Seite erstellen
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        # Seite abrufen
        data = await account.symbol_params_many(request)

        # Symbole zur Liste hinzufügen
        all_symbols.extend(data.symbol_infos)

        print(f"Seite {page_number}: {len(data.symbol_infos)} Symbole abgerufen")

        # Prüfen, ob wir alle Symbole erhalten haben
        if len(all_symbols) >= data.symbols_total:
            break

        # Prüfen, ob diese Seite leer war
        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"Abgerufene Symbole gesamt: {len(all_symbols)}")
    return all_symbols

# Verwendung
symbols = await get_all_symbols(account)
```

### 4) Spreads über Symbole hinweg vergleichen

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Alle Symbole abrufen
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# Nach Spread sortieren (niedrigster zuerst)
sorted_symbols = sorted(data.symbol_infos, key=lambda x: x.spread)

print("Symbole mit den niedrigsten Spreads:")
print(f"{'Symbol':<10} {'Spread':<8} {'Bid':<10} {'Ask':<10}")
print("=" * 40)

for info in sorted_symbols[:20]:
    print(f"{info.name:<10} {info.spread:<8} {info.bid:<10.5f} {info.ask:<10.5f}")
```

### 5) Handelbare Symbole nach bestimmten Kriterien finden

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Alle Symbole abrufen
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# Nach Kriterien filtern
tradeable = []
for info in data.symbol_infos:
    # Prüfen, ob das Symbol die Handelskriterien erfüllt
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

print(f"{len(tradeable)} handelbare Symbole gefunden:")
for symbol in tradeable[:10]:
    print(f"{symbol['name']}: Spread={symbol['spread']}, "
          f"MinVol={symbol['min_volume']}, MaxVol={symbol['max_volume']}")
```

### 6) Symbol-Vergleichstabelle erstellen

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Bestimmte Symbole abrufen
symbols_to_compare = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

for symbol in symbols_to_compare:
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if data.symbol_infos:
        info = data.symbol_infos[0]

        print(f"\n{info.name} - {info.sym_description}")
        print(f"  Spread: {info.spread} points")
        print(f"  Tick-Wert: {info.trade_tick_value}")
        print(f"  Kontraktgröße: {info.trade_contract_size}")
        print(f"  Min./Max.-Volumen: {info.volume_min} / {info.volume_max}")
        print(f"  Swap Long/Short: {info.swap_long} / {info.swap_short}")
        print(f"  Initial-Margin: {info.margin_initial}")
```

### 7) Symbole mit Timeout abrufen

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone

# Anfrage erstellen
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# Deadline setzen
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
    print(f"Timeout oder Fehler: {e}")
```

### 8) Handelskosten aus den Symbol-Parametern berechnen

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def calculate_trading_costs(account, symbol: str, volume: float):
    """Spread-Kosten und Margin-Anforderung berechnen"""

    # Symbol-Parameter abrufen
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if not data.symbol_infos:
        print(f"Symbol {symbol} nicht gefunden")
        return

    info = data.symbol_infos[0]

    # Spread-Kosten berechnen
    spread_points = info.spread
    tick_value = info.trade_tick_value
    spread_cost = spread_points * tick_value * volume

    # Margin-Anforderung
    margin_initial = info.margin_initial

    print(f"\n{symbol} Handelskosten (Volumen: {volume}):")
    print(f"  Spread: {spread_points} points")
    print(f"  Spread-Kosten: ${spread_cost:.2f}")
    print(f"  Initial-Margin: ${margin_initial:.2f}")
    print(f"  Tick-Wert: ${tick_value:.2f}")
    print(f"  Kontraktgröße: {info.trade_contract_size}")
    print(f"  Währung: {info.currency_base}/{info.currency_profit}")

    return {
        'spread_cost': spread_cost,
        'margin': margin_initial,
        'tick_value': tick_value
    }

# Verwendung
costs = await calculate_trading_costs(account, "EURUSD", 1.0)
```

---

## 📚 Siehe auch

* [symbol_info_double](./symbol_info_double.md) - Eine einzelne double-Eigenschaft abrufen
* [symbol_info_integer](./symbol_info_integer.md) - Eine einzelne integer-Eigenschaft abrufen
* [symbol_info_string](./symbol_info_string.md) - Eine einzelne string-Eigenschaft abrufen
* [symbol_info_tick](./symbol_info_tick.md) - Aktuelle Tick-Daten abrufen
* [symbol_name](./symbol_name.md) - Symbolnamen anhand des Index abrufen

# Ottenere i parametri completi del simbolo

> **Richiesta:** recupera tutti i parametri del simbolo in una volta (CONSIGLIATO per ottenere più proprietà in modo efficiente).

**Informazioni sull'API:**

* **API di basso livello:** `MT5Account.symbol_params_many(...)` (definita in `package/MetaRpcMT5/mt5_account.py`)
* **Servizio gRPC:** `mt5_term_api.AccountHelper`
* **Definizione Proto:** `SymbolParamsMany` (definita in `mt5-term-api-account-helper.proto`)

### RPC

* **Servizio:** `mt5_term_api.AccountHelper`
* **Metodo:** `SymbolParamsMany(SymbolParamsManyRequest) -> SymbolParamsManyReply`
* **Client di basso livello (generato):** `AccountHelperStub.SymbolParamsMany(request, metadata, timeout)`

## 💬 Solo l'essenziale

* **Cos'è.** Ottiene un set completo di parametri del simbolo in una sola chiamata (oltre 100 campi: prezzi, spread, margini, swap, volumi).
* **Perché ti serve.** Il metodo più efficiente per ottenere più proprietà del simbolo - una sola chiamata invece di decine di chiamate `symbol_info_*`.
* **Quando usarlo.** Usalo per ottenere informazioni complete del simbolo. Usa `symbol_info_*` solo per singole proprietà specifiche.

---

## 🎯 Scopo

Usalo per recuperare i dati dei simboli in modo efficiente:

* Ottieni tutti i parametri del simbolo in un'unica chiamata efficiente
* Recupera i dati di un simbolo specifico o di tutti i simboli
* Crea tabelle comparative complete dei simboli
* Calcola i costi di trading e i margini in modo efficiente
* Filtra e ordina i simboli secondo vari criteri
* Pagina attraverso liste di simboli grandi
* Evita più chiamate RPC per lo stesso simbolo

---

## 📚 Tutorial

Per una spiegazione dettagliata riga per riga con esempi, consulta:
**-> [symbol_params_many - Come funziona](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## Firma del metodo

```python
async def symbol_params_many(
    self,
    request: account_helper_pb2.SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.SymbolParamsManyData
```

**Messaggio di richiesta:**

```protobuf
message SymbolParamsManyRequest {
  optional string symbol_name = 1;
  optional AH_SYMBOL_PARAMS_MANY_SORT_TYPE sort_type = 2;
  optional int32 page_number = 3;
  optional int32 items_per_page = 4;
}
```

**Messaggio di risposta:**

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

**Struttura SymbolParameters:**

Il messaggio `SymbolParameters` contiene **116 campi** raggruppati per categoria:

**1. Dati di prezzo (9 campi)**

- `bid`, `ask`, `last` - Prezzi correnti
- `bid_high`, `bid_low` - Intervallo di prezzo Bid
- `ask_high`, `ask_low` - Intervallo di prezzo Ask
- `last_high`, `last_low` - Intervallo dell'ultimo prezzo

**2. Dati di volume (10 campi)**

- `volume`, `volume_high`, `volume_low` - Volume in lots
- `volume_real`, `volume_high_real`, `volume_low_real` - Volume reale
- `volume_min`, `volume_max`, `volume_step`, `volume_limit` - Vincoli di volume

**3. Spread e precisione (4 campi)**

- `spread` - Spread corrente in points
- `spread_float` - Flag di spread variabile
- `digits` - Cifre decimali
- `point` - Valore del point

**4. Parametri di contratto e trading (10 campi)**

- `trade_contract_size` - Dimensione del contratto
- `trade_tick_size` - Tick size
- `trade_tick_value`, `trade_tick_value_profit`, `trade_tick_value_loss` - Valori di tick

- `trade_accrued_interest` - Interessi maturati
- `trade_face_value` - Valore nominale
- `trade_liquidity_rate` - Tasso di liquidità
- `trade_stops_level`, `trade_freeze_level` - Livelli di stop

**5. Requisiti di margine (4 campi)**

- `margin_initial`, `margin_maintenance` - Margini iniziale e di mantenimento
- `margin_hedged` - Margine hedged
- `margin_hedged_use_leg` - Usa la leg per il margine hedged

**6. Dati di swap (11 campi)**

- `swap_long`, `swap_short` - Swap long/short
- `swap_sunday`, `swap_monday`, `swap_tuesday`, `swap_wednesday`, `swap_thursday`, `swap_friday`, `swap_saturday` - Swap giornalieri
- `swap_mode` - Modalità di calcolo dello swap
- `swap_rollover_3days` - Giorno dello swap triplo

**7. Statistiche di sessione (14 campi)**

- `session_volume`, `session_turnover`, `session_interest` - Totali della sessione
- `session_buy_orders_volume`, `session_sell_orders_volume` - Volumi degli ordini
- `session_open`, `session_close`, `session_aw` - Prezzi della sessione
- `session_price_settlement` - Prezzo di regolamento
- `session_price_limit_min`, `session_price_limit_max` - Limiti di prezzo
- `session_deals` - Numero di operazioni
- `session_buy_orders`, `session_sell_orders` - Conteggi degli ordini

**8. Dati delle opzioni (3 campi)**

- `option_strike` - Prezzo strike
- `option_mode` - Modalità dell'opzione
- `option_right` - Diritto dell'opzione (call/put)

**9. Greche e pricing (8 campi)**

- `price_theoretical` - Prezzo teorico
- `price_delta`, `price_theta`, `price_gamma`, `price_vega`, `price_rho`, `price_omega` - Greche
- `price_sensitivity` - Sensibilità del prezzo

**10. Statistiche di mercato (2 campi)**

- `price_change` - Variazione del prezzo
- `price_volatility` - Volatilità

**11. Marche temporali (8 campi)**

- `time`, `time_msc` - Orario dell'ultimo aggiornamento (fuso orario del server del broker)
- `start_time` - Orario di inizio del trading
- `expiration_time` - Orario di scadenza
- `time_utc`, `time_msc_utc` - Orario dell'ultimo aggiornamento in UTC
- `start_time_utc`, `expiration_time_utc` - Orario di inizio del trading / scadenza in UTC

**12. Modalità di trading (9 campi)**

- `trade_calc_mode` - Modalità di calcolo
- `trade_mode` - Modalità di trading
- `trade_exe_mode` - Modalità di esecuzione
- `expiration_mode` - Modalità di scadenza degli ordini
- `filling_mode` - Modalità di filling degli ordini
- `order_mode` - Modalità degli ordini
- `order_gtc_mode` - Modalità GTC
- `chart_mode` - Modalità del grafico
- `ticks_book_depth` - Profondità del book

**13. Identificatori e descrizione (11 campi)**

- `name` - Nome del simbolo
- `sym_description` - Descrizione del simbolo (nota: il nome del campo è `sym_description`, non `description`)
- `path` - Path del simbolo
- `currency_base`, `currency_profit`, `currency_margin` - Valute
- `isin` - Codice ISIN
- `basis` - Basis
- `category` - Categoria
- `page` - Pagina
- `formula` - Formula

**14. Classificazione (6 campi)**

- `sector`, `sector_name` - Settore
- `industry`, `industry_name` - Industria
- `country` - Paese
- `bank` - Banca

**15. Visualizzazione e stato (6 campi)**

- `exist` - Il simbolo esiste
- `select` - Simbolo selezionato
- `visible` - Simbolo visibile
- `subscription_delay` - Ritardo della sottoscrizione
- `background_color` - Colore di sfondo
- `custom` - Dati personalizzati

**16. Borsa (1 campo)**

- `exchange` - Nome della borsa

**Totale: 116 campi** che forniscono informazioni complete sul simbolo in un'unica chiamata efficiente.

---

## 🔽 Input

| Parametro     | Tipo                                              | Descrizione                                                     |
| ------------- | ------------------------------------------------- | --------------------------------------------------------------- |
| `request`     | `SymbolParamsManyRequest` (obbligatorio)          | Oggetto richiesta con parametri di filtro/paginazione           |
| `deadline`    | `datetime` (opzionale)                            | Scadenza per la chiamata gRPC (datetime UTC)                    |
| `cancellation_event` | `asyncio.Event` (opzionale)                | Evento per annullare l'operazione                               |

### Campi della richiesta:

| Campo           | Tipo                                | Descrizione                                      |
| --------------- | ----------------------------------- | ------------------------------------------------ |
| `symbol_name`   | `string` (opzionale)                | Filtra per nome del simbolo (omettere o vuoto = tutti i simboli) |
| `sort_type`     | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (opzionale) | Ordine di ordinamento dei risultati          |
| `page_number`   | `int32` (opzionale)                 | Numero di pagina per la paginazione (base 0, predefinito 0)  |
| `items_per_page`| `int32` (opzionale)                 | Elementi per pagina (0 o omettere = tutti gli elementi)      |

---

## ⬆️ Output

| Campo          | Tipo                        | Tipo Python              | Descrizione                              |
| -------------- | --------------------------- | ------------------------ | ---------------------------------------- |
| `symbol_infos` | `repeated SymbolParameters` | `list[SymbolParameters]` | Lista di oggetti con i parametri dei simboli |
| `symbols_total`| `int32`                     | `int`                    | Numero totale di simboli                 |
| `page_number`  | `int32` (opzionale)         | `int`                    | Numero della pagina corrente             |
| `items_per_page`| `int32` (opzionale)        | `int`                    | Elementi per pagina                      |

**Valore restituito:** Il metodo restituisce un oggetto `SymbolParamsManyData` con la lista dei parametri dei simboli e le informazioni di paginazione.

---

## 🧱 Enum correlati (da proto)

> **Nota:** tutti gli enum sono accessibili dal modulo `mt5_term_api_account_helper_pb2`. Questo metodo usa **14 enum** con **231 costanti totali**.

### `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (parametro della richiesta)

| Costante | Valore | Descrizione |
|----------|-------|-------------|
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC` | 0 | Nome del simbolo in ordine ascendente (A-Z) |
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_DESC` | 1 | Nome del simbolo in ordine discendente (Z-A) |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_ASC` | 2 | Indice MQL in ordine ascendente |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_DESC` | 3 | Indice MQL in ordine discendente |

### `BMT5_ENUM_SYMBOL_CHART_MODE` (per il campo `chart_mode`)

| Costante | Valore | Descrizione |
|----------|-------|-------------|
| `BMT5_SYMBOL_CHART_MODE_BID` | 0 | Barre basate sui prezzi Bid |
| `BMT5_SYMBOL_CHART_MODE_LAST` | 1 | Barre basate sui prezzi Last |

### `BMT5_ENUM_ORDER_TYPE_FILLING` (per il campo `filling_mode`)

| Costante | Valore | Descrizione |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill - esegui completamente o annulla |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel - esegui il volume disponibile |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Modalità di esecuzione Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel - piazza l'ordine nel book |

### `BMT5_ENUM_SYMBOL_INDUSTRY` (per il campo `industry`)

| Costante | Valore | Descrizione |
|----------|-------|-------------|
| `BMT5_INDUSTRY_UNDEFINED` | 0 | Non definito |
| `BMT5_INDUSTRY_AGRICULTURAL_INPUTS` | 1 | Input agricoli |
| `BMT5_INDUSTRY_ALUMINIUM` | 2 | Alluminio |
| `BMT5_INDUSTRY_BUILDING_MATERIALS` | 3 | Materiali da costruzione |
| `BMT5_INDUSTRY_CHEMICALS` | 4 | Prodotti chimici |
| `BMT5_INDUSTRY_COKING_COAL` | 5 | Carbone da coke |
| `BMT5_INDUSTRY_COPPER` | 6 | Rame |
| `BMT5_INDUSTRY_GOLD` | 7 | Oro |
| `BMT5_INDUSTRY_LUMBER_WOOD` | 8 | Legname e legno |
| `BMT5_INDUSTRY_INDUSTRIAL_METALS` | 9 | Metalli industriali |
| `BMT5_INDUSTRY_PRECIOUS_METALS` | 10 | Metalli preziosi |
| `BMT5_INDUSTRY_PAPER` | 11 | Carta |
| `BMT5_INDUSTRY_SILVER` | 12 | Argento |
| `BMT5_INDUSTRY_SPECIALTY_CHEMICALS` | 13 | Prodotti chimici speciali |
| `BMT5_INDUSTRY_STEEL` | 14 | Acciaio |
| `BMT5_INDUSTRY_ADVERTISING` | 15 | Pubblicità |
| `BMT5_INDUSTRY_BROADCASTING` | 16 | Radiotelevisione |
| `BMT5_INDUSTRY_GAMING_MULTIMEDIA` | 17 | Gaming e multimedia |
| `BMT5_INDUSTRY_ENTERTAINMENT` | 18 | Intrattenimento |
| `BMT5_INDUSTRY_INTERNET_CONTENT` | 19 | Contenuti Internet |
| `BMT5_INDUSTRY_PUBLISHING` | 20 | Editoria |
| `BMT5_INDUSTRY_TELECOM` | 21 | Telecomunicazioni |
| `BMT5_INDUSTRY_APPAREL_MANUFACTURING` | 22 | Produzione di abbigliamento |
| `BMT5_INDUSTRY_APPAREL_RETAIL` | 23 | Vendita al dettaglio di abbigliamento |
| `BMT5_INDUSTRY_AUTO_MANUFACTURERS` | 24 | Produttori di automobili |
| `BMT5_INDUSTRY_AUTO_PARTS` | 25 | Componenti per automobili |
| `BMT5_INDUSTRY_AUTO_DEALERSHIP` | 26 | Concessionarie di automobili |
| `BMT5_INDUSTRY_DEPARTMENT_STORES` | 27 | Grandi magazzini |
| `BMT5_INDUSTRY_FOOTWEAR_ACCESSORIES` | 28 | Calzature e accessori |
| `BMT5_INDUSTRY_FURNISHINGS` | 29 | Arredamento |
| `BMT5_INDUSTRY_GAMBLING` | 30 | Gioco d'azzardo |
| `BMT5_INDUSTRY_HOME_IMPROV_RETAIL` | 31 | Vendita al dettaglio per il miglioramento della casa |
| `BMT5_INDUSTRY_INTERNET_RETAIL` | 32 | Vendita al dettaglio su Internet |
| `BMT5_INDUSTRY_LEISURE` | 33 | Tempo libero |
| `BMT5_INDUSTRY_LODGING` | 34 | Alloggi |
| `BMT5_INDUSTRY_LUXURY_GOODS` | 35 | Beni di lusso |
| `BMT5_INDUSTRY_PACKAGING_CONTAINERS` | 36 | Imballaggi e contenitori |
| `BMT5_INDUSTRY_PERSONAL_SERVICES` | 37 | Servizi alla persona |
| `BMT5_INDUSTRY_RECREATIONAL_VEHICLES` | 38 | Veicoli ricreativi |
| `BMT5_INDUSTRY_RESIDENT_CONSTRUCTION` | 39 | Edilizia residenziale |
| `BMT5_INDUSTRY_RESORTS_CASINOS` | 40 | Resort e casinò |
| `BMT5_INDUSTRY_RESTAURANTS` | 41 | Ristoranti |
| `BMT5_INDUSTRY_SPECIALTY_RETAIL` | 42 | Vendita al dettaglio specializzata |
| `BMT5_INDUSTRY_TEXTILE_MANUFACTURING` | 43 | Produzione tessile |
| `BMT5_INDUSTRY_TRAVEL_SERVICES` | 44 | Servizi di viaggio |
| `BMT5_INDUSTRY_BEVERAGES_BREWERS` | 45 | Bevande - Birrifici |
| `BMT5_INDUSTRY_BEVERAGES_NON_ALCO` | 46 | Bevande - Analcoliche |
| `BMT5_INDUSTRY_BEVERAGES_WINERIES` | 47 | Bevande - Cantine |
| `BMT5_INDUSTRY_CONFECTIONERS` | 48 | Dolciumi |
| `BMT5_INDUSTRY_DISCOUNT_STORES` | 49 | Negozi discount |
| `BMT5_INDUSTRY_EDUCATION_TRAINIG` | 50 | Istruzione e formazione |
| `BMT5_INDUSTRY_FARM_PRODUCTS` | 51 | Prodotti agricoli |
| `BMT5_INDUSTRY_FOOD_DISTRIBUTION` | 52 | Distribuzione alimentare |
| `BMT5_INDUSTRY_GROCERY_STORES` | 53 | Negozi di alimentari |
| `BMT5_INDUSTRY_HOUSEHOLD_PRODUCTS` | 54 | Prodotti per la casa |
| `BMT5_INDUSTRY_PACKAGED_FOODS` | 55 | Alimenti confezionati |
| `BMT5_INDUSTRY_TOBACCO` | 56 | Tabacco |
| `BMT5_INDUSTRY_OIL_GAS_DRILLING` | 57 | Perforazione di petrolio e gas |
| `BMT5_INDUSTRY_OIL_GAS_EP` | 58 | Esplorazione e produzione di petrolio e gas |
| `BMT5_INDUSTRY_OIL_GAS_EQUIPMENT` | 59 | Attrezzature per petrolio e gas |
| `BMT5_INDUSTRY_OIL_GAS_INTEGRATED` | 60 | Petrolio e gas integrati |
| `BMT5_INDUSTRY_OIL_GAS_MIDSTREAM` | 61 | Petrolio e gas midstream |
| `BMT5_INDUSTRY_OIL_GAS_REFINING` | 62 | Raffinazione di petrolio e gas |
| `BMT5_INDUSTRY_THERMAL_COAL` | 63 | Carbone termico |
| `BMT5_INDUSTRY_URANIUM` | 64 | Uranio |
| `BMT5_INDUSTRY_EXCHANGE_TRADED_FUND` | 65 | Fondo quotato in borsa (ETF) |
| `BMT5_INDUSTRY_ASSETS_MANAGEMENT` | 66 | Gestione patrimoniale |
| `BMT5_INDUSTRY_BANKS_DIVERSIFIED` | 67 | Banche - Diversificate |
| `BMT5_INDUSTRY_BANKS_REGIONAL` | 68 | Banche - Regionali |
| `BMT5_INDUSTRY_CAPITAL_MARKETS` | 69 | Mercati dei capitali |
| `BMT5_INDUSTRY_CLOSE_END_FUND_DEBT` | 70 | Fondo chiuso - Debito |
| `BMT5_INDUSTRY_CLOSE_END_FUND_EQUITY` | 71 | Fondo chiuso - Azionario |
| `BMT5_INDUSTRY_CLOSE_END_FUND_FOREIGN` | 72 | Fondo chiuso - Estero |
| `BMT5_INDUSTRY_CREDIT_SERVICES` | 73 | Servizi di credito |
| `BMT5_INDUSTRY_FINANCIAL_CONGLOMERATE` | 74 | Conglomerato finanziario |
| `BMT5_INDUSTRY_FINANCIAL_DATA_EXCHANGE` | 75 | Dati finanziari e borse |
| `BMT5_INDUSTRY_INSURANCE_BROKERS` | 76 | Intermediari assicurativi |
| `BMT5_INDUSTRY_INSURANCE_DIVERSIFIED` | 77 | Assicurazioni - Diversificate |
| `BMT5_INDUSTRY_INSURANCE_LIFE` | 78 | Assicurazioni - Vita |
| `BMT5_INDUSTRY_INSURANCE_PROPERTY` | 79 | Assicurazioni - Danni |
| `BMT5_INDUSTRY_INSURANCE_REINSURANCE` | 80 | Assicurazioni - Riassicurazione |
| `BMT5_INDUSTRY_INSURANCE_SPECIALTY` | 81 | Assicurazioni - Specializzate |
| `BMT5_INDUSTRY_MORTGAGE_FINANCE` | 82 | Finanziamenti ipotecari |
| `BMT5_INDUSTRY_SHELL_COMPANIES` | 83 | Società veicolo |
| `BMT5_INDUSTRY_BIOTECHNOLOGY` | 84 | Biotecnologie |
| `BMT5_INDUSTRY_DIAGNOSTICS_RESEARCH` | 85 | Diagnostica e ricerca |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS` | 86 | Produttori farmaceutici - Generale |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS_SPEC` | 87 | Produttori farmaceutici - Specializzati |
| `BMT5_INDUSTRY_HEALTHCARE_PLANS` | 88 | Piani sanitari |
| `BMT5_INDUSTRY_HEALTH_INFORMATION` | 89 | Servizi di informazione sanitaria |
| `BMT5_INDUSTRY_MEDICAL_FACILITIES` | 90 | Strutture di assistenza medica |
| `BMT5_INDUSTRY_MEDICAL_DEVICES` | 91 | Dispositivi medici |
| `BMT5_INDUSTRY_MEDICAL_DISTRIBUTION` | 92 | Distribuzione medica |
| `BMT5_INDUSTRY_MEDICAL_INSTRUMENTS` | 93 | Strumenti e forniture mediche |
| `BMT5_INDUSTRY_PHARM_RETAILERS` | 94 | Rivenditori farmaceutici |
| `BMT5_INDUSTRY_AEROSPACE_DEFENSE` | 95 | Aerospaziale e difesa |
| `BMT5_INDUSTRY_AIRLINES` | 96 | Compagnie aeree |
| `BMT5_INDUSTRY_AIRPORTS_SERVICES` | 97 | Aeroporti e servizi aerei |
| `BMT5_INDUSTRY_BUILDING_PRODUCTS` | 98 | Prodotti e attrezzature per l'edilizia |
| `BMT5_INDUSTRY_BUSINESS_EQUIPMENT` | 99 | Attrezzature e forniture per ufficio |
| `BMT5_INDUSTRY_CONGLOMERATES` | 100 | Conglomerati |
| `BMT5_INDUSTRY_CONSULTING_SERVICES` | 101 | Servizi di consulenza |
| `BMT5_INDUSTRY_ELECTRICAL_EQUIPMENT` | 102 | Attrezzature e componenti elettrici |
| `BMT5_INDUSTRY_ENGINEERING_CONSTRUCTION` | 103 | Ingegneria e costruzioni |
| `BMT5_INDUSTRY_FARM_HEAVY_MACHINERY` | 104 | Macchinari agricoli e pesanti |
| `BMT5_INDUSTRY_INDUSTRIAL_DISTRIBUTION` | 105 | Distribuzione industriale |
| `BMT5_INDUSTRY_INFRASTRUCTURE_OPERATIONS` | 106 | Gestione di infrastrutture |
| `BMT5_INDUSTRY_FREIGHT_LOGISTICS` | 107 | Servizi di trasporto merci e logistica |
| `BMT5_INDUSTRY_MARINE_SHIPPING` | 108 | Trasporto marittimo |
| `BMT5_INDUSTRY_METAL_FABRICATION` | 109 | Lavorazione dei metalli |
| `BMT5_INDUSTRY_POLLUTION_CONTROL` | 110 | Controllo dell'inquinamento e trattamento |
| `BMT5_INDUSTRY_RAILROADS` | 111 | Ferrovie |
| `BMT5_INDUSTRY_RENTAL_LEASING` | 112 | Servizi di noleggio e leasing |
| `BMT5_INDUSTRY_SECURITY_PROTECTION` | 113 | Servizi di sicurezza e protezione |
| `BMT5_INDUSTRY_SPEALITY_BUSINESS_SERVICES` | 114 | Servizi aziendali specializzati |
| `BMT5_INDUSTRY_SPEALITY_MACHINERY` | 115 | Macchinari industriali specializzati |
| `BMT5_INDUSTRY_STUFFING_EMPLOYMENT` | 116 | Servizi di selezione e collocamento |
| `BMT5_INDUSTRY_TOOLS_ACCESSORIES` | 117 | Utensili e accessori |
| `BMT5_INDUSTRY_TRUCKING` | 118 | Autotrasporto |
| `BMT5_INDUSTRY_WASTE_MANAGEMENT` | 119 | Gestione dei rifiuti |
| `BMT5_INDUSTRY_REAL_ESTATE_DEVELOPMENT` | 120 | Immobiliare - Sviluppo |
| `BMT5_INDUSTRY_REAL_ESTATE_DIVERSIFIED` | 121 | Immobiliare - Diversificato |
| `BMT5_INDUSTRY_REAL_ESTATE_SERVICES` | 122 | Servizi immobiliari |
| `BMT5_INDUSTRY_REIT_DIVERSIFIED` | 123 | REIT - Diversificato |
| `BMT5_INDUSTRY_REIT_HEALTCARE` | 124 | REIT - Strutture sanitarie |
| `BMT5_INDUSTRY_REIT_HOTEL_MOTEL` | 125 | REIT - Hotel e motel |
| `BMT5_INDUSTRY_REIT_INDUSTRIAL` | 126 | REIT - Industriale |
| `BMT5_INDUSTRY_REIT_MORTAGE` | 127 | REIT - Ipotecario |
| `BMT5_INDUSTRY_REIT_OFFICE` | 128 | REIT - Uffici |
| `BMT5_INDUSTRY_REIT_RESIDENTAL` | 129 | REIT - Residenziale |
| `BMT5_INDUSTRY_REIT_RETAIL` | 130 | REIT - Vendita al dettaglio |
| `BMT5_INDUSTRY_REIT_SPECIALITY` | 131 | REIT - Specializzato |
| `BMT5_INDUSTRY_COMMUNICATION_EQUIPMENT` | 132 | Attrezzature per le comunicazioni |
| `BMT5_INDUSTRY_COMPUTER_HARDWARE` | 133 | Hardware informatico |
| `BMT5_INDUSTRY_CONSUMER_ELECTRONICS` | 134 | Elettronica di consumo |
| `BMT5_INDUSTRY_ELECTRONIC_COMPONENTS` | 135 | Componenti elettronici |
| `BMT5_INDUSTRY_ELECTRONIC_DISTRIBUTION` | 136 | Distribuzione di elettronica e computer |
| `BMT5_INDUSTRY_IT_SERVICES` | 137 | Servizi di tecnologia dell'informazione |
| `BMT5_INDUSTRY_SCIENTIFIC_INSTRUMENTS` | 138 | Strumenti scientifici e tecnici |
| `BMT5_INDUSTRY_SEMICONDUCTOR_EQUIPMENT` | 139 | Attrezzature e materiali per semiconduttori |
| `BMT5_INDUSTRY_SEMICONDUCTORS` | 140 | Semiconduttori |
| `BMT5_INDUSTRY_SOFTWARE_APPLICATION` | 141 | Software - Applicazioni |
| `BMT5_INDUSTRY_SOFTWARE_INFRASTRUCTURE` | 142 | Software - Infrastruttura |
| `BMT5_INDUSTRY_SOLAR` | 143 | Energia solare |
| `BMT5_INDUSTRY_UTILITIES_DIVERSIFIED` | 144 | Servizi pubblici - Diversificati |
| `BMT5_INDUSTRY_UTILITIES_POWERPRODUCERS` | 145 | Servizi pubblici - Produttori indipendenti di energia |
| `BMT5_INDUSTRY_UTILITIES_RENEWABLE` | 146 | Servizi pubblici - Rinnovabili |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_ELECTRIC` | 147 | Servizi pubblici - Elettricità regolamentata |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_GAS` | 148 | Servizi pubblici - Gas regolamentato |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_WATER` | 149 | Servizi pubblici - Acqua regolamentata |
| `BMT5_INDUSTRY_UTILITIES_FIRST` | 150 | Primo valore servizi pubblici (marcatore di intervallo) |
| `BMT5_INDUSTRY_UTILITIES_LAST` | 151 | Ultimo valore servizi pubblici (marcatore di intervallo) |

### `BMT5_ENUM_SYMBOL_OPTION_MODE` (per il campo `option_mode`)

**Costanti Python:**

| Costante | Valore | Descrizione |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_MODE_EUROPEAN` | 0 | Opzione europea - esercitabile solo alla scadenza |
| `BMT5_SYMBOL_OPTION_MODE_AMERICAN` | 1 | Opzione americana - esercitabile in qualsiasi momento |

### `BMT5_ENUM_SYMBOL_OPTION_RIGHT` (per il campo `option_right`)

**Costanti Python:**

| Costante | Valore | Descrizione |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_RIGHT_CALL` | 0 | Opzione Call - diritto di acquistare |
| `BMT5_SYMBOL_OPTION_RIGHT_PUT` | 1 | Opzione Put - diritto di vendere |

### `BMT5_ENUM_SYMBOL_ORDER_GTC_MODE` (per il campo `order_gtc_mode`)

**Costanti Python:**

| Costante | Valore | Descrizione |
|----------|-------|-------------|
| `BMT5_SYMBOL_ORDERS_GTC` | 0 | Ordini Good Till Cancelled consentiti |
| `BMT5_SYMBOL_ORDERS_DAILY` | 1 | Solo ordini giornalieri |
| `BMT5_SYMBOL_ORDERS_DAILY_EXCLUDING_STOPS` | 2 | Giornalieri esclusi gli stop |

### `BMT5_ENUM_ORDER_TYPE` (per il campo `order_mode`)

**Costanti Python:**

| Costante | Valore | Descrizione |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Ordine Buy a mercato |
| `BMT5_ORDER_TYPE_SELL` | 1 | Ordine Sell a mercato |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Ordine pendente Buy Limit |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Ordine pendente Sell Limit |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Ordine pendente Buy Stop |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Ordine pendente Sell Stop |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Ordine pendente Buy Stop Limit |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Ordine pendente Sell Stop Limit |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Ordine Close By |

### `BMT5_ENUM_SYMBOL_SECTOR` (per il campo `sector`)

**Costanti Python:**

| Costante | Valore | Descrizione |
|----------|-------|-------------|
| `BMT5_SECTOR_UNDEFINED` | 0 | Settore non definito |
| `BMT5_SECTOR_BASIC_MATERIALS` | 1 | Materiali di base |
| `BMT5_SECTOR_COMMUNICATION_SERVICES` | 2 | Servizi di comunicazione |
| `BMT5_SECTOR_CONSUMER_CYCLICAL` | 3 | Consumi ciclici |
| `BMT5_SECTOR_CONSUMER_DEFENSIVE` | 4 | Consumi difensivi |
| `BMT5_SECTOR_CURRENCY` | 5 | Valute |
| `BMT5_SECTOR_CURRENCY_CRYPTO` | 6 | Criptovalute |
| `BMT5_SECTOR_ENERGY` | 7 | Energia |
| `BMT5_SECTOR_FINANCIAL` | 8 | Finanziario |
| `BMT5_SECTOR_HEALTHCARE` | 9 | Sanità |
| `BMT5_SECTOR_INDUSTRIALS` | 10 | Industria |
| `BMT5_SECTOR_REAL_ESTATE` | 11 | Immobiliare |
| `BMT5_SECTOR_TECHNOLOGY` | 12 | Tecnologia |
| `BMT5_SECTOR_UTILITIES` | 13 | Servizi pubblici |

### `BMT5_ENUM_SYMBOL_SWAP_MODE` (per il campo `swap_mode`)

**Costanti Python:**

| Costante | Valore | Descrizione |
|----------|-------|-------------|
| `BMT5_SYMBOL_SWAP_MODE_DISABLED` | 0 | Nessuno swap |
| `BMT5_SYMBOL_SWAP_MODE_POINTS` | 1 | Swap in points |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_SYMBOL` | 2 | Swap nella valuta base del simbolo |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_MARGIN` | 3 | Swap nella valuta di margine |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_DEPOSIT` | 4 | Swap nella valuta di deposito |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_PROFIT` | 5 | Swap nella valuta di profitto |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_CURRENT` | 6 | Interesse annuo dal prezzo corrente |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_OPEN` | 7 | Interesse annuo dal prezzo di apertura |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_CURRENT` | 8 | Riapertura al prezzo corrente |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_BID` | 9 | Riapertura al prezzo Bid |

### `BMT5_ENUM_DAY_OF_WEEK` (per il campo `swap_rollover_3days`)

**Costanti Python:**

| Costante | Valore | Descrizione |
|----------|-------|-------------|
| `BMT5_SUNDAY` | 0 | Domenica |
| `BMT5_MONDAY` | 1 | Lunedì |
| `BMT5_TUESDAY` | 2 | Martedì |
| `BMT5_WEDNESDAY` | 3 | Mercoledì |
| `BMT5_THURSDAY` | 4 | Giovedì |
| `BMT5_FRIDAY` | 5 | Venerdì |
| `BMT5_SATURDAY` | 6 | Sabato |

### `BMT5_ENUM_SYMBOL_CALC_MODE` (per il campo `trade_calc_mode`)

**Costanti Python:**

| Costante | Valore | Descrizione |
|----------|-------|-------------|
| `BMT5_SYMBOL_CALC_MODE_FOREX` | 0 | Modalità Forex |
| `BMT5_SYMBOL_CALC_MODE_FOREX_NO_LEVERAGE` | 1 | Forex senza leva |
| `BMT5_SYMBOL_CALC_MODE_FUTURES` | 2 | Futures |
| `BMT5_SYMBOL_CALC_MODE_CFD` | 3 | CFD |
| `BMT5_SYMBOL_CALC_MODE_CFDINDEX` | 4 | Indice CFD |
| `BMT5_SYMBOL_CALC_MODE_CFDLEVERAGE` | 5 | CFD con leva |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS` | 6 | Azioni di borsa |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES` | 7 | Futures di borsa |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES_FORTS` | 8 | Futures FORTS |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS` | 9 | Obbligazioni di borsa |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS_MOEX` | 10 | Azioni MOEX |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS_MOEX` | 11 | Obbligazioni MOEX |
| `BMT5_SYMBOL_CALC_MODE_SERV_COLLATERAL` | 12 | Garanzia di servizio |

### `BMT5_ENUM_SYMBOL_TRADE_EXECUTION` (per il campo `trade_exe_mode`)

**Costanti Python:**

| Costante | Valore | Descrizione |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_EXECUTION_REQUEST` | 0 | Esecuzione su richiesta |
| `BMT5_SYMBOL_TRADE_EXECUTION_INSTANT` | 1 | Esecuzione istantanea |
| `BMT5_SYMBOL_TRADE_EXECUTION_MARKET` | 2 | Esecuzione a mercato |
| `BMT5_SYMBOL_TRADE_EXECUTION_EXCHANGE` | 3 | Esecuzione in borsa |

### `BMT5_ENUM_SYMBOL_TRADE_MODE` (per il campo `trade_mode`)

**Costanti Python:**

| Costante | Valore | Descrizione |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_MODE_DISABLED` | 0 | Trading disabilitato |
| `BMT5_SYMBOL_TRADE_MODE_LONGONLY` | 1 | Consentite solo posizioni long |
| `BMT5_SYMBOL_TRADE_MODE_SHORTONLY` | 2 | Consentite solo posizioni short |
| `BMT5_SYMBOL_TRADE_MODE_CLOSEONLY` | 3 | Solo chiusura |
| `BMT5_SYMBOL_TRADE_MODE_FULL` | 4 | Modalità di trading completa |

---

## 🧩 Note e consigli

* **Riconnessione automatica:** Protezione integrata contro gli errori gRPC transitori con riconnessione automatica tramite `execute_with_reconnect`.
* **Timeout predefinito:** Se `deadline` è `None`, il metodo attenderà indefinitamente (o fino al timeout del server).
* **Metodo CONSIGLIATO:** È il modo più efficiente per ottenere i dati del simbolo - una sola chiamata restituisce oltre 100 campi.
* **Prestazioni:** Ottenere tutti i parametri in una sola chiamata è notevolmente più veloce di più chiamate `symbol_info_*`.
* **Costruzione della richiesta:** Crea un oggetto `SymbolParamsManyRequest` e imposta i campi desiderati.
* **Interrogazione di un singolo simbolo:** Imposta `symbol_name` nella richiesta per ottenere i dati di un simbolo specifico.
* **Interrogazione di tutti i simboli:** Lascia `symbol_name` vuoto per ottenere tutti i simboli.
* **Paginazione:** Usa `page_number` e `items_per_page` per liste di simboli grandi per controllare la dimensione del payload.
* **Ordine di ordinamento:** Usa `sort_type` per controllare l'ordine dei risultati (alfabetico o per indice MQL).
* **Accesso ai campi:** Accedi ai campi direttamente dagli oggetti `SymbolParameters` (ad es. `info.bid`, `info.spread`).
* **Dati completi:** Ogni `SymbolParameters` contiene 112 campi inclusi prezzi, volumi, margini, swap, orari di sessione, ecc.
* **Valori zero:** Alcuni campi possono essere zero se non applicabili al tipo di simbolo.

---

## 🔗 Esempi di utilizzo

### 1) Ottenere tutti i parametri di un simbolo (CONSIGLIATO)

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Crea la richiesta per un singolo simbolo
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# Ottieni tutti i parametri di EURUSD
data = await account.symbol_params_many(request)

if data.symbol_infos:
    info = data.symbol_infos[0]

    print(f"Simbolo: {info.name}")
    print(f"Descrizione: {info.sym_description}")
    print(f"BID: {info.bid}")
    print(f"ASK: {info.ask}")
    print(f"Spread: {info.spread} points")
    print(f"Cifre: {info.digits}")
    print(f"Dimensione del contratto: {info.trade_contract_size}")
    print(f"Valore del tick: {info.trade_tick_value}")
    print(f"Volume minimo: {info.volume_min}")
    print(f"Volume massimo: {info.volume_max}")
    print(f"Step del volume: {info.volume_step}")
    print(f"Swap Long: {info.swap_long}")
    print(f"Swap Short: {info.swap_short}")
```

### 2) Ottenere tutti i simboli con paginazione

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Crea la richiesta con paginazione
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = 0
request.items_per_page = 100
request.sort_type = account_helper_pb2.AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC

# Ottieni la prima pagina
data = await account.symbol_params_many(request)

print(f"Simboli totali: {data.symbols_total}")
print(f"Recuperati: {len(data.symbol_infos)} simboli nella pagina {data.page_number}")
print(f"Elementi per pagina: {data.items_per_page}")

# Mostra i primi 10 simboli
for info in data.symbol_infos[:10]:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

### 3) Iterare attraverso tutte le pagine

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def get_all_symbols(account):
    """Recupera tutti i simboli usando la paginazione"""

    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        # Crea la richiesta per la pagina corrente
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        # Ottieni la pagina
        data = await account.symbol_params_many(request)

        # Aggiungi i simboli alla lista
        all_symbols.extend(data.symbol_infos)

        print(f"Pagina {page_number}: Recuperati {len(data.symbol_infos)} simboli")

        # Controlla se abbiamo ottenuto tutti i simboli
        if len(all_symbols) >= data.symbols_total:
            break

        # Controlla se questa pagina era vuota
        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"Totale simboli recuperati: {len(all_symbols)}")
    return all_symbols

# Uso
symbols = await get_all_symbols(account)
```

### 4) Confrontare gli spread tra i simboli

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Ottieni tutti i simboli
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# Ordina per spread (dal più basso)
sorted_symbols = sorted(data.symbol_infos, key=lambda x: x.spread)

print("Simboli con gli spread più bassi:")
print(f"{'Simbolo':<10} {'Spread':<8} {'Bid':<10} {'Ask':<10}")
print("=" * 40)

for info in sorted_symbols[:20]:
    print(f"{info.name:<10} {info.spread:<8} {info.bid:<10.5f} {info.ask:<10.5f}")
```

### 5) Trovare simboli negoziabili con criteri specifici

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Ottieni tutti i simboli
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# Filtra secondo i criteri
tradeable = []
for info in data.symbol_infos:
    # Controlla se il simbolo soddisfa i criteri di trading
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

print(f"Trovati {len(tradeable)} simboli negoziabili:")
for symbol in tradeable[:10]:
    print(f"{symbol['name']}: Spread={symbol['spread']}, "
          f"Volume minimo={symbol['min_volume']}, Volume massimo={symbol['max_volume']}")
```

### 6) Creare una tabella comparativa dei simboli

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Ottieni simboli specifici
symbols_to_compare = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

for symbol in symbols_to_compare:
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if data.symbol_infos:
        info = data.symbol_infos[0]

        print(f"\n{info.name} - {info.sym_description}")
        print(f"  Spread: {info.spread} points")
        print(f"  Valore del tick: {info.trade_tick_value}")
        print(f"  Dimensione del contratto: {info.trade_contract_size}")
        print(f"  Volume minimo/massimo: {info.volume_min} / {info.volume_max}")
        print(f"  Swap Long/Short: {info.swap_long} / {info.swap_short}")
        print(f"  Margine iniziale: {info.margin_initial}")
```

### 7) Ottenere i simboli con un timeout

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone

# Crea la richiesta
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# Imposta il deadline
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
    print(f"Timeout o errore: {e}")
```

### 8) Calcolare i costi di trading dai parametri del simbolo

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def calculate_trading_costs(account, symbol: str, volume: float):
    """Calcola il costo dello spread e il requisito di margine"""

    # Ottieni i parametri del simbolo
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if not data.symbol_infos:
        print(f"Simbolo {symbol} non trovato")
        return

    info = data.symbol_infos[0]

    # Calcola il costo dello spread
    spread_points = info.spread
    tick_value = info.trade_tick_value
    spread_cost = spread_points * tick_value * volume

    # Requisito di margine
    margin_initial = info.margin_initial

    print(f"\n{symbol} Costi di trading (Volume: {volume}):")
    print(f"  Spread: {spread_points} points")
    print(f"  Costo dello spread: ${spread_cost:.2f}")
    print(f"  Margine iniziale: ${margin_initial:.2f}")
    print(f"  Valore del tick: ${tick_value:.2f}")
    print(f"  Dimensione del contratto: {info.trade_contract_size}")
    print(f"  Valuta: {info.currency_base}/{info.currency_profit}")

    return {
        'spread_cost': spread_cost,
        'margin': margin_initial,
        'tick_value': tick_value
    }

# Uso
costs = await calculate_trading_costs(account, "EURUSD", 1.0)
```

---

## 📚 Vedi anche

* [symbol_info_double](./symbol_info_double.md) - Ottieni una singola proprietà double
* [symbol_info_integer](./symbol_info_integer.md) - Ottieni una singola proprietà integer
* [symbol_info_string](./symbol_info_string.md) - Ottieni una singola proprietà string
* [symbol_info_tick](./symbol_info_tick.md) - Ottieni i dati del tick corrente
* [symbol_name](./symbol_name.md) - Ottieni il nome del simbolo per indice

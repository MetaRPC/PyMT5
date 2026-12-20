# Λήψη πλήρων παραμέτρων συμβόλου

> **Αίτημα:** ανάκτηση όλων των παραμέτρων συμβόλου με μία κλήση (ΣΥΝΙΣΤΑΤΑΙ για αποδοτική λήψη πολλαπλών ιδιοτήτων).

**Πληροφορίες API:**

* **Low-level API:** `MT5Account.symbol_params_many(...)` (ορίζεται στο `package/MetaRpcMT5/mt5_account.py`)
* **Υπηρεσία gRPC:** `mt5_term_api.AccountHelper`
* **Ορισμός proto:** `SymbolParamsMany` (ορίζεται στο `mt5-term-api-account-helper.proto`)

### RPC

* **Υπηρεσία:** `mt5_term_api.AccountHelper`
* **Μέθοδος:** `SymbolParamsMany(SymbolParamsManyRequest) -> SymbolParamsManyReply`
* **Low-level client (generated):** `AccountHelperStub.SymbolParamsMany(request, metadata, timeout)`

## 💬 Μόνο τα βασικά

* **Τι είναι.** Λήψη πλήρων παραμέτρων συμβόλου με μία κλήση (100+ πεδία: τιμές, spreads, περιθώρια, swaps, όγκοι).
* **Γιατί το χρειάζεστε.** Ο πιο αποδοτικός τρόπος λήψης πολλαπλών ιδιοτήτων συμβόλου — μία κλήση αντί για δεκάδες κλήσεις `symbol_info_*`.
* **Πότε να το χρησιμοποιήσετε.** Χρησιμοποιήστε το για λήψη πλήρων πληροφοριών συμβόλου. Χρησιμοποιήστε τις `symbol_info_*` μόνο για μεμονωμένες συγκεκριμένες ιδιότητες.

---

## 🎯 Σκοπός

Χρησιμοποιήστε το για αποδοτική ανάκτηση δεδομένων συμβόλου:

* Λήψη όλων των παραμέτρων συμβόλου με μία αποδοτική κλήση
* Ανάκτηση δεδομένων για ένα συγκεκριμένο σύμβολο ή για όλα τα σύμβολα
* Δημιουργία πλήρων πινάκων σύγκρισης συμβόλων
* Αποδοτικός υπολογισμός κόστους συναλλαγών και περιθωρίων
* Φιλτράρισμα και ταξινόμηση συμβόλων με διάφορα κριτήρια
* Σελιδοποίηση μεγάλων λιστών συμβόλων
* Αποφυγή πολλαπλών κλήσεων RPC για το ίδιο σύμβολο

---

## 📚 Οδηγός

Για λεπτομερή επεξήγηση γραμμή προς γραμμή με παραδείγματα, δείτε:
**-> [symbol_params_many - Πώς λειτουργεί](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## Υπογραφή μεθόδου

```python
async def symbol_params_many(
    self,
    request: account_helper_pb2.SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.SymbolParamsManyData
```

**Μήνυμα αιτήματος:**

```protobuf
message SymbolParamsManyRequest {
  optional string symbol_name = 1;
  optional AH_SYMBOL_PARAMS_MANY_SORT_TYPE sort_type = 2;
  optional int32 page_number = 3;
  optional int32 items_per_page = 4;
}
```

**Μήνυμα απάντησης:**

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

**Δομή SymbolParameters:**

Το μήνυμα `SymbolParameters` περιέχει **116 πεδία** ομαδοποιημένα ανά κατηγορία:

**1. Δεδομένα τιμών (9 πεδία)**

- `bid`, `ask`, `last` - Τρέχουσες τιμές
- `bid_high`, `bid_low` - Εύρος τιμής Bid
- `ask_high`, `ask_low` - Εύρος τιμής Ask
- `last_high`, `last_low` - Εύρος τελευταίας τιμής

**2. Δεδομένα όγκου (10 πεδία)**

- `volume`, `volume_high`, `volume_low` - Όγκος σε lots
- `volume_real`, `volume_high_real`, `volume_low_real` - Πραγματικός όγκος
- `volume_min`, `volume_max`, `volume_step`, `volume_limit` - Περιορισμοί όγκου

**3. Spread & ακρίβεια (4 πεδία)**

- `spread` - Τρέχον spread σε points
- `spread_float` - Σημαία κυμαινόμενου spread
- `digits` - Δεκαδικά ψηφία
- `point` - Τιμή point

**4. Παράμετροι συμβολαίου & συναλλαγών (10 πεδία)**

- `trade_contract_size` - Μέγεθος συμβολαίου
- `trade_tick_size` - Μέγεθος tick
- `trade_tick_value`, `trade_tick_value_profit`, `trade_tick_value_loss` - Τιμές tick

- `trade_accrued_interest` - Δεδουλευμένοι τόκοι
- `trade_face_value` - Ονομαστική αξία
- `trade_liquidity_rate` - Ποσοστό ρευστότητας
- `trade_stops_level`, `trade_freeze_level` - Επίπεδα stop

**5. Απαιτήσεις περιθωρίου (4 πεδία)**

- `margin_initial`, `margin_maintenance` - Αρχικό περιθώριο και περιθώριο διατήρησης
- `margin_hedged` - Περιθώριο hedged
- `margin_hedged_use_leg` - Χρήση leg για περιθώριο hedged

**6. Δεδομένα swap (11 πεδία)**

- `swap_long`, `swap_short` - Swap long/short
- `swap_sunday`, `swap_monday`, `swap_tuesday`, `swap_wednesday`, `swap_thursday`, `swap_friday`, `swap_saturday` - Ημερήσια swaps
- `swap_mode` - Τρόπος υπολογισμού swap
- `swap_rollover_3days` - Ημέρα τριπλού swap

**7. Στατιστικά συνεδρίας (14 πεδία)**

- `session_volume`, `session_turnover`, `session_interest` - Σύνολα συνεδρίας
- `session_buy_orders_volume`, `session_sell_orders_volume` - Όγκοι εντολών
- `session_open`, `session_close`, `session_aw` - Τιμές συνεδρίας
- `session_price_settlement` - Τιμή διακανονισμού
- `session_price_limit_min`, `session_price_limit_max` - Όρια τιμής
- `session_deals` - Αριθμός συναλλαγών
- `session_buy_orders`, `session_sell_orders` - Πλήθος εντολών

**8. Δεδομένα options (3 πεδία)**

- `option_strike` - Τιμή εξάσκησης (strike)
- `option_mode` - Τύπος option
- `option_right` - Δικαίωμα option (call/put)

**9. Greeks & τιμολόγηση (8 πεδία)**

- `price_theoretical` - Θεωρητική τιμή
- `price_delta`, `price_theta`, `price_gamma`, `price_vega`, `price_rho`, `price_omega` - Greeks
- `price_sensitivity` - Ευαισθησία τιμής

**10. Στατιστικά αγοράς (2 πεδία)**

- `price_change` - Μεταβολή τιμής
- `price_volatility` - Μεταβλητότητα

**11. Χρονοσημάνσεις (8 πεδία)**

- `time`, `time_msc` - Χρόνος τελευταίας ενημέρωσης (ζώνη ώρας διακομιστή broker)
- `start_time` - Χρόνος έναρξης συναλλαγών
- `expiration_time` - Χρόνος λήξης
- `time_utc`, `time_msc_utc` - Χρόνος τελευταίας ενημέρωσης σε UTC
- `start_time_utc`, `expiration_time_utc` - Χρόνος έναρξης / λήξης συναλλαγών σε UTC

**12. Τρόποι συναλλαγών (9 πεδία)**

- `trade_calc_mode` - Τρόπος υπολογισμού
- `trade_mode` - Τρόπος συναλλαγών
- `trade_exe_mode` - Τρόπος εκτέλεσης
- `expiration_mode` - Τρόπος λήξης εντολής
- `filling_mode` - Τρόπος εκπλήρωσης εντολής
- `order_mode` - Τρόπος εντολής
- `order_gtc_mode` - Τρόπος GTC
- `chart_mode` - Τρόπος γραφήματος
- `ticks_book_depth` - Βάθος book

**13. Αναγνωριστικά & περιγραφή (11 πεδία)**

- `name` - Όνομα συμβόλου
- `sym_description` - Περιγραφή συμβόλου (σημείωση: το όνομα πεδίου είναι `sym_description` και όχι `description`)
- `path` - Διαδρομή συμβόλου
- `currency_base`, `currency_profit`, `currency_margin` - Νομίσματα
- `isin` - Κωδικός ISIN
- `basis` - Βάση
- `category` - Κατηγορία
- `page` - Σελίδα
- `formula` - Τύπος (formula)

**14. Ταξινόμηση (6 πεδία)**

- `sector`, `sector_name` - Τομέας
- `industry`, `industry_name` - Κλάδος
- `country` - Χώρα
- `bank` - Τράπεζα

**15. Εμφάνιση & κατάσταση (6 πεδία)**

- `exist` - Το σύμβολο υπάρχει
- `select` - Το σύμβολο είναι επιλεγμένο
- `visible` - Το σύμβολο είναι ορατό
- `subscription_delay` - Καθυστέρηση συνδρομής
- `background_color` - Χρώμα φόντου
- `custom` - Προσαρμοσμένα δεδομένα

**16. Χρηματιστήριο (1 πεδίο)**

- `exchange` - Όνομα χρηματιστηρίου

**Σύνολο: 116 πεδία** που παρέχουν πλήρεις πληροφορίες συμβόλου με μία αποδοτική κλήση.

---

## 🔽 Είσοδος

| Parameter     | Type                                              | Description                                                     |
| ------------- | ------------------------------------------------- | --------------------------------------------------------------- |
| `request`     | `SymbolParamsManyRequest` (required)              | Αντικείμενο αιτήματος με παραμέτρους φίλτρου/σελιδοποίησης        |
| `deadline`    | `datetime` (optional)                             | Προθεσμία για την κλήση gRPC (datetime σε UTC)                   |
| `cancellation_event` | `asyncio.Event` (optional)                 | Event για ακύρωση της λειτουργίας                                |

### Πεδία αιτήματος:

| Field           | Type                                | Description                                      |
| --------------- | ----------------------------------- | ------------------------------------------------ |
| `symbol_name`   | `string` (optional)                 | Φίλτρο ανά όνομα συμβόλου (παράλειψη ή κενό = όλα τα σύμβολα) |
| `sort_type`     | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (optional) | Σειρά ταξινόμησης των αποτελεσμάτων     |
| `page_number`   | `int32` (optional)                  | Αριθμός σελίδας για σελιδοποίηση (ξεκινά από 0, προεπιλογή 0) |
| `items_per_page`| `int32` (optional)                  | Στοιχεία ανά σελίδα (0 ή παράλειψη = όλα τα στοιχεία) |

---

## ⬆️ Έξοδος

| Field          | Type                        | Python Type              | Description                              |
| -------------- | --------------------------- | ------------------------ | ---------------------------------------- |
| `symbol_infos` | `repeated SymbolParameters` | `list[SymbolParameters]` | Λίστα αντικειμένων παραμέτρων συμβόλου     |
| `symbols_total`| `int32`                     | `int`                    | Συνολικός αριθμός συμβόλων                |
| `page_number`  | `int32` (optional)          | `int`                    | Τρέχων αριθμός σελίδας                    |
| `items_per_page`| `int32` (optional)         | `int`                    | Στοιχεία ανά σελίδα                       |

**Επιστρεφόμενη τιμή:** Η μέθοδος επιστρέφει αντικείμενο `SymbolParamsManyData` με λίστα παραμέτρων συμβόλου και πληροφορίες σελιδοποίησης.

---

## 🧱 Σχετικά enums (από το proto)

> **Σημείωση:** Όλα τα enums προσπελαύνονται από το module `mt5_term_api_account_helper_pb2`. Αυτή η μέθοδος χρησιμοποιεί **14 enums** με **231 συνολικές σταθερές**.

### `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (παράμετρος αιτήματος)

| Constant | Value | Description |
|----------|-------|-------------|
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC` | 0 | Όνομα συμβόλου αύξουσα (A-Z) |
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_DESC` | 1 | Όνομα συμβόλου φθίνουσα (Z-A) |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_ASC` | 2 | Δείκτης MQL αύξουσα |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_DESC` | 3 | Δείκτης MQL φθίνουσα |

### `BMT5_ENUM_SYMBOL_CHART_MODE` (για το πεδίο `chart_mode`)

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_SYMBOL_CHART_MODE_BID` | 0 | Μπάρες βάσει τιμών Bid |
| `BMT5_SYMBOL_CHART_MODE_LAST` | 1 | Μπάρες βάσει τιμών Last |

### `BMT5_ENUM_ORDER_TYPE_FILLING` (για το πεδίο `filling_mode`)

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill - πλήρης εκπλήρωση ή ακύρωση |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel - εκπλήρωση του διαθέσιμου όγκου |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Τρόπος εκτέλεσης Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel - τοποθέτηση εντολής στο book |

### `BMT5_ENUM_SYMBOL_INDUSTRY` (για το πεδίο `industry`)

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_INDUSTRY_UNDEFINED` | 0 | Μη καθορισμένο |
| `BMT5_INDUSTRY_AGRICULTURAL_INPUTS` | 1 | Αγροτικά εφόδια |
| `BMT5_INDUSTRY_ALUMINIUM` | 2 | Αλουμίνιο |
| `BMT5_INDUSTRY_BUILDING_MATERIALS` | 3 | Οικοδομικά υλικά |
| `BMT5_INDUSTRY_CHEMICALS` | 4 | Χημικά |
| `BMT5_INDUSTRY_COKING_COAL` | 5 | Μεταλλουργικός άνθρακας |
| `BMT5_INDUSTRY_COPPER` | 6 | Χαλκός |
| `BMT5_INDUSTRY_GOLD` | 7 | Χρυσός |
| `BMT5_INDUSTRY_LUMBER_WOOD` | 8 | Ξυλεία & Ξύλο |
| `BMT5_INDUSTRY_INDUSTRIAL_METALS` | 9 | Βιομηχανικά μέταλλα |
| `BMT5_INDUSTRY_PRECIOUS_METALS` | 10 | Πολύτιμα μέταλλα |
| `BMT5_INDUSTRY_PAPER` | 11 | Χαρτί |
| `BMT5_INDUSTRY_SILVER` | 12 | Άργυρος |
| `BMT5_INDUSTRY_SPECIALTY_CHEMICALS` | 13 | Ειδικά χημικά |
| `BMT5_INDUSTRY_STEEL` | 14 | Χάλυβας |
| `BMT5_INDUSTRY_ADVERTISING` | 15 | Διαφήμιση |
| `BMT5_INDUSTRY_BROADCASTING` | 16 | Ραδιοτηλεόραση |
| `BMT5_INDUSTRY_GAMING_MULTIMEDIA` | 17 | Παιχνίδια & Πολυμέσα |
| `BMT5_INDUSTRY_ENTERTAINMENT` | 18 | Ψυχαγωγία |
| `BMT5_INDUSTRY_INTERNET_CONTENT` | 19 | Περιεχόμενο διαδικτύου |
| `BMT5_INDUSTRY_PUBLISHING` | 20 | Εκδόσεις |
| `BMT5_INDUSTRY_TELECOM` | 21 | Τηλεπικοινωνίες |
| `BMT5_INDUSTRY_APPAREL_MANUFACTURING` | 22 | Κατασκευή ενδυμάτων |
| `BMT5_INDUSTRY_APPAREL_RETAIL` | 23 | Λιανική ενδυμάτων |
| `BMT5_INDUSTRY_AUTO_MANUFACTURERS` | 24 | Κατασκευαστές αυτοκινήτων |
| `BMT5_INDUSTRY_AUTO_PARTS` | 25 | Ανταλλακτικά αυτοκινήτων |
| `BMT5_INDUSTRY_AUTO_DEALERSHIP` | 26 | Αντιπροσωπείες αυτοκινήτων |
| `BMT5_INDUSTRY_DEPARTMENT_STORES` | 27 | Πολυκαταστήματα |
| `BMT5_INDUSTRY_FOOTWEAR_ACCESSORIES` | 28 | Υποδήματα & Αξεσουάρ |
| `BMT5_INDUSTRY_FURNISHINGS` | 29 | Είδη επίπλωσης |
| `BMT5_INDUSTRY_GAMBLING` | 30 | Τυχερά παιχνίδια |
| `BMT5_INDUSTRY_HOME_IMPROV_RETAIL` | 31 | Λιανική ειδών βελτίωσης κατοικίας |
| `BMT5_INDUSTRY_INTERNET_RETAIL` | 32 | Λιανική διαδικτύου |
| `BMT5_INDUSTRY_LEISURE` | 33 | Αναψυχή |
| `BMT5_INDUSTRY_LODGING` | 34 | Καταλύματα |
| `BMT5_INDUSTRY_LUXURY_GOODS` | 35 | Είδη πολυτελείας |
| `BMT5_INDUSTRY_PACKAGING_CONTAINERS` | 36 | Συσκευασία & Περιέκτες |
| `BMT5_INDUSTRY_PERSONAL_SERVICES` | 37 | Προσωπικές υπηρεσίες |
| `BMT5_INDUSTRY_RECREATIONAL_VEHICLES` | 38 | Οχήματα αναψυχής |
| `BMT5_INDUSTRY_RESIDENT_CONSTRUCTION` | 39 | Κατασκευή κατοικιών |
| `BMT5_INDUSTRY_RESORTS_CASINOS` | 40 | Θέρετρα & Καζίνο |
| `BMT5_INDUSTRY_RESTAURANTS` | 41 | Εστιατόρια |
| `BMT5_INDUSTRY_SPECIALTY_RETAIL` | 42 | Εξειδικευμένη λιανική |
| `BMT5_INDUSTRY_TEXTILE_MANUFACTURING` | 43 | Κατασκευή κλωστοϋφαντουργικών |
| `BMT5_INDUSTRY_TRAVEL_SERVICES` | 44 | Ταξιδιωτικές υπηρεσίες |
| `BMT5_INDUSTRY_BEVERAGES_BREWERS` | 45 | Ποτά - Ζυθοποιίες |
| `BMT5_INDUSTRY_BEVERAGES_NON_ALCO` | 46 | Ποτά - Μη αλκοολούχα |
| `BMT5_INDUSTRY_BEVERAGES_WINERIES` | 47 | Ποτά - Οινοποιεία |
| `BMT5_INDUSTRY_CONFECTIONERS` | 48 | Ζαχαροπλαστική |
| `BMT5_INDUSTRY_DISCOUNT_STORES` | 49 | Εκπτωτικά καταστήματα |
| `BMT5_INDUSTRY_EDUCATION_TRAINIG` | 50 | Εκπαίδευση & Κατάρτιση |
| `BMT5_INDUSTRY_FARM_PRODUCTS` | 51 | Αγροτικά προϊόντα |
| `BMT5_INDUSTRY_FOOD_DISTRIBUTION` | 52 | Διανομή τροφίμων |
| `BMT5_INDUSTRY_GROCERY_STORES` | 53 | Παντοπωλεία |
| `BMT5_INDUSTRY_HOUSEHOLD_PRODUCTS` | 54 | Οικιακά προϊόντα |
| `BMT5_INDUSTRY_PACKAGED_FOODS` | 55 | Συσκευασμένα τρόφιμα |
| `BMT5_INDUSTRY_TOBACCO` | 56 | Καπνός |
| `BMT5_INDUSTRY_OIL_GAS_DRILLING` | 57 | Γεωτρήσεις πετρελαίου & αερίου |
| `BMT5_INDUSTRY_OIL_GAS_EP` | 58 | Έρευνα & παραγωγή πετρελαίου & αερίου |
| `BMT5_INDUSTRY_OIL_GAS_EQUIPMENT` | 59 | Εξοπλισμός πετρελαίου & αερίου |
| `BMT5_INDUSTRY_OIL_GAS_INTEGRATED` | 60 | Ολοκληρωμένες εταιρείες πετρελαίου & αερίου |
| `BMT5_INDUSTRY_OIL_GAS_MIDSTREAM` | 61 | Μεταφορά/αποθήκευση πετρελαίου & αερίου (midstream) |
| `BMT5_INDUSTRY_OIL_GAS_REFINING` | 62 | Διύλιση πετρελαίου & αερίου |
| `BMT5_INDUSTRY_THERMAL_COAL` | 63 | Θερμικός άνθρακας |
| `BMT5_INDUSTRY_URANIUM` | 64 | Ουράνιο |
| `BMT5_INDUSTRY_EXCHANGE_TRADED_FUND` | 65 | Διαπραγματεύσιμο αμοιβαίο κεφάλαιο (ETF) |
| `BMT5_INDUSTRY_ASSETS_MANAGEMENT` | 66 | Διαχείριση περιουσιακών στοιχείων |
| `BMT5_INDUSTRY_BANKS_DIVERSIFIED` | 67 | Τράπεζες - Διαφοροποιημένες |
| `BMT5_INDUSTRY_BANKS_REGIONAL` | 68 | Τράπεζες - Περιφερειακές |
| `BMT5_INDUSTRY_CAPITAL_MARKETS` | 69 | Κεφαλαιαγορές |
| `BMT5_INDUSTRY_CLOSE_END_FUND_DEBT` | 70 | Κλειστού τύπου αμοιβαίο κεφάλαιο - Χρέους |
| `BMT5_INDUSTRY_CLOSE_END_FUND_EQUITY` | 71 | Κλειστού τύπου αμοιβαίο κεφάλαιο - Μετοχών |
| `BMT5_INDUSTRY_CLOSE_END_FUND_FOREIGN` | 72 | Κλειστού τύπου αμοιβαίο κεφάλαιο - Ξένο |
| `BMT5_INDUSTRY_CREDIT_SERVICES` | 73 | Υπηρεσίες πίστωσης |
| `BMT5_INDUSTRY_FINANCIAL_CONGLOMERATE` | 74 | Χρηματοοικονομικός όμιλος |
| `BMT5_INDUSTRY_FINANCIAL_DATA_EXCHANGE` | 75 | Χρηματοοικονομικά δεδομένα & χρηματιστήρια |
| `BMT5_INDUSTRY_INSURANCE_BROKERS` | 76 | Ασφαλιστικοί μεσίτες |
| `BMT5_INDUSTRY_INSURANCE_DIVERSIFIED` | 77 | Ασφάλειες - Διαφοροποιημένες |
| `BMT5_INDUSTRY_INSURANCE_LIFE` | 78 | Ασφάλειες - Ζωής |
| `BMT5_INDUSTRY_INSURANCE_PROPERTY` | 79 | Ασφάλειες - Περιουσίας & Ατυχημάτων |
| `BMT5_INDUSTRY_INSURANCE_REINSURANCE` | 80 | Ασφάλειες - Αντασφάλιση |
| `BMT5_INDUSTRY_INSURANCE_SPECIALTY` | 81 | Ασφάλειες - Εξειδικευμένες |
| `BMT5_INDUSTRY_MORTGAGE_FINANCE` | 82 | Ενυπόθηκη χρηματοδότηση |
| `BMT5_INDUSTRY_SHELL_COMPANIES` | 83 | Εταιρείες-βιτρίνα |
| `BMT5_INDUSTRY_BIOTECHNOLOGY` | 84 | Βιοτεχνολογία |
| `BMT5_INDUSTRY_DIAGNOSTICS_RESEARCH` | 85 | Διαγνωστικά & Έρευνα |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS` | 86 | Παρασκευαστές φαρμάκων - Γενικοί |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS_SPEC` | 87 | Παρασκευαστές φαρμάκων - Εξειδικευμένοι |
| `BMT5_INDUSTRY_HEALTHCARE_PLANS` | 88 | Προγράμματα υγειονομικής περίθαλψης |
| `BMT5_INDUSTRY_HEALTH_INFORMATION` | 89 | Υπηρεσίες πληροφοριών υγείας |
| `BMT5_INDUSTRY_MEDICAL_FACILITIES` | 90 | Μονάδες ιατρικής περίθαλψης |
| `BMT5_INDUSTRY_MEDICAL_DEVICES` | 91 | Ιατρικές συσκευές |
| `BMT5_INDUSTRY_MEDICAL_DISTRIBUTION` | 92 | Διανομή ιατρικών ειδών |
| `BMT5_INDUSTRY_MEDICAL_INSTRUMENTS` | 93 | Ιατρικά όργανα & αναλώσιμα |
| `BMT5_INDUSTRY_PHARM_RETAILERS` | 94 | Λιανική φαρμακευτικών ειδών |
| `BMT5_INDUSTRY_AEROSPACE_DEFENSE` | 95 | Αεροδιαστημική & Άμυνα |
| `BMT5_INDUSTRY_AIRLINES` | 96 | Αεροπορικές εταιρείες |
| `BMT5_INDUSTRY_AIRPORTS_SERVICES` | 97 | Αεροδρόμια & Αεροπορικές υπηρεσίες |
| `BMT5_INDUSTRY_BUILDING_PRODUCTS` | 98 | Οικοδομικά προϊόντα & εξοπλισμός |
| `BMT5_INDUSTRY_BUSINESS_EQUIPMENT` | 99 | Επαγγελματικός εξοπλισμός & αναλώσιμα |
| `BMT5_INDUSTRY_CONGLOMERATES` | 100 | Όμιλοι ετερογενών δραστηριοτήτων |
| `BMT5_INDUSTRY_CONSULTING_SERVICES` | 101 | Συμβουλευτικές υπηρεσίες |
| `BMT5_INDUSTRY_ELECTRICAL_EQUIPMENT` | 102 | Ηλεκτρολογικός εξοπλισμός & εξαρτήματα |
| `BMT5_INDUSTRY_ENGINEERING_CONSTRUCTION` | 103 | Μηχανική & Κατασκευές |
| `BMT5_INDUSTRY_FARM_HEAVY_MACHINERY` | 104 | Αγροτικά & Βαρέα μηχανήματα |
| `BMT5_INDUSTRY_INDUSTRIAL_DISTRIBUTION` | 105 | Βιομηχανική διανομή |
| `BMT5_INDUSTRY_INFRASTRUCTURE_OPERATIONS` | 106 | Λειτουργία υποδομών |
| `BMT5_INDUSTRY_FREIGHT_LOGISTICS` | 107 | Υπηρεσίες μεταφορών & logistics |
| `BMT5_INDUSTRY_MARINE_SHIPPING` | 108 | Θαλάσσιες μεταφορές |
| `BMT5_INDUSTRY_METAL_FABRICATION` | 109 | Κατεργασία μετάλλων |
| `BMT5_INDUSTRY_POLLUTION_CONTROL` | 110 | Έλεγχος ρύπανσης & επεξεργασίας |
| `BMT5_INDUSTRY_RAILROADS` | 111 | Σιδηρόδρομοι |
| `BMT5_INDUSTRY_RENTAL_LEASING` | 112 | Υπηρεσίες ενοικίασης & leasing |
| `BMT5_INDUSTRY_SECURITY_PROTECTION` | 113 | Υπηρεσίες ασφάλειας & προστασίας |
| `BMT5_INDUSTRY_SPEALITY_BUSINESS_SERVICES` | 114 | Εξειδικευμένες επιχειρηματικές υπηρεσίες |
| `BMT5_INDUSTRY_SPEALITY_MACHINERY` | 115 | Εξειδικευμένα βιομηχανικά μηχανήματα |
| `BMT5_INDUSTRY_STUFFING_EMPLOYMENT` | 116 | Υπηρεσίες στελέχωσης & απασχόλησης |
| `BMT5_INDUSTRY_TOOLS_ACCESSORIES` | 117 | Εργαλεία & Αξεσουάρ |
| `BMT5_INDUSTRY_TRUCKING` | 118 | Οδικές εμπορευματικές μεταφορές |
| `BMT5_INDUSTRY_WASTE_MANAGEMENT` | 119 | Διαχείριση αποβλήτων |
| `BMT5_INDUSTRY_REAL_ESTATE_DEVELOPMENT` | 120 | Ακίνητα - Ανάπτυξη |
| `BMT5_INDUSTRY_REAL_ESTATE_DIVERSIFIED` | 121 | Ακίνητα - Διαφοροποιημένα |
| `BMT5_INDUSTRY_REAL_ESTATE_SERVICES` | 122 | Υπηρεσίες ακινήτων |
| `BMT5_INDUSTRY_REIT_DIVERSIFIED` | 123 | REIT - Διαφοροποιημένα |
| `BMT5_INDUSTRY_REIT_HEALTCARE` | 124 | REIT - Μονάδες υγείας |
| `BMT5_INDUSTRY_REIT_HOTEL_MOTEL` | 125 | REIT - Ξενοδοχεία & Μοτέλ |
| `BMT5_INDUSTRY_REIT_INDUSTRIAL` | 126 | REIT - Βιομηχανικά |
| `BMT5_INDUSTRY_REIT_MORTAGE` | 127 | REIT - Ενυπόθηκα |
| `BMT5_INDUSTRY_REIT_OFFICE` | 128 | REIT - Γραφεία |
| `BMT5_INDUSTRY_REIT_RESIDENTAL` | 129 | REIT - Κατοικίες |
| `BMT5_INDUSTRY_REIT_RETAIL` | 130 | REIT - Λιανική |
| `BMT5_INDUSTRY_REIT_SPECIALITY` | 131 | REIT - Εξειδικευμένα |
| `BMT5_INDUSTRY_COMMUNICATION_EQUIPMENT` | 132 | Εξοπλισμός επικοινωνιών |
| `BMT5_INDUSTRY_COMPUTER_HARDWARE` | 133 | Υλικό υπολογιστών (hardware) |
| `BMT5_INDUSTRY_CONSUMER_ELECTRONICS` | 134 | Καταναλωτικά ηλεκτρονικά |
| `BMT5_INDUSTRY_ELECTRONIC_COMPONENTS` | 135 | Ηλεκτρονικά εξαρτήματα |
| `BMT5_INDUSTRY_ELECTRONIC_DISTRIBUTION` | 136 | Διανομή ηλεκτρονικών & υπολογιστών |
| `BMT5_INDUSTRY_IT_SERVICES` | 137 | Υπηρεσίες τεχνολογίας πληροφορικής |
| `BMT5_INDUSTRY_SCIENTIFIC_INSTRUMENTS` | 138 | Επιστημονικά & Τεχνικά όργανα |
| `BMT5_INDUSTRY_SEMICONDUCTOR_EQUIPMENT` | 139 | Εξοπλισμός & υλικά ημιαγωγών |
| `BMT5_INDUSTRY_SEMICONDUCTORS` | 140 | Ημιαγωγοί |
| `BMT5_INDUSTRY_SOFTWARE_APPLICATION` | 141 | Λογισμικό - Εφαρμογών |
| `BMT5_INDUSTRY_SOFTWARE_INFRASTRUCTURE` | 142 | Λογισμικό - Υποδομής |
| `BMT5_INDUSTRY_SOLAR` | 143 | Ηλιακή ενέργεια |
| `BMT5_INDUSTRY_UTILITIES_DIVERSIFIED` | 144 | Κοινής ωφέλειας - Διαφοροποιημένες |
| `BMT5_INDUSTRY_UTILITIES_POWERPRODUCERS` | 145 | Κοινής ωφέλειας - Ανεξάρτητοι παραγωγοί ενέργειας |
| `BMT5_INDUSTRY_UTILITIES_RENEWABLE` | 146 | Κοινής ωφέλειας - Ανανεώσιμες |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_ELECTRIC` | 147 | Κοινής ωφέλειας - Ρυθμιζόμενη ηλεκτρική ενέργεια |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_GAS` | 148 | Κοινής ωφέλειας - Ρυθμιζόμενο αέριο |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_WATER` | 149 | Κοινής ωφέλειας - Ρυθμιζόμενο νερό |
| `BMT5_INDUSTRY_UTILITIES_FIRST` | 150 | Κοινής ωφέλειας, πρώτο (δείκτης εύρους) |
| `BMT5_INDUSTRY_UTILITIES_LAST` | 151 | Κοινής ωφέλειας, τελευταίο (δείκτης εύρους) |

### `BMT5_ENUM_SYMBOL_OPTION_MODE` (για το πεδίο `option_mode`)

**Σταθερές Python:**

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_MODE_EUROPEAN` | 0 | Ευρωπαϊκή option - εξάσκηση μόνο κατά τη λήξη |
| `BMT5_SYMBOL_OPTION_MODE_AMERICAN` | 1 | Αμερικανική option - εξάσκηση οποιαδήποτε στιγμή |

### `BMT5_ENUM_SYMBOL_OPTION_RIGHT` (για το πεδίο `option_right`)

**Σταθερές Python:**

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_RIGHT_CALL` | 0 | Option Call - δικαίωμα αγοράς |
| `BMT5_SYMBOL_OPTION_RIGHT_PUT` | 1 | Option Put - δικαίωμα πώλησης |

### `BMT5_ENUM_SYMBOL_ORDER_GTC_MODE` (για το πεδίο `order_gtc_mode`)

**Σταθερές Python:**

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_SYMBOL_ORDERS_GTC` | 0 | Επιτρέπονται εντολές Good Till Cancelled |
| `BMT5_SYMBOL_ORDERS_DAILY` | 1 | Μόνο ημερήσιες εντολές |
| `BMT5_SYMBOL_ORDERS_DAILY_EXCLUDING_STOPS` | 2 | Ημερήσιες, εξαιρουμένων των stops |

### `BMT5_ENUM_ORDER_TYPE` (για το πεδίο `order_mode`)

**Σταθερές Python:**

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Εντολή Market Buy |
| `BMT5_ORDER_TYPE_SELL` | 1 | Εντολή Market Sell |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Εκκρεμής εντολή Buy Limit |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Εκκρεμής εντολή Sell Limit |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Εκκρεμής εντολή Buy Stop |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Εκκρεμής εντολή Sell Stop |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Εκκρεμής εντολή Buy Stop Limit |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Εκκρεμής εντολή Sell Stop Limit |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Εντολή Close By |

### `BMT5_ENUM_SYMBOL_SECTOR` (για το πεδίο `sector`)

**Σταθερές Python:**

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_SECTOR_UNDEFINED` | 0 | Μη καθορισμένος τομέας |
| `BMT5_SECTOR_BASIC_MATERIALS` | 1 | Βασικά υλικά |
| `BMT5_SECTOR_COMMUNICATION_SERVICES` | 2 | Υπηρεσίες επικοινωνιών |
| `BMT5_SECTOR_CONSUMER_CYCLICAL` | 3 | Κυκλικά καταναλωτικά |
| `BMT5_SECTOR_CONSUMER_DEFENSIVE` | 4 | Αμυντικά καταναλωτικά |
| `BMT5_SECTOR_CURRENCY` | 5 | Νόμισμα |
| `BMT5_SECTOR_CURRENCY_CRYPTO` | 6 | Κρυπτονόμισμα |
| `BMT5_SECTOR_ENERGY` | 7 | Ενέργεια |
| `BMT5_SECTOR_FINANCIAL` | 8 | Χρηματοοικονομικά |
| `BMT5_SECTOR_HEALTHCARE` | 9 | Υγεία |
| `BMT5_SECTOR_INDUSTRIALS` | 10 | Βιομηχανία |
| `BMT5_SECTOR_REAL_ESTATE` | 11 | Ακίνητα |
| `BMT5_SECTOR_TECHNOLOGY` | 12 | Τεχνολογία |
| `BMT5_SECTOR_UTILITIES` | 13 | Κοινής ωφέλειας |

### `BMT5_ENUM_SYMBOL_SWAP_MODE` (για το πεδίο `swap_mode`)

**Σταθερές Python:**

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_SYMBOL_SWAP_MODE_DISABLED` | 0 | Χωρίς swaps |
| `BMT5_SYMBOL_SWAP_MODE_POINTS` | 1 | Swaps σε points |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_SYMBOL` | 2 | Swaps στο βασικό νόμισμα του συμβόλου |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_MARGIN` | 3 | Swaps στο νόμισμα του περιθωρίου |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_DEPOSIT` | 4 | Swaps στο νόμισμα της κατάθεσης |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_PROFIT` | 5 | Swaps στο νόμισμα του κέρδους |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_CURRENT` | 6 | Ετήσιος τόκος από την τρέχουσα τιμή |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_OPEN` | 7 | Ετήσιος τόκος από την τιμή ανοίγματος |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_CURRENT` | 8 | Επανάνοιγμα στην τρέχουσα τιμή |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_BID` | 9 | Επανάνοιγμα στην τιμή Bid |

### `BMT5_ENUM_DAY_OF_WEEK` (για το πεδίο `swap_rollover_3days`)

**Σταθερές Python:**

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_SUNDAY` | 0 | Κυριακή |
| `BMT5_MONDAY` | 1 | Δευτέρα |
| `BMT5_TUESDAY` | 2 | Τρίτη |
| `BMT5_WEDNESDAY` | 3 | Τετάρτη |
| `BMT5_THURSDAY` | 4 | Πέμπτη |
| `BMT5_FRIDAY` | 5 | Παρασκευή |
| `BMT5_SATURDAY` | 6 | Σάββατο |

### `BMT5_ENUM_SYMBOL_CALC_MODE` (για το πεδίο `trade_calc_mode`)

**Σταθερές Python:**

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_SYMBOL_CALC_MODE_FOREX` | 0 | Τρόπος Forex |
| `BMT5_SYMBOL_CALC_MODE_FOREX_NO_LEVERAGE` | 1 | Forex χωρίς μόχλευση |
| `BMT5_SYMBOL_CALC_MODE_FUTURES` | 2 | Futures |
| `BMT5_SYMBOL_CALC_MODE_CFD` | 3 | CFD |
| `BMT5_SYMBOL_CALC_MODE_CFDINDEX` | 4 | Δείκτης CFD |
| `BMT5_SYMBOL_CALC_MODE_CFDLEVERAGE` | 5 | CFD με μόχλευση |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS` | 6 | Χρηματιστηριακές μετοχές |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES` | 7 | Χρηματιστηριακά futures |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES_FORTS` | 8 | Futures FORTS |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS` | 9 | Χρηματιστηριακά ομόλογα |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS_MOEX` | 10 | Μετοχές MOEX |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS_MOEX` | 11 | Ομόλογα MOEX |
| `BMT5_SYMBOL_CALC_MODE_SERV_COLLATERAL` | 12 | Εξασφάλιση (collateral) υπηρεσίας |

### `BMT5_ENUM_SYMBOL_TRADE_EXECUTION` (για το πεδίο `trade_exe_mode`)

**Σταθερές Python:**

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_EXECUTION_REQUEST` | 0 | Εκτέλεση κατόπιν αιτήματος |
| `BMT5_SYMBOL_TRADE_EXECUTION_INSTANT` | 1 | Άμεση εκτέλεση |
| `BMT5_SYMBOL_TRADE_EXECUTION_MARKET` | 2 | Εκτέλεση Market |
| `BMT5_SYMBOL_TRADE_EXECUTION_EXCHANGE` | 3 | Εκτέλεση σε χρηματιστήριο |

### `BMT5_ENUM_SYMBOL_TRADE_MODE` (για το πεδίο `trade_mode`)

**Σταθερές Python:**

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_MODE_DISABLED` | 0 | Οι συναλλαγές είναι απενεργοποιημένες |
| `BMT5_SYMBOL_TRADE_MODE_LONGONLY` | 1 | Επιτρέπονται μόνο θέσεις long |
| `BMT5_SYMBOL_TRADE_MODE_SHORTONLY` | 2 | Επιτρέπονται μόνο θέσεις short |
| `BMT5_SYMBOL_TRADE_MODE_CLOSEONLY` | 3 | Μόνο κλείσιμο |
| `BMT5_SYMBOL_TRADE_MODE_FULL` | 4 | Πλήρης τρόπος συναλλαγών |

---

## 🧩 Σημειώσεις & συμβουλές

* **Αυτόματη επανασύνδεση:** Ενσωματωμένη προστασία από παροδικά σφάλματα gRPC με αυτόματη επανασύνδεση μέσω `execute_with_reconnect`.
* **Προεπιλεγμένο timeout:** Αν το `deadline` είναι `None`, η μέθοδος θα περιμένει επ' αόριστον (ή μέχρι το timeout του διακομιστή).
* **ΣΥΝΙΣΤΩΜΕΝΗ μέθοδος:** Είναι ο πιο αποδοτικός τρόπος λήψης δεδομένων συμβόλου — μία κλήση επιστρέφει 100+ πεδία.
* **Απόδοση:** Η λήψη όλων των παραμέτρων με μία κλήση είναι σημαντικά ταχύτερη από πολλαπλές κλήσεις `symbol_info_*`.
* **Κατασκευή αιτήματος:** Δημιουργήστε αντικείμενο `SymbolParamsManyRequest` και ορίστε τα επιθυμητά πεδία.
* **Αίτημα για ένα σύμβολο:** Ορίστε το `symbol_name` στο αίτημα για να λάβετε δεδομένα ενός συγκεκριμένου συμβόλου.
* **Αίτημα για όλα τα σύμβολα:** Αφήστε το `symbol_name` κενό για να λάβετε όλα τα σύμβολα.
* **Σελιδοποίηση:** Χρησιμοποιήστε τα `page_number` και `items_per_page` για μεγάλες λίστες συμβόλων ώστε να ελέγχετε το μέγεθος του payload.
* **Σειρά ταξινόμησης:** Χρησιμοποιήστε το `sort_type` για να ελέγξετε τη σειρά των αποτελεσμάτων (αλφαβητικά ή κατά δείκτη MQL).
* **Πρόσβαση σε πεδία:** Προσπελάστε τα πεδία απευθείας από τα αντικείμενα `SymbolParameters` (π.χ. `info.bid`, `info.spread`).
* **Πλήρη δεδομένα:** Κάθε `SymbolParameters` περιέχει 112 πεδία, όπως τιμές, όγκους, περιθώρια, swaps, ώρες συνεδρίας κ.λπ.
* **Μηδενικές τιμές:** Ορισμένα πεδία μπορεί να είναι μηδενικά αν δεν ισχύουν για τον τύπο του συμβόλου.

---

## 🔗 Παραδείγματα χρήσης

### 1) Λήψη όλων των παραμέτρων για ένα σύμβολο (ΣΥΝΙΣΤΑΤΑΙ)

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Δημιουργία αιτήματος για ένα σύμβολο
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# Λήψη όλων των παραμέτρων του EURUSD
data = await account.symbol_params_many(request)

if data.symbol_infos:
    info = data.symbol_infos[0]

    print(f"Σύμβολο: {info.name}")
    print(f"Περιγραφή: {info.sym_description}")
    print(f"BID: {info.bid}")
    print(f"ASK: {info.ask}")
    print(f"Spread: {info.spread} points")
    print(f"Ψηφία: {info.digits}")
    print(f"Μέγεθος συμβολαίου: {info.trade_contract_size}")
    print(f"Τιμή tick: {info.trade_tick_value}")
    print(f"Ελάχιστος όγκος: {info.volume_min}")
    print(f"Μέγιστος όγκος: {info.volume_max}")
    print(f"Βήμα όγκου: {info.volume_step}")
    print(f"Swap Long: {info.swap_long}")
    print(f"Swap Short: {info.swap_short}")
```

### 2) Λήψη όλων των συμβόλων με σελιδοποίηση

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Δημιουργία αιτήματος με σελιδοποίηση
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = 0
request.items_per_page = 100
request.sort_type = account_helper_pb2.AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC

# Λήψη της πρώτης σελίδας
data = await account.symbol_params_many(request)

print(f"Σύνολο συμβόλων: {data.symbols_total}")
print(f"Ανακτήθηκαν: {len(data.symbol_infos)} σύμβολα στη σελίδα {data.page_number}")
print(f"Στοιχεία ανά σελίδα: {data.items_per_page}")

# Εμφάνιση των πρώτων 10 συμβόλων
for info in data.symbol_infos[:10]:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

### 3) Διάσχιση όλων των σελίδων

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def get_all_symbols(account):
    """Ανάκτηση όλων των συμβόλων με χρήση σελιδοποίησης"""

    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        # Δημιουργία αιτήματος για την τρέχουσα σελίδα
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        # Λήψη σελίδας
        data = await account.symbol_params_many(request)

        # Προσθήκη συμβόλων στη λίστα
        all_symbols.extend(data.symbol_infos)

        print(f"Σελίδα {page_number}: Ανακτήθηκαν {len(data.symbol_infos)} σύμβολα")

        # Έλεγχος αν λάβαμε όλα τα σύμβολα
        if len(all_symbols) >= data.symbols_total:
            break

        # Έλεγχος αν αυτή η σελίδα ήταν κενή
        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"Σύνολο συμβόλων που ανακτήθηκαν: {len(all_symbols)}")
    return all_symbols

# Χρήση
symbols = await get_all_symbols(account)
```

### 4) Σύγκριση spreads μεταξύ συμβόλων

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Λήψη όλων των συμβόλων
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# Ταξινόμηση κατά spread (χαμηλότερο πρώτο)
sorted_symbols = sorted(data.symbol_infos, key=lambda x: x.spread)

print("Σύμβολα με τα χαμηλότερα spreads:")
print(f"{'Symbol':<10} {'Spread':<8} {'Bid':<10} {'Ask':<10}")
print("=" * 40)

for info in sorted_symbols[:20]:
    print(f"{info.name:<10} {info.spread:<8} {info.bid:<10.5f} {info.ask:<10.5f}")
```

### 5) Εύρεση διαπραγματεύσιμων συμβόλων με συγκεκριμένα κριτήρια

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Λήψη όλων των συμβόλων
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# Φιλτράρισμα βάσει κριτηρίων
tradeable = []
for info in data.symbol_infos:
    # Έλεγχος αν το σύμβολο πληροί τα κριτήρια συναλλαγών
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

print(f"Βρέθηκαν {len(tradeable)} διαπραγματεύσιμα σύμβολα:")
for symbol in tradeable[:10]:
    print(f"{symbol['name']}: Spread={symbol['spread']}, "
          f"MinVol={symbol['min_volume']}, MaxVol={symbol['max_volume']}")
```

### 6) Δημιουργία πίνακα σύγκρισης συμβόλων

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Λήψη συγκεκριμένων συμβόλων
symbols_to_compare = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

for symbol in symbols_to_compare:
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if data.symbol_infos:
        info = data.symbol_infos[0]

        print(f"\n{info.name} - {info.sym_description}")
        print(f"  Spread: {info.spread} points")
        print(f"  Τιμή tick: {info.trade_tick_value}")
        print(f"  Μέγεθος συμβολαίου: {info.trade_contract_size}")
        print(f"  Ελάχ./Μέγ. όγκος: {info.volume_min} / {info.volume_max}")
        print(f"  Swap Long/Short: {info.swap_long} / {info.swap_short}")
        print(f"  Αρχικό περιθώριο: {info.margin_initial}")
```

### 7) Λήψη συμβόλων με timeout

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone

# Δημιουργία αιτήματος
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# Ορισμός προθεσμίας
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
    print(f"Timeout ή σφάλμα: {e}")
```

### 8) Υπολογισμός κόστους συναλλαγών από τις παραμέτρους συμβόλου

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def calculate_trading_costs(account, symbol: str, volume: float):
    """Υπολογισμός κόστους spread και απαίτησης περιθωρίου"""

    # Λήψη παραμέτρων συμβόλου
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if not data.symbol_infos:
        print(f"Το σύμβολο {symbol} δεν βρέθηκε")
        return

    info = data.symbol_infos[0]

    # Υπολογισμός κόστους spread
    spread_points = info.spread
    tick_value = info.trade_tick_value
    spread_cost = spread_points * tick_value * volume

    # Απαίτηση περιθωρίου
    margin_initial = info.margin_initial

    print(f"\n{symbol} Κόστος συναλλαγών (Όγκος: {volume}):")
    print(f"  Spread: {spread_points} points")
    print(f"  Κόστος spread: ${spread_cost:.2f}")
    print(f"  Αρχικό περιθώριο: ${margin_initial:.2f}")
    print(f"  Τιμή tick: ${tick_value:.2f}")
    print(f"  Μέγεθος συμβολαίου: {info.trade_contract_size}")
    print(f"  Νόμισμα: {info.currency_base}/{info.currency_profit}")

    return {
        'spread_cost': spread_cost,
        'margin': margin_initial,
        'tick_value': tick_value
    }

# Χρήση
costs = await calculate_trading_costs(account, "EURUSD", 1.0)
```

---

## 📚 Δείτε επίσης

* [symbol_info_double](./symbol_info_double.md) - Λήψη μεμονωμένης ιδιότητας double
* [symbol_info_integer](./symbol_info_integer.md) - Λήψη μεμονωμένης ιδιότητας integer
* [symbol_info_string](./symbol_info_string.md) - Λήψη μεμονωμένης ιδιότητας string
* [symbol_info_tick](./symbol_info_tick.md) - Λήψη τρεχόντων δεδομένων tick
* [symbol_name](./symbol_name.md) - Λήψη ονόματος συμβόλου κατά δείκτη

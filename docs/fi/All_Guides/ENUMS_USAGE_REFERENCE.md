# ENUMien käyttöviite - MT5Account (Python)

> ENUMien esiintymistä kuvaava hakutaulukko kaikille MT5Account-matalan tason metodeille

---

## ✅ Yhteenvetotilastot

| Metodiryhmä | ENUMeilla | Yhteensä | Prosentti |
|--------------|------------|-------|------------|
| **Tilin tiedot** | 4 | 4 | 100% |
| **Symbolin tiedot** | 7 | 13 | 54% |
| **Positiot ja toimeksiannot** | 3 | 6 | 50% |
| **Markkinasyvyys/DOM** | 1 | 3 | 33% |
| **Trading-operaatiot** | 6 | 6 | 100% |
| **Streaming-metodit** | 3 | 5 | 60% |
| **YHTEENSÄ** | **24** | **37** | **65%** |

---

## 👤 1. Tilin tiedot (4 metodia)

### 4/4 metodia käyttää ENUMeja (100%)

| Metodi | ENUM-määrä | Kuvaus | Syöte-ENUMit | Tuloste-ENUMit |
|--------|-------------|-------------|-------------|--------------|
| **account_summary** | **[Sisään: 0, Ulos: 1]**<br>Yhteensä: 1 ENUM (3 arvoa) | Hae kaikki tilin tiedot yhdellä kutsulla (SUOSITELTU) | - | `MrpcEnumAccountTradeMode` (3 arvoa) - Tilin tyyppi: DEMO, CONTEST, REAL |
| **account_info_double** | **[Sisään: 1, Ulos: 0]**<br>Yhteensä: 1 ENUM (14 arvoa) | Hae double-ominaisuudet (Saldo, Equity, Marginaali jne.) | `AccountInfoDoublePropertyType` (14 arvoa): ACCOUNT_BALANCE, ACCOUNT_CREDIT, ACCOUNT_PROFIT, ACCOUNT_EQUITY, ACCOUNT_MARGIN, ACCOUNT_MARGIN_FREE, ACCOUNT_MARGIN_LEVEL, ACCOUNT_MARGIN_SO_CALL, ACCOUNT_MARGIN_SO_SO, ACCOUNT_MARGIN_INITIAL, ACCOUNT_MARGIN_MAINTENANCE, ACCOUNT_ASSETS, ACCOUNT_LIABILITIES, ACCOUNT_COMMISSION_BLOCKED | - |
| **account_info_integer** | **[Sisään: 1, Ulos: 0]**<br>Yhteensä: 1 ENUM (11 arvoa) | Hae integer-ominaisuudet (Login, Vipuvaikutus jne.) | `AccountInfoIntegerPropertyType` (11 arvoa): ACCOUNT_LOGIN, ACCOUNT_TRADE_MODE, ACCOUNT_LEVERAGE, ACCOUNT_LIMIT_ORDERS, ACCOUNT_MARGIN_SO_MODE, ACCOUNT_TRADE_ALLOWED, ACCOUNT_TRADE_EXPERT, ACCOUNT_MARGIN_MODE, ACCOUNT_CURRENCY_DIGITS, ACCOUNT_FIFO_CLOSE, ACCOUNT_HEDGE_ALLOWED | - |
| **account_info_string** | **[Sisään: 1, Ulos: 0]**<br>Yhteensä: 1 ENUM (4 arvoa) | Hae string-ominaisuudet (Valuutta, Yritys jne.) | `AccountInfoStringPropertyType` (4 arvoa): ACCOUNT_NAME, ACCOUNT_SERVER, ACCOUNT_CURRENCY, ACCOUNT_COMPANY | - |

---

## 📊 2. Symbolin tiedot (13 metodia)

### 7/13 metodia käyttää ENUMeja (54%)

| Metodi | ENUM-määrä | Kuvaus | Syöte-ENUMit | Tuloste-ENUMit |
|--------|-------------|-------------|-------------|--------------|
| **symbols_total** | **[Sisään: 0, Ulos: 0]**<br>Yhteensä: 0 ENUMia | Laske symbolit yhteensä / valitut | - | - |
| **symbol_exist** | **[Sisään: 0, Ulos: 0]**<br>Yhteensä: 0 ENUMia | Tarkista, onko symboli olemassa | - | - |
| **symbol_name** | **[Sisään: 0, Ulos: 0]**<br>Yhteensä: 0 ENUMia | Hae symbolin nimi indeksillä | - | - |
| **symbol_select** | **[Sisään: 0, Ulos: 0]**<br>Yhteensä: 0 ENUMia | Lisää/poista symboli Market Watchista | - | - |
| **symbol_is_synchronized** | **[Sisään: 0, Ulos: 0]**<br>Yhteensä: 0 ENUMia | Tarkista synkronointitila palvelimen kanssa | - | - |
| **symbol_info_double** | **[Sisään: 1, Ulos: 0]**<br>Yhteensä: 1 ENUM (60 arvoa) | Hae double-ominaisuudet (Bid, Ask, Point jne.) | `SymbolInfoDoubleProperty` (60 arvoa) - Ominaisuusvalitsin | - |
| **symbol_info_integer** | **[Sisään: 1, Ulos: 0]**<br>Yhteensä: 1 ENUM (37 arvoa) | Hae integer-ominaisuudet (Digits, Spread jne.) | `SymbolInfoIntegerProperty` (37 arvoa) - Ominaisuusvalitsin | - |
| **symbol_info_string** | **[Sisään: 1, Ulos: 0]**<br>Yhteensä: 1 ENUM (15 arvoa) | Hae string-ominaisuudet (Kuvaus jne.) | `SymbolInfoStringProperty` (15 arvoa) - Ominaisuusvalitsin | - |
| **symbol_info_margin_rate** | **[Sisään: 1, Ulos: 0]**<br>Yhteensä: 1 ENUM (9 arvoa) | Hae marginaalivaatimukset toimeksiantotyypeille | `ENUM_ORDER_TYPE` (9 arvoa) - Toimeksiannon tyyppi | - |
| **symbol_info_tick** | **[Sisään: 0, Ulos: 0]**<br>Yhteensä: 0 ENUMia | Hae viimeisin tick-data aikaleimalla | - | - |
| **symbol_info_session_quote** | **[Sisään: 1, Ulos: 0]**<br>Yhteensä: 1 ENUM (7 arvoa) | Hae noteeraussession ajat | `BMT5_ENUM_DAY_OF_WEEK` (7 arvoa) - Viikonpäivä | - |
| **symbol_info_session_trade** | **[Sisään: 1, Ulos: 0]**<br>Yhteensä: 1 ENUM (7 arvoa) | Hae kauppasession ajat | `BMT5_ENUM_DAY_OF_WEEK` (7 arvoa) - Viikonpäivä | - |
| **symbol_params_many** | **[Sisään: 1, Ulos: 13]**<br>Yhteensä: 14 ENUMia | Hae yksityiskohtaiset parametrit useille symboleille | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (4 arvoa) - Lajittelutila | **13 ENUMia kohteessa SymbolParameters:** BMT5_ENUM_SYMBOL_SECTOR, BMT5_ENUM_SYMBOL_INDUSTRY, BMT5_ENUM_SYMBOL_CHART_MODE, BMT5_ENUM_SYMBOL_CALC_MODE, BMT5_ENUM_SYMBOL_TRADE_MODE, BMT5_ENUM_SYMBOL_TRADE_EXECUTION, BMT5_ENUM_SYMBOL_SWAP_MODE, BMT5_ENUM_DAY_OF_WEEK, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_SYMBOL_ORDER_GTC_MODE, BMT5_ENUM_SYMBOL_OPTION_MODE, BMT5_ENUM_SYMBOL_OPTION_RIGHT |

---

## 📋 3. Positioiden ja toimeksiantojen tiedot (6 metodia)

### 3/6 metodia käyttää ENUMeja (50%)

| Metodi | ENUM-määrä | Kuvaus | Syöte-ENUMit | Tuloste-ENUMit |
|--------|-------------|-------------|-------------|--------------|
| **positions_total** | **[Sisään: 0, Ulos: 0]**<br>Yhteensä: 0 ENUMia | Laske avoimet positiot | - | - |
| **opened_orders** | **[Sisään: 1, Ulos: 6]**<br>Yhteensä: 7 ENUMia | Hae kaikki avatut toimeksiannot ja positiot | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (4 arvoa) - Lajittelutila | **6 ENUMia:**<br>**Kohteessa PositionInfo:** BMT5_ENUM_POSITION_TYPE, BMT5_ENUM_POSITION_REASON<br>**Kohteessa OpenedOrderInfo:** BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME |
| **opened_orders_tickets** | **[Sisään: 0, Ulos: 0]**<br>Yhteensä: 0 ENUMia | Hae vain tikettinumerot (kevyt) | - | - |
| **order_history** | **[Sisään: 1, Ulos: 7]**<br>Yhteensä: 8 ENUMia | Hae historialliset toimeksiannot sivutuksella | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (6 arvoa) - Lajittelutila | **7 ENUMia:**<br>**Kohteessa OrderHistoryData:** BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME<br>**Kohteessa DealHistoryData:** BMT5_ENUM_DEAL_ENTRY_TYPE, BMT5_ENUM_DEAL_TYPE, BMT5_ENUM_DEAL_REASON |
| **positions_history** | **[Sisään: 1, Ulos: 1]**<br>Yhteensä: 2 ENUMia | Hae historialliset positiot P&L:n kera | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (4 arvoa) - Lajittelutila | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` (9 arvoa) - Toimeksiannon tyyppi |
| **tick_value_with_size** | **[Sisään: 0, Ulos: 0]**<br>Yhteensä: 0 ENUMia | Hae tickin arvo ja koko symboleille | - | - |

---

## 📚 4. Markkinasyvyys / DOM (3 metodia)

### 1/3 metodia käyttää ENUMeja (33%)

| Metodi | ENUM-määrä | Kuvaus | Syöte-ENUMit | Tuloste-ENUMit |
|--------|-------------|-------------|-------------|--------------|
| **market_book_add** | **[Sisään: 0, Ulos: 0]**<br>Yhteensä: 0 ENUMia | Tilaa Depth of Market -päivitykset | - | - |
| **market_book_release** | **[Sisään: 0, Ulos: 0]**<br>Yhteensä: 0 ENUMia | Peru DOM-tilaus | - | - |
| **market_book_get** | **[Sisään: 0, Ulos: 1]**<br>Yhteensä: 1 ENUM (4 arvoa) | Hae nykyinen markkinasyvyyden tilannevedos | - | `BookType` (4 arvoa) - Toimeksiannon tyyppi kirjassa: BOOK_TYPE_SELL, BOOK_TYPE_BUY, BOOK_TYPE_SELL_MARKET, BOOK_TYPE_BUY_MARKET |

---

## 💰 5. Trading-operaatiot (6 metodia)

### 6/6 metodia käyttää ENUMeja (100%)

| Metodi | ENUM-määrä | Kuvaus | Syöte-ENUMit | Tuloste-ENUMit |
|--------|-------------|-------------|-------------|--------------|
| **order_send** | **[Sisään: 2, Ulos: 0]**<br>Yhteensä: 2 ENUMia (13 arvoa) | Lähetä markkina- tai odottava toimeksianto | **2 ENUMia:**<br>`TMT5_ENUM_ORDER_TYPE` (9 arvoa) - Toimeksiannon tyyppi<br>`TMT5_ENUM_ORDER_TYPE_TIME` (4 arvoa) - Toimeksiannon elinaika | - |
| **order_modify** | **[Sisään: 1, Ulos: 0]**<br>Yhteensä: 1 ENUM (4 arvoa) | Muokkaa olemassa olevan toimeksiannon parametreja | `TMT5_ENUM_ORDER_TYPE_TIME` (4 arvoa) - Toimeksiannon elinaika | - |
| **order_close** | **[Sisään: 0, Ulos: 1]**<br>Yhteensä: 1 ENUM (3 arvoa) | Sulje markkina- tai odottava toimeksianto | - | `MRPC_ORDER_CLOSE_MODE` (3 arvoa): MRPC_MARKET_ORDER_CLOSE, MRPC_MARKET_ORDER_PARTIAL_CLOSE, MRPC_PENDING_ORDER_REMOVE |
| **order_check** | **[Sisään: 4, Ulos: 0]**<br>Yhteensä: 4 ENUMia (23 arvoa) | Validoi toimeksianto ennen lähetystä | **4 ENUMia kohteessa MrpcMqlTradeRequest:**<br>`MRPC_ENUM_TRADE_REQUEST_ACTIONS` (6 arvoa) - Kauppatoiminnon tyyppi<br>`ENUM_ORDER_TYPE_TF` (9 arvoa) - Toimeksiannon tyyppi<br>`MRPC_ENUM_ORDER_TYPE_FILLING` (4 arvoa) - Toimeksiannon täyttökäytäntö<br>`MRPC_ENUM_ORDER_TYPE_TIME` (4 arvoa) - Toimeksiannon elinaika | - |
| **order_calc_margin** | **[Sisään: 1, Ulos: 0]**<br>Yhteensä: 1 ENUM (9 arvoa) | Laske vaadittu marginaali | `ENUM_ORDER_TYPE_TF` (9 arvoa) - Toimeksiannon tyyppi | - |
| **order_calc_profit** | **[Sisään: 1, Ulos: 0]**<br>Yhteensä: 1 ENUM (9 arvoa) | Laske mahdollinen voitto/tappio | `ENUM_ORDER_TYPE_TF` (9 arvoa) - Toimeksiannon tyyppi | - |

---

## 📡 6. Streaming-metodit (5 metodia)

### 3/5 metodia käyttää ENUMeja (60%)

| Metodi | ENUM-määrä | Kuvaus | Syöte-ENUMit | Tuloste-ENUMit |
|--------|-------------|-------------|-------------|--------------|
| **on_symbol_tick** | **[Sisään: 0, Ulos: 0]**<br>Yhteensä: 0 ENUMia | Striimaa tick-data (Bid/Ask-päivitykset) | - | - |
| **on_trade** | **[Sisään: 0, Ulos: 1]**<br>Yhteensä: 11 ENUMia (75 arvoa) | Striimaa kauppatapahtumat | - | **1 suora + 10 sisäkkäisissä rakenteissa:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 arvoa) - OnTradeData.type<br>2-11. **Kohteen event_data sisäkkäisrakenteissa:** SUB_ENUM_POSITION_TYPE (2), SUB_ENUM_POSITION_REASON (4), SUB_ENUM_ORDER_TYPE (9), SUB_ENUM_ORDER_STATE (10), SUB_ENUM_DEAL_TYPE (18), SUB_ENUM_ORDER_TYPE_TIME (4), SUB_ENUM_ORDER_TYPE_FILLING (4), SUB_ENUM_ORDER_REASON (7), SUB_ENUM_DEAL_ENTRY (4), SUB_ENUM_DEAL_REASON (11) |
| **on_position_profit** | **[Sisään: 0, Ulos: 1]**<br>Yhteensä: 1 ENUM (2 arvoa) | Striimaa position P&L-päivitykset | - | `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 arvoa) - Tapahtuman tyyppi OnPositionProfitData.type-kentässä |
| **on_positions_and_pending_orders_tickets** | **[Sisään: 0, Ulos: 0]**<br>Yhteensä: 0 ENUMia | Striimaa tikettimuutokset | - | - |
| **on_trade_transaction** | **[Sisään: 0, Ulos: 9]**<br>Yhteensä: 9 ENUMia (107 arvoa) | Striimaa kauppatransaktiotapahtumat | - | **11 ENUM-kenttää 9 eri tyypistä:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 arvoa) - OnTradeTransactionData.type<br>2-6. **Kohteessa MqlTradeTransaction:** SUB_ENUM_TRADE_TRANSACTION_TYPE (11 arvoa), SUB_ENUM_ORDER_TYPE (9 arvoa), SUB_ENUM_ORDER_STATE (10 arvoa), SUB_ENUM_DEAL_TYPE (18 arvoa), SUB_ENUM_ORDER_TYPE_TIME (4 arvoa)<br>7-10. **Kohteessa MqlTradeRequest:** SUB_ENUM_TRADE_REQUEST_ACTIONS (7 arvoa), SUB_ENUM_ORDER_TYPE (9 arvoa), SUB_ENUM_ORDER_TYPE_FILLING (4 arvoa), SUB_ENUM_ORDER_TYPE_TIME (4 arvoa)<br>11. **Kohteessa MqlTradeResult:** MqlErrorTradeCode (42 arvoa) |

---

## Tärkeitä huomioita

### Python-ENUMien käyttö

Python käyttää ENUMeja protobuf-moduulien kautta:

**Oikein:**
```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# ENUMin käyttö
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
```

**Väärin:**
```python
ACCOUNT_BALANCE  # NameError: name 'ACCOUNT_BALANCE' is not defined
```

### Erikoistapaukset

**1. AccountInfoInteger ja SymbolInfoInteger:**

- Jotkin ominaisuudet palauttavat arvoja, jotka **edustavat ENUMeja**, mutta ne palautetaan tyyppinä `int64`

- Nämä **EIVÄT ole tyypitettyjä ENUMeja**, vaan pelkkiä numeroita!

**2. ReturnedCode:**

- ReturnedCode-kenttä trading-operaatioissa **EI ole ENUM**

- Se on tavallinen uint32-operaation paluukoodi

---

## Katso myös

- [MT5Account — Master Overview](../MT5Account/MT5Account.Master.Overview.md) — kaikki matalan tason metodit ryhmiteltyinä (Tili, Symboli, Positiot ja toimeksiannot, Markkinasyvyys, Trading, Streaming).
- [Paluukoodien viite](RETURN_CODES_REFERENCE.md) — kaupan paluukoodit (eivät enumeja).
- [Sanasto → Enumit](GLOSSARY.md) — miten enumeja käytetään protobuf-moduuleista.

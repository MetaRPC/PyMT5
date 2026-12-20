# Protobuf Inspector - interaktiivinen tyyppiselain

> **Interaktiivinen kehittäjätyökalu MT5-protobuf-tyyppien, -kenttien, -enumien ja tietorakenteiden tutkimiseen MT5:n gRPC-API:sta**

---

## 🏛️ Mitä tämä työkalu tekee

Protobuf Inspector on **interaktiivinen komentorivityökalu**, joka auttaa tutkimaan MT5:n gRPC-API:n rakennetta:

- Interaktiivinen haku tyypeille, kentille ja enumeille
- Protobuf-viestirakenteiden reaaliaikainen inspektointi
- Kenttätason löytäminen - selvitä, mitkä tyypit sisältävät tietyt kentät
- Kenttätyypin löytäminen - etsi kentät niiden tietotyypin mukaan (double, string, enum jne.)
- Enum-arvojen tutkiminen - näe kaikki mahdolliset enum-arvot
- Enumin käytön seuranta - selvitä, missä tiettyjä enumeja käytetään
- Tyyppien selaus suodattimilla - listaa tyypit kategorioittain
- JSON-vienti - vie tyyppirakenteet dokumentointia varten
- Tilastoanalyysi - kenttätyypit, enum-määrät, kattavat mittarit

!!! note "Tämän oppaan luvut ovat elävä tilannekuva"
    Alla olevat lukumäärät ja esimerkkitulosteet on otettu nykyisestä `MetaRpcMT5`-protobuf-paketista. Ne **kasvavat API:n kehittyessä**, joten oma ajosi voi näyttää eri kokonaismääriä — aja `stats` ja komennot itse saadaksesi elävät arvot. Komennot ja työnkulku pysyvät samoina.

---

## 🏁 Aloittaminen

### Inspektorin ajaminen

```bash
cd examples
python main.py inspect
```

Näet interaktiivisen kehotteen:

```
===========================================================
MT5 PROTOBUF -TYYPPIEN INSPEKTORI
===========================================================

  Löytyi 216 protobuf-viestityyppiä
  Löytyi 60 enum-tyyppiä

  Kirjoita 'help' nähdäksesi käytettävissä olevat komennot
  Kirjoita 'list' nähdäksesi kaikki tyypit
===========================================================

>
```

---

## 🧰 Käytettävissä olevat komennot

| Komento | Kuvaus | Esimerkki |
|---------|-------------|---------|
| `list` or `ls` | Näytä kaikki käytettävissä olevat protobuf-tyypit | `list` |
| `list --request` | Näytä vain Request-tyypit | `list --request` |
| `list --reply` | Näytä vain Reply-tyypit | `list --reply` |
| `list --data` | Näytä vain Data-tyypit | `list --data` |
| `list --info` | Näytä vain Info-tyypit | `list --info` |
| `<TypeName>` | Inspektoi tietyn tyypin rakenne | `PositionInfo` |
| `search <text>` or `find <text>` | Etsi tekstiä sisältäviä tyyppejä | `search Order` |
| `field <name>` | Etsi kaikki tyypit, joissa on tietty kenttä | `field ticket` |
| `findtype <type>` | Etsi kaikki tietyn tyypin kentät | `findtype double` |
| `enum <name>` | Näytä kaikki enum-arvot | `enum ENUM_ORDER_TYPE_TF` |
| `whereenum <name>` | Etsi, missä enumia käytetään | `whereenum ENUM_ORDER_TYPE_TF` |
| `export <TypeName>` | Vie tyyppirakenne JSON:iin | `export PositionInfo` |
| `stats` | Näytä yksityiskohtaiset tilastot | `stats` |
| `help` or `?` | Näytä ohjeviesti | `help` |
| `exit` or `quit` | Poistu inspektorista | `exit` |

---

## Käytännön esimerkit

### Esimerkki 1: Selvitä, mitä kenttiä PositionInfolla on

**Komento:**
```
> PositionInfo
```

**Tuloste:**
```
===========================================================
TYYPPI: PositionInfo
===========================================================
KENTÄT (20):
-----------------------------------------------------------
  #  1 index                          : uint32
  #  2 ticket                         : uint64
  #  3 open_time                      : Timestamp
  #  4 volume                         : double
  #  5 price_open                     : double
  #  6 stop_loss                      : double
  #  7 take_profit                    : double
  #  8 price_current                  : double
  #  9 swap                           : double
  # 10 profit                         : double
  # 11 last_update_time               : Timestamp
  # 12 type                           : BMT5_ENUM_POSITION_TYPE
  # 13 magic_number                   : int64
  # 14 identifier                     : int64
  # 15 reason                         : BMT5_ENUM_POSITION_REASON
  # 16 symbol                         : string
  # 17 comment                        : string
  # 18 external_id                    : string
  # 19 position_commission            : double
  # 20 account_login                  : int64
```

---

### Esimerkki 2: Selvitä, millä tyypeillä on "ticket"-kenttä

**Komento:**
```
> field ticket
```

**Tuloste:**
```
TÄSMÄLLINEN OSUMA: kenttä 'ticket' löytyi kohteista:
-----------------------------------------------------------
    1. DealHistoryData
    2. HistoryOrderInfo
    3. OnPositionProfitPositionInfo
    4. OnTradeHistoryDealInfo
    5. OnTradeHistoryOrderInfo
    6. OnTradeOrderInfo
    7. OnTradePositionInfo
    8. OpenedOrderInfo
    9. OrderCloseRequest
   10. OrderHistoryData
   11. OrderModifyRequest
   12. PositionInfo

OSITTAISET OSUMAT (kenttä sisältää 'ticket'):
-----------------------------------------------------------
    1. MqlTradeRequest
    2. MqlTradeResult
    3. MqlTradeTransaction
    4. OnPositionsAndPendingOrdersTicketsData
    5. OpenedOrdersTicketsData
    6. PositionHistoryInfo
```

---

### Esimerkki 3: Näe kaikki ORDER_TYPE-enumin arvot

**Komento:**
```
> enum ENUM_ORDER_TYPE_TF
```

**Tuloste:**
```
ENUM: ENUM_ORDER_TYPE_TF
===========================================================
  ORDER_TYPE_TF_BUY                        = 0
  ORDER_TYPE_TF_SELL                       = 1
  ORDER_TYPE_TF_BUY_LIMIT                  = 2
  ORDER_TYPE_TF_SELL_LIMIT                 = 3
  ORDER_TYPE_TF_BUY_STOP                   = 4
  ORDER_TYPE_TF_SELL_STOP                  = 5
  ORDER_TYPE_TF_BUY_STOP_LIMIT             = 6
  ORDER_TYPE_TF_SELL_STOP_LIMIT            = 7
  ORDER_TYPE_TF_CLOSE_BY                   = 8
```

---

### Esimerkki 3a: Näe streaming-tapahtuman ORDER_TYPE-enum

**Komento:**
```
> enum SUB_ENUM_ORDER_TYPE
```

**Tuloste:**
```
ENUM: SUB_ENUM_ORDER_TYPE
===========================================================
  SUB_ORDER_TYPE_BUY                       = 0
  SUB_ORDER_TYPE_SELL                      = 1
  SUB_ORDER_TYPE_BUY_LIMIT                 = 2
  SUB_ORDER_TYPE_SELL_LIMIT                = 3
  SUB_ORDER_TYPE_BUY_STOP                  = 4
  SUB_ORDER_TYPE_SELL_STOP                 = 5
  SUB_ORDER_TYPE_BUY_STOP_LIMIT            = 6
  SUB_ORDER_TYPE_SELL_STOP_LIMIT           = 7
  SUB_ORDER_TYPE_CLOSE_BY                  = 8
```

**Huom:** Käytä `SUB_ENUM_*`-enumeja streaming-tapahtumiin (on_trade, on_trade_transaction jne.) ja `ENUM_*_TF`-enumeja trading-funktioihin (order_send, order_modify jne.).

---

### Esimerkki 4: Etsi kaikki "Position"-aiheiset tyypit

**Komento:**
```
> search Position
```

**Tuloste:**
```
LÖYTYI 16 TYYPPIÄ, JOTKA VASTAAVAT 'Position':
-----------------------------------------------------------
    1. OnPositionProfitData
    2. OnPositionProfitPositionInfo
    3. OnPositionProfitReply
    4. OnPositionProfitRequest
    5. OnPositionsAndPendingOrdersTicketsData
    6. OnPositionsAndPendingOrdersTicketsReply
    7. OnPositionsAndPendingOrdersTicketsRequest
    8. OnTradePositionInfo
    9. OnTradePositionUpdate
   10. PositionHistoryInfo
   11. PositionInfo
   12. PositionsHistoryData
   13. PositionsHistoryReply
   14. PositionsHistoryRequest
   15. PositionsTotalData
   16. PositionsTotalReply
```

---

### Esimerkki 5: Näytä kaikki käytettävissä olevat tyypit

**Komento:**
```
> list
```

**Tuloste:**
```
KÄYTETTÄVISSÄ OLEVAT PROTOBUF-TYYPIT (216)
-----------------------------------------------------------

[Request] (64 tyyppiä):
    1. AccountInfoDoubleRequest
    2. AccountInfoIntegerRequest
    3. AccountInfoStringRequest
    ...

[Reply] (60 tyyppiä):
    1. AccountInfoDoubleReply
    2. AccountInfoIntegerReply
    ...

[Data] (61 tyyppiä):
    1. AccountInfoDoubleData
    2. AccountSummaryData
    3. AllHistoryOrdersData
    ...

[Info] (12 tyyppiä):
    1. HistoryOrderInfo
    2. MrpcMqlBookInfo
    3. OnEventAccountInfo
    4. OnPositionProfitPositionInfo
    5. OnTradeHistoryDealInfo
    ...

[Other] (19 tyyppiä):
    1. ConnectStreamEvent
    2. EaLogRow
    3. MqlTradeResult
    ...
```

---

### Esimerkki 6: Etsi kaikki double-kentät

**Komento:**
```
> findtype double
```

**Tuloste:**
```
TYYPIN 'double' KENTÄT (228 kenttää):
===========================================================

  AccountInfoDoubleData:
    - requested_value

  AccountSummaryData:
    - account_balance
    - account_credit
    - account_equity

  DealHistoryData:
    - commission
    - fee
    - price
    - profit
    - stop_loss
    - swap
    - take_profit
    - volume

  PositionInfo:
    - position_commission
    - price_current
    - price_open
    - profit
    - stop_loss
    - swap
    - take_profit
    - volume

  ... (ja lisää)
```

---

### Esimerkki 7: Etsi, missä enumia käytetään

**Komento:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**Tuloste:**
```
ENUM 'ENUM_ORDER_TYPE_TF' KÄYTÖSSÄ (3 kentässä):
===========================================================

  MrpcMqlTradeRequest:
    - order_type

  OrderCalcMarginRequest:
    - order_type

  OrderCalcProfitRequest:
    - order_type
```

---

### Esimerkki 8: Vie tyyppi JSON:iin

**Komento:**
```
> export PositionInfo
```

**Tuloste:**
```
TYYPPI: PositionInfo (JSON-vienti)
===========================================================
{
  "type_name": "PositionInfo",
  "full_name": "mt5_term_api.PositionInfo",
  "fields": [
    {
      "number": 1,
      "name": "index",
      "type": "uint32",
      "label": "optional"
    },
    {
      "number": 2,
      "name": "ticket",
      "type": "uint64",
      "label": "optional"
    },
    {
      "number": 12,
      "name": "type",
      "type": "BMT5_ENUM_POSITION_TYPE",
      "label": "optional",
      "enum_name": "BMT5_ENUM_POSITION_TYPE",
      "enum_values": {
        "BMT5_POSITION_TYPE_BUY": 0,
        "BMT5_POSITION_TYPE_SELL": 1
      }
    },
    ...
  ]
}
```

---

### Esimerkki 9: Näytä tilastot

**Komento:**
```
> stats
```

**Tuloste:**
```
PROTOBUF INSPECTOR -TILASTOT
===========================================================

Viestityypit: 216 yhteensä
-----------------------------------------------------------
  Request         :  64 tyyppiä
  Reply           :  60 tyyppiä
  Data            :  61 tyyppiä
  Info            :  12 tyyppiä
  Other           :  19 tyyppiä

Enum-tyypit: 60 yhteensä
-----------------------------------------------------------
  Enum-arvoja yhteensä  : 644

  5 suurinta enumia:
    BMT5_ENUM_SYMBOL_INDUSTRY                : 152 arvoa
    SymbolInfoDoubleProperty                 :  60 arvoa
    SymbolInfoIntegerProperty                :  37 arvoa
    EnumOpenTerminalChartWithEaChatPeriod    :  22 arvoa
    BMT5_ENUM_DEAL_TYPE                      :  18 arvoa

Kenttätyypit: 167 erillistä tyyppiä
-----------------------------------------------------------
  10 yleisintä kenttätyyppiä:
    double               : 228 kenttää
    string               : 167 kenttää
    int64                :  66 kenttää
    error                :  62 kenttää
    int32                :  53 kenttää
    timestamp            :  49 kenttää
    uint64               :  43 kenttää
    bool                 :  36 kenttää
    uint32               :  24 kenttää
    bmt5_enum_order_type :   4 kenttää

Kenttiä yhteensä: 945
===========================================================
```

---

### Esimerkki 10: Listaa vain Request-tyypit

**Komento:**
```
> list --request
```

**Tuloste:**
```
REQUEST-TYYPIT
-----------------------------------------------------------

[Request] (64 tyyppiä):
    1. AccountInfoDoubleRequest
    2. AccountInfoIntegerRequest
    3. AccountInfoStringRequest
    4. AccountSummaryRequest
    5. AllHistoryOrdersRequest
    6. AttachEaRequest
    7. CheckConnectRequest
    8. ConnectByTokenRequest
    9. ConnectExRequest
   10. ConnectRequest
   11. MarketBookAddRequest
   12. MarketBookGetRequest
   13. OpenedOrdersRequest
   14. OrderCalcMarginRequest
   15. OrderCalcProfitRequest
   16. OrderCheckRequest
   17. OrderCloseRequest
   18. OrderModifyRequest
   19. OrderSendRequest
   20. SymbolInfoDoubleRequest
    ... (ja lisää)
```

---

## 📦 Yleiset käyttötapaukset

### KÄYTTÖTAPAUS 1: "'field not found' -virhe"

**Ongelma:** Koodisi lukee `position.balance`, mutta se ei toimi

**Ratkaisu:**
```
> field balance
```

**Tulos:** Näyttää, millä tyypeillä todella on balance-kenttä
```
EXACT MATCH: field 'balance' found in:
-----------------------------------------------------------
    1. OnEventAccountInfo

PARTIAL MATCHES (field contains 'balance'):
-----------------------------------------------------------
    1. AccountSummaryData
    2. MrpcMqlTradeCheckResult
```

**Korjaus:** Saldo on tilillä, ei positiossa — lue `AccountSummaryData.account_balance` (`MT5Service.get_account_summary()`:n tai `MT5Sugar.balance`:n kautta).

---

### KÄYTTÖTAPAUS 2: "Mitä kenttiä X:llä on?"

**Ongelma:** Et tiedä, mitä dataa `PositionInfo`:ssa on

**Ratkaisu:**
```
> PositionInfo
```

**Tulos:** Näyttää kaikki 20 kenttää (ticket, type, symbol, profit jne.)

---

### KÄYTTÖTAPAUS 3: "Mitkä ovat kelvolliset enum-arvot?"

**Ongelma:** Et tiedä, mitä arvoa käyttää `order_type`:lle

**Ratkaisu:**
```
> enum ENUM_ORDER_TYPE_TF
```

**Tulos:** Näyttää kaikki arvot:
```
ORDER_TYPE_TF_BUY = 0
ORDER_TYPE_TF_SELL = 1
ORDER_TYPE_TF_BUY_LIMIT = 2
ORDER_TYPE_TF_SELL_LIMIT = 3
...
```

---

### KÄYTTÖTAPAUS 4: "Pitää löytää positioihin liittyvät tyypit"

**Ongelma:** Tutkit API:a ja tarvitset kaikki positioihin liittyvät rakenteet

**Ratkaisu:**
```
> search Position
```

**Tulos:** Näyttää kaikki 16 tyyppiä, joiden nimessä on "Position"

---

### KÄYTTÖTAPAUS 5: "Haluat selata saatavilla olevaa"

**Ongelma:** Uusi API:n parissa, haluat tutkia

**Ratkaisu:**
```
> list
```

**Tulos:** Näyttää kaikki saatavilla olevat tyypit kategorioittain ryhmiteltyinä

---

### KÄYTTÖTAPAUS 6: "Tarvitset kaikki hintakentät"

**Ongelma:** Haluat löytää kaikki hintoihin liittyvät kentät API:sta

**Ratkaisu:**
```
> findtype double
```

**Tulos:** Näyttää kaikki double-kentät (hinnat, volyymit, voitot jne.) tyypeittäin ryhmiteltyinä

---

### KÄYTTÖTAPAUS 7: "Missä tätä enumia käytetään?"

**Ongelma:** Sinulla on enum ja sinun pitää tietää, mitkä tyypit käyttävät sitä

**Ratkaisu:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**Tulos:** Näyttää kaikki tyypit ja kentät, jotka käyttävät tätä enumia

---

### KÄYTTÖTAPAUS 8: "Luo dokumentaatio"

**Ongelma:** Sinun pitää dokumentoida tyyppirakenne tiimille tai ulkoisille työkaluille

**Ratkaisu:**
```
> export PositionInfo
```

**Tulos:** Saat täydellisen JSON-rakenteen kenttänumeroineen, -tyyppeineen ja enum-arvoineen

---

## ℹ️ Tilastot

Kun ajat inspektorin, se tarjoaa täyden kattavuuden nykyiseen protobuf-pakettiin:

- **Viestityyppejä yhteensä:** 216 (kaikki MT5:n gRPC-protobuf-viestityypit)
- **Enumeja yhteensä:** 60 (644 enum-arvolla)
- **Kenttiä yhteensä:** 945 (kaikissa tyypeissä)
- **Kenttätyyppejä:** 167 erillistä protobuf-tyyppiä
- **Kattavuus:** 100 % skannatuista MT5:n gRPC-moduuleista

---

## Tärkeät enumit (usein käytetyt)

| Enumin nimi | Kuvaus | Yleiset arvot |
|-----------|-------------|---------------|
| `ENUM_ORDER_TYPE_TF` | Toimeksiantotyypit (trade-funktiot) | BUY, SELL, BUY_LIMIT, SELL_LIMIT, BUY_STOP, SELL_STOP (9 arvoa) |
| `TMT5_ENUM_ORDER_TYPE` | Toimeksiantotyypit (order_send) | TMT5_ORDER_TYPE_BUY, …_SELL, …_BUY_LIMIT jne. (9 arvoa) |
| `SUB_ENUM_ORDER_TYPE` | Toimeksiantotyypit (streaming-tapahtumat) | SUB_ORDER_TYPE_BUY, SUB_ORDER_TYPE_SELL jne. (9 arvoa) |
| `BMT5_ENUM_POSITION_TYPE` | Position suunta | BMT5_POSITION_TYPE_BUY, …_SELL (2 arvoa) |
| `BMT5_ENUM_ORDER_STATE` | Toimeksiannon tilat | STARTED, PLACED, CANCELED, PARTIAL, FILLED, REJECTED (10 arvoa) |
| `SUB_ENUM_DEAL_TYPE` | Kauppatyypit (streaming) | SUB_DEAL_TYPE_BUY, SUB_DEAL_TYPE_SELL jne. (18 arvoa) |
| `BMT5_ENUM_DEAL_REASON` | Kaupan suorituksen syy | Client, Expert, SL, TP, Mobile (11 arvoa) |
| `BMT5_ENUM_POSITION_REASON` | Miksi positio avattiin | Client, Mobile, Web, Expert, SL, TP, SO (7 arvoa) |
| `SymbolInfoDoubleProperty` | Symbolin hintaominaisuudet | BID, ASK, POINT, SWAP_LONG, SWAP_SHORT (60 arvoa) |
| `SymbolInfoIntegerProperty` | Symbolin integer-ominaisuudet | DIGITS, SPREAD, TRADE_MODE jne. (37 arvoa) |
| `AccountInfoDoublePropertyType` | Tilin double-ominaisuudet | BALANCE, EQUITY, MARGIN jne. (14 arvoa) |

**Huom:** Enumin nimen etuliitteet osoittavat sen käyttöyhteyden:

- `TMT5_*` / `ENUM_*_TF` - trading-funktioiden enumit (order_send, order_calc_*)
- `BMT5_*` - MT5:n perus-enumit (positiot, toimeksiannot, historiallinen data, syyt)
- `SUB_*` - tilaus-/streaming-enumit (reaaliaikaiset tapahtumat)

---

## Ominaisuudet

| Ominaisuus | Kuvaus |
|---------|-------------|
| **Haku ei erottele kirjainkokoa** | `search Order` = `search order` |
| **Kentän osittaishaku** | `field profit` löytää sekä `profit`:n että `take_profit`:n |
| **Tyyppien kategorisointi** | Näyttää `[Request]`-, `[Reply]`-, `[Data]`-, `[Info]`-tagit |
| **Kategoriasuodatus** | `list --request`, `list --reply` jne. |
| **Kenttätyyppihaku** | `findtype double` löytää kaikki double-kentät |
| **Enumin käytön seuranta** | `whereenum <name>` näyttää, missä enumia käytetään |
| **JSON-vienti** | `export <TypeName>` tulostaa jäsennellyn JSON:in |
| **Yksityiskohtaiset tilastot** | `stats` näyttää kattavat mittarit |
| **Taulukkoindikaattorit** | `[]`-pääte toistuville/taulukkokentille |
| **Protobuf-kenttänumerot** | Näyttää kentän `#N` jokaiselle kentälle |
| **Älykkäät virheviestit** | Ehdottaa vaihtoehtoja, kun tyyppiä ei löydy |

---

## Esimerkki interaktiivisesta istunnosta

```bash
$ cd examples
$ python main.py inspect

===========================================================
MT5 PROTOBUF -TYYPPIEN INSPEKTORI
===========================================================

> search Order
LÖYTYI 40 TYYPPIÄ, JOTKA VASTAAVAT 'Order':
-----------------------------------------------------------
    1. AllHistoryOrdersData
    2. HistoryOrderInfo
    3. OnTradeOrderInfo
    4. OpenedOrderInfo
    5. OpenedOrdersData
    6. OrderCalcMarginRequest
    7. OrderCheckRequest
    8. OrderCloseRequest
    9. OrderModifyRequest
   10. OrderSendRequest
   ...

> OpenedOrderInfo
===========================================================
TYYPPI: OpenedOrderInfo
===========================================================
KENTÄT (24):
-----------------------------------------------------------
  #  1 index                          : uint32
  #  2 ticket                         : uint64
  #  3 price_current                  : double
  #  4 price_open                     : double
  #  5 stop_limit                     : double
  #  6 stop_loss                      : double
  #  7 take_profit                    : double
  #  8 volume_current                 : double
  #  9 volume_initial                 : double
  # 10 magic_number                   : int64
  # 11 reason                         : int32
  # 12 type                           : BMT5_ENUM_ORDER_TYPE
  # 13 state                          : BMT5_ENUM_ORDER_STATE
  # 14 time_expiration                : Timestamp
  # 15 time_setup                     : Timestamp
  # 16 time_done                      : Timestamp
  # 17 type_filling                   : BMT5_ENUM_ORDER_TYPE_FILLING
  # 18 type_time                      : BMT5_ENUM_ORDER_TYPE_TIME
  # 19 position_id                    : int64
  # 20 position_by_id                 : int64
  # 21 symbol                         : string
  # 22 external_id                    : string
  # 23 comment                        : string
  # 24 account_login                  : int64

> field magic
TÄSMÄLLINEN OSUMA: kenttä 'magic' löytyi kohteista:
-----------------------------------------------------------
    1. HistoryOrderInfo
    2. MqlTradeRequest
    3. OnTradeHistoryDealInfo
    4. OnTradeHistoryOrderInfo
    5. OnTradeOrderInfo
    6. OnTradePositionInfo
    7. PositionHistoryInfo

OSITTAISET OSUMAT (kenttä sisältää 'magic'):
-----------------------------------------------------------
    1. MrpcMqlTradeRequest
    2. OpenedOrderInfo
    3. OrderHistoryData
    4. PositionInfo

> enum BMT5_ENUM_ORDER_STATE
===========================================================
ENUM: BMT5_ENUM_ORDER_STATE
===========================================================
  BMT5_ORDER_STATE_STARTED                 = 0
  BMT5_ORDER_STATE_PLACED                  = 1
  BMT5_ORDER_STATE_CANCELED                = 2
  BMT5_ORDER_STATE_PARTIAL                 = 3
  BMT5_ORDER_STATE_FILLED                  = 4
  BMT5_ORDER_STATE_REJECTED                = 5
  BMT5_ORDER_STATE_EXPIRED                 = 6
  BMT5_ORDER_STATE_REQUEST_ADD             = 7
  BMT5_ORDER_STATE_REQUEST_MODIFY          = 8
  BMT5_ORDER_STATE_REQUEST_CANCEL          = 9

> whereenum ENUM_ORDER_TYPE_TF
ENUM 'ENUM_ORDER_TYPE_TF' KÄYTÖSSÄ (3 kentässä):
===========================================================

  MrpcMqlTradeRequest:
    - order_type

  OrderCalcMarginRequest:
    - order_type

  OrderCalcProfitRequest:
    - order_type

> exit

[+] Näkemiin!
```

---

## Toteutuksen yksityiskohdat

Protobuf Inspector käyttää Python-reflektiota:

1. Rekisteröi kaikki protobuf-tyypit käynnistyksessä
2. Rakentaa muistinvaraiset indeksit:
   - Kenttänimet → Tyypit -kuvaus
   - Kenttätyypit → Kentät -kuvaus
   - Enum-nimet → Käyttö -kuvaus
3. Tarjoaa välittömän haun ja etsinnän
4. Muotoilee tulosteen selkeästi ja rakenteisesti
5. Vie JSON:iin täydellä metadatalla

**Lähdetiedosto:** `examples/0_common/16_protobuf_inspector.py`

**Skannatut moduulit:**

- `mt5_term_api_account_helper_pb2`
- `mt5_term_api_account_information_pb2`
- `mt5_term_api_market_info_pb2`
- `mt5_term_api_trade_functions_pb2`
- `mt5_term_api_trading_helper_pb2`
- `mt5_term_api_subscriptions_pb2` (streaming-tapahtumat, SUB_ENUM_*-enumit)
- `mt5_term_api_connection_pb2` (yhteyden hallinta)

---

## Tekniset huomiot

- **MT5-yhteyttä ei tarvita** - Tämä on puhtaasti offline-työkalu, joka inspektoi tyyppimäärityksiä
- **Täysi kattavuus** - Kaikki tyypit ja enumit skannatuista MT5:n gRPC-moduuleista
- **Välitön haku** - Muistinvaraiset indeksit nopeaan etsintään
- **Vain kehitykseen** - Ei tarkoitettu tuotantokäyttöön
- **Python-reflektio** - Käyttää protobuf DESCRIPTOR -API:a introspektioon
- **JSON-vienti** - Yhteensopiva ulkoisten dokumentointityökalujen kanssa

---

## Milloin käyttää tätä työkalua

**Käytä inspektoria kun:**

- Opettelet MT5:n gRPC-API:n rakennetta
- Debuggaat "field not found" -virheitä
- Tutkit saatavilla olevia protobuf-tyyppejä
- Etsit enum-arvoja
- Etsit oikeita pyyntö-/vastaustyyppejä API-kutsuille
- Ymmärrät viestirakenteita ennen koodin kirjoittamista
- Tunnistat kaikki tietyn tyypin kentät (esim. kaikki double-kentät)
- Seuraat enumin käyttöä koko API:ssa
- Luot dokumentaatiota tyypeille
- Analysoit API-tilastoja

**Älä käytä seuraaviin:**

- Ajonaikaisen datan inspektointiin (käytä sen sijaan debuggeria)
- Tuotantokoodiin (tämä on kehitystyökalu)
- API-yhteyden testaamiseen (käytä sen sijaan demo-yhteyksiä)

---

## Vinkkejä ja niksejä

1. **Aloita haulla** - Jos tiedät yleisen alueen, käytä ensin `search <keyword>`
2. **Käytä kenttähakua** - Kun näet kentän nimen mutta et tiedä tyyppiä, käytä `field <name>`
3. **Tutki enumit aikaisin** - Enum-arvojen ymmärtäminen säästää debuggausaikaa myöhemmin
4. **List on ystäväsi** - Kun jumissa, selaa saatavilla olevia tyyppejä komennolla `list`
5. **Kirjainkoolla ei ole väliä** - Kirjoita komennot pienillä kirjaimilla, se on nopeampaa
6. **Käytä suodattimia** - `list --request` näyttää vain tarvitsemasi
7. **Etsi tyypin mukaan** - `findtype double` näyttää kaikki hinta-/volyymikentät
8. **Seuraa enumin käyttöä** - `whereenum` näyttää tyyppien väliset suhteet
9. **Vie dokumentaatiota varten** - Käytä `export`:ia luodaksesi JSON:in tiimin dokumentaatioon
10. **Tarkista tilastot** - Käytä `stats`:ia ymmärtääksesi API-rakenteen yleiskuvan

---

## Pika-aloituksen työnkulku

**Aloittelijan työnkulku API:n tutkimiseen:**

```bash
# 1. Käynnistä inspektori
cd examples
python main.py inspect

# 2. Selaa saatavilla olevaa
> list

# 3. Etsi tarvitsemasi
> search Position

# 4. Inspektoi tyyppi
> PositionInfo

# 5. Tarkista enum-arvot
> enum ENUM_ORDER_TYPE_TF

# 6. Etsi liittyvät tyypit
> field ticket

# 7. Etsi kentät tyypin mukaan
> findtype double

# 8. Tarkista enumin käyttö
> whereenum ENUM_ORDER_TYPE_TF

# 9. Hae yksityiskohtaiset tilastot
> stats

# 10. Vie JSON:iin
> export PositionInfo
```

---

## Esimerkki oppimisistunnosta

**Tavoite:** "Haluan sulkea position, mitä tarvitsen?"

```bash
> field ticket
TÄSMÄLLINEN OSUMA: kenttä 'ticket' löytyi kohteista:
-----------------------------------------------------------
    ...
    8. OpenedOrderInfo
    9. OrderCloseRequest
   ...

> OrderCloseRequest
===========================================================
TYYPPI: OrderCloseRequest
===========================================================
KENTÄT (3):
-----------------------------------------------------------
  #  1 ticket                         : uint64
  #  2 volume                         : double
  #  5 slippage                       : int32

# Nyt tiedät:
# - Sulkeminen OrderCloseRequestin kautta (ticket, valinnainen osittainen volume, slippage)
# - Saat takaisin OrderCloseReplyn — tarkista returned_code == 10009 onnistumisen merkiksi
#   (katso RETURN_CODES_REFERENCE.md)
# - Käytännössä MT5Sugar.close_position(ticket) kääri kaiken tämän puolestasi
```

---

## Vianmääritys

**K: Tyyppiä ei löydy**

```
> MyType
[!] Type not found: MyType
    Did you mean: MqlTradeRequest, MqlTradeResult, ...
```

**V:** Käytä hakua osittaisella nimellä löytääksesi samankaltaisia tyyppejä

---

**K: Useita tyyppejä täsmää**

```
> OrderInfo
[!] Multiple types match 'OrderInfo':
    1. HistoryOrderInfo
    2. OnTradeHistoryOrderInfo
    3. OnTradeOrderInfo
    4. OpenedOrderInfo
```

**V:** Valitse tarkka tarkoittamasi (esim. `OpenedOrderInfo` elävälle odottavalle/avoimelle toimeksiannolle).

---

**K: Mikä on ero OpenedOrderInfon ja OrderSendRequestin välillä?**

**V:** Käytä inspektoria:

- `OpenedOrderInfo` - Tiedot olemassa olevasta toimeksiannosta (24 kenttää: state, times, type jne.)
- `OrderSendRequest` - Pyyntö uuden toimeksiannon luomiseksi (13 kenttää toimeksiannon parametreja)

Sääntö:

- `*Request` - Syöte API-metodille (mitä lähetät)
- `*Reply` - Tuloste API-metodilta (mitä vastaanotat)
- `*Info` - Jäsenneltyä dataa entiteeteistä (positio, toimeksianto, kauppa, symboli)
- `*Data` - Vastauksissa palautettavat payload-tietorakenteet

---

**K: Mitkä kentät ovat double vs. int64?**

**V:** Käytä kenttätyyppihakua:

```
> findtype double    # Kaikki hinta-/volyymi-/voittokentät
> findtype int64     # Kaikki ID-/magic-/ticket-kentät
> findtype string    # Kaikki tekstikentät (symbol, comment jne.)
```

---

**K: Missä enumia X käytetään?**

**V:** Käytä enumin käyttöhakua:

```
> whereenum ENUM_ORDER_TYPE_TF
# Näyttää kaikki tyypit ja kentät, jotka käyttävät tätä enumia
```

---

## Komentojen pikaviite

```
PERUSKOMENNOT:
  list               - Näytä kaikki tyypit
  list --request     - Näytä vain Request-tyypit
  <TypeName>         - Inspektoi tyypin rakenne
  search <text>      - Etsi tyyppejä nimellä
  field <name>       - Etsi tyypit, joissa on kenttä
  enum <name>        - Näytä enum-arvot

LISÄÄ KOMENTOJA:
  findtype <type>    - Etsi kentät tyypin mukaan
  whereenum <name>   - Etsi enumin käyttö
  export <TypeName>  - Vie JSON:iin
  stats              - Näytä tilastot

NAVIGOINTI:
  help               - Näytä ohje
  exit               - Poistu inspektorista
```

---

**Seuraavat askeleet:**

- Aja `python main.py inspect` ja tutki!
- Katso [MT5Account Master Overview](../MT5Account/MT5Account.Master.Overview.md) täydellistä API-dokumentaatiota varten
- Kokeile demo-esimerkkejä `examples/`-kansiossa
- Katso [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) virhekoodeja varten
- Katso [USERCODE_SANDBOX_GUIDE.md](USERCODE_SANDBOX_GUIDE.md) koodiesimerkkejä varten

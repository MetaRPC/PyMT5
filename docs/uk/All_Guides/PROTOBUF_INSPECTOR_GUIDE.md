# Protobuf Inspector — інтерактивний оглядач типів

> **Інтерактивна утиліта для розробників, що дає змогу досліджувати типи, поля, enums і структури даних protobuf з API gRPC MT5**

---

## 🏛️ Що робить цей інструмент

Protobuf Inspector — це **інтерактивний інструмент командного рядка**, що допомагає досліджувати структуру API gRPC MT5:

- Інтерактивний пошук типів, полів та enums
- Інспектування структур повідомлень protobuf у реальному часі
- Виявлення на рівні полів — знайти, які типи містять певні поля
- Виявлення за типом поля — знайти поля за їх типом даних (double, string, enum тощо)
- Дослідження значень enum — побачити всі можливі значення enum
- Відстеження використання enum — знайти, де використовуються конкретні enums
- Перегляд типів із фільтрами — перелічити типи за категорією
- Експорт JSON — експортувати структури типів для документації
- Аналіз статистики — типи полів, кількість enum, повні метрики

!!! note "Числа в цьому посібнику — миттєвий знімок"
    Наведені нижче підрахунки та приклади виводу зняті з поточного protobuf-пакета `MetaRpcMT5`. Вони **зростають у міру розвитку API**, тож ваш запуск може показати інші підсумки — запустіть `stats` та команди самостійно, щоб отримати актуальні значення. Команди та робочий процес залишаються тими самими.

---

## 🏁 Початок роботи

### Запуск інспектора

```bash
cd examples
python main.py inspect
```

Ви побачите інтерактивний prompt:

```
===========================================================
ІНСПЕКТОР ТИПІВ PROTOBUF MT5
===========================================================

  Виявлено 216 типів повідомлень protobuf
  Виявлено 60 типів enum

  Введіть 'help', щоб побачити доступні команди
  Введіть 'list', щоб побачити всі типи
===========================================================

>
```

---

## 🧰 Доступні команди

| Команда | Опис | Приклад |
|---------|-------------|---------|
| `list` або `ls` | Показати всі доступні типи protobuf | `list` |
| `list --request` | Показати лише типи Request | `list --request` |
| `list --reply` | Показати лише типи Reply | `list --reply` |
| `list --data` | Показати лише типи Data | `list --data` |
| `list --info` | Показати лише типи Info | `list --info` |
| `<TypeName>` | Інспектувати структуру конкретного типу | `PositionInfo` |
| `search <text>` або `find <text>` | Пошук типів, що містять текст | `search Order` |
| `field <name>` | Знайти всі типи з певним полем | `field ticket` |
| `findtype <type>` | Знайти всі поля певного типу | `findtype double` |
| `enum <name>` | Показати всі значення enum | `enum ENUM_ORDER_TYPE_TF` |
| `whereenum <name>` | Знайти, де використовується enum | `whereenum ENUM_ORDER_TYPE_TF` |
| `export <TypeName>` | Експортувати структуру типу в JSON | `export PositionInfo` |
| `stats` | Показати детальну статистику | `stats` |
| `help` або `?` | Показати довідкове повідомлення | `help` |
| `exit` або `quit` | Вийти з інспектора | `exit` |

---

## Практичні приклади

### Приклад 1: дізнатися, які поля має PositionInfo

**Команда:**
```
> PositionInfo
```

**Вивід:**
```
===========================================================
TYPE: PositionInfo
===========================================================
FIELDS (20):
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

### Приклад 2: знайти, які типи мають поле "ticket"

**Команда:**
```
> field ticket
```

**Вивід:**
```
EXACT MATCH: field 'ticket' found in:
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

PARTIAL MATCHES (field contains 'ticket'):
-----------------------------------------------------------
    1. MqlTradeRequest
    2. MqlTradeResult
    3. MqlTradeTransaction
    4. OnPositionsAndPendingOrdersTicketsData
    5. OpenedOrdersTicketsData
    6. PositionHistoryInfo
```

---

### Приклад 3: переглянути всі значення enum ORDER_TYPE

**Команда:**
```
> enum ENUM_ORDER_TYPE_TF
```

**Вивід:**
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

### Приклад 3a: переглянути enum ORDER_TYPE подій стримінгу

**Команда:**
```
> enum SUB_ENUM_ORDER_TYPE
```

**Вивід:**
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

**Примітка:** використовуйте enums `SUB_ENUM_*` для подій стримінгу (on_trade, on_trade_transaction тощо), а enums `ENUM_*_TF` — для торгових функцій (order_send, order_modify тощо).

---

### Приклад 4: знайти всі типи, пов'язані з "Position"

**Команда:**
```
> search Position
```

**Вивід:**
```
FOUND 16 TYPES MATCHING 'Position':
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

### Приклад 5: показати всі доступні типи

**Команда:**
```
> list
```

**Вивід:**
```
AVAILABLE PROTOBUF TYPES (216)
-----------------------------------------------------------

[Request] (64 types):
    1. AccountInfoDoubleRequest
    2. AccountInfoIntegerRequest
    3. AccountInfoStringRequest
    ...

[Reply] (60 types):
    1. AccountInfoDoubleReply
    2. AccountInfoIntegerReply
    ...

[Data] (61 types):
    1. AccountInfoDoubleData
    2. AccountSummaryData
    3. AllHistoryOrdersData
    ...

[Info] (12 types):
    1. HistoryOrderInfo
    2. MrpcMqlBookInfo
    3. OnEventAccountInfo
    4. OnPositionProfitPositionInfo
    5. OnTradeHistoryDealInfo
    ...

[Other] (19 types):
    1. ConnectStreamEvent
    2. EaLogRow
    3. MqlTradeResult
    ...
```

---

### Приклад 6: знайти всі поля double

**Команда:**
```
> findtype double
```

**Вивід:**
```
FIELDS OF TYPE 'double' (228 fields):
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

  ... (та інші)
```

---

### Приклад 7: знайти, де використовується enum

**Команда:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**Вивід:**
```
ENUM 'ENUM_ORDER_TYPE_TF' USED IN (3 fields):
===========================================================

  MrpcMqlTradeRequest:
    - order_type

  OrderCalcMarginRequest:
    - order_type

  OrderCalcProfitRequest:
    - order_type
```

---

### Приклад 8: експортувати тип у JSON

**Команда:**
```
> export PositionInfo
```

**Вивід:**
```
TYPE: PositionInfo (JSON export)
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

### Приклад 9: показати статистику

**Команда:**
```
> stats
```

**Вивід:**
```
СТАТИСТИКА PROTOBUF INSPECTOR
===========================================================

Типи повідомлень: 216 загалом
-----------------------------------------------------------
  Request         :  64 типи
  Reply           :  60 типів
  Data            :  61 тип
  Info            :  12 типів
  Other           :  19 типів

Типи enum: 60 загалом
-----------------------------------------------------------
  Усього значень enum  : 644

  Топ-5 найбільших enums:
    BMT5_ENUM_SYMBOL_INDUSTRY                : 152 значення
    SymbolInfoDoubleProperty                 :  60 значень
    SymbolInfoIntegerProperty                :  37 значень
    EnumOpenTerminalChartWithEaChatPeriod    :  22 значення
    BMT5_ENUM_DEAL_TYPE                      :  18 значень

Типи полів: 167 різних типів
-----------------------------------------------------------
  Топ-10 найпоширеніших типів полів:
    double               : 228 полів
    string               : 167 полів
    int64                :  66 полів
    error                :  62 поля
    int32                :  53 поля
    timestamp            :  49 полів
    uint64               :  43 поля
    bool                 :  36 полів
    uint32               :  24 поля
    bmt5_enum_order_type :   4 поля

Усього полів: 945
===========================================================
```

---

### Приклад 10: перелічити лише типи Request

**Команда:**
```
> list --request
```

**Вивід:**
```
REQUEST TYPES
-----------------------------------------------------------

[Request] (64 types):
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
    ... (та інші)
```

---

## 📦 Поширені сценарії використання

### СЦЕНАРІЙ 1: «Отримання помилки 'field not found'»

**Проблема:** ваш код читає `position.balance`, але це не працює

**Рішення:**
```
> field balance
```

**Результат:** показує, які типи насправді містять поле balance
```
EXACT MATCH: field 'balance' found in:
-----------------------------------------------------------
    1. OnEventAccountInfo

PARTIAL MATCHES (field contains 'balance'):
-----------------------------------------------------------
    1. AccountSummaryData
    2. MrpcMqlTradeCheckResult
```

**Виправлення:** Balance належить рахунку, а не позиції — читайте `AccountSummaryData.account_balance` (через `MT5Service.get_account_summary()` або `MT5Sugar.balance`).

---

### СЦЕНАРІЙ 2: «Які поля має X?»

**Проблема:** не знаєте, які дані містяться в `PositionInfo`

**Рішення:**
```
> PositionInfo
```

**Результат:** показує всі 20 полів (ticket, type, symbol, profit тощо)

---

### СЦЕНАРІЙ 3: «Які значення enum дійсні?»

**Проблема:** не знаєте, яке значення використати для `order_type`

**Рішення:**
```
> enum ENUM_ORDER_TYPE_TF
```

**Результат:** показує всі значення:
```
ORDER_TYPE_TF_BUY = 0
ORDER_TYPE_TF_SELL = 1
ORDER_TYPE_TF_BUY_LIMIT = 2
ORDER_TYPE_TF_SELL_LIMIT = 3
...
```

---

### СЦЕНАРІЙ 4: «Потрібно знайти типи, пов'язані з позиціями»

**Проблема:** досліджуєте API, потрібно побачити всі структури, пов'язані з позиціями

**Рішення:**
```
> search Position
```

**Результат:** показує всі 16 типів зі словом "Position" в імені

---

### СЦЕНАРІЙ 5: «Хочу переглянути, що доступно»

**Проблема:** ви новачок в API, хочете дослідити

**Рішення:**
```
> list
```

**Результат:** показує всі доступні типи, згруповані за категорією

---

### СЦЕНАРІЙ 6: «Потрібні всі поля цін»

**Проблема:** хочете знайти всі поля, пов'язані з цінами, в API

**Рішення:**
```
> findtype double
```

**Результат:** показує всі поля double (ціни, обсяги, прибутки тощо), згруповані за типом

---

### СЦЕНАРІЙ 7: «Де використовується цей enum?»

**Проблема:** маєте enum, потрібно знати, які типи його використовують

**Рішення:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**Результат:** показує всі типи та поля, що використовують цей enum

---

### СЦЕНАРІЙ 8: «Згенерувати документацію»

**Проблема:** потрібно задокументувати структуру типу для команди або зовнішніх інструментів

**Рішення:**
```
> export PositionInfo
```

**Результат:** отримуєте повну структуру JSON з номерами полів, типами та значеннями enum

---

## ℹ️ Статистика

Коли ви запускаєте інспектор, він забезпечує повне охоплення поточного protobuf-пакета:

- **Усього типів повідомлень:** 216 (усі типи повідомлень protobuf gRPC MT5)
- **Усього Enums:** 60 (з 644 значеннями enum)
- **Усього полів:** 945 (по всіх типах)
- **Типи полів:** 167 різних типів protobuf
- **Охоплення:** 100% просканованих модулів gRPC MT5

---

## Важливі Enums (часто використовувані)

| Назва Enum | Опис | Поширені значення |
|-----------|-------------|---------------|
| `ENUM_ORDER_TYPE_TF` | Типи ордерів (торгові функції) | BUY, SELL, BUY_LIMIT, SELL_LIMIT, BUY_STOP, SELL_STOP (9 значень) |
| `TMT5_ENUM_ORDER_TYPE` | Типи ордерів (order_send) | TMT5_ORDER_TYPE_BUY, …_SELL, …_BUY_LIMIT тощо (9 значень) |
| `SUB_ENUM_ORDER_TYPE` | Типи ордерів (події стримінгу) | SUB_ORDER_TYPE_BUY, SUB_ORDER_TYPE_SELL тощо (9 значень) |
| `BMT5_ENUM_POSITION_TYPE` | Напрямок позиції | BMT5_POSITION_TYPE_BUY, …_SELL (2 значення) |
| `BMT5_ENUM_ORDER_STATE` | Стани ордера | STARTED, PLACED, CANCELED, PARTIAL, FILLED, REJECTED (10 значень) |
| `SUB_ENUM_DEAL_TYPE` | Типи угод (стримінг) | SUB_DEAL_TYPE_BUY, SUB_DEAL_TYPE_SELL тощо (18 значень) |
| `BMT5_ENUM_DEAL_REASON` | Причина виконання угоди | Client, Expert, SL, TP, Mobile (11 значень) |
| `BMT5_ENUM_POSITION_REASON` | Причина відкриття позиції | Client, Mobile, Web, Expert, SL, TP, SO (7 значень) |
| `SymbolInfoDoubleProperty` | Цінові властивості символу | BID, ASK, POINT, SWAP_LONG, SWAP_SHORT (60 значень) |
| `SymbolInfoIntegerProperty` | Цілочисельні властивості символу | DIGITS, SPREAD, TRADE_MODE тощо (37 значень) |
| `AccountInfoDoublePropertyType` | Властивості double рахунку | BALANCE, EQUITY, MARGIN тощо (14 значень) |

**Примітка:** префікси імен enum вказують на контекст їх використання:

- `TMT5_*` / `ENUM_*_TF` — enums торгових функцій (order_send, order_calc_*)
- `BMT5_*` — базові enums MT5 (позиції, ордери, історичні дані, причини)
- `SUB_*` — enums підписки/стримінгу (події в реальному часі)

---

## Можливості

| Можливість | Опис |
|---------|-------------|
| **Пошук без урахування регістру** | `search Order` = `search order` |
| **Частковий збіг поля** | `field profit` знаходить і `profit`, і `take_profit` |
| **Категоризація типів** | Показує теги `[Request]`, `[Reply]`, `[Data]`, `[Info]` |
| **Фільтрація за категоріями** | `list --request`, `list --reply` тощо |
| **Пошук за типом поля** | `findtype double` знаходить усі поля double |
| **Відстеження використання enum** | `whereenum <name>` показує, де використовується enum |
| **Експорт JSON** | `export <TypeName>` виводить структурований JSON |
| **Детальна статистика** | `stats` показує повні метрики |
| **Індикатори масивів** | суфікс `[]` для repeated/масивних полів |
| **Номери полів protobuf** | Показує `#N` для кожного поля |
| **Розумні повідомлення про помилки** | Пропонує альтернативи, коли тип не знайдено |

---

## Приклад інтерактивної сесії

```bash
$ cd examples
$ python main.py inspect

===========================================================
ІНСПЕКТОР ТИПІВ PROTOBUF MT5
===========================================================

> search Order
FOUND 40 TYPES MATCHING 'Order':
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
TYPE: OpenedOrderInfo
===========================================================
FIELDS (24):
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
EXACT MATCH: field 'magic' found in:
-----------------------------------------------------------
    1. HistoryOrderInfo
    2. MqlTradeRequest
    3. OnTradeHistoryDealInfo
    4. OnTradeHistoryOrderInfo
    5. OnTradeOrderInfo
    6. OnTradePositionInfo
    7. PositionHistoryInfo

PARTIAL MATCHES (field contains 'magic'):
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
ENUM 'ENUM_ORDER_TYPE_TF' USED IN (3 fields):
===========================================================

  MrpcMqlTradeRequest:
    - order_type

  OrderCalcMarginRequest:
    - order_type

  OrderCalcProfitRequest:
    - order_type

> exit

[+] До побачення!
```

---

## Деталі реалізації

Protobuf Inspector використовує рефлексію Python, щоб:

1. Зареєструвати всі типи protobuf під час запуску
2. Побудувати індекси в пам'яті для:
   - Відображення імена полів → типи
   - Відображення типи полів → поля
   - Відображення імена enum → використання
3. Забезпечити миттєвий пошук і доступ
4. Форматувати вивід структуровано й зрозуміло
5. Експортувати в JSON з повними метаданими

**Файл джерела:** `examples/0_common/16_protobuf_inspector.py`

**Проскановані модулі:**

- `mt5_term_api_account_helper_pb2`
- `mt5_term_api_account_information_pb2`
- `mt5_term_api_market_info_pb2`
- `mt5_term_api_trade_functions_pb2`
- `mt5_term_api_trading_helper_pb2`
- `mt5_term_api_subscriptions_pb2` (події стримінгу, enums SUB_ENUM_*)
- `mt5_term_api_connection_pb2` (керування з'єднанням)

---

## Технічні нотатки

- **Підключення до MT5 не потрібне** — це суто офлайн-інструмент, що інспектує визначення типів
- **Повне охоплення** — усі типи та enums з просканованих модулів gRPC MT5
- **Миттєвий пошук** — індекси в пам'яті для швидкого доступу
- **Лише для розробки** — не призначено для використання в продакшені
- **Рефлексія Python** — використовує protobuf DESCRIPTOR API для інтроспекції
- **Експорт JSON** — сумісний із зовнішніми інструментами документації

---

## Коли використовувати цей інструмент

**Використовуйте інспектор, коли:**

- Вивчаєте структуру API gRPC MT5
- Налагоджуєте помилки "field not found"
- Досліджуєте доступні типи protobuf
- Шукаєте значення enum
- Знаходите правильні типи request/response для викликів API
- Розумієте структури повідомлень перед написанням коду
- Визначаєте всі поля певного типу (напр., усі поля double)
- Відстежуєте використання enum по всьому API
- Генеруєте документацію для типів
- Аналізуєте статистику API

**Не використовуйте для:**

- Інспектування даних під час виконання (замість цього використовуйте дебагер)
- Продакшен-коду (це інструмент для розробки)
- Тестування підключення до API (замість цього використовуйте demo-підключення)

---

## Поради та хитрощі

1. **Починайте з пошуку** — якщо знаєте загальну область, спершу використайте `search <keyword>`
2. **Використовуйте пошук полів** — коли бачите ім'я поля, але не знаєте тип, використайте `field <name>`
3. **Досліджуйте enums заздалегідь** — розуміння значень enum заощадить час на налагодження згодом
4. **List — ваш друг** — якщо зайшли в глухий кут, використайте `list` для перегляду доступних типів
5. **Регістр не має значення** — вводьте команди малими літерами, це швидше
6. **Використовуйте фільтри** — `list --request` показує лише те, що потрібно
7. **Шукайте за типом** — `findtype double`, щоб побачити всі поля цін/обсягів
8. **Відстежуйте використання enum** — `whereenum` показує зв'язки між типами
9. **Експортуйте для документації** — використовуйте `export` для генерації JSON для командної документації
10. **Перевіряйте статистику** — використовуйте `stats` для огляду структури API

---

## Робочий процес швидкого старту

**Робочий процес для новачка в дослідженні API:**

```bash
# 1. Запустіть інспектор
cd examples
python main.py inspect

# 2. Перегляньте, що доступно
> list

# 3. Знайдіть те, що потрібно
> search Position

# 4. Інспектуйте тип
> PositionInfo

# 5. Перевірте значення enum
> enum ENUM_ORDER_TYPE_TF

# 6. Знайдіть пов'язані типи
> field ticket

# 7. Знайдіть поля за типом
> findtype double

# 8. Перевірте використання enum
> whereenum ENUM_ORDER_TYPE_TF

# 9. Отримайте детальну статистику
> stats

# 10. Експортуйте в JSON
> export PositionInfo
```

---

## Приклад навчальної сесії

**Мета:** «Я хочу закрити позицію, що мені потрібно?»

```bash
> field ticket
EXACT MATCH: field 'ticket' found in:
-----------------------------------------------------------
    ...
    8. OpenedOrderInfo
    9. OrderCloseRequest
   ...

> OrderCloseRequest
===========================================================
TYPE: OrderCloseRequest
===========================================================
FIELDS (3):
-----------------------------------------------------------
  #  1 ticket                         : uint64
  #  2 volume                         : double
  #  5 slippage                       : int32

# Тепер ви знаєте:
# - Закриття через OrderCloseRequest (ticket, необов'язковий частковий обсяг, slippage)
# - Ви отримуєте OrderCloseReply — перевірте returned_code == 10009 для успіху
#   (див. RETURN_CODES_REFERENCE.md)
# - На практиці MT5Sugar.close_position(ticket) обгортає все це за вас
```

---

## Усунення несправностей

**П: Тип не знайдено**

```
> MyType
[!] Type not found: MyType
    Did you mean: MqlTradeRequest, MqlTradeResult, ...
```

**В:** використайте пошук із частковим іменем, щоб знайти схожі типи

---

**П: Збігається кілька типів**

```
> OrderInfo
[!] Multiple types match 'OrderInfo':
    1. HistoryOrderInfo
    2. OnTradeHistoryOrderInfo
    3. OnTradeOrderInfo
    4. OpenedOrderInfo
```

**В:** виберіть конкретний, який маєте на увазі (напр., `OpenedOrderInfo` для активного відкладеного/відкритого ордера).

---

**П: Яка різниця між OpenedOrderInfo та OrderSendRequest?**

**В:** використайте інспектор:

- `OpenedOrderInfo` — інформація про наявний ордер (24 поля: state, часи, type тощо)
- `OrderSendRequest` — запит на створення нового ордера (13 полів параметрів ордера)

Правило:

- `*Request` — вхід для методу API (те, що ви надсилаєте)
- `*Reply` — вихід методу API (те, що ви отримуєте)
- `*Info` — структуровані дані про сутності (позиція, ордер, угода, символ)
- `*Data` — структури даних payload, що повертаються всередині replies

---

**П: Які поля double, а які int64?**

**В:** використайте пошук за типом поля:

```
> findtype double    # Усі поля цін/обсягів/прибутку
> findtype int64     # Усі поля ID/magic/ticket
> findtype string    # Усі текстові поля (symbol, comment тощо)
```

---

**П: Де використовується enum X?**

**В:** використайте пошук використання enum:

```
> whereenum ENUM_ORDER_TYPE_TF
# Показує всі типи та поля, що використовують цей enum
```

---

## Швидкий довідник команд

```
БАЗОВІ КОМАНДИ:
  list               - показати всі типи
  list --request     - показати лише типи Request
  <TypeName>         - інспектувати структуру типу
  search <text>      - знайти типи за іменем
  field <name>       - знайти типи з полем
  enum <name>        - показати значення enum

ДОДАТКОВІ КОМАНДИ:
  findtype <type>    - знайти поля за типом
  whereenum <name>   - знайти використання enum
  export <TypeName>  - експортувати в JSON
  stats              - показати статистику

НАВІГАЦІЯ:
  help               - показати довідку
  exit               - вийти з інспектора
```

---

**Наступні кроки:**

- Запустіть `python main.py inspect` і досліджуйте!
- Перегляньте [MT5Account Master Overview](../MT5Account/MT5Account.Master.Overview.md) для повної документації API
- Спробуйте demo-приклади в `examples/`
- Див. [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) щодо кодів помилок
- Див. [USERCODE_SANDBOX_GUIDE.md](USERCODE_SANDBOX_GUIDE.md) щодо прикладів коду

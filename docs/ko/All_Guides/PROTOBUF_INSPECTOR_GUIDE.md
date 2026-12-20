# Protobuf Inspector - 대화형 타입 탐색기

> **MT5 gRPC API의 MT5 protobuf 타입, 필드, enum, 데이터 구조를 탐색하기 위한 대화형 개발자 유틸리티**

---

## 🏛️ 이 도구가 하는 일

Protobuf Inspector는 MT5 gRPC API의 구조를 탐색하는 데 도움을 주는 **대화형 명령줄 도구**입니다:

- 타입, 필드, enum에 대한 대화형 검색
- protobuf 메시지 구조의 실시간 조사
- 필드 단위 탐색 - 특정 필드를 포함하는 타입 찾기
- 필드 타입 탐색 - 데이터 타입(double, string, enum 등)으로 필드 찾기
- enum 값 탐색 - 가능한 모든 enum 값 보기
- enum 사용 추적 - 특정 enum이 사용되는 위치 찾기
- 필터를 이용한 타입 브라우징 - 카테고리별로 타입 나열
- JSON export - 문서화를 위해 타입 구조 내보내기
- 통계 분석 - 필드 타입, enum 개수, 종합 지표

!!! note "이 가이드의 수치는 실시간 스냅샷입니다"
    아래의 개수와 샘플 출력은 현재 `MetaRpcMT5` protobuf 패키지에서 캡처한 것입니다. 이 수치는 **API가 발전함에 따라 늘어나므로** 여러분이 실행하면 다른 합계가 표시될 수 있습니다 — 실제 값은 직접 `stats`와 각 명령을 실행해 확인하세요. 명령과 워크플로는 동일하게 유지됩니다.

---

## 🏁 시작하기

### 인스펙터 실행

```bash
cd examples
python main.py inspect
```

대화형 프롬프트가 표시됩니다:

```
===========================================================
MT5 PROTOBUF TYPES INSPECTOR
===========================================================

  Discovered 216 protobuf message types
  Discovered 60 enum types

  Type 'help' to see available commands
  Type 'list' to see all types
===========================================================

>
```

---

## 🧰 사용 가능한 명령

| 명령 | 설명 | 예시 |
|---------|-------------|---------|
| `list` or `ls` | 사용 가능한 모든 protobuf 타입 표시 | `list` |
| `list --request` | Request 타입만 표시 | `list --request` |
| `list --reply` | Reply 타입만 표시 | `list --reply` |
| `list --data` | Data 타입만 표시 | `list --data` |
| `list --info` | Info 타입만 표시 | `list --info` |
| `<TypeName>` | 특정 타입 구조 조사 | `PositionInfo` |
| `search <text>` or `find <text>` | 텍스트를 포함하는 타입 검색 | `search Order` |
| `field <name>` | 특정 필드를 가진 모든 타입 찾기 | `field ticket` |
| `findtype <type>` | 특정 타입의 모든 필드 찾기 | `findtype double` |
| `enum <name>` | 모든 enum 값 표시 | `enum ENUM_ORDER_TYPE_TF` |
| `whereenum <name>` | enum이 사용되는 위치 찾기 | `whereenum ENUM_ORDER_TYPE_TF` |
| `export <TypeName>` | 타입 구조를 JSON으로 내보내기 | `export PositionInfo` |
| `stats` | 상세 통계 표시 | `stats` |
| `help` or `?` | 도움말 메시지 표시 | `help` |
| `exit` or `quit` | 인스펙터 종료 | `exit` |

---

## 실전 예시

### 예시 1: PositionInfo가 어떤 필드를 가지는지 확인

**명령:**
```
> PositionInfo
```

**출력:**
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

### 예시 2: "ticket" 필드를 가진 타입 찾기

**명령:**
```
> field ticket
```

**출력:**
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

### 예시 3: 모든 ORDER_TYPE enum 값 보기

**명령:**
```
> enum ENUM_ORDER_TYPE_TF
```

**출력:**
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

### 예시 3a: streaming 이벤트 ORDER_TYPE enum 보기

**명령:**
```
> enum SUB_ENUM_ORDER_TYPE
```

**출력:**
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

**참고:** streaming 이벤트(on_trade, on_trade_transaction 등)에는 `SUB_ENUM_*` enum을, 트레이딩 함수(order_send, order_modify 등)에는 `ENUM_*_TF` enum을 사용하세요.

---

### 예시 4: "Position"과 관련된 모든 타입 찾기

**명령:**
```
> search Position
```

**출력:**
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

### 예시 5: 사용 가능한 모든 타입 표시

**명령:**
```
> list
```

**출력:**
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

### 예시 6: 모든 double 필드 찾기

**명령:**
```
> findtype double
```

**출력:**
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

  ... (and more)
```

---

### 예시 7: enum이 사용되는 위치 찾기

**명령:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**출력:**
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

### 예시 8: 타입을 JSON으로 내보내기

**명령:**
```
> export PositionInfo
```

**출력:**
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

### 예시 9: 통계 표시

**명령:**
```
> stats
```

**출력:**
```
PROTOBUF INSPECTOR STATISTICS
===========================================================

Message Types: 216 total
-----------------------------------------------------------
  Request         :  64 types
  Reply           :  60 types
  Data            :  61 types
  Info            :  12 types
  Other           :  19 types

Enum Types: 60 total
-----------------------------------------------------------
  Total enum values  : 644

  Top 5 largest enums:
    BMT5_ENUM_SYMBOL_INDUSTRY                : 152 values
    SymbolInfoDoubleProperty                 :  60 values
    SymbolInfoIntegerProperty                :  37 values
    EnumOpenTerminalChartWithEaChatPeriod    :  22 values
    BMT5_ENUM_DEAL_TYPE                      :  18 values

Field Types: 167 distinct types
-----------------------------------------------------------
  Top 10 most common field types:
    double               : 228 fields
    string               : 167 fields
    int64                :  66 fields
    error                :  62 fields
    int32                :  53 fields
    timestamp            :  49 fields
    uint64               :  43 fields
    bool                 :  36 fields
    uint32               :  24 fields
    bmt5_enum_order_type :   4 fields

Total Fields: 945
===========================================================
```

---

### 예시 10: Request 타입만 나열

**명령:**
```
> list --request
```

**출력:**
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
    ... (and more)
```

---

## 📦 일반적인 사용 사례

### 사용 사례 1: "'field not found' 오류가 발생"

**문제:** 코드가 `position.balance`를 읽지만 동작하지 않습니다

**해결:**
```
> field balance
```

**결과:** 실제로 balance 필드를 가진 타입을 보여줍니다
```
EXACT MATCH: field 'balance' found in:
-----------------------------------------------------------
    1. OnEventAccountInfo

PARTIAL MATCHES (field contains 'balance'):
-----------------------------------------------------------
    1. AccountSummaryData
    2. MrpcMqlTradeCheckResult
```

**수정:** 잔고는 포지션이 아니라 계좌에 있습니다 — `AccountSummaryData.account_balance`를 읽으세요(`MT5Service.get_account_summary()` 또는 `MT5Sugar.balance`를 통해).

---

### 사용 사례 2: "X는 어떤 필드를 가지는가?"

**문제:** `PositionInfo`에 어떤 데이터가 있는지 모릅니다

**해결:**
```
> PositionInfo
```

**결과:** 20개 필드를 모두 표시(ticket, type, symbol, profit 등)

---

### 사용 사례 3: "유효한 enum 값은 무엇인가?"

**문제:** `order_type`에 어떤 값을 사용해야 할지 모릅니다

**해결:**
```
> enum ENUM_ORDER_TYPE_TF
```

**결과:** 모든 값을 표시:
```
ORDER_TYPE_TF_BUY = 0
ORDER_TYPE_TF_SELL = 1
ORDER_TYPE_TF_BUY_LIMIT = 2
ORDER_TYPE_TF_SELL_LIMIT = 3
...
```

---

### 사용 사례 4: "포지션 관련 타입을 찾아야 함"

**문제:** API를 탐색하면서 포지션 관련 구조를 모두 봐야 합니다

**해결:**
```
> search Position
```

**결과:** 이름에 "Position"이 들어간 16개 타입을 모두 표시

---

### 사용 사례 5: "사용 가능한 항목을 둘러보고 싶음"

**문제:** API를 처음 접해서 탐색하고 싶습니다

**해결:**
```
> list
```

**결과:** 사용 가능한 모든 타입을 카테고리별로 묶어 표시

---

### 사용 사례 6: "모든 price 필드가 필요함"

**문제:** API에서 price 관련 필드를 모두 찾고 싶습니다

**해결:**
```
> findtype double
```

**결과:** 모든 double 필드(가격, 거래량, 수익 등)를 타입별로 묶어 표시

---

### 사용 사례 7: "이 enum은 어디에 사용되는가?"

**문제:** enum이 있는데 어떤 타입이 사용하는지 알아야 합니다

**해결:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**결과:** 이 enum을 사용하는 모든 타입과 필드를 표시

---

### 사용 사례 8: "문서 생성"

**문제:** 팀이나 외부 도구를 위해 타입 구조를 문서화해야 합니다

**해결:**
```
> export PositionInfo
```

**결과:** 필드 번호, 타입, enum 값이 포함된 완전한 JSON 구조를 얻습니다

---

## ℹ️ 통계

인스펙터를 실행하면 현재 protobuf 패키지를 완전히 커버합니다:

- **전체 메시지 타입:** 216 (모든 MT5 gRPC protobuf 메시지 타입)
- **전체 Enum:** 60 (644개 enum 값 포함)
- **전체 필드:** 945 (모든 타입에 걸쳐)
- **필드 타입:** 167개의 서로 다른 protobuf 타입
- **커버리지:** 스캔한 MT5 gRPC 모듈의 100%

---

## 중요한 Enum (자주 사용됨)

| Enum 이름 | 설명 | 일반적인 값 |
|-----------|-------------|---------------|
| `ENUM_ORDER_TYPE_TF` | 주문 유형(트레이딩 함수) | BUY, SELL, BUY_LIMIT, SELL_LIMIT, BUY_STOP, SELL_STOP (9개 값) |
| `TMT5_ENUM_ORDER_TYPE` | 주문 유형(order_send) | TMT5_ORDER_TYPE_BUY, …_SELL, …_BUY_LIMIT 등 (9개 값) |
| `SUB_ENUM_ORDER_TYPE` | 주문 유형(streaming 이벤트) | SUB_ORDER_TYPE_BUY, SUB_ORDER_TYPE_SELL 등 (9개 값) |
| `BMT5_ENUM_POSITION_TYPE` | 포지션 방향 | BMT5_POSITION_TYPE_BUY, …_SELL (2개 값) |
| `BMT5_ENUM_ORDER_STATE` | 주문 상태 | STARTED, PLACED, CANCELED, PARTIAL, FILLED, REJECTED (10개 값) |
| `SUB_ENUM_DEAL_TYPE` | 체결 유형(streaming) | SUB_DEAL_TYPE_BUY, SUB_DEAL_TYPE_SELL 등 (18개 값) |
| `BMT5_ENUM_DEAL_REASON` | 체결 실행 사유 | Client, Expert, SL, TP, Mobile (11개 값) |
| `BMT5_ENUM_POSITION_REASON` | 포지션이 열린 사유 | Client, Mobile, Web, Expert, SL, TP, SO (7개 값) |
| `SymbolInfoDoubleProperty` | 심볼 가격 속성 | BID, ASK, POINT, SWAP_LONG, SWAP_SHORT (60개 값) |
| `SymbolInfoIntegerProperty` | 심볼 정수 속성 | DIGITS, SPREAD, TRADE_MODE 등 (37개 값) |
| `AccountInfoDoublePropertyType` | 계좌 double 속성 | BALANCE, EQUITY, MARGIN 등 (14개 값) |

**참고:** enum 이름 접두사는 사용 맥락을 나타냅니다:

- `TMT5_*` / `ENUM_*_TF` - 트레이딩 함수 enum (order_send, order_calc_*)
- `BMT5_*` - 기본 MT5 enum (포지션, 주문, 과거 데이터, 사유)
- `SUB_*` - 구독/streaming enum (실시간 이벤트)

---

## 기능

| 기능 | 설명 |
|---------|-------------|
| **대소문자 구분 없는 검색** | `search Order` = `search order` |
| **부분 필드 매칭** | `field profit`는 `profit`과 `take_profit`을 모두 찾습니다 |
| **타입 분류** | `[Request]`, `[Reply]`, `[Data]`, `[Info]` 태그를 표시 |
| **카테고리 필터링** | `list --request`, `list --reply` 등 |
| **필드 타입 검색** | `findtype double`은 모든 double 필드를 찾습니다 |
| **enum 사용 추적** | `whereenum <name>`은 enum이 사용되는 위치를 표시 |
| **JSON export** | `export <TypeName>`은 구조화된 JSON을 출력 |
| **상세 통계** | `stats`는 종합 지표를 표시 |
| **배열 표시** | 반복/배열 필드에 `[]` 접미사 |
| **Protobuf 필드 번호** | 각 필드에 대해 `#N` 필드 번호를 표시 |
| **스마트 오류 메시지** | 타입을 찾지 못하면 대안을 제안 |

---

## 대화형 세션 예시

```bash
$ cd examples
$ python main.py inspect

===========================================================
MT5 PROTOBUF TYPES INSPECTOR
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

[+] Goodbye!
```

---

## 구현 세부사항

Protobuf Inspector는 Python reflection을 사용하여 다음을 수행합니다:

1. 시작 시 모든 protobuf 타입을 등록
2. 다음에 대한 인메모리 인덱스를 구축:
   - 필드 이름 → 타입 매핑
   - 필드 타입 → 필드 매핑
   - enum 이름 → 사용처 매핑
3. 즉각적인 검색 및 조회 제공
4. 구조적이고 명확하게 출력을 포맷
5. 완전한 메타데이터와 함께 JSON으로 내보내기

**소스 파일:** `examples/0_common/16_protobuf_inspector.py`

**스캔한 모듈:**

- `mt5_term_api_account_helper_pb2`
- `mt5_term_api_account_information_pb2`
- `mt5_term_api_market_info_pb2`
- `mt5_term_api_trade_functions_pb2`
- `mt5_term_api_trading_helper_pb2`
- `mt5_term_api_subscriptions_pb2` (streaming 이벤트, SUB_ENUM_* enum)
- `mt5_term_api_connection_pb2` (연결 관리)

---

## 기술 노트

- **MT5 연결 불필요** - 타입 정의를 조사하는 순수 오프라인 도구입니다
- **완전한 커버리지** - 스캔한 MT5 gRPC 모듈의 모든 타입과 enum
- **즉각적인 검색** - 빠른 조회를 위한 인메모리 인덱스
- **개발 전용** - 프로덕션 용도로 설계되지 않음
- **Python reflection** - introspection을 위해 protobuf DESCRIPTOR API 사용
- **JSON export** - 외부 문서화 도구와 호환

---

## 이 도구를 사용할 때

**다음과 같은 경우 인스펙터를 사용하세요:**

- MT5 gRPC API 구조를 배울 때
- "field not found" 오류를 디버깅할 때
- 사용 가능한 protobuf 타입을 탐색할 때
- enum 값을 조회할 때
- API 호출에 맞는 요청/응답 타입을 찾을 때
- 코드를 작성하기 전에 메시지 구조를 이해할 때
- 특정 타입의 모든 필드를 식별할 때(예: 모든 double 필드)
- API 전반에서 enum 사용을 추적할 때
- 타입에 대한 문서를 생성할 때
- API 통계를 분석할 때

**다음에는 사용하지 마세요:**

- 런타임 데이터 조사(대신 디버거 사용)
- 프로덕션 코드(이것은 개발 도구입니다)
- API 연결 테스트(대신 데모 연결 사용)

---

## 팁과 요령

1. **검색으로 시작** - 대략적인 영역을 안다면 먼저 `search <keyword>`를 사용하세요
2. **필드 검색 활용** - 필드 이름은 보이지만 어떤 타입인지 모를 때 `field <name>`을 사용하세요
3. **enum을 일찍 탐색** - enum 값을 이해하면 나중에 디버깅 시간을 절약할 수 있습니다
4. **list는 유용합니다** - 막혔을 때 `list`로 사용 가능한 타입을 둘러보세요
5. **대소문자 무관** - 명령을 소문자로 입력하면 더 빠릅니다
6. **필터 사용** - `list --request`는 필요한 것만 표시합니다
7. **타입으로 찾기** - `findtype double`로 모든 가격/거래량 필드를 확인하세요
8. **enum 사용 추적** - `whereenum`은 타입 간의 관계를 보여줍니다
9. **문서용 export** - `export`로 팀 문서용 JSON을 생성하세요
10. **stats 확인** - `stats`로 API 구조 개요를 파악하세요

---

## 빠른 시작 워크플로

**API 탐색을 위한 초보자 워크플로:**

```bash
# 1. 인스펙터 시작
cd examples
python main.py inspect

# 2. 사용 가능한 항목 둘러보기
> list

# 3. 필요한 것 검색
> search Position

# 4. 타입 조사
> PositionInfo

# 5. enum 값 확인
> enum ENUM_ORDER_TYPE_TF

# 6. 관련 타입 찾기
> field ticket

# 7. 타입으로 필드 찾기
> findtype double

# 8. enum 사용 확인
> whereenum ENUM_ORDER_TYPE_TF

# 9. 상세 통계 보기
> stats

# 10. JSON으로 내보내기
> export PositionInfo
```

---

## 학습 세션 예시

**목표:** "포지션을 닫고 싶은데 무엇이 필요한가?"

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

# 이제 알게 된 것:
# - OrderCloseRequest로 닫습니다(ticket, 선택적 부분 volume, slippage)
# - OrderCloseReply를 돌려받습니다 — 성공 여부는 returned_code == 10009로 확인
#   (RETURN_CODES_REFERENCE.md 참고)
# - 실무에서는 MT5Sugar.close_position(ticket)이 이 모든 것을 감싸 처리합니다
```

---

## 문제 해결

**Q: 타입을 찾을 수 없음**

```
> MyType
[!] Type not found: MyType
    Did you mean: MqlTradeRequest, MqlTradeResult, ...
```

**A:** 이름 일부로 `search`를 사용해 비슷한 타입을 찾으세요

---

**Q: 여러 타입이 일치함**

```
> OrderInfo
[!] Multiple types match 'OrderInfo':
    1. HistoryOrderInfo
    2. OnTradeHistoryOrderInfo
    3. OnTradeOrderInfo
    4. OpenedOrderInfo
```

**A:** 원하는 특정 타입을 선택하세요(예: 활성 대기/오픈 주문의 경우 `OpenedOrderInfo`).

---

**Q: OpenedOrderInfo와 OrderSendRequest의 차이는?**

**A:** 인스펙터를 사용하세요:

- `OpenedOrderInfo` - 기존 주문에 대한 정보(24개 필드: state, times, type 등)
- `OrderSendRequest` - 새 주문을 생성하는 요청(주문 파라미터 13개 필드)

규칙:

- `*Request` - API 메서드의 입력(보내는 것)
- `*Reply` - API 메서드의 출력(받는 것)
- `*Info` - 엔티티에 대한 구조화된 데이터(포지션, 주문, 체결, 심볼)
- `*Data` - 응답 내부에서 반환되는 페이로드 데이터 구조

---

**Q: 어떤 필드가 double이고 어떤 것이 int64인가?**

**A:** 필드 타입 검색을 사용하세요:

```
> findtype double    # 모든 가격/거래량/수익 필드
> findtype int64     # 모든 ID/magic/ticket 필드
> findtype string    # 모든 텍스트 필드(symbol, comment 등)
```

---

**Q: enum X는 어디에 사용되는가?**

**A:** enum 사용 검색을 사용하세요:

```
> whereenum ENUM_ORDER_TYPE_TF
# 이 enum을 사용하는 모든 타입과 필드를 표시
```

---

## 명령 빠른 참조

```
기본 명령:
  list               - 모든 타입 표시
  list --request     - Request 타입만 표시
  <TypeName>         - 타입 구조 조사
  search <text>      - 이름으로 타입 찾기
  field <name>       - 필드를 가진 타입 찾기
  enum <name>        - enum 값 표시

추가 명령:
  findtype <type>    - 타입으로 필드 찾기
  whereenum <name>   - enum 사용 찾기
  export <TypeName>  - JSON으로 내보내기
  stats              - 통계 표시

탐색:
  help               - 도움말 표시
  exit               - 인스펙터 종료
```

---

**다음 단계:**

- `python main.py inspect`를 실행하고 탐색해 보세요!
- 전체 API 문서는 [MT5Account Master Overview](../MT5Account/MT5Account.Master.Overview.md)를 확인하세요
- `examples/`의 데모 예제를 사용해 보세요
- 오류 코드는 [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)를 참고하세요
- 코딩 예제는 [USERCODE_SANDBOX_GUIDE.md](USERCODE_SANDBOX_GUIDE.md)를 참고하세요

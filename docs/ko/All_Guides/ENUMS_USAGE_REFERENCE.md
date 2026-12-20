# ENUM 사용 레퍼런스 - MT5Account (Python)

> 모든 MT5Account 저수준 메서드의 ENUM 사용 여부 조회 표

---

## ✅ 요약 통계

| 메서드 그룹 | ENUM 사용 | 총계 | 비율 |
|--------------|------------|-------|------------|
| **계좌 정보** | 4 | 4 | 100% |
| **심볼 정보** | 7 | 13 | 54% |
| **포지션 및 주문** | 3 | 6 | 50% |
| **시장 심도/DOM** | 1 | 3 | 33% |
| **트레이딩 작업** | 6 | 6 | 100% |
| **스트리밍 메서드** | 3 | 5 | 60% |
| **총계** | **24** | **37** | **65%** |

---

## 👤 1. 계좌 정보 (4개 메서드)

### 4/4개 메서드가 ENUM 사용 (100%)

| 메서드 | ENUM 개수 | 설명 | 입력 ENUM | 출력 ENUM |
|--------|-------------|-------------|-------------|--------------|
| **account_summary** | **[입력: 0, 출력: 1]**<br>총 1개 ENUM (값 3개) | 한 번의 호출로 모든 계좌 데이터 조회 (권장) | - | `MrpcEnumAccountTradeMode` (값 3개) - 계좌 유형: DEMO, CONTEST, REAL |
| **account_info_double** | **[입력: 1, 출력: 0]**<br>총 1개 ENUM (값 14개) | double 속성 조회 (잔고, Equity, 증거금 등) | `AccountInfoDoublePropertyType` (값 14개): ACCOUNT_BALANCE, ACCOUNT_CREDIT, ACCOUNT_PROFIT, ACCOUNT_EQUITY, ACCOUNT_MARGIN, ACCOUNT_MARGIN_FREE, ACCOUNT_MARGIN_LEVEL, ACCOUNT_MARGIN_SO_CALL, ACCOUNT_MARGIN_SO_SO, ACCOUNT_MARGIN_INITIAL, ACCOUNT_MARGIN_MAINTENANCE, ACCOUNT_ASSETS, ACCOUNT_LIABILITIES, ACCOUNT_COMMISSION_BLOCKED | - |
| **account_info_integer** | **[입력: 1, 출력: 0]**<br>총 1개 ENUM (값 11개) | integer 속성 조회 (Login, 레버리지 등) | `AccountInfoIntegerPropertyType` (값 11개): ACCOUNT_LOGIN, ACCOUNT_TRADE_MODE, ACCOUNT_LEVERAGE, ACCOUNT_LIMIT_ORDERS, ACCOUNT_MARGIN_SO_MODE, ACCOUNT_TRADE_ALLOWED, ACCOUNT_TRADE_EXPERT, ACCOUNT_MARGIN_MODE, ACCOUNT_CURRENCY_DIGITS, ACCOUNT_FIFO_CLOSE, ACCOUNT_HEDGE_ALLOWED | - |
| **account_info_string** | **[입력: 1, 출력: 0]**<br>총 1개 ENUM (값 4개) | string 속성 조회 (통화, 회사 등) | `AccountInfoStringPropertyType` (값 4개): ACCOUNT_NAME, ACCOUNT_SERVER, ACCOUNT_CURRENCY, ACCOUNT_COMPANY | - |

---

## 📊 2. 심볼 정보 (13개 메서드)

### 7/13개 메서드가 ENUM 사용 (54%)

| 메서드 | ENUM 개수 | 설명 | 입력 ENUM | 출력 ENUM |
|--------|-------------|-------------|-------------|--------------|
| **symbols_total** | **[입력: 0, 출력: 0]**<br>총 0개 ENUM | 전체/선택된 심볼 개수 | - | - |
| **symbol_exist** | **[입력: 0, 출력: 0]**<br>총 0개 ENUM | 심볼 존재 여부 확인 | - | - |
| **symbol_name** | **[입력: 0, 출력: 0]**<br>총 0개 ENUM | 인덱스로 심볼 이름 조회 | - | - |
| **symbol_select** | **[입력: 0, 출력: 0]**<br>총 0개 ENUM | Market Watch에서 심볼 추가/제거 | - | - |
| **symbol_is_synchronized** | **[입력: 0, 출력: 0]**<br>총 0개 ENUM | 서버와의 동기화 상태 확인 | - | - |
| **symbol_info_double** | **[입력: 1, 출력: 0]**<br>총 1개 ENUM (값 60개) | double 속성 조회 (Bid, Ask, Point 등) | `SymbolInfoDoubleProperty` (값 60개) - 속성 선택자 | - |
| **symbol_info_integer** | **[입력: 1, 출력: 0]**<br>총 1개 ENUM (값 37개) | integer 속성 조회 (Digits, Spread 등) | `SymbolInfoIntegerProperty` (값 37개) - 속성 선택자 | - |
| **symbol_info_string** | **[입력: 1, 출력: 0]**<br>총 1개 ENUM (값 15개) | string 속성 조회 (Description 등) | `SymbolInfoStringProperty` (값 15개) - 속성 선택자 | - |
| **symbol_info_margin_rate** | **[입력: 1, 출력: 0]**<br>총 1개 ENUM (값 9개) | 주문 유형별 증거금 요구사항 조회 | `ENUM_ORDER_TYPE` (값 9개) - 주문 유형 | - |
| **symbol_info_tick** | **[입력: 0, 출력: 0]**<br>총 0개 ENUM | 타임스탬프가 포함된 마지막 tick 데이터 조회 | - | - |
| **symbol_info_session_quote** | **[입력: 1, 출력: 0]**<br>총 1개 ENUM (값 7개) | 호가 세션 시간 조회 | `BMT5_ENUM_DAY_OF_WEEK` (값 7개) - 요일 | - |
| **symbol_info_session_trade** | **[입력: 1, 출력: 0]**<br>총 1개 ENUM (값 7개) | 트레이딩 세션 시간 조회 | `BMT5_ENUM_DAY_OF_WEEK` (값 7개) - 요일 | - |
| **symbol_params_many** | **[입력: 1, 출력: 13]**<br>총 14개 ENUM | 여러 심볼의 상세 파라미터 조회 | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (값 4개) - 정렬 모드 | **SymbolParameters의 13개 ENUM:** BMT5_ENUM_SYMBOL_SECTOR, BMT5_ENUM_SYMBOL_INDUSTRY, BMT5_ENUM_SYMBOL_CHART_MODE, BMT5_ENUM_SYMBOL_CALC_MODE, BMT5_ENUM_SYMBOL_TRADE_MODE, BMT5_ENUM_SYMBOL_TRADE_EXECUTION, BMT5_ENUM_SYMBOL_SWAP_MODE, BMT5_ENUM_DAY_OF_WEEK, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_SYMBOL_ORDER_GTC_MODE, BMT5_ENUM_SYMBOL_OPTION_MODE, BMT5_ENUM_SYMBOL_OPTION_RIGHT |

---

## 📋 3. 포지션 및 주문 정보 (6개 메서드)

### 3/6개 메서드가 ENUM 사용 (50%)

| 메서드 | ENUM 개수 | 설명 | 입력 ENUM | 출력 ENUM |
|--------|-------------|-------------|-------------|--------------|
| **positions_total** | **[입력: 0, 출력: 0]**<br>총 0개 ENUM | 열린 포지션 개수 | - | - |
| **opened_orders** | **[입력: 1, 출력: 6]**<br>총 7개 ENUM | 모든 열린 주문 및 포지션 조회 | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (값 4개) - 정렬 모드 | **6개 ENUM:**<br>**PositionInfo:** BMT5_ENUM_POSITION_TYPE, BMT5_ENUM_POSITION_REASON<br>**OpenedOrderInfo:** BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME |
| **opened_orders_tickets** | **[입력: 0, 출력: 0]**<br>총 0개 ENUM | 티켓 번호만 조회 (경량) | - | - |
| **order_history** | **[입력: 1, 출력: 7]**<br>총 8개 ENUM | 페이지네이션으로 과거 주문 조회 | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (값 6개) - 정렬 모드 | **7개 ENUM:**<br>**OrderHistoryData:** BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME<br>**DealHistoryData:** BMT5_ENUM_DEAL_ENTRY_TYPE, BMT5_ENUM_DEAL_TYPE, BMT5_ENUM_DEAL_REASON |
| **positions_history** | **[입력: 1, 출력: 1]**<br>총 2개 ENUM | P&L이 포함된 과거 포지션 조회 | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (값 4개) - 정렬 모드 | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` (값 9개) - 주문 유형 |
| **tick_value_with_size** | **[입력: 0, 출력: 0]**<br>총 0개 ENUM | 심볼의 tick 값과 크기 조회 | - | - |

---

## 📚 4. 시장 심도 / DOM (3개 메서드)

### 1/3개 메서드가 ENUM 사용 (33%)

| 메서드 | ENUM 개수 | 설명 | 입력 ENUM | 출력 ENUM |
|--------|-------------|-------------|-------------|--------------|
| **market_book_add** | **[입력: 0, 출력: 0]**<br>총 0개 ENUM | 시장 심도 업데이트 구독 | - | - |
| **market_book_release** | **[입력: 0, 출력: 0]**<br>총 0개 ENUM | DOM 구독 취소 | - | - |
| **market_book_get** | **[입력: 0, 출력: 1]**<br>총 1개 ENUM (값 4개) | 현재 시장 심도 스냅샷 조회 | - | `BookType` (값 4개) - 북의 주문 유형: BOOK_TYPE_SELL, BOOK_TYPE_BUY, BOOK_TYPE_SELL_MARKET, BOOK_TYPE_BUY_MARKET |

---

## 💰 5. 트레이딩 작업 (6개 메서드)

### 6/6개 메서드가 ENUM 사용 (100%)

| 메서드 | ENUM 개수 | 설명 | 입력 ENUM | 출력 ENUM |
|--------|-------------|-------------|-------------|--------------|
| **order_send** | **[입력: 2, 출력: 0]**<br>총 2개 ENUM (값 13개) | 시장가 또는 대기 주문 전송 | **2개 ENUM:**<br>`TMT5_ENUM_ORDER_TYPE` (값 9개) - 주문 유형<br>`TMT5_ENUM_ORDER_TYPE_TIME` (값 4개) - 주문 유효 기간 | - |
| **order_modify** | **[입력: 1, 출력: 0]**<br>총 1개 ENUM (값 4개) | 기존 주문 파라미터 수정 | `TMT5_ENUM_ORDER_TYPE_TIME` (값 4개) - 주문 유효 기간 | - |
| **order_close** | **[입력: 0, 출력: 1]**<br>총 1개 ENUM (값 3개) | 시장가 또는 대기 주문 청산 | - | `MRPC_ORDER_CLOSE_MODE` (값 3개): MRPC_MARKET_ORDER_CLOSE, MRPC_MARKET_ORDER_PARTIAL_CLOSE, MRPC_PENDING_ORDER_REMOVE |
| **order_check** | **[입력: 4, 출력: 0]**<br>총 4개 ENUM (값 23개) | 전송 전 주문 검증 | **MrpcMqlTradeRequest의 4개 ENUM:**<br>`MRPC_ENUM_TRADE_REQUEST_ACTIONS` (값 6개) - 트레이드 액션 유형<br>`ENUM_ORDER_TYPE_TF` (값 9개) - 주문 유형<br>`MRPC_ENUM_ORDER_TYPE_FILLING` (값 4개) - 주문 체결 정책<br>`MRPC_ENUM_ORDER_TYPE_TIME` (값 4개) - 주문 유효 기간 | - |
| **order_calc_margin** | **[입력: 1, 출력: 0]**<br>총 1개 ENUM (값 9개) | 필요 증거금 계산 | `ENUM_ORDER_TYPE_TF` (값 9개) - 주문 유형 | - |
| **order_calc_profit** | **[입력: 1, 출력: 0]**<br>총 1개 ENUM (값 9개) | 잠재적 수익/손실 계산 | `ENUM_ORDER_TYPE_TF` (값 9개) - 주문 유형 | - |

---

## 📡 6. 스트리밍 메서드 (5개 메서드)

### 3/5개 메서드가 ENUM 사용 (60%)

| 메서드 | ENUM 개수 | 설명 | 입력 ENUM | 출력 ENUM |
|--------|-------------|-------------|-------------|--------------|
| **on_symbol_tick** | **[입력: 0, 출력: 0]**<br>총 0개 ENUM | tick 데이터 스트리밍 (Bid/Ask 업데이트) | - | - |
| **on_trade** | **[입력: 0, 출력: 1]**<br>총 11개 ENUM (값 75개) | 트레이드 이벤트 스트리밍 | - | **직접 1개 + 중첩 구조 10개:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (값 2개) - OnTradeData.type<br>2-11. **event_data 중첩 구조:** SUB_ENUM_POSITION_TYPE (2), SUB_ENUM_POSITION_REASON (4), SUB_ENUM_ORDER_TYPE (9), SUB_ENUM_ORDER_STATE (10), SUB_ENUM_DEAL_TYPE (18), SUB_ENUM_ORDER_TYPE_TIME (4), SUB_ENUM_ORDER_TYPE_FILLING (4), SUB_ENUM_ORDER_REASON (7), SUB_ENUM_DEAL_ENTRY (4), SUB_ENUM_DEAL_REASON (11) |
| **on_position_profit** | **[입력: 0, 출력: 1]**<br>총 1개 ENUM (값 2개) | 포지션 P&L 업데이트 스트리밍 | - | `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (값 2개) - OnPositionProfitData.type 필드의 이벤트 유형 |
| **on_positions_and_pending_orders_tickets** | **[입력: 0, 출력: 0]**<br>총 0개 ENUM | 티켓 변경 스트리밍 | - | - |
| **on_trade_transaction** | **[입력: 0, 출력: 9]**<br>총 9개 ENUM (값 107개) | 트레이드 트랜잭션 이벤트 스트리밍 | - | **9개 고유 유형의 11개 ENUM 필드:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (값 2개) - OnTradeTransactionData.type<br>2-6. **MqlTradeTransaction:** SUB_ENUM_TRADE_TRANSACTION_TYPE (값 11개), SUB_ENUM_ORDER_TYPE (값 9개), SUB_ENUM_ORDER_STATE (값 10개), SUB_ENUM_DEAL_TYPE (값 18개), SUB_ENUM_ORDER_TYPE_TIME (값 4개)<br>7-10. **MqlTradeRequest:** SUB_ENUM_TRADE_REQUEST_ACTIONS (값 7개), SUB_ENUM_ORDER_TYPE (값 9개), SUB_ENUM_ORDER_TYPE_FILLING (값 4개), SUB_ENUM_ORDER_TYPE_TIME (값 4개)<br>11. **MqlTradeResult:** MqlErrorTradeCode (값 42개) |

---

## 중요 참고 사항

### Python ENUM 접근

Python은 protobuf 모듈을 통해 ENUM에 접근합니다:

**올바른 예:**
```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# ENUM 사용
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
```

**잘못된 예:**
```python
ACCOUNT_BALANCE  # NameError: name 'ACCOUNT_BALANCE' is not defined
```

### 특수 사례

**1. AccountInfoInteger 및 SymbolInfoInteger:**

- 일부 속성은 **ENUM을 나타내는** 값을 반환하지만 `int64`로 반환됩니다

- 이들은 **타입이 지정된 ENUM이 아니라** 단순한 숫자입니다!

**2. ReturnedCode:**

- 트레이딩 작업의 ReturnedCode 필드는 **ENUM이 아닙니다**

- 단순한 uint32 작업 반환 코드입니다

---

## 함께 보기

- [MT5Account — 마스터 개요](../MT5Account/MT5Account.Master.Overview.md) — 모든 저수준 메서드를 그룹별로 정리 (계좌, 심볼, 포지션 및 주문, 시장 심도, 트레이딩, 스트리밍).
- [반환 코드 레퍼런스](RETURN_CODES_REFERENCE.md) — 트레이드 반환 코드 (enum이 아님).
- [용어집 → Enums](GLOSSARY.md) — protobuf 모듈에서 enum에 접근하는 방법.

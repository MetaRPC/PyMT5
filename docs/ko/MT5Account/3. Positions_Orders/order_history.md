# 과거 주문 가져오기

> **요청:** 지정한 시간 범위 내의 과거 주문 데이터, 페이지네이션 지원.

**API 정보:**

* **저수준 API:** `MT5Account.order_history(...)` (`package/MetaRpcMT5/mt5_account.py`에 정의됨)
* **gRPC 서비스:** `mt5_term_api.AccountHelper`
* **Proto 정의:** `OrderHistory` (`mt5-term-api-account-helper.proto`에 정의됨)
* **이 메서드의 enum:** 총 66개 상수를 가진 8개 enum (입력 1개, 출력 7개)

### RPC

* **서비스:** `mt5_term_api.AccountHelper`
* **메서드:** `OrderHistory(OrderHistoryRequest) -> OrderHistoryReply`
* **저수준 클라이언트 (생성됨):** `AccountHelperStub.OrderHistory(request, metadata, timeout)`

## 💬 핵심만

* **무엇인가.** 정렬 및 페이지네이션과 함께 시간 범위 내의 과거 주문과 체결을 가져옵니다.
* **왜 필요한가.** 거래 히스토리를 분석하고, 통계를 계산하고, 주문을 감사합니다.
* **언제 사용하는가.** 주문 히스토리에 사용하세요. 청산 포지션은 `positions_history()`를 사용하세요.

---

## 🎯 목적

과거 거래 데이터를 조회하는 데 사용합니다:

* 날짜 범위 내의 과거 주문과 체결 가져오기
* 거래 성과 분석
* 수익/손실 통계 계산
* 거래 활동 감사
* 거래 히스토리 내보내기
* 대용량 데이터셋을 위한 페이지네이션 지원

---

## 📚 튜토리얼

예제와 함께 한 줄씩 자세한 설명을 보려면 다음을 참조하세요:
**-> [order_history - 작동 방식](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**

---

## 메서드 시그니처

```python
async def order_history(
    self,
    from_dt: datetime,
    to_dt: datetime,
    sort_mode: account_helper_pb2.BMT5_ENUM_ORDER_HISTORY_SORT_TYPE = account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_ASC,
    page_number: int = 0,
    items_per_page: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OrdersHistoryData
```

**요청 메시지:**

```protobuf
message OrderHistoryRequest {
  google.protobuf.Timestamp inputFrom = 1;
  google.protobuf.Timestamp inputTo = 2;
  BMT5_ENUM_ORDER_HISTORY_SORT_TYPE inputSortMode = 3;
  int32 pageNumber = 4;
  int32 itemsPerPage = 5;
}
```

**응답 메시지:**

```protobuf
message OrderHistoryReply {
  oneof response {
    OrdersHistoryData data = 1;
    Error error = 2;
  }
}

message OrdersHistoryData {
  int32 arrayTotal = 1;
  int32 pageNumber = 2;
  int32 itemsPerPage = 3;
  repeated HistoryData history_data = 4;
}
```

---

## 🔽 입력

| 파라미터        | 유형                                 | 설명                                                 |
| --------------- | ------------------------------------ | ---------------------------------------------------- |
| `from_dt`       | `datetime` (필수)                    | 히스토리 조회 시작 시각 (서버 시간)                   |
| `to_dt`         | `datetime` (필수)                    | 히스토리 조회 종료 시각 (서버 시간)                   |
| `sort_mode`     | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (enum) | 정렬 모드 (시간 또는 ticket ID 기준)        |
| `page_number`   | `int` (선택)                         | 페이지네이션용 페이지 번호 (기본값 0)                 |
| `items_per_page`| `int` (선택)                         | 페이지당 항목 수 (기본값 0 = 전체)                    |
| `deadline`      | `datetime` (선택)                    | gRPC 호출의 기한 (UTC datetime)                      |
| `cancellation_event` | `asyncio.Event` (선택)          | 작업을 취소하기 위한 이벤트                           |

**사용법:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# 최근 7일 히스토리 가져오기
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
    page_number=0,
    items_per_page=100
)
```

---

## ⬆️ 출력 - `OrdersHistoryData`

| 필드            | 유형                    | Python 유형           | 설명                                     |
| --------------- | ----------------------- | --------------------- | ---------------------------------------- |
| `arrayTotal`    | `int32`                 | `int`                 | 전체 레코드 수 (모든 페이지)             |
| `pageNumber`    | `int32`                 | `int`                 | 현재 페이지 번호                         |
| `itemsPerPage`  | `int32`                 | `int`                 | 페이지당 항목 수                         |
| `history_data`  | `repeated HistoryData`  | `list[HistoryData]`   | 과거 주문/체결 레코드 목록               |
| `next_page_token` | `string`              | `str`                 | 다음 페이지 커서 (마지막이면 비어 있음)  |

**각 HistoryData에는 다음이 포함됩니다:**

| 필드            | 유형               | 설명                                                 |
| --------------- | ------------------ | ---------------------------------------------------- |
| `index`         | `uint32`           | 결과 집합에서의 인덱스                               |
| `history_order` | `OrderHistoryData` | 주문 상세 정보 (해당되는 경우)                        |
| `history_deal`  | `DealHistoryData`  | 체결 상세 정보 (해당되는 경우)                        |

**OrderHistoryData 필드:**

- `ticket` (uint64) - 주문 ticket 번호
- `setup_time` (Timestamp) - 주문 설정 시각
- `done_time` (Timestamp) - 주문 실행 시각
- `state` (BMT5_ENUM_ORDER_STATE) - 주문 상태
- `price_current` (double) - 현재 가격
- `price_open` (double) - 주문 시작 가격
- `stop_limit` (double) - Stop limit 가격
- `stop_loss` (double) - Stop loss 수준
- `take_profit` (double) - Take profit 수준
- `volume_current` (double) - 현재 볼륨
- `volume_initial` (double) - 초기 볼륨
- `magic_number` (int64) - Expert Advisor ID
- `type` (BMT5_ENUM_ORDER_TYPE) - 주문 유형
- `time_expiration` (Timestamp) - 주문 만료 시각
- `type_filling` (BMT5_ENUM_ORDER_TYPE_FILLING) - 체결 유형
- `type_time` (BMT5_ENUM_ORDER_TYPE_TIME) - 주문 유효 기간
- `position_id` (uint64) - 포지션 ticket
- `symbol` (string) - 심볼 이름
- `external_id` (string) - 외부 ID
- `comment` (string) - 주문 코멘트
- `account_login` (int64) - 계좌 login
- `setup_time_utc` (Timestamp) - 주문 설정 시각 (UTC)
- `done_time_utc` (Timestamp) - 주문 실행 시각 (UTC)
- `time_expiration_utc` (Timestamp) - 주문 만료 시각 (UTC)

**DealHistoryData 필드:**

- `ticket` (uint64) - 체결 ticket 번호
- `profit` (double) - 체결 수익
- `commission` (double) - 수수료
- `fee` (double) - 추가 요금
- `price` (double) - 체결 가격
- `stop_loss` (double) - 체결 시점의 stop loss 수준
- `take_profit` (double) - 체결 시점의 take profit 수준
- `swap` (double) - swap
- `volume` (double) - 체결 볼륨
- `entry_type` (BMT5_ENUM_DEAL_ENTRY_TYPE) - 진입 유형
- `time` (Timestamp) - 체결 시각
- `type` (BMT5_ENUM_DEAL_TYPE) - 체결 유형
- `reason` (BMT5_ENUM_DEAL_REASON) - 체결 사유
- `position_id` (uint64) - 포지션 ID
- `comment` (string) - 체결 코멘트
- `symbol` (string) - 심볼 이름
- `external_id` (string) - 외부 ID
- `account_login` (int64) - 계좌 login
- `time_utc` (Timestamp) - 체결 시각 (UTC)
- `order` (uint64) - 체결을 생성한 주문 ticket
- `magic` (int64) - Expert Advisor magic number

---

## 🧱 관련 enum (proto)

### `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE`

`mt5-term-api-account-helper.proto`에 정의됨.

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `BMT5_SORT_BY_OPEN_TIME_ASC` | 0 | 열린 시각 오름차순 정렬 |
| `BMT5_SORT_BY_OPEN_TIME_DESC` | 1 | 열린 시각 내림차순 정렬 |
| `BMT5_SORT_BY_CLOSE_TIME_ASC` | 2 | 청산 시각 오름차순 정렬 |
| `BMT5_SORT_BY_CLOSE_TIME_DESC` | 3 | 청산 시각 내림차순 정렬 |
| `BMT5_SORT_BY_ORDER_TICKET_ID_ASC` | 4 | ticket ID 오름차순 정렬 |
| `BMT5_SORT_BY_ORDER_TICKET_ID_DESC` | 5 | ticket ID 내림차순 정렬 |

**사용법:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
)
```

### `BMT5_ENUM_ORDER_STATE`

`mt5-term-api-account-helper.proto`에 정의됨. `OrderHistoryData`에서 주문 상태를 나타내는 데 사용됩니다.

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `BMT5_ORDER_STATE_STARTED` | 0 | 주문이 확인되었으나 아직 브로커가 수락하지 않음 |
| `BMT5_ORDER_STATE_PLACED` | 1 | 주문 수락됨 |
| `BMT5_ORDER_STATE_CANCELED` | 2 | 클라이언트가 주문 취소함 |
| `BMT5_ORDER_STATE_PARTIAL` | 3 | 주문 부분 체결됨 |
| `BMT5_ORDER_STATE_FILLED` | 4 | 주문 완전 체결됨 |
| `BMT5_ORDER_STATE_REJECTED` | 5 | 주문 거부됨 |
| `BMT5_ORDER_STATE_EXPIRED` | 6 | 주문 만료됨 |
| `BMT5_ORDER_STATE_REQUEST_ADD` | 7 | 주문 등록 중 (거래 시스템에 추가 중) |
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | 주문 수정 중 (파라미터 변경 중) |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | 주문 삭제 중 (거래 시스템에서 삭제 중) |

**사용법:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# 히스토리에서 주문 상태 확인
for item in data.history_data:
    if item.history_order.state == pb2.BMT5_ORDER_STATE_FILLED:
        print(f"주문 {item.history_order.ticket}이(가) 체결되었습니다")
```

### `BMT5_ENUM_ORDER_TYPE`

`mt5-term-api-account-helper.proto`에 정의됨. `OrderHistoryData`에서 주문 유형을 나타내는 데 사용됩니다.

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | 시장가 Buy 주문 |
| `BMT5_ORDER_TYPE_SELL` | 1 | 시장가 Sell 주문 |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Buy Limit 대기 주문 |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Sell Limit 대기 주문 |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Buy Stop 대기 주문 |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Sell Stop 대기 주문 |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Buy Stop Limit 대기 주문 |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Sell Stop Limit 대기 주문 |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | 반대 포지션으로 청산 |

**사용법:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# buy 주문 필터링
for item in data.history_data:
    if item.history_order.type == pb2.BMT5_ORDER_TYPE_BUY:
        print(f"Buy 주문: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING`

`mt5-term-api-account-helper.proto`에 정의됨. `OrderHistoryData`에서 주문 체결 유형을 나타내는 데 사용됩니다.

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel |

**사용법:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# 체결 유형 확인
for item in data.history_data:
    if item.history_order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"FOK 주문: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_TIME`

`mt5-term-api-account-helper.proto`에 정의됨. `OrderHistoryData`에서 주문 유효 기간을 나타내는 데 사용됩니다.

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | Good till cancel |
| `BMT5_ORDER_TIME_DAY` | 1 | Good till current trade day |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | Good till specified date |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | Good till specified day |

**사용법:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# 시간 유형 확인
for item in data.history_data:
    if item.history_order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"GTC 주문: {item.history_order.ticket}")
```

### `BMT5_ENUM_DEAL_ENTRY_TYPE`

`mt5-term-api-account-helper.proto`에 정의됨. `DealHistoryData`에서 체결 진입 유형을 나타내는 데 사용됩니다.

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `BMT5_DEAL_ENTRY_IN` | 0 | 진입 (in) |
| `BMT5_DEAL_ENTRY_OUT` | 1 | 청산 (out) |
| `BMT5_DEAL_ENTRY_INOUT` | 2 | 반전 |
| `BMT5_DEAL_ENTRY_OUT_BY` | 3 | 반대 포지션으로 청산 |

**사용법:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# 체결 진입 유형 확인
for item in data.history_data:
    if item.history_deal.entry_type == pb2.BMT5_DEAL_ENTRY_IN:
        print(f"진입 체결: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_TYPE`

`mt5-term-api-account-helper.proto`에 정의됨. `DealHistoryData`에서 체결 유형을 나타내는 데 사용됩니다.

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `BMT5_DEAL_TYPE_BUY` | 0 | Buy |
| `BMT5_DEAL_TYPE_SELL` | 1 | Sell |
| `BMT5_DEAL_TYPE_BALANCE` | 2 | 잔고 |
| `BMT5_DEAL_TYPE_CREDIT` | 3 | 크레딧 |
| `BMT5_DEAL_TYPE_CHARGE` | 4 | 추가 청구 |
| `BMT5_DEAL_TYPE_CORRECTION` | 5 | 보정 |
| `BMT5_DEAL_TYPE_BONUS` | 6 | 보너스 |
| `BMT5_DEAL_TYPE_COMMISSION` | 7 | 추가 수수료 |
| `BMT5_DEAL_TYPE_COMMISSION_DAILY` | 8 | 일일 수수료 |
| `BMT5_DEAL_TYPE_COMMISSION_MONTHLY` | 9 | 월간 수수료 |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_DAILY` | 10 | 일일 에이전트 수수료 |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_MONTHLY` | 11 | 월간 에이전트 수수료 |
| `BMT5_DEAL_TYPE_INTEREST` | 12 | 이자율 |
| `BMT5_DEAL_TYPE_BUY_CANCELED` | 13 | 취소된 buy 체결 |
| `BMT5_DEAL_TYPE_SELL_CANCELED` | 14 | 취소된 sell 체결 |
| `BMT5_DEAL_DIVIDEND` | 15 | 배당 |
| `BMT5_DEAL_DIVIDEND_FRANKED` | 16 | franked 배당 |
| `BMT5_DEAL_TAX` | 17 | 세금 |

**사용법:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# buy/sell 체결 필터링
for item in data.history_data:
    if item.history_deal.type == pb2.BMT5_DEAL_TYPE_BUY:
        print(f"Buy 체결: {item.history_deal.ticket}")
    elif item.history_deal.type == pb2.BMT5_DEAL_TYPE_BALANCE:
        print(f"잔고 작업: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_REASON`

`mt5-term-api-account-helper.proto`에 정의됨. `DealHistoryData`에서 체결 사유를 나타내는 데 사용됩니다.

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `BMT5_DEAL_REASON_CLIENT` | 0 | 수동으로 실행한 체결 |
| `BMT5_DEAL_REASON_MOBILE` | 1 | 모바일에서 실행한 체결 |
| `BMT5_DEAL_REASON_WEB` | 2 | 웹에서 실행한 체결 |
| `BMT5_DEAL_REASON_EXPERT` | 3 | expert가 실행한 체결 |
| `BMT5_DEAL_REASON_SL` | 4 | Stop Loss로 인한 체결 |
| `BMT5_DEAL_REASON_TP` | 5 | Take Profit로 인한 체결 |
| `BMT5_DEAL_REASON_SO` | 6 | Stop Out으로 인한 체결 |
| `BMT5_DEAL_REASON_ROLLOVER` | 7 | rollover로 인한 체결 |
| `BMT5_DEAL_REASON_VMARGIN` | 8 | 변동 증거금으로 인한 체결 |
| `BMT5_DEAL_REASON_SPLIT` | 9 | split으로 인한 체결 |
| `BMT5_DEAL_REASON_CORPORATE_ACTION` | 10 | corporate action으로 인한 체결 |

**사용법:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# 체결 사유 확인
for item in data.history_data:
    if item.history_deal.reason == pb2.BMT5_DEAL_REASON_SL:
        print(f"Stop Loss 체결: {item.history_deal.ticket}")
    elif item.history_deal.reason == pb2.BMT5_DEAL_REASON_EXPERT:
        print(f"EA 체결: {item.history_deal.ticket}")
```

---

## 🧩 참고 및 팁

* **서버 시간:** `from_dt`와 `to_dt` 파라미터는 UTC가 아니라 서버 시간을 사용합니다.
* **페이지네이션:** 대용량 데이터셋에는 `page_number`와 `items_per_page`를 사용하세요. 모든 결과를 가져오려면 `items_per_page=0`으로 설정하세요.
* **전체 개수:** `arrayTotal` 필드는 모든 페이지에 걸친 전체 레코드 수를 나타냅니다.
* **자동 재연결:** 일시적인 gRPC 오류에 대한 보호 기능이 내장되어 있습니다.
* **연결 필요:** 먼저 `connect_by_host_port()` 또는 `connect_by_server_name()`을 호출하세요.
* **스레드 안전성:** 여러 asyncio 작업에서 동시에 호출해도 안전합니다.
* **UUID 처리:** 터미널 인스턴스 UUID는 제공하지 않으면 서버에서 자동으로 생성됩니다.
  명시적으로 제어하려면 (예: 스트리밍 시나리오에서) 생성자에 `id_=uuid4()`를 전달하세요.

---

## 🔗 사용 예제

### 1) 최근 7일 히스토리 가져오기

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def main():
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # 최근 7일
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=7)

        data = await account.order_history(
            from_dt=from_dt,
            to_dt=to_dt,
            sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
            items_per_page=100
        )

        print(f"전체 레코드: {data.arrayTotal}")
        print(f"반환됨: {len(data.history_data)}개 레코드")

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                print(f"체결 #{deal.ticket}: ${deal.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) 페이지네이션으로 히스토리 가져오기

```python
async def get_all_history_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """페이지네이션을 사용해 모든 히스토리 레코드 가져오기"""
    all_records = []
    page = 0

    while True:
        data = await account.order_history(
            from_dt=from_dt,
            to_dt=to_dt,
            sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_ASC,
            page_number=page,
            items_per_page=page_size
        )

        print(f"[OK] 페이지 {page + 1}: {len(data.history_data)}개 레코드")

        all_records.extend(data.history_data)

        # 모든 레코드를 가져왔는지 확인
        if len(all_records) >= data.arrayTotal:
            break

        page += 1

    print(f"[OK] 조회된 전체 레코드: {len(all_records)}")
    return all_records

# 사용법:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
history = await get_all_history_paginated(account, from_dt, to_dt)
```

### 3) 기간의 총 수익 계산

```python
async def calculate_period_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """시간 기간의 총 수익 계산"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0  # 전체 가져오기
    )

    total_profit = 0.0
    for item in data.history_data:
        if item.history_deal:
            total_profit += item.history_deal.profit

    print(f"총 수익 ({from_dt.date()} ~ {to_dt.date()}): ${total_profit:+.2f}")
    return total_profit

# 사용법:
from_dt = datetime(2024, 1, 1)
to_dt = datetime(2024, 1, 31)
profit = await calculate_period_profit(account, from_dt, to_dt)
```

### 4) 오늘의 거래 히스토리 가져오기

```python
async def get_today_history(account: MT5Account):
    """오늘의 모든 거래 가져오기"""
    now = datetime.now(timezone.utc)
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)

    data = await account.order_history(
        from_dt=today_start,
        to_dt=now,
        sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
    )

    print(f"\n오늘의 거래 활동:")
    print(f"전체 레코드: {data.arrayTotal}")

    for item in data.history_data:
        if item.history_deal:
            deal = item.history_deal
            time = deal.time.ToDatetime()
            print(f"  {time.strftime('%H:%M:%S')} - "
                  f"#{deal.ticket} {deal.symbol}: ${deal.profit:+.2f}")

    return data

# 사용법:
await get_today_history(account)
```

### 5) 히스토리를 CSV로 내보내기

```python
import csv

async def export_history_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "order_history.csv"
):
    """주문 히스토리를 CSV 파일로 내보내기"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Time', 'Symbol', 'Type', 'Volume',
            'Price', 'Profit', 'Commission', 'Swap'
        ])

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                time = deal.time.ToDatetime()
                writer.writerow([
                    deal.ticket,
                    time.strftime('%Y-%m-%d %H:%M:%S'),
                    deal.symbol,
                    deal.type,
                    deal.volume,
                    deal.price,
                    deal.profit,
                    deal.commission,
                    deal.swap
                ])

    print(f"[OK] {data.arrayTotal}개 레코드를 {filename}(으)로 내보냈습니다")

# 사용법:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_history_to_csv(account, from_dt, to_dt)
```

### 6) 승리 거래와 패배 거래 가져오기

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """승리 거래와 패배 거래 분석"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for item in data.history_data:
        if item.history_deal:
            profit = item.history_deal.profit
            if profit > 0:
                wins += 1
                total_win_profit += profit
            elif profit < 0:
                losses += 1
                total_loss_profit += profit

    total_trades = wins + losses
    win_rate = (wins / total_trades * 100) if total_trades > 0 else 0

    result = {
        "total_trades": total_trades,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "total_win_profit": total_win_profit,
        "total_loss_profit": total_loss_profit,
        "net_profit": total_win_profit + total_loss_profit
    }

    print(f"\n거래 통계:")
    print(f"  전체 거래: {total_trades}")
    print(f"  승리: {wins} ({win_rate:.1f}%)")
    print(f"  패배: {losses}")
    print(f"  승리 수익: ${total_win_profit:.2f}")
    print(f"  패배 수익: ${total_loss_profit:.2f}")
    print(f"  순수익: ${result['net_profit']:+.2f}")

    return result

# 사용법:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_win_loss(account, from_dt, to_dt)
```

---

## 공통 패턴

### 특정 심볼의 히스토리 가져오기

```python
async def get_symbol_history(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """심볼로 히스토리 필터링"""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt)

    symbol_deals = [
        item for item in data.history_data
        if item.history_deal and item.history_deal.symbol == symbol
    ]

    return symbol_deals
```

### 일별 수익 계산

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """하루당 수익 계산"""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt, items_per_page=0)

    daily_profit = defaultdict(float)

    for item in data.history_data:
        if item.history_deal:
            deal = item.history_deal
            date = deal.time.ToDatetime().date()
            daily_profit[date] += deal.profit

    return dict(daily_profit)
```

---

## 📚 함께 보기

* [positions_history](./positions_history.md) - 과거 청산 포지션 가져오기
* [opened_orders](./opened_orders.md) - 현재 열린 주문 가져오기
* [positions_total](./positions_total.md) - 열린 포지션 개수 가져오기

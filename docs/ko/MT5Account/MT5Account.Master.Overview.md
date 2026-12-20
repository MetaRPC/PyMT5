# MT5Account - 마스터 개요

> **빠르게 방향을 잡는** 한 페이지: 무엇이 어디에 있는지, 적합한 API를 어떻게 고르는지, 그리고 이 문서 모음의 모든 **개요**와 **메서드 명세**로 가는 바로가기 링크.

---

## 🚦 여기서 시작 - 섹션 개요

* **[1. Account Information - Overview](./1.%20Account_Information/Account_Information.Overview.md)**
  계좌 잔고/equity/증거금/레버리지, 전체 스냅샷 또는 개별 속성.

* **[2. Symbol Information - Overview](./2.%20Symbol_Information/Symbol_Information.Overview.md)**
  호가, 심볼 속성, 트레이딩 규칙, Market Watch 관리.

* **[3. Positions & Orders - Overview](./3.%20Positions_Orders/Positions_Orders.Overview.md)**
  오픈 포지션, 대기 주문, 과거 체결, 주문 내역.

* **[4. Market Depth (DOM) - Overview](./4.%20Market_Depth/Market_Depth.Overview.md)**
  Level II 호가, 오더북 데이터, 시장 심도 구독.

* **[5. Trading Operations - Overview](./5.%20Trading_Operations/Trading_Operations.Overview.md)**
  주문 실행, 포지션 관리, 증거금 계산, 거래 검증.

* **[6. Streaming Methods - Overview](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)**
  실시간 스트림: tick, 거래, 수익 업데이트, 트랜잭션 로그.

---

## 🧭 API 선택 방법

| 필요한 것...                      | 이동할 곳...                   | 대표 메서드                                                                  |
| -------------------------------- | ----------------------------- | ---------------------------------------------------------------------------- |
| 계좌 스냅샷                       | Account Information           | `account_summary()`, `account_info_double()`, `account_info_integer()`       |
| 호가 및 심볼 속성                 | Symbol Information            | `symbol_info_tick()`, `symbol_info_double()`, `symbols_total()`              |
| 현재 포지션 및 주문               | Positions & Orders            | `positions_total()`, `opened_orders()`, `opened_orders_tickets()`            |
| 과거 거래                         | Positions & Orders            | `order_history()`, `positions_history()`                                     |
| P/L 계산용 tick 값                | Positions & Orders            | `tick_value_with_size()`                                                     |
| Level II / 오더북                 | Market Depth (DOM)            | `market_book_add()`, `market_book_get()`, `market_book_release()`            |
| 트레이딩 작업                     | Trading Operations            | `order_send()`, `order_modify()`, `order_close()`                            |
| 사전 거래 계산                    | Trading Operations            | `order_calc_margin()`, `order_check()`                                       |
| 실시간 업데이트                   | Streaming Methods             | `on_symbol_tick()`, `on_trade()`, `on_position_profit()`                     |

---

## 🔌  사용 패턴 (Python async/await)

모든 메서드는 내부적으로 gRPC를 사용하는 async 패턴을 따릅니다:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # create()를 사용해 MT5Account 인스턴스 생성 - 권장
    account = MT5Account.create(
        user=591129415,
        password="IpoHj17tYu67@",
        grpc_server="mt5.mrpc.pro:443"
    )

    # MT5 터미널에 연결
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # async 메서드 호출 - account_summary() 사용 (권장)
        summary = await account.account_summary()
        print(f"잔고: ${summary.account_balance:.2f}")
        print(f"Equity:  ${summary.account_equity:.2f}")

    finally:
        # 항상 연결 종료
        await account.channel.close()

asyncio.run(main())
```

---

모든 메서드는 동일한 형태를 따릅니다:

* **Async/Await:** 요청-응답 메서드는 `async`이므로 `await`로 호출합니다. 스트리밍 메서드는 async 제너레이터를 반환하며 `async for`로 소비합니다(`await` 아님)
* **자동 재연결:** 일반 RPC 호출은 `execute_with_reconnect` wrapper를 사용하고, 스트리밍 메서드는 `execute_stream_with_reconnect`를 사용합니다
* **Protobuf 메시지:** 요청/응답은 내부적으로 protobuf 구조를 사용합니다
* **반환 코드:** 트레이딩 작업은 status 코드를 반환합니다(10009 = 성공)
* **스트리밍 메서드:** `async for`를 사용해 실시간 데이터 스트림을 소비합니다

**타임스탬프:** Unix 타임스탬프(epoch 이후 초) 또는 `datetime` 객체.

**스트리밍 메서드:** async 제너레이터를 반환하므로 `async for` 루프로 업데이트를 받습니다.

---

# 📚 전체 색인 - 모든 메서드 명세

---

## 📄 1. Account Information

* **Overview:** [Account_Information.Overview.md](./1.%20Account_Information/Account_Information.Overview.md)

### 전체 스냅샷

* [account_summary.md](./1.%20Account_Information/account_summary.md) - 모든 계좌 정보를 한 번에(잔고, equity, 증거금 등)

### 개별 속성

* [account_info_double.md](./1.%20Account_Information/account_info_double.md) - 단일 double 값(잔고, equity, 증거금, 수익 등)
* [account_info_integer.md](./1.%20Account_Information/account_info_integer.md) - 단일 정수 값(login, 레버리지, limit 주문 등)
* [account_info_string.md](./1.%20Account_Information/account_info_string.md) - 단일 문자열 값(이름, 서버, 통화, 회사)

---

## 📊 2. Symbol Information

* **Overview:** [Symbol_Information.Overview.md](./2.%20Symbol_Information/Symbol_Information.Overview.md)

### 심볼 관리

* [symbols_total.md](./2.%20Symbol_Information/symbols_total.md) - 사용 가능한 심볼 개수
* [symbol_exist.md](./2.%20Symbol_Information/symbol_exist.md) - 플랫폼에 심볼이 존재하는지 확인
* [symbol_name.md](./2.%20Symbol_Information/symbol_name.md) - 인덱스 위치로 심볼 이름 가져오기
* [symbol_select.md](./2.%20Symbol_Information/symbol_select.md) - Market Watch에서 심볼 추가/제거
* [symbol_is_synchronized.md](./2.%20Symbol_Information/symbol_is_synchronized.md) - 심볼 데이터 동기화 여부 확인

### 심볼 속성

* [symbol_info_double.md](./2.%20Symbol_Information/symbol_info_double.md) - 단일 double 속성(BID, ASK, POINT 등)
* [symbol_info_integer.md](./2.%20Symbol_Information/symbol_info_integer.md) - 단일 정수 속성(DIGITS, SPREAD 등)
* [symbol_info_string.md](./2.%20Symbol_Information/symbol_info_string.md) - 단일 문자열 속성(DESCRIPTION, CURRENCY_BASE 등)
* [symbol_info_tick.md](./2.%20Symbol_Information/symbol_info_tick.md) - 현재 tick 데이터(BID, ASK, volume, time)
* [symbol_params_many.md](./2.%20Symbol_Information/symbol_params_many.md) - 모든 심볼 파라미터를 한 번에(권장)

### 트레이딩 조건

* [symbol_info_margin_rate.md](./2.%20Symbol_Information/symbol_info_margin_rate.md) - 심볼 및 주문 유형에 대한 증거금률
* [symbol_info_session_quote.md](./2.%20Symbol_Information/symbol_info_session_quote.md) - 요일별 호가 세션 시간
* [symbol_info_session_trade.md](./2.%20Symbol_Information/symbol_info_session_trade.md) - 요일별 거래 세션 시간

---

## 📦 3. Positions & Orders

* **Overview:** [Positions_Orders.Overview.md](./3.%20Positions_Orders/Positions_Orders.Overview.md)

### 현재 포지션 및 주문

* [positions_total.md](./3.%20Positions_Orders/positions_total.md) - 오픈 포지션 개수(경량)
* [opened_orders.md](./3.%20Positions_Orders/opened_orders.md) - 모든 오픈 주문/포지션의 전체 세부 정보
* [opened_orders_tickets.md](./3.%20Positions_Orders/opened_orders_tickets.md) - 티켓 ID만(더 가벼운 페이로드)

### 과거 데이터

* [order_history.md](./3.%20Positions_Orders/order_history.md) - 시간 범위 내의 과거 주문/체결
* [positions_history.md](./3.%20Positions_Orders/positions_history.md) - 청산된 과거 포지션

### 계산

* [tick_value_with_size.md](./3.%20Positions_Orders/tick_value_with_size.md) - P/L 계산용 tick 값 및 계약 크기

---

## 📈 4. Market Depth (DOM)

* **Overview:** [Market_Depth.Overview.md](./4.%20Market_Depth/Market_Depth.Overview.md)

### Level II 호가

* [market_book_add.md](./4.%20Market_Depth/market_book_add.md) - 심볼의 시장 심도 구독
* [market_book_get.md](./4.%20Market_Depth/market_book_get.md) - 현재 오더북 데이터 가져오기
* [market_book_release.md](./4.%20Market_Depth/market_book_release.md) - 시장 심도 구독 해제

---

## 🛠 5. Trading Operations

* **Overview:** [Trading_Operations.Overview.md](./5.%20Trading_Operations/Trading_Operations.Overview.md)

### 주문 실행 및 관리

* [order_send.md](./5.%20Trading_Operations/order_send.md) - 시장가 또는 대기 주문 넣기
* [order_modify.md](./5.%20Trading_Operations/order_modify.md) - SL/TP 또는 주문 파라미터 수정
* [order_close.md](./5.%20Trading_Operations/order_close.md) - 포지션 청산(전체 또는 부분)

### 사전 거래 계산

* [order_calc_margin.md](./5.%20Trading_Operations/order_calc_margin.md) - 거래에 필요한 증거금 계산
* [order_check.md](./5.%20Trading_Operations/order_check.md) - 실행 전 거래 요청 검증

---

## 📡 6. Streaming Methods

* **Overview:** [Streaming_Methods.Overview.md](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)

### 실시간 가격 업데이트

* [on_symbol_tick.md](./6.%20Streaming_Methods/on_symbol_tick.md) - 심볼의 실시간 tick 스트림

### 트레이딩 이벤트

* [on_trade.md](./6.%20Streaming_Methods/on_trade.md) - 포지션/주문 변경(개설, 청산, 수정)
* [on_trade_transaction.md](./6.%20Streaming_Methods/on_trade_transaction.md) - 상세 트랜잭션 로그(전체 감사 추적)

### 포지션 모니터링

* [on_position_profit.md](./6.%20Streaming_Methods/on_position_profit.md) - 주기적 손익 업데이트
* [on_positions_and_pending_orders_tickets.md](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) - 주기적 티켓 목록(경량)

---

## 🎯 사용 사례별 빠른 탐색

| 하고 싶은 작업...                      | 사용할 메서드                                                               |
| ------------------------------------- | ---------------------------------------------------------------------------- |
| **ACCOUNT INFORMATION**               |                                                                              |
| 전체 계좌 스냅샷 가져오기              | [account_summary](./1.%20Account_Information/account_summary.md)             |
| 계좌 잔고 가져오기                     | [account_info_double](./1.%20Account_Information/account_info_double.md) (BALANCE) |
| 계좌 equity 가져오기                   | [account_info_double](./1.%20Account_Information/account_info_double.md) (EQUITY) |
| 계좌 레버리지 가져오기                 | [account_info_integer](./1.%20Account_Information/account_info_integer.md) (LEVERAGE) |
| 계좌 통화 가져오기                     | [account_info_string](./1.%20Account_Information/account_info_string.md) (CURRENCY) |
| **POSITIONS & ORDERS**                |                                                                              |
| 오픈 포지션 개수 가져오기              | [positions_total](./3.%20Positions_Orders/positions_total.md)                |
| 모든 오픈 주문/포지션 가져오기         | [opened_orders](./3.%20Positions_Orders/opened_orders.md)                    |
| 티켓 ID만 가져오기                     | [opened_orders_tickets](./3.%20Positions_Orders/opened_orders_tickets.md)    |
| 주문 내역 가져오기                     | [order_history](./3.%20Positions_Orders/order_history.md)                    |
| 청산된 포지션 내역 가져오기            | [positions_history](./3.%20Positions_Orders/positions_history.md)            |
| P/L 계산용 tick 값 가져오기            | [tick_value_with_size](./3.%20Positions_Orders/tick_value_with_size.md)      |
| **MARKET DEPTH**                      |                                                                              |
| Level II 호가 구독                     | [market_book_add](./4.%20Market_Depth/market_book_add.md)                    |
| 오더북 데이터 가져오기                 | [market_book_get](./4.%20Market_Depth/market_book_get.md)                    |
| Level II 구독 해제                     | [market_book_release](./4.%20Market_Depth/market_book_release.md)            |
| **TRADING OPERATIONS**                |                                                                              |
| 시장가 BUY 포지션 개설                 | [order_send](./5.%20Trading_Operations/order_send.md) (operation=0)          |
| 시장가 SELL 포지션 개설                | [order_send](./5.%20Trading_Operations/order_send.md) (operation=1)          |
| BUY LIMIT 주문 넣기                    | [order_send](./5.%20Trading_Operations/order_send.md) (operation=2)          |
| SELL LIMIT 주문 넣기                   | [order_send](./5.%20Trading_Operations/order_send.md) (operation=3)          |
| BUY STOP 주문 넣기                     | [order_send](./5.%20Trading_Operations/order_send.md) (operation=4)          |
| SELL STOP 주문 넣기                    | [order_send](./5.%20Trading_Operations/order_send.md) (operation=5)          |
| 포지션의 SL/TP 수정                    | [order_modify](./5.%20Trading_Operations/order_modify.md)                    |
| 포지션 청산                            | [order_close](./5.%20Trading_Operations/order_close.md)                      |
| 거래 전 증거금 계산                    | [order_calc_margin](./5.%20Trading_Operations/order_calc_margin.md)          |
| 실행 전 거래 검증                      | [order_check](./5.%20Trading_Operations/order_check.md)                      |
| **REAL-TIME SUBSCRIPTIONS**           |                                                                              |
| 실시간 가격 스트리밍                   | [on_symbol_tick](./6.%20Streaming_Methods/on_symbol_tick.md)                 |
| 트레이딩 이벤트 모니터링               | [on_trade](./6.%20Streaming_Methods/on_trade.md)                             |
| 수익 변화 추적                         | [on_position_profit](./6.%20Streaming_Methods/on_position_profit.md)         |
| 티켓 변화 모니터링                     | [on_positions_and_pending_orders_tickets](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) |
| 상세 트랜잭션 로그                     | [on_trade_transaction](./6.%20Streaming_Methods/on_trade_transaction.md)     |

---

## 💡 핵심 개념

### 반환 코드 (트레이딩 작업)

* **10009** = 성공 / DONE
* **10004** = Requote
* **10006** = 요청 거부됨
* **10013** = 잘못된 요청
* **10014** = 잘못된 volume
* **10015** = 잘못된 가격
* **10016** = 잘못된 stops
* **10018** = 시장 마감
* **10019** = 자금 부족
* **10031** = 트레이드 서버와 연결 없음

트레이딩 작업 결과에서 항상 `returned_code` 필드를 확인하세요.

---

## 중요 참고 사항

* **반환 코드 확인:** 모든 트레이딩 작업은 status 코드를 반환합니다(10009 = 성공)
* **파라미터 검증:** `order_send()` 전에 `order_check()`를 사용하세요
* **예외 처리:** 네트워크/프로토콜 오류가 발생할 수 있습니다
* **Async 컨텍스트:** 모든 메서드는 async 컨텍스트 내에서 호출해야 합니다
* **스트림 정리:** `cancellation_event`를 사용해 스트림을 올바르게 취소하세요
* **타임스탬프:** 모든 시간이 UTC는 아닙니다. `*_utc` 필드(예: `time_utc`, `time_msc_utc`)는 UTC이고, `time`/`time_msc`는 브로커 서버의 시간대를 사용하며, 트레이딩 세션 시간은 세션별로 다릅니다. 각 필드의 타입을 확인하세요.
* **브로커 제한:** 모든 브로커가 모든 기능(DOM, hedging 등)을 지원하지는 않습니다
* **자동 재연결:** 모든 메서드에는 재연결 로직이 내장되어 있습니다

---

"안전하게 거래하고, 깔끔하게 코딩하며, 여러분의 async 스트림이 언제나 매끄럽게 흐르기를."

# MT5Account - Symbol Information - 개요

> 심볼 가격, 속성, 파라미터, 트레이딩 조건. 개별 속성을 조회하거나 전체 심볼 데이터를 가져옵니다.

## 📁 여기에 있는 것

* **[symbols_total](./symbols_total.md)** - 사용 가능한 심볼의 **개수**.
* **[symbol_exist](./symbol_exist.md)** - 플랫폼에 **심볼이 존재하는지 확인**.
* **[symbol_name](./symbol_name.md)** - 인덱스 위치로 **심볼 이름 가져오기**.
* **[symbol_select](./symbol_select.md)** - Market Watch에서 **심볼 추가/제거**.
* **[symbol_is_synchronized](./symbol_is_synchronized.md)** - **심볼 데이터**가 동기화되었는지 확인.
* **[symbol_info_double](./symbol_info_double.md)** - **단일 double 속성**(BID, ASK, POINT 등).
* **[symbol_info_integer](./symbol_info_integer.md)** - **단일 정수 속성**(DIGITS, SPREAD 등).
* **[symbol_info_string](./symbol_info_string.md)** - **단일 문자열 속성**(DESCRIPTION, CURRENCY_BASE 등).
* **[symbol_info_tick](./symbol_info_tick.md)** - **현재 tick 데이터**(BID, ASK, volume, time).
* **[symbol_info_margin_rate](./symbol_info_margin_rate.md)** - 심볼 및 주문 유형에 대한 **증거금률**.
* **[symbol_info_session_quote](./symbol_info_session_quote.md)** - 요일별 **호가 세션 시간**.
* **[symbol_info_session_trade](./symbol_info_session_trade.md)** - 요일별 **트레이딩 세션 시간**.
* **[symbol_params_many](./symbol_params_many.md)** - **모든 심볼 파라미터를 한 번에**(여러 속성에 권장).

---

## 📚 단계별 튜토리얼

코드를 한 줄씩 분석한 자세한 설명을 원하시나요? 다음 가이드를 확인하세요:

* **[symbols_total - 작동 방식](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**
* **[symbol_exist - 작동 방식](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**
* **[symbol_name - 작동 방식](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**
* **[symbol_select - 작동 방식](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**
* **[symbol_is_synchronized - 작동 방식](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**
* **[symbol_info_double - 작동 방식](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**
* **[symbol_info_integer - 작동 방식](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**
* **[symbol_info_string - 작동 방식](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**
* **[symbol_info_tick - 작동 방식](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**
* **[symbol_info_margin_rate - 작동 방식](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**
* **[symbol_info_session_quote - 작동 방식](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**
* **[symbol_info_session_trade - 작동 방식](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**
* **[symbol_params_many - 작동 방식](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## 🧭 쉬운 설명

* **symbols_total** - 사용 가능한 심볼 개수(전체 또는 Market Watch만).
* **symbol_exist** - 심볼 이름이 유효한지 확인.
* **symbol_name** - 위치 번호로 심볼 이름 가져오기.
* **symbol_select** - Market Watch에서 심볼 표시/숨김.
* **symbol_is_synchronized** - 심볼 데이터가 최신인지 확인.
* **symbol_info_double** - 숫자 값 하나 가져오기(가격, spread 등).
* **symbol_info_integer** - 정수 값 하나 가져오기(digits, spread points 등).
* **symbol_info_string** - 텍스트 값 하나 가져오기(description, currency 등).
* **symbol_info_tick** - 현재 가격 스냅샷 가져오기.
* **symbol_info_margin_rate** - 증거금 요건 가져오기.
* **symbol_info_session_quote/trade** - 트레이딩 시간 가져오기.
* **symbol_params_many** - 한 번의 호출로 모든 속성 가져오기(가장 효율적).

> 일반 규칙: **모든 속성**이 필요하면 `symbol_params_many()`(권장); **속성 하나**가 필요하면 `symbol_info_*`; **현재 가격**이 필요하면 `symbol_info_tick()`.

---

## 빠른 선택

| 필요한 것                                            | 사용                          | 반환                       | 주요 입력                           |
| ---------------------------------------------------- | ----------------------------- | -------------------------- | ----------------------------------- |
| 심볼 개수                                            | `symbols_total`               | SymbolsTotalData(개수)     | selected_only (bool)                |
| 심볼 존재 확인                                       | `symbol_exist`                | SymbolExistData (bool)     | 심볼 이름                           |
| 위치로 심볼 이름                                     | `symbol_name`                 | SymbolNameData (string)    | index, selected                     |
| Market Watch에서 추가/제거                           | `symbol_select`               | SymbolSelectData (bool)    | symbol, select                      |
| 데이터 동기화 확인                                   | `symbol_is_synchronized`      | SymbolIsSynchronizedData   | 심볼 이름                           |
| 단일 double 값                                       | `symbol_info_double`          | SymbolInfoDoubleData       | symbol, 속성 enum                   |
| 단일 정수 값                                         | `symbol_info_integer`         | SymbolInfoIntegerData      | symbol, 속성 enum                   |
| 단일 문자열 값                                       | `symbol_info_string`          | SymbolInfoStringData       | symbol, 속성 enum                   |
| 현재 tick(BID/ASK/volume)                            | `symbol_info_tick`            | MrpcMqlTick                | 심볼 이름                           |
| 증거금률                                             | `symbol_info_margin_rate`     | SymbolInfoMarginRateData   | symbol, order_type                  |
| 호가 세션 시간                                       | `symbol_info_session_quote`   | SymbolInfoSessionQuoteData | symbol, day, session_index          |
| 트레이딩 세션 시간                                   | `symbol_info_session_trade`   | SymbolInfoSessionTradeData | symbol, day, session_index          |
| 모든 심볼 파라미터(권장)                             | `symbol_params_many`          | SymbolParamsManyData       | symbol_name (optional), 페이지네이션 |

---

## ℹ️ 상호 참조 및 주의사항

* **symbol_params_many** - 여러 속성을 얻는 데 권장(여러 번 대신 한 번의 호출).
* **BID vs ASK** - BID는 매도 가격, ASK는 매수 가격. Spread = ASK - BID.
* **DIGITS** - 심볼의 소수 자릿수(예: EURUSD는 5 = 1.12345).
* **SPREAD** - 현재 spread는 pips가 아닌 points 단위(5자리: 1 pip = 10 points).
* **Market Watch** - 가격을 얻으려면 심볼이 Market Watch에 있어야 합니다.
* **동기화** - 거래 전에 `symbol_is_synchronized()`를 확인하세요.
* **세션 시간** - 자정부터 초 단위로 반환됨(시:분으로 변환).
* **Tick 데이터** - 실시간 가격 스냅샷에는 `symbol_info_tick()`를 사용하세요.

---

## 🟢 최소 예제

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# 전체 심볼 파라미터 가져오기(권장)
request = account_helper_pb2.SymbolParamsManyRequest(symbol_name="EURUSD")
data = await account.symbol_params_many(request=request)
if data.symbol_infos:
    info = data.symbol_infos[0]
    print(f"BID: {info.bid}, ASK: {info.ask}")
    print(f"Spread: {info.spread}, 자릿수: {info.digits}")
    print(f"계약 크기: {info.trade_contract_size}")
```

```python
# 현재 tick 가져오기
tick = await account.symbol_info_tick(symbol="EURUSD")
print(f"BID: {tick.bid}, ASK: {tick.ask}")
print(f"Spread: {tick.ask - tick.bid}")
```

```python
# 특정 속성 가져오기
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

bid_data = await account.symbol_info_double(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_BID
)

digits_data = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)

print(f"BID: {bid_data.value:.{digits_data.value}f}")
```

```python
# 심볼이 존재하는지 확인
data = await account.symbol_exist(symbol="EURUSD")
if data.exists:
    print(f"[OK] EURUSD 존재({'커스텀' if data.is_custom else '표준'})")
```

```python
# 모든 Market Watch 심볼 가져오기
count_data = await account.symbols_total(selected_only=True)

symbols = []
for i in range(count_data.total):
    name_data = await account.symbol_name(index=i, selected=True)
    symbols.append(name_data.name)

print(f"Market Watch 심볼: {symbols}")
```

```python
# Market Watch에 심볼 추가
result = await account.symbol_select(symbol="EURUSD", select=True)
if result.success:
    print("[OK] 심볼이 Market Watch에 추가됨")
```

```python
# spread를 pips로 계산
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

tick = await account.symbol_info_tick(symbol="EURUSD")
digits_data = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)

digits = digits_data.value
spread_points = (tick.ask - tick.bid) * (10 ** digits)
spread_pips = spread_points / 10 if digits == 5 else spread_points

print(f"Spread: {spread_pips:.1f} pips")
```

```python
# 파라미터와 함께 모든 심볼 가져오기
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

request = account_helper_pb2.SymbolParamsManyRequest(items_per_page=100)
data = await account.symbol_params_many(request=request)

print(f"전체 심볼: {data.symbols_total}")
for info in data.symbol_infos:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

```python
# 증거금률 가져오기
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"초기 증거금: {rates.initial_margin_rate}")
print(f"유지 증거금: {rates.maintenance_margin_rate}")
```

```python
# 트레이딩 시간 확인
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

from_hours = getattr(session, 'from').seconds // 3600
from_mins = (getattr(session, 'from').seconds % 3600) // 60
to_hours = session.to.seconds // 3600
to_mins = (session.to.seconds % 3600) // 60

print(f"월요일 트레이딩: {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

---

## 📚 함께 보기

* **Account Information:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) - 계좌 잔고, equity, 레버리지 가져오기
* **Positions & Orders:** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) - 오픈 포지션 및 주문 관리
* **Trading Operations:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - 거래 실행 및 관리

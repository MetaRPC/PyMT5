# MT5Sugar - 마스터 개요

> Python에서 MetaTrader 5 거래 자동화를 위한 고수준 편의 메서드

**MT5Sugar**는 `MT5Service` 인스턴스를 감싸며(상속이 아니라 합성), 다음을 위한 편리한 메서드를 추가합니다:

- 리스크 기반 포지션 크기 산정 (백분율 리스크, pip 기반 SL/TP)
- 자동 볼륨 및 가격 정규화
- 일괄 작업 (모든 포지션 청산, 다중 거래 관리)
- 과거 분석 및 통계
- 거래 전 검증 및 증거금 확인
- 실시간 P&L 모니터링 및 포지션 추적
- 간소화된 연결 관리

---

## 카테고리별 내비게이션

### 🔌 [01] CONNECTION

**MT5 터미널에 연결하고 연결 상태 확인**

| 메서드 | 설명 | 문서 |
|--------|-------------|---------------|
| `quick_connect()` | 클러스터 이름으로 연결 (권장) | [문서](1.%20Connection/quick_connect.md) |
| `is_connected()` | MT5에 연결되었는지 확인 | [문서](1.%20Connection/is_connected.md) |
| `ping()` | 연결이 살아 있는지 검증 | [문서](1.%20Connection/ping.md) |

---

### 💰 [02] ACCOUNT PROPERTIES

**계좌 잔고 및 증거금 지표에 빠르게 접근**

| 메서드 | 설명 | 문서 |
|--------|-------------|---------------|
| `get_balance()` | 계좌 잔고 (실현 수익만) | [문서](2.%20Account_Properties/get_balance.md) |
| `get_equity()` | 현재 equity (잔고 + 미실현 P&L) | [문서](2.%20Account_Properties/get_equity.md) |
| `get_margin()` | 현재 사용 중인 증거금 | [문서](2.%20Account_Properties/get_margin.md) |
| `get_free_margin()` | 새 포지션에 사용 가능한 증거금 | [문서](2.%20Account_Properties/get_free_margin.md) |
| `get_margin_level()` | 증거금 유지율 백분율 (Equity / Margin x 100) | [문서](2.%20Account_Properties/get_margin_level.md) |
| `get_floating_profit()` | 모든 미결제 포지션의 총 미실현 손익 | [문서](2.%20Account_Properties/get_floating_profit.md) |
| `get_account_info()` | 한 번의 호출로 완전한 계좌 스냅샷 | [문서](2.%20Account_Properties/get_account_info.md) |

**프로퍼티 구문:**

- `balance` -- 비동기 프로퍼티, `get_balance()`와 동등 | [문서](2.%20Account_Properties/balance_property.md)

**데이터 구조:**

- `AccountInfo` -- login, balance, equity, profit, margin, free_margin, margin_level, leverage, currency, company, trade_allowed, trade_expert, server_name, server_time

---

### 💹 [03] PRICES AND QUOTES

**현재 시장 가격 다루기**

| 메서드 | 설명 | 문서 |
|--------|-------------|---------------|
| `get_bid()` | 심볼의 현재 BID 가격 | [문서](3.%20Prices_Quotes/get_bid.md) |
| `get_ask()` | 심볼의 현재 ASK 가격 | [문서](3.%20Prices_Quotes/get_ask.md) |
| `get_spread()` | 가격 단위의 현재 Spread (ASK - BID) | [문서](3.%20Prices_Quotes/get_spread.md) |
| `get_price_info()` | 완전한 가격 스냅샷 (bid, ask, spread, time) | [문서](3.%20Prices_Quotes/get_price_info.md) |
| `wait_for_price()` | 타임아웃과 함께 유효한 가격 대기 | [문서](3.%20Prices_Quotes/wait_for_price.md) |

**데이터 구조:**

- `PriceInfo` -- symbol, bid, ask, spread, time

---

### 📦 [04] SIMPLE TRADING

**SL/TP 없이 시장가 및 예약 주문 배치**

#### 시장가 주문

| 메서드 | 설명 | 문서 |
|--------|-------------|---------------|
| `buy_market()` | 현재 ASK 가격에 BUY | [문서](4.%20Simple_Trading/buy_market.md) |
| `sell_market()` | 현재 BID 가격에 SELL | [문서](4.%20Simple_Trading/sell_market.md) |

#### 예약 주문

| 메서드 | 설명 | 문서 |
|--------|-------------|---------------|
| `buy_limit()` | Buy Limit -- 현재 가격보다 낮게 매수 | [문서](4.%20Simple_Trading/buy_limit.md) |
| `sell_limit()` | Sell Limit -- 현재 가격보다 높게 매도 | [문서](4.%20Simple_Trading/sell_limit.md) |
| `buy_stop()` | Buy Stop -- 현재 가격보다 높게 매수 (돌파) | [문서](4.%20Simple_Trading/buy_stop.md) |
| `sell_stop()` | Sell Stop -- 현재 가격보다 낮게 매도 (하향 돌파) | [문서](4.%20Simple_Trading/sell_stop.md) |

---

### 🎯 [05] TRADING WITH SL/TP

**Stop Loss 및 Take Profit과 함께 한 번의 호출로 주문 배치**

`sl_pips` / `tp_pips` 파라미터를 통해 절대 가격 값과 pip 기반 표기법을 모두 지원합니다.

#### SL/TP와 함께하는 시장가 주문

| 메서드 | 설명 | 문서 |
|--------|-------------|---------------|
| `buy_market_with_sltp()` | SL/TP와 함께 BUY (가격 또는 pips) | [문서](5.%20Trading_With_SLTP/buy_market_with_sltp.md) |
| `sell_market_with_sltp()` | SL/TP와 함께 SELL (가격 또는 pips) | [문서](5.%20Trading_With_SLTP/sell_market_with_sltp.md) |

#### SL/TP와 함께하는 예약 주문

| 메서드 | 설명 | 문서 |
|--------|-------------|---------------|
| `buy_limit_with_sltp()` | SL/TP와 함께 Buy Limit | [문서](5.%20Trading_With_SLTP/buy_limit_with_sltp.md) |
| `sell_limit_with_sltp()` | SL/TP와 함께 Sell Limit | [문서](5.%20Trading_With_SLTP/sell_limit_with_sltp.md) |

**예제:**
```python
# BUY EURUSD: 50 pip SL, 100 pip TP (1:2 R:R)
ticket = await sugar.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)
```

---

### ⚙️ [06] POSITION MANAGEMENT

**기존 포지션 수정 및 청산**

| 메서드 | 설명 | 문서 |
|--------|-------------|---------------|
| `close_position()` | ticket으로 전체 포지션 청산 | [문서](6.%20Position_Management/close_position.md) |
| `close_position_partial()` | 지정된 볼륨으로 부분 청산 | [문서](6.%20Position_Management/close_position_partial.md) |
| `close_all_positions()` | 모든 미결제 포지션 청산 (선택적으로 심볼별) | [문서](6.%20Position_Management/close_all_positions.md) |
| `modify_position_sltp()` | SL 및/또는 TP 수정 (유지하려면 None 전달) | [문서](6.%20Position_Management/modify_position_sltp.md) |
| `modify_position_sl()` | Stop Loss만 수정 | [문서](6.%20Position_Management/modify_position_sl.md) |
| `modify_position_tp()` | Take Profit만 수정 | [문서](6.%20Position_Management/modify_position_tp.md) |

---

### 📋 [07] POSITION INFORMATION

**미결제 포지션 조회 및 분석**

| 메서드 | 설명 | 문서 |
|--------|-------------|---------------|
| `get_open_positions()` | 모든 미결제 포지션 가져오기 | [문서](7.%20Position_Information/get_open_positions.md) |
| `get_position_by_ticket()` | ticket으로 특정 포지션 가져오기 (없으면 None) | [문서](7.%20Position_Information/get_position_by_ticket.md) |
| `get_positions_by_symbol()` | 특정 심볼의 모든 포지션 가져오기 | [문서](7.%20Position_Information/get_positions_by_symbol.md) |
| `has_open_position()` | 포지션 존재 여부 확인 (선택적으로 심볼별) | [문서](7.%20Position_Information/has_open_position.md) |
| `count_open_positions()` | 미결제 포지션의 총 개수 | [문서](7.%20Position_Information/count_open_positions.md) |
| `get_total_profit()` | 모든 포지션에 걸친 총 미실현 P&L | [문서](7.%20Position_Information/get_total_profit.md) |
| `get_profit_by_symbol()` | 특정 심볼의 미실현 P&L | [문서](7.%20Position_Information/get_profit_by_symbol.md) |

**데이터 구조:**

- `PositionInfo` -- ticket, symbol, volume, type, profit, sl, tp, open_price, open_time

---

### 📊 [08] HISTORY AND STATISTICS

**거래 내역 및 성과 분석 조회**

| 메서드 | 설명 | 문서 |
|--------|-------------|---------------|
| `get_deals()` | 지정된 기간의 청산된 포지션 | [문서](8.%20History_Statistics/get_deals.md) |
| `get_profit()` | 지정된 기간의 총 실현 P&L | [문서](8.%20History_Statistics/get_profit.md) |
| `get_daily_stats()` | 종합 일일 통계 | [문서](8.%20History_Statistics/get_daily_stats.md) |

**`get_deals()`의 편의 wrapper:**

- `get_deals_today()` -- Period.TODAY
- `get_deals_yesterday()` -- Period.YESTERDAY
- `get_deals_this_week()` -- Period.THIS_WEEK (월요일부터 현재까지)
- `get_deals_this_month()` -- Period.THIS_MONTH
- `get_deals_date_range(from_date, to_date)` -- Period.CUSTOM

**`get_profit()`의 편의 wrapper:**

- `get_profit_today()` -- Period.TODAY
- `get_profit_this_week()` -- Period.THIS_WEEK
- `get_profit_this_month()` -- Period.THIS_MONTH

**데이터 구조:**

- `DailyStats` -- date, deals_count, profit, commission, swap, volume

---

### 🏷️ [09] SYMBOL INFORMATION

**심볼 속성 및 거래 조건**

| 메서드 | 설명 | 문서 |
|--------|-------------|---------------|
| `get_symbol_info()` | 한 번의 호출로 완전한 심볼 파라미터 | [문서](9.%20Symbol_Information/get_symbol_info.md) |
| `get_all_symbols()` | 브로커에서 사용 가능한 모든 심볼 목록 | [문서](9.%20Symbol_Information/get_all_symbols.md) |
| `is_symbol_available()` | 심볼이 존재하고 사용 가능한지 확인 | [문서](9.%20Symbol_Information/is_symbol_available.md) |
| `get_min_stop_level()` | points 단위의 최소 SL/TP 거리 | [문서](9.%20Symbol_Information/get_min_stop_level.md) |
| `get_symbol_digits()` | 심볼 가격의 소수 정밀도 | [문서](9.%20Symbol_Information/get_symbol_digits.md) |

**데이터 구조:**

- `SymbolInfo` -- name, bid, ask, spread, digits, point, volume_min, volume_max, volume_step, contract_size

---

### 🛡️ [10] RISK MANAGEMENT

**포지션 크기 산정, 증거금 계산, 거래 전 검증**

| 메서드 | 설명 | 문서 |
|--------|-------------|---------------|
| `calculate_position_size()` | 리스크 백분율로 랏 크기 자동 계산 | [문서](10.%20Risk_Management/calculate_position_size.md) |
| `calculate_required_margin()` | 특정 포지션에 필요한 증거금 | [문서](10.%20Risk_Management/calculate_required_margin.md) |
| `can_open_position()` | MT5 order_check를 통한 완전한 거래 전 검증 | [문서](10.%20Risk_Management/can_open_position.md) |
| `get_max_lot_size()` | 심볼의 최대 거래 가능 볼륨 | [문서](10.%20Risk_Management/get_max_lot_size.md) |

**예제:**
```python
# 50 pip SL로 2% 리스크를 감수하도록 랏 크기 자동 계산
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

## 일반적인 사용 사례

### 1. 간단한 시장가 주문
```python
ticket = await sugar.buy_market("EURUSD", volume=0.10)
print(f"포지션 열림: #{ticket}")
```

### 2. pips 단위 SL/TP가 있는 시장가 주문
```python
ticket = await sugar.buy_market_with_sltp(
    "EURUSD", volume=0.10,
    sl_pips=50, tp_pips=100
)
print(f"BUY #{ticket} 열림 (1:2 R:R)")
```

### 3. 리스크 기반 포지션 크기 산정
```python
symbol = "EURUSD"
risk_percent = 2.0      # 잔고의 2% 리스크
sl_pips = 50            # 50 pip 손절

# 랏 크기 자동 계산
volume = await sugar.calculate_position_size(symbol, risk_percent, sl_pips)

# 거래 전 검증
can_open, reason = await sugar.can_open_position(symbol, volume)
if not can_open:
    print(f"거래 불가: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp(symbol, volume, sl_pips=50, tp_pips=100)
    print(f"포지션 #{ticket} 열림 ({risk_percent}% 리스크)")
```

### 4. 완전한 거래 워크플로우
```python
# 1단계: 연결
await sugar.quick_connect("FxPro-MT5 Demo")

# 2단계: 심볼 확인
if not await sugar.is_symbol_available("EURUSD"):
    raise ValueError("Symbol not available")

# 3단계: 포지션 크기 계산 (2% 리스크)
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# 4단계: 검증
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    raise RuntimeError(f"Cannot trade: {reason}")

# 5단계: 거래
ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
print(f"포지션 #{ticket} 열림")
```

### 5. 포지션 모니터링 및 드로다운 시 청산
```python
total_profit = await sugar.get_total_profit()
print(f"미실현 P&L: ${total_profit:.2f}")

if total_profit < -500:
    print("드로다운 $500 -- 모든 포지션 청산")
    closed_count = await sugar.close_all_positions()
    print(f"{closed_count}개 포지션 청산됨")
```

### 6. 일일 성과 리포트
```python
info = await sugar.get_account_info()
print(f"계좌: #{info.login}, 잔고: ${info.balance:.2f}, Equity: ${info.equity:.2f}")

stats = await sugar.get_daily_stats()
print(f"오늘 -- 체결: {stats.deals_count}, 수익: ${stats.profit:.2f}")
```

### 7. 심볼별 분석
```python
symbol = "EURUSD"

has_pos = await sugar.has_open_position(symbol)
print(f"{symbol} 미결제 포지션 보유: {has_pos}")

if has_pos:
    profit = await sugar.get_profit_by_symbol(symbol)
    print(f"{symbol} 미실현 P&L: ${profit:.2f}")

    if profit < -100:
        closed = await sugar.close_all_positions(symbol)
        print(f"{symbol}의 {closed}개 포지션 청산됨")
```

### 8. 검증과 함께하는 예약 주문
```python
symbol = "EURUSD"
volume = 0.1
limit_price = 1.08500

# 현재 가격 가져오기
price_info = await sugar.get_price_info(symbol)
print(f"현재 bid: {price_info.bid}, ask: {price_info.ask}")

# 증거금 검증
margin_needed = await sugar.calculate_required_margin(symbol, volume)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    raise RuntimeError("Insufficient margin")

# 현재 가격보다 낮게 Buy Limit 배치
if limit_price < price_info.ask:
    ticket = await sugar.buy_limit_with_sltp(
        symbol, volume, price=limit_price,
        sl=1.08000, tp=1.09000
    )
    print(f"Buy Limit 배치됨: #{ticket}")
```

### 9. 주간 성과 추적
```python
deals = await sugar.get_deals_this_week()
print(f"이번 주 거래: {len(deals)}")

if deals:
    total_profit = sum(d.profit for d in deals)
    winners = sum(1 for d in deals if d.profit > 0)
    win_rate = (winners / len(deals)) * 100

    print(f"승률: {win_rate:.1f}%")
    print(f"총 수익: ${total_profit:.2f}")
```

### 10. 다중 심볼 포트폴리오
```python
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

print("포트폴리오 상태")
print("=" * 40)

total_floating = 0.0

for symbol in symbols:
    positions = await sugar.get_positions_by_symbol(symbol)
    count = len(positions)
    profit = 0.0

    if count > 0:
        profit = await sugar.get_profit_by_symbol(symbol)
        total_floating += profit

    print(f"{symbol}: {count}개 포지션, P&L: ${profit:.2f}")

print(f"\n총 미실현 P&L: ${total_floating:.2f}")
```

---

## 관련 문서

- **MT5Account** -- 저수준 gRPC/Proto 메서드 | [MT5Account 개요](../MT5Account/MT5Account.Master.Overview.md)
- **MT5Service** -- 중간 수준 service 계층 | [MT5Service 개요](../MT5Service/MT5Service.Overview.md)
- **MT5Sugar** (이 문서) -- 고수준 편의 메서드

---

## 아키텍처

```
MT5Sugar (High-level)  <-- You are here
    |  Simplified trading, risk management, analytics
    v
MT5Service (Mid-level)
    |  Type conversion, timeout management
    v
MT5Account (Low-level)
    |  Direct gRPC/Protobuf calls
    v
MetaTrader 5 Terminal
```

**계층 비교:**

| 특징 | MT5Account | MT5Service | MT5Sugar |
|---------|------------|------------|----------|
| 복잡도 | 저수준 Proto | 중간 수준 타입 | 고수준 편의 |
| 학습 곡선 | 가파름 | 보통 | 완만함 |
| 장황함 | 높음 | 중간 | 낮음 |
| 리스크 관리 | 수동 | 수동 | 내장 |
| 포지션 크기 산정 | 수동 | 수동 | 자동 |
| SL/TP | 가격만 | 가격만 | pips 또는 가격 |
| 사용 사례 | 커스텀 wrapper | 표준 앱 | 트레이딩 봇 |

---

## 규칙

- 모든 메서드는 비동기입니다 -- 항상 `await`를 사용하세요
- 가격은 항상 절대값입니다 (예: 1.08500), 상대값이 아닙니다
- 볼륨은 항상 lots 단위입니다 (예: 0.1), 통화 단위가 아닙니다
- **Points** -- 최소 가격 증분 (5자리의 경우: 0.00001)
- **Pips** -- 표준 트레이더 단위 (5자리의 경우: 1 pip = 10 points = 0.0001)
- `sl_pips` / `tp_pips` 파라미터는 pips를 받습니다
- `get_min_stop_level()`은 points를 반환합니다 (pips가 아님)
- 타임아웃은 내장되어 있습니다 (일반적으로 5초) -- 지정할 필요 없음
- 모든 시간은 MT5 서버 시간입니다 (로컬 시간이 아님)
- 심볼 이름은 대소문자를 구분합니다 -- 대문자를 사용하세요 (예: "EURUSD")
- `get_profit()`은 총수익(gross profit)을 반환합니다 -- commission/swap을 빼지 않습니다. 순수익에는 `get_daily_stats()`를 사용하세요
- `get_deals()`는 요청당 최대 10,000개의 포지션을 반환합니다 -- 큰 날짜 범위는 나누세요

---

## 모범 사례

### 리스크 관리

```python
# 리스크 기반 거래에는 항상 calculate_position_size를 사용하세요
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)  # 좋음

# 고정 랏 크기를 사용하지 마세요 -- 계좌 규모에 따라 확장되지 않음
# volume = 0.1  # 나쁨
```

### 거래 전 검증

```python
# 거래 전에 항상 검증하세요
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    print(f"거래 불가: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
```

### 오류 처리

```python
# 항상 오류를 확인하세요
try:
    ticket = await sugar.buy_market("EURUSD", volume=0.1)
    print(f"성공: #{ticket}")
except RuntimeError as e:
    print(f"거래 실패: {e}")
```

### pip 기반 메서드 사용

```python
# pip 기반 표기법을 선호하세요 (더 직관적)
await sugar.buy_market_with_sltp("EURUSD", 0.1, sl_pips=50, tp_pips=100)  # 좋음

# 가격을 수동으로 계산하는 대신 (오류가 발생하기 쉬움)
# ask = await sugar.get_ask("EURUSD")
# sl = ask - 0.00050  # 나쁨 -- 수동 계산
```

### 연결 관리

```python
# 거래 전에 연결 확인
if not sugar.is_connected():  # is_connected()는 동기입니다 (await 없음)
    await sugar.quick_connect("FxPro-MT5 Demo")

# ping으로 검증
if not await sugar.ping():
    raise RuntimeError("Connection lost")
```

---

## 빠른 시작

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def main():
    # 1. 인스턴스 생성
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # 2. 연결
    await sugar.quick_connect("FxPro-MT5 Demo")

    # 3. 포지션 크기 계산 (2% 리스크)
    volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

    # 4. 검증
    can_open, reason = await sugar.can_open_position("EURUSD", volume)
    if not can_open:
        raise RuntimeError(f"Cannot trade: {reason}")

    # 5. pips로 거래
    ticket = await sugar.buy_market_with_sltp(
        "EURUSD", volume,
        sl_pips=50, tp_pips=100
    )
    print(f"포지션 #{ticket} 열림")
    print(f"리스크: 2% | SL: 50 pips | TP: 100 pips | R:R 1:2")
```

---

`buy_market_with_sltp()`, `calculate_position_size()`, `can_open_position()`부터 시작하세요 -- 이 세 가지 메서드가 거래 요구의 80%를 충족합니다.

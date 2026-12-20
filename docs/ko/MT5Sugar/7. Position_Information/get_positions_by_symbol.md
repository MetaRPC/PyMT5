# 심볼별 포지션 조회 (`get_positions_by_symbol`)

> **Sugar 메서드:** 특정 심볼의 모든 포지션을 반환합니다.

**API 정보:**

* **메서드:** `sugar.get_positions_by_symbol(symbol)`
* **반환값:** 해당 심볼의 포지션 목록 (비어 있을 수 있음)
* **계층:** HIGH (MT5Sugar)

---

## 메서드 시그니처

```python
async def get_positions_by_symbol(self, symbol: str)
```

---

## 🔽 입력 파라미터

| 파라미터 | 유형 | 필수 | 기본값 | 설명 |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | 예 | - | 거래 심볼 (예: "EURUSD") |

---

## 반환값

| 유형 | 설명 |
|------|-------------|
| `list[PositionInfo]` | 해당 심볼의 포지션 목록 (없으면 빈 목록) |

---

## 🏛️ 핵심 사항

**기능:**

- 열린 모든 포지션을 심볼로 필터링합니다
- 일치하는 포지션 목록을 반환합니다
- 일치하는 것이 없으면 빈 목록을 반환합니다
- 심볼은 대소문자를 구분합니다

**주요 동작:**

- 목록을 반환합니다 (비어 있을 수 있음)
- 정확한 심볼 일치가 필요합니다
- BUY와 SELL 포지션을 모두 포함합니다
- 동일한 심볼의 여러 포지션을 지원합니다

---

## ⚡ 내부 동작

```
MT5Sugar.get_positions_by_symbol()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ filters position_infos
    ↓ pos.symbol == symbol
    ↓ returns filtered list
```

**호출 체인:**

1. Sugar가 Service.get_opened_orders()를 호출합니다
2. Sugar가 position_infos를 심볼로 필터링합니다
3. 일치하는 포지션 목록을 반환합니다
4. 일치하는 것이 없으면 빈 목록을 반환합니다

**관련 파일:**

- Sugar: `src/pymt5/mt5_sugar.py:1353`
- Service: `src/pymt5/mt5_service.py:742`

---

## 사용 시점

**다음과 같은 경우에 `get_positions_by_symbol()`을 사용하세요:**

- 특정 심볼의 포지션을 관리할 때
- 심볼별 익스포저를 계산할 때
- 특정 심볼의 모든 포지션을 종료할 때
- 심볼 중심 전략을 사용할 때

**사용하지 말아야 할 경우:**

- 모든 포지션이 필요할 때 (`get_open_positions()` 사용)
- 개수만 필요할 때 (`count_open_positions(symbol)` 사용)
- 존재 여부만 확인할 때 (`has_open_position(symbol)` 사용)

---

## 🔗 예제

### 예제 1: EURUSD 포지션 조회

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def eurusd_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 모든 EURUSD 포지션 가져오기
    eurusd_positions = await sugar.get_positions_by_symbol("EURUSD")

    if not eurusd_positions:
        print("EURUSD 포지션 없음")
    else:
        print(f"EURUSD 포지션: {len(eurusd_positions)}")

        for pos in eurusd_positions:
            direction = "BUY" if pos.type == 0 else "SELL"
            print(f"  #{pos.ticket}: {direction} {pos.volume} lots, "
                  f"${pos.profit:.2f}")

# 출력:
# EURUSD 포지션: 2
#   #123456: BUY 0.1 lots, $12.50
#   #123457: SELL 0.05 lots, -$3.20
```

### 예제 2: 특정 심볼의 모든 포지션 종료

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "GBPUSD"

    # 모든 GBPUSD 포지션 가져오기
    positions = await sugar.get_positions_by_symbol(symbol)

    print(f"{len(positions)}개 {symbol} 포지션 종료 중...")

    closed = 0
    for pos in positions:
        success = await sugar.close_position(pos.ticket)

        if success:
            closed += 1
            print(f"#{pos.ticket} 종료됨")

    print(f"{len(positions)}개 중 {closed}개 포지션 종료됨")
```

### 예제 3: 심볼 익스포저 분석

```python
async def symbol_exposure():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    positions = await sugar.get_positions_by_symbol(symbol)

    if positions:
        # 순 익스포저 계산
        buy_volume = sum(p.volume for p in positions if p.type == 0)
        sell_volume = sum(p.volume for p in positions if p.type == 1)
        net_volume = buy_volume - sell_volume

        # P&L 계산
        total_profit = sum(p.profit for p in positions)

        print(f"{symbol} 익스포저:")
        print(f"  BUY: {buy_volume} lots")
        print(f"  SELL: {sell_volume} lots")
        print(f"  NET: {net_volume:+.2f} lots")
        print(f"  P&L: ${total_profit:.2f}")
```

---

## 흔한 실수

**실수 1: 대소문자 구분**
```python
# 오류: 심볼 대소문자가 중요함
positions = await sugar.get_positions_by_symbol("eurusd")
# 포지션이 "EURUSD"이면 []를 반환
```

**해결책:** 대문자 심볼 이름을 사용하세요
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
# 또는
symbol = "eurusd".upper()
positions = await sugar.get_positions_by_symbol(symbol)
```

**실수 2: 목록이 절대 비어 있지 않다고 가정함**
```python
# 오류: 포지션이 없으면 크래시
positions = await sugar.get_positions_by_symbol("EURUSD")
first = positions[0]  # 비어 있으면 IndexError
```

**해결책:** 목록이 비어 있는지 확인하세요
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    first = positions[0]
else:
    print("EURUSD 포지션 없음")
```

**실수 3: 순회 중에 수정함**
```python
# 오류: 순회하면서 포지션 종료
positions = await sugar.get_positions_by_symbol("EURUSD")

for pos in positions:
    await sugar.close_position(pos.ticket)
    # 순회 중에 목록이 갱신되지 않습니다
```

**해결책:** 티켓을 먼저 수집하세요
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
tickets = [p.ticket for p in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

---

## 프로 팁

**팁 1: 순 포지션 계산**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

# 순 익스포저 계산 (BUY - SELL)
net = sum(
    p.volume if p.type == 0 else -p.volume
    for p in positions
)

if net > 0:
    print(f"순 LONG: {net} lots")
elif net < 0:
    print(f"순 SHORT: {abs(net)} lots")
else:
    print("중립 (헤지됨)")
```

**팁 2: 가장 큰 포지션 찾기**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    largest = max(positions, key=lambda p: p.volume)
    print(f"가장 큰 포지션: #{largest.ticket} ({largest.volume} lots)")
```

**팁 3: 모든 심볼을 한 번에 확인**
```python
async def analyze_all_symbols(sugar):
    """거래 중인 모든 심볼의 익스포저를 분석합니다."""
    all_positions = await sugar.get_open_positions()

    # 심볼별 그룹화
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        symbol_positions = await sugar.get_positions_by_symbol(symbol)

        total_volume = sum(p.volume for p in symbol_positions)
        total_profit = sum(p.profit for p in symbol_positions)

        print(f"{symbol}: {len(symbol_positions)}개 pos, "
              f"{total_volume} lots, ${total_profit:.2f}")
```

---

## 📚 참고

- [get_open_positions](get_open_positions.md) - 모든 포지션 조회
- [get_position_by_ticket](get_position_by_ticket.md) - 특정 포지션 조회
- [count_open_positions](count_open_positions.md) - 심볼별 개수
- [get_profit_by_symbol](get_profit_by_symbol.md) - 심볼 수익
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - 심볼의 모든 포지션 종료

# 심볼별 수익 조회 (`get_profit_by_symbol`)

> **Sugar 메서드:** 특정 심볼의 총 미실현 손익을 반환합니다.

**API 정보:**

* **메서드:** `sugar.get_profit_by_symbol(symbol)`
* **반환값:** 해당 심볼의 총 floating P&L(float)
* **계층:** HIGH (MT5Sugar)

---

## 메서드 시그니처

```python
async def get_profit_by_symbol(self, symbol: str) -> float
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
| `float` | 계좌 통화 기준 해당 심볼의 총 floating P&L (양수 = 수익, 음수 = 손실) |

---

## 🏛️ 핵심 사항

**기능:**

- 지정한 심볼의 모든 포지션 손익을 합산합니다
- 해당 심볼의 총 미실현 P&L을 반환합니다
- 해당 심볼의 포지션이 없으면 0.0을 반환합니다
- 계좌 통화로 계산됩니다

**주요 동작:**

- 심볼은 대소문자를 구분합니다
- BUY와 SELL 포지션을 모두 포함합니다
- 일치하는 포지션이 없으면 0.0을 반환합니다
- floating(미실현) P&L만 해당합니다

---

## ⚡ 내부 동작

```
MT5Sugar.get_profit_by_symbol()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ filters by symbol
    ↓ sums pos.profit where pos.symbol == symbol
    ↓ returns total
```

**호출 체인:**

1. Sugar가 Service.get_opened_orders()를 호출합니다
2. Sugar가 position_infos를 심볼로 필터링합니다
3. 일치하는 포지션의 pos.profit을 합산합니다
4. 총합을 반환합니다 (일치하는 것이 없으면 0.0)

**관련 파일:**
- Sugar: `src/pymt5/mt5_sugar.py:1383`
- Service: `src/pymt5/mt5_service.py:742`

---

## 사용 시점

**다음과 같은 경우에 `get_profit_by_symbol()`을 사용하세요:**

- 심볼별 성과를 모니터링할 때
- 심볼 기반 리스크 관리를 할 때
- 심볼 간 수익성을 비교할 때
- 심볼 중심 전략을 사용할 때

**사용하지 말아야 할 경우:**

- 모든 심볼의 총 수익이 필요할 때 (`get_total_profit()` 사용)
- 특정 포지션의 수익이 필요할 때 (position.profit 사용)
- 실현 수익이 필요할 때 (히스토리 메서드 사용)

---

## 🔗 예제

### 예제 1: 기본 심볼 P&L

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def symbol_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # EURUSD 수익 가져오기
    eurusd_profit = await sugar.get_profit_by_symbol("EURUSD")

    if eurusd_profit > 0:
        print(f"EURUSD 수익: ${eurusd_profit:.2f}")
    elif eurusd_profit < 0:
        print(f"EURUSD 손실: ${abs(eurusd_profit):.2f}")
    else:
        print("EURUSD 손익분기점 또는 포지션 없음")
```

### 예제 2: 심볼 성과 비교

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    print("심볼 성과:")
    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit != 0.0:
            status = "수익" if profit > 0 else "손실"
            print(f"  {symbol}: ${profit:+.2f} ({status})")
        else:
            print(f"  {symbol}: 포지션 없음")
```

### 예제 3: 심볼별 Stop Loss

```python
import asyncio

async def symbol_stop_loss():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_loss = -50.0  # 손실이 $50을 초과하면 EURUSD 종료

    # EURUSD 포지션 열기
    await sugar.buy_market(symbol, volume=0.1)

    print(f"최대 손실 ${max_loss}에 대해 {symbol} 모니터링 중...")

    while True:
        profit = await sugar.get_profit_by_symbol(symbol)

        print(f"{symbol} P&L: ${profit:.2f}")

        if profit <= max_loss:
            print(f"최대 손실 도달, 모든 {symbol} 포지션 종료")

            # 심볼의 모든 포지션 종료
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"{closed}개 {symbol} 포지션 종료됨")
            break

        await asyncio.sleep(5)
```

---

## 흔한 실수

**실수 1: 대소문자를 구분하는 심볼**
```python
# 오류: 심볼 대소문자가 중요함
profit = await sugar.get_profit_by_symbol("eurusd")
# 포지션이 "EURUSD"이면 0.0을 반환
```

**해결책:** 대문자 심볼을 사용하세요
```python
profit = await sugar.get_profit_by_symbol("EURUSD")
```

**실수 2: 0 대신 None을 기대함**
```python
# 포지션이 없으면 None이 아닌 0.0을 반환합니다
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit:  # 0.0은 falsy
    print("손익 있음")
```

**해결책:** 명시적으로 비교하세요
```python
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit != 0.0:
    print(f"EURUSD P&L: ${profit:.2f}")
else:
    print("EURUSD 중립 또는 포지션 없음")
```

**실수 3: 포지션 존재 여부를 확인하지 않음**
```python
# 포지션이 없는 심볼의 수익 조회
profit = await sugar.get_profit_by_symbol("XAUUSD")
# 0.0을 반환하여 다음을 구분할 수 없습니다:
# 1. 포지션 없음
# 2. 손익분기점의 포지션
```

**해결책:** 먼저 포지션 개수를 확인하세요
```python
count = await sugar.count_open_positions("XAUUSD")

if count > 0:
    profit = await sugar.get_profit_by_symbol("XAUUSD")
    print(f"XAUUSD {count}개 포지션: ${profit:.2f}")
else:
    print("XAUUSD 포지션 없음")
```

---

## 프로 팁

**팁 1: 최고/최저 성과 심볼 찾기**
```python
# 거래 중인 모든 심볼 가져오기
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

# 최고 성과 찾기
profits = {}
for symbol in symbols:
    profits[symbol] = await sugar.get_profit_by_symbol(symbol)

best_symbol = max(profits, key=profits.get)
worst_symbol = min(profits, key=profits.get)

print(f"최고: {best_symbol} (${profits[best_symbol]:.2f})")
print(f"최저: {worst_symbol} (${profits[worst_symbol]:.2f})")
```

**팁 2: P&L과 함께 심볼 익스포저**
```python
async def symbol_exposure(sugar, symbol):
    """완전한 심볼 익스포저 정보를 가져옵니다."""
    count = await sugar.count_open_positions(symbol)
    profit = await sugar.get_profit_by_symbol(symbol)

    positions = await sugar.get_positions_by_symbol(symbol)
    total_volume = sum(p.volume for p in positions)

    return {
        "symbol": symbol,
        "count": count,
        "volume": total_volume,
        "profit": profit
    }

# 사용 예
exposure = await symbol_exposure(sugar, "EURUSD")
print(f"{exposure['symbol']}: {exposure['count']}개 pos, "
      f"{exposure['volume']} lots, ${exposure['profit']:.2f}")
```

**팁 3: 수익성이 없으면 심볼 종료**
```python
async def close_losing_symbols(sugar, max_loss=-20.0):
    """손실이 임계값을 초과하는 심볼의 포지션을 종료합니다."""
    all_positions = await sugar.get_open_positions()
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit < max_loss:
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"{closed}개 {symbol} 포지션 종료됨 (손실: ${profit:.2f})")
```

---

## 📚 참고

- [get_total_profit](get_total_profit.md) - 모든 심볼의 총 수익
- [get_positions_by_symbol](get_positions_by_symbol.md) - 심볼별 포지션 조회
- [count_open_positions](count_open_positions.md) - 심볼별 개수
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - 심볼의 모든 포지션 종료

# 총 Floating 수익 조회 (`get_total_profit`)

> **Sugar 메서드:** 열린 모든 포지션에 걸친 총 미실현 손익을 반환합니다.

**API 정보:**

* **메서드:** `sugar.get_total_profit()`
* **반환값:** 총 floating P&L(float)
* **계층:** HIGH (MT5Sugar)

---

## 메서드 시그니처

```python
async def get_total_profit(self) -> float
```

---

## 🔽 입력 파라미터

없음

---

## 반환값

| 유형 | 설명 |
|------|-------------|
| `float` | 계좌 통화 기준 총 floating 손익 (양수 = 수익, 음수 = 손실) |

---

## 🏛️ 핵심 사항

**기능:**

- 열린 모든 포지션의 손익을 합산합니다
- 총 미실현 P&L을 반환합니다
- 포지션이 없으면 0.0을 반환합니다
- 계좌 통화(USD, EUR 등)로 계산됩니다

**주요 동작:**

- 열린 모든 포지션을 포함합니다
- 양수 = 총 수익
- 음수 = 총 손실
- 포지션이 없으면 0.0을 반환합니다 (None 아님)
- floating(미실현) P&L만 해당합니다

---

## ⚡ 내부 동작

```
MT5Sugar.get_total_profit()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ sums all pos.profit values
    ↓ returns total
```

**호출 체인:**

1. Sugar가 Service.get_opened_orders()를 호출합니다
2. Sugar가 position_infos를 순회합니다
3. 각 포지션의 pos.profit을 합산합니다
4. 총합을 반환합니다

**관련 파일:**

- Sugar: `src/pymt5/mt5_sugar.py:1377`
- Service: `src/pymt5/mt5_service.py:742`

---

## 사용 시점

**다음과 같은 경우에 `get_total_profit()`을 사용하세요:**

- 전체 계좌 성과를 모니터링할 때
- 리스크 관리 (손실이 너무 크면 모두 종료)
- 일일 손익 추적
- 계좌 전반의 P&L 한도 관리

**사용하지 말아야 할 경우:**

- 특정 심볼의 수익이 필요할 때 (`get_profit_by_symbol()` 사용)
- 실현 수익이 필요할 때 (히스토리 메서드 사용)
- floating profit 속성이 필요할 때 (`get_floating_profit()` 사용)

---

## 🔗 예제

### 예제 1: 기본 P&L 확인

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 총 수익 가져오기
    total = await sugar.get_total_profit()

    if total > 0:
        print(f"총 수익: ${total:.2f}")
    elif total < 0:
        print(f"총 손실: ${abs(total):.2f}")
    else:
        print("손익분기점 또는 포지션 없음")
```

### 예제 2: 모든 포지션에 Stop Loss

```python
import asyncio

async def stop_loss_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_loss = -100.0  # 손실이 $100을 초과하면 모두 종료

    while True:
        total_profit = await sugar.get_total_profit()

        print(f"현재 P&L: ${total_profit:.2f}")

        if total_profit <= max_loss:
            print(f"최대 손실 도달 (${total_profit:.2f}), 모든 포지션 종료")
            closed = await sugar.close_all_positions()
            print(f"{closed}개 포지션 종료됨")
            break

        await asyncio.sleep(5)
```

### 예제 3: 수익 목표

```python
async def profit_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 여러 포지션 열기
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("GBPUSD", volume=0.1)

    target_profit = 50.0

    print(f"${target_profit} 총 수익을 모니터링 중...")

    while True:
        total = await sugar.get_total_profit()

        if total >= target_profit:
            print(f"목표 도달: ${total:.2f}")

            # 모두 종료하고 수익 확정
            await sugar.close_all_positions()
            break

        print(f"현재: ${total:.2f} / ${target_profit:.2f}")
        await asyncio.sleep(5)
```

---

## 흔한 실수

**실수 1: floating_profit 속성과 혼동함**
```python
# 둘 다 같은 일을 하지만 구문이 다릅니다
total1 = await sugar.get_total_profit()      # 메서드
total2 = await sugar.get_floating_profit()   # 역시 메서드 (Account_Properties)

# Account_Properties 그룹의 get_floating_profit() 사용
```

**실수 2: 0 대신 None을 기대함**
```python
# 포지션이 없으면 None이 아닌 0.0을 반환합니다
profit = await sugar.get_total_profit()

if profit:  # 0.0은 falsy이지만 유효함
    print("손익 있음")
```

**해결책:** 명시적으로 비교하세요
```python
profit = await sugar.get_total_profit()

if profit != 0.0:
    print(f"P&L: ${profit:.2f}")
else:
    print("P&L 없음 또는 포지션 없음")
```

**실수 3: 실현 수익 용도로 사용**
```python
# 오류: get_total_profit()은 열린 포지션만 보여줍니다
# 종료된 포지션의 수익은 포함되지 않습니다
profit = await sugar.get_total_profit()
# 이것은 floating(미실현) 수익일 뿐입니다
```

**해결책:** 실현 수익에는 히스토리 메서드를 사용하세요
```python
# floating 수익 (열린 포지션)
floating = await sugar.get_total_profit()

# 실현 수익 (오늘 종료됨)
# realized = await sugar.get_profit_today()

print(f"Floating: ${floating:.2f}")
# print(f"실현: ${realized:.2f}")
```

---

## 프로 팁

**팁 1: 수익 백분율 계산**

```python
balance = await sugar.get_balance()
profit = await sugar.get_total_profit()

profit_pct = (profit / balance) * 100

print(f"Floating P&L: ${profit:.2f} ({profit_pct:+.2f}%)")
```

**팁 2: 사용 증거금과 비교**
```python
margin = await sugar.get_margin()
profit = await sugar.get_total_profit()

if margin > 0:
    return_on_margin = (profit / margin) * 100
    print(f"증거금 대비 수익률: {return_on_margin:+.2f}%")
```

**팁 3: 수익 변화 기록**
```python
import asyncio

async def log_profit_changes():
    previous = await sugar.get_total_profit()

    while True:
        await asyncio.sleep(10)

        current = await sugar.get_total_profit()
        change = current - previous

        if abs(change) >= 1.0:  # 변화가 $1 이상이면 기록
            print(f"P&L 변화: ${previous:.2f} → ${current:.2f} "
                  f"({change:+.2f})")
            previous = current
```

---

## 📚 참고

- [get_profit_by_symbol](get_profit_by_symbol.md) - 특정 심볼의 수익
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - get_total_profit과 동일
- [get_open_positions](get_open_positions.md) - 모든 포지션 조회
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - 모두 종료

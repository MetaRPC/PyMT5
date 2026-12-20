# 계좌 잔고 가져오기 (`get_balance`)

> **Sugar 메서드:** 현재 계좌 잔고를 한 줄로 반환합니다.

**API 정보:**

* **메서드:** `sugar.get_balance()`
* **반환:** 현재 잔고 (`float`)
* **계층:** HIGH (MT5Sugar)

---

## 메서드 시그니처

```python
async def get_balance(self) -> float
```

---

## ℹ️ 입력 / 출력

| 입력 | 유형 | 설명 |
|-------|------|-------------|
| *없음* | - | 필요한 파라미터 없음 |

| 출력 | 유형 | 설명 |
|--------|------|-------------|
| `balance` | `float` | 현재 계좌 잔고 |

---

## 🏛️ 핵심 사항

* **무엇인가:** 계좌 잔고를 가져옵니다 - 미결제 포지션을 고려하기 전에 보유한 자금입니다.
* **왜 필요한가:** 가용 자금 확인, 리스크 금액 계산, 거래 전 검증.
* **상식 점검:** 잔고 <= Equity (equity는 미실현 P&L을 포함함).

---

## ⚡ 내부 동작

이 메서드는 3계층 아키텍처가 작동하는 모습을 보여줍니다:

```
MT5Sugar.get_balance()
    ↓ calls
MT5Service.get_account_summary()
    ↓ calls
MT5Account.account_summary()
    ↓ gRPC protobuf
AccountHelperService.AccountSummary()
    ↓ MT5 Terminal
```

**일어나는 일:**

1. **Sugar 계층:** 파라미터가 없는 간단한 비동기 메서드
2. **Service 계층:** `account_summary()`를 호출하고 AccountSummary dataclass에서 `balance` 필드를 추출합니다
3. **Account 계층:** MT5 터미널에 gRPC 호출을 수행하고 protobuf Data 객체를 반환합니다
4. **결과:** 바로 사용할 수 있는 깔끔한 float 값

**관련 파일:**

- Sugar: `src/pymt5/mt5_sugar.py:386`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## 사용 시점

**거래 전** - 충분한 자금이 있는지 확인

**리스크 계산** - 잔고를 기준으로 포지션 크기 계산

**모니터링** - 계좌 가치 추적

**리포팅** - 계좌 리포트 생성

**검증** - 거래에 충분한 자금이 있는지 확인

---

## 🔗 사용 예제

### 1) 기본 사용법

```python
balance = await sugar.get_balance()
print(f"잔고: ${balance:.2f}")
# 출력: 잔고: $10000.00
```

---

### 2) 거래 전 확인

```python
balance = await sugar.get_balance()

if balance < 1000:
    print("거래에 필요한 잔고 부족")
    return

print("잔고 충분 - 거래 진행")
```

---

### 3) 리스크 금액 계산

```python
balance = await sugar.get_balance()
risk_percent = 2.0

risk_amount = balance * risk_percent / 100.0

print(f"잔고:     ${balance:.2f}")
print(f"리스크 (2%):   ${risk_amount:.2f}")

# 더 나은 방법: calculate_position_size() 사용
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent, 50)
print(f"랏 크기:    {lot_size:.2f}")
```

---

## 관련 메서드

**다른 잔고 관련 메서드:**

* `get_equity()` - 잔고 + 미실현 P&L
* `get_margin()` - 사용 증거금
* `get_free_margin()` - 거래에 사용 가능한 증거금
* `get_floating_profit()` - 현재 미실현 손익
* `get_account_info()` - 모든 계좌 데이터를 한 번에 가져오기

**권장 패턴:**

```python
# get_balance, get_equity 등을 개별적으로 호출하는 대신:
account_info = await sugar.get_account_info()
# 이제 balance, equity, margin, free_margin, profit 등을 모두 가지고 있습니다.
```

---

## 흔한 실수

### 1) Balance와 Equity 혼동

```python
# 잘못됨 - Equity가 필요한데 Balance 사용
balance = await sugar.get_balance()  # 미결제 포지션을 포함하지 않음!

# 올바름 - 전체 계좌 가치에는 Equity 사용
equity = await sugar.get_equity()  # 미실현 P&L 포함
```

### 2) await 미사용

```python
# 잘못됨 - await 누락
balance = sugar.get_balance()  # float가 아니라 코루틴을 반환함!

# 올바름 - 비동기 메서드는 항상 await
balance = await sugar.get_balance()
```

---

## 유용한 팁

1. **get_account_info() 사용** - 여러 메서드를 호출하는 것보다 효율적입니다

2. **리스크 계산에는 잔고** - 포지션 크기 산정에는 (equity가 아니라) 잔고를 사용하세요

3. **거래 전 확인** - 항상 충분한 잔고를 검증하세요

4. **변화 추적** - 성과를 측정하기 위해 잔고를 모니터링하세요

5. **Equity가 현실** - Balance는 과거이고, Equity는 현재입니다

---

## 📚 함께 보기

- [get_equity](get_equity.md) - equity 가져오기 (잔고 + 미실현 P&L)
- [get_account_info](get_account_info.md) - 모든 계좌 데이터를 한 번에 가져오기

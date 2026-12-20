# 계좌 Equity 가져오기 (`get_equity`)

> **Sugar 메서드:** 현재 equity(잔고 + 미실현 P&L)를 한 줄로 반환합니다.

**API 정보:**

* **메서드:** `sugar.get_equity()`
* **반환:** 현재 equity (`float`)
* **계층:** HIGH (MT5Sugar)

---

## 메서드 시그니처

```python
async def get_equity(self) -> float
```

---

## ℹ️ 입력 / 출력

| 입력 | 유형 | 설명 |
|-------|------|-------------|
| *없음* | - | 필요한 파라미터 없음 |

| 출력 | 유형 | 설명 |
|--------|------|-------------|
| `equity` | `float` | 현재 equity (잔고 + 미실현 수익) |

---

## 🏛️ 핵심 사항

* **무엇인가:** 미결제 포지션의 미실현 손익을 포함한 현재 계좌 가치입니다.
* **왜 필요한가:** 실시간 계좌 가치, 증거금 유지율 계산, 리스크 관리.
* **공식:** Equity = 잔고 + 미실현 수익 - 미실현 손실

---

## ⚡ 내부 동작

```
MT5Sugar.get_equity()
    ↓ calls
MT5Service.get_account_summary()
    ↓ calls
MT5Account.account_summary()
    ↓ gRPC protobuf
AccountHelperService.AccountSummary()
    ↓ MT5 Terminal
```

**일어나는 일:**

1. **Sugar 계층:** 간단한 비동기 메서드가 equity 필드를 추출합니다
2. **Service 계층:** AccountSummary dataclass를 반환합니다
3. **Account 계층:** 터미널에 gRPC 호출
4. **결과:** 잔고 + 모든 미결제 포지션의 P&L

**관련 파일:**

- Sugar: `src/pymt5/mt5_sugar.py:396`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## 사용 시점

**리스크 관리** - 증거금 유지율과 가용 자금 계산

**포지션 모니터링** - 실시간 계좌 가치 추적

**스톱아웃 방지** - 마진 콜을 피하기 위해 equity 모니터링

**성과 추적** - 미결제 거래를 포함한 전체 계좌 가치 확인

**거래 전** - 새 포지션에 충분한 equity가 있는지 확인

---

## 🔗 사용 예제

### 1) 기본 사용법

```python
equity = await sugar.get_equity()
print(f"Equity: ${equity:.2f}")
# 출력: Equity: $10250.50
```

---

### 2) 잔고 vs equity 비교

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = equity - balance

print(f"잔고:      ${balance:.2f}")
print(f"Equity:       ${equity:.2f}")
print(f"미실현 P&L: ${floating_pl:+.2f}")

# 출력:
# 잔고:      $10000.00
# Equity:       $10250.50
# 미실현 P&L: +$250.50
```

---

### 3) 증거금 유지율 모니터링

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"Equity:        ${equity:.2f}")
    print(f"증거금:        ${margin:.2f}")
    print(f"증거금 유지율:  {margin_level:.2f}%")

    if margin_level < 100:
        print("경고: 증거금 유지율 낮음!")
```

---

## 관련 메서드

**계좌 가치 관련 메서드:**

* `get_balance()` - 미결제 포지션을 제외한 잔고
* `get_floating_profit()` - 미결제 포지션의 P&L만
* `get_margin()` - 사용 증거금
* `get_margin_level()` - 증거금 유지율 백분율
* `get_account_info()` - 모든 계좌 데이터를 한 번에

**핵심 차이:**
```python
# 잔고: 시작 금액 + 청산된 거래
balance = await sugar.get_balance()

# Equity: 잔고 + 미실현 P&L (현실 점검)
equity = await sugar.get_equity()

# 그 차이가 미결제 포지션의 P&L입니다
floating = equity - balance
```

---

## 흔한 실수

### 1) 증거금 점검에 equity 대신 잔고 사용

```python
# 잘못됨 - 잔고는 미결제 포지션을 반영하지 않음
balance = await sugar.get_balance()
if balance < 1000:
    print("자금 부족")  # 틀릴 수 있음!

# 올바름 - equity는 실제 계좌 가치를 보여줌
equity = await sugar.get_equity()
if equity < 1000:
    print("자금 부족")  # 정확한 점검
```

### 2) 미실현 손실을 고려하지 않음

```python
# 잘못됨 - 잔고만 확인
balance = await sugar.get_balance()
print(f"보유액 ${balance:.2f}")  # 포지션이 손실 중이면 오해의 소지가 있음

# 올바름 - 현실 확인을 위해 equity 확인
equity = await sugar.get_equity()
print(f"실제 가치: ${equity:.2f}")  # 실제 상황을 보여줌
```

---

## 유용한 팁

1. **Equity가 현실** - 현재 계좌 가치에는 항상 equity를 사용하세요

2. **증거금 유지율 공식** - (Equity / Margin) * 100

3. **스톱아웃 주시** - 브로커는 증거금 유지율이 임계값(일반적으로 20~50%) 아래로 떨어지면 포지션을 청산합니다

4. **get_account_info() 사용** - equity, 잔고, 증거금을 한 번에 가져오기

5. **equity 변화 추적** - 성과를 측정하기 위해 시간에 따른 equity를 모니터링하세요

---

## 📚 함께 보기

- [get_balance](get_balance.md) - 현재 계좌 잔고 가져오기
- [get_floating_profit](get_floating_profit.md) - 현재 미실현 손익 가져오기
- [get_margin_level](get_margin_level.md) - 증거금 유지율 백분율 가져오기

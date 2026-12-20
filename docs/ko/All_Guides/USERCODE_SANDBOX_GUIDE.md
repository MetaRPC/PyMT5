# 사용자 코드 Sandbox 가이드

## 이게 무엇인가요?

여기는 Python으로 커스텀 MT5 트레이딩 코드를 작성하는 **여러분의 sandbox**입니다. 연결 설정은 이미 완료되어 있으니 - 트레이딩 로직만 추가하면 됩니다!

## 🏁 빠른 시작

1. **main.py에 이미 활성화된 case**
   - `examples/main.py`를 여세요
   - 사용자 코드 sandbox용 case "17"이 바로 사용 가능합니다

2. **`examples/5_usercode/17_usercode.py`를 여세요**
   - 코드를 작성하거나 예제의 주석을 해제하세요

3. **실행:**
   ```bash
   cd examples
   python main.py usercode
   ```

끝입니다! 여러분의 코드가 완전한 MT5 연결과 함께 실행됩니다.

## 사용 방법

### 옵션 1: 예제 주석 해제

파일에는 바로 사용할 수 있는 예제 5개가 들어 있습니다:

```python
# 예제 1: 계좌 잔고 조회 (Sugar - 가장 쉬움)
# balance = await sugar.get_balance()
# print(f"잔고: {balance:.2f}")
```

활성화하려면 `#`만 제거하세요!

### 옵션 2: 직접 코드 작성

마커 사이에 로직을 추가하세요:

```python
# =================================================================
# 여기에 코드 작성
# =================================================================

# 여기에 트레이딩 전략...

# TODO: 여기에 트레이딩 로직 작성
```

## 사용 가능한 명령

다음으로 코드를 실행하세요:

```bash
# examples 디렉터리에서
python main.py usercode
python main.py 17
python main.py user
python main.py sandbox
```

## 이미 구성된 것

+ **연결** - gRPC를 통해 연결된 MT5 터미널

+ **구성** - `examples/0_common/settings.json`에서 로드됨

+ **account** - 저수준 gRPC 클라이언트 (MT5Account)

+ **service** - 중간 레벨 wrapper (MT5Service)

+ **sugar** - 고수준 Sugar API (MT5Sugar)

+ **async/await** - 모든 메서드는 비동기입니다

## 🧩 API 레벨을 섞어도 되나요?

**네!** 같은 파일에서 세 레벨을 모두 사용할 수 있습니다:

```python
# 저수준 (직접 gRPC protobuf)
summary = await account.account_summary()
balance_pb = summary.account_balance

# 중간 레벨 (MT5Service)
account_info = await service.get_account_summary()
balance_svc = account_info.balance

# 고수준 (MT5Sugar)
balance_sugar = await sugar.get_balance()
```

세 변수를 동시에 사용할 수 있습니다:

- `account` - 완전한 제어용 (gRPC protobuf)
- `service` - 편리한 메서드용 (Service 레이어)
- `sugar` - 가장 간단한 사용용 (Sugar API)

## 빠른 레퍼런스

### 계좌 정보 조회

```python
# Sugar API (가장 쉬움)
balance = await sugar.get_balance()
print(f"잔고: {balance:.2f}")

# Service API (더 상세)
account_info = await service.get_account_summary()
print(f"잔고: {account_info.balance:.2f} {account_info.currency}")
print(f"Equity:  {account_info.equity:.2f}")

# Account API (완전한 제어)
summary = await account.account_summary()
print(f"잔고: {summary.account_balance:.2f}")
```

### 현재 가격 조회

```python
# Sugar API
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
print(f"EURUSD: Bid={bid:.5f}, Ask={ask:.5f}")

# Service API
tick = await service.get_symbol_tick("EURUSD")
print(f"EURUSD Bid: {tick.bid:.5f}, Ask: {tick.ask:.5f}")
```

### 시장가 주문 열기

```python
# Sugar API (가장 쉬움)
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"주문 개설됨: #{ticket}")
except Exception as e:
    print(f"주문 실패: {e}")

# pip 단위 SL/TP와 함께
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

# 리스크 기반 포지션 크기 계산 (50 pip SL로 2%)
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

### 대기 주문 배치

```python
# 절대 가격과 pip 단위 SL/TP가 있는 Buy Limit
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.0850,
                                          sl_pips=20, tp_pips=30)

# 절대 가격이 있는 Buy Stop
ticket = await sugar.buy_stop("EURUSD", 0.01, price=1.0950)

# 절대 가격과 SL/TP가 있는 Sell Limit
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=1.1050,
                                           sl=1.1070, tp=1.1030)
```

### 열린 포지션 조회

```python
# Sugar API
positions = await sugar.get_open_positions()
print(f"열린 포지션: {len(positions)}")
for pos in positions:
    print(f"  #{pos.ticket} {pos.symbol} {pos.volume:.2f} lot, "
          f"수익: {pos.profit:.2f}")

# 필터가 있는 Service API
opened_data = await service.get_opened_orders()
positions = opened_data.position_infos
```

### 포지션 청산

```python
# 특정 포지션 청산
await sugar.close_position(ticket)

# 심볼의 모든 포지션 청산
await sugar.close_all_positions("EURUSD")

# 모든 포지션 청산 (모든 심볼)
await sugar.close_all_positions()
```

### 포지션 수정

```python
# SL/TP 수정
await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)

# Stop Loss만 수정
await sugar.modify_position_sl(ticket, sl=1.0850)

# Take Profit만 수정
await sugar.modify_position_tp(ticket, tp=1.0950)
```

### 포지션 크기 계산

```python
# 리스크 기반 포지션 크기 계산
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=20)
print(f"20 pip SL로 2% 리스크의 볼륨: {volume:.2f} lot")

# 그런 다음 계산된 볼륨 사용
ticket = await sugar.buy_market("EURUSD", volume)
```

## 반환 코드 (RetCode)

**트레이딩 작업 후에는 항상 returned_code를 확인하세요!**

```python
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

# 요청 생성
request = OrderSendRequest(
    symbol="EURUSD",
    volume=0.01,
    operation=pb_trading.TMT5_ORDER_TYPE_BUY,
    price=0.0,  # 시장가 주문 (가격은 브로커가 채움)
    # ... 기타 필드
)

result = await service.place_order(request)

# RetCode 확인
if result.returned_code == 10009:  # 시장가 주문 성공
    print(f"[OK] 주문 개설됨: #{result.order}")
elif result.returned_code == 10008:  # 대기 주문 성공
    print(f"[OK] 대기 주문 배치됨: #{result.order}")
else:
    print(f"[X] 주문 실패: {result.comment} (코드 {result.returned_code})")
```

**일반적인 RetCode:**

- `10009` - 시장가 주문 성공적으로 실행됨
- `10008` - 대기 주문 성공적으로 배치됨
- `10019` - 자금 부족 (증거금 부족)
- `10016` - 잘못된 stops (SL/TP가 가격에 너무 가까움)
- `10018` - 시장 종료

전체 목록: [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)

## ℹ️ 오류 처리

PyMT5는 오류 처리에 Python 예외를 사용합니다:

### 1. 연결/네트워크 오류

```python
try:
    result = await service.place_order(request)
except Exception as e:
    print(f"연결 또는 네트워크 오류: {e}")
    return
```

### 2. 트레이딩 작업 오류 (RetCode)

```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"거래 거부됨: {result.comment}")
```

**항상 둘 다 확인하세요!**

### 권장 패턴:

```python
try:
    result = await service.place_order(request)

    if result.returned_code == 10009:
        print(f"[OK] 성공: 주문 #{result.order}")
    else:
        print(f"[X] 실패: {result.comment} (코드: {result.returned_code})")

except Exception as e:
    print(f"[X] 오류: {e}")
```

## 📝 문서

- [MT5Account 마스터 개요](../MT5Account/MT5Account.Master.Overview.md) - 완전한 API 레퍼런스 (43개 메서드)
- [MT5Service 개요](../MT5Service/MT5Service.Overview.md) - 중간 레벨 wrapper (37개 메서드)
- [MT5Sugar 마스터 개요](../MT5Sugar/MT5Sugar.Master.Overview.md) - 고수준 Sugar API (62개 메서드 + 7개 프로퍼티)
- [ENUM 사용 레퍼런스](ENUMS_USAGE_REFERENCE.md) - 모든 ENUM을 한곳에

## 🔑 구성

구성은 `load_settings()`가 `examples/0_common/settings.json`에서 읽습니다 — 예제가 사용하는 유일한 구성입니다(`.env` 레이어 없음).

```json
{
  "user": 591129415,
  "password": "YourPassword",
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "MetaQuotes-Demo",
  "test_symbol": "EURUSD",
  "test_volume": 0.01,
  "api_key": "TRIAL"
}
```

필수: `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`. `api_key`는 선택 사항 — `MRPC_API_KEY` 환경 변수로, 그다음 `"TRIAL"`로 폴백됩니다.

로더는 [`demo_helpers.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/0_common/demo_helpers.py)를 참고하세요.

## 팁

1. **간단하게 시작** - 한 번에 예제 하나씩 주석 해제

2. **Sugar API 사용** - `buy_market_with_pips()`와 
`calculate_position_size()` 같은 메서드가 저수준보다 쉬움

3. **returned_code 확인** - 항상 트레이딩 작업을 검증 (10009 = 성공)

4. **데모에서 테스트** - 먼저 데모 계좌를 사용하고 있는지 확인!

5. **문서 읽기** - [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)가 모든 오류 코드를 설명

6. **async/await 사용** - 모든 메서드는 비동기

7. **타입 힌트** - 더 나은 개발 경험을 위해 IDE 자동 완성 사용

8. **예제 확인** - 15개 이상의 동작하는 예제는 `examples/` 폴더 참고

## 흔한 실수

[X] **await 사용을 잊음**
```python
balance = sugar.get_balance()  # await를 잊지 마세요!
```

[+] **항상 await 사용**
```python
balance = await sugar.get_balance()
```

[X] **예외를 확인하지 않음**
```python
ticket = await sugar.buy_market("EURUSD", 0.01)  # try/except 없음!
```

[+] **항상 예외 처리**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"주문 개설됨: #{ticket}")
except Exception as e:
    print(f"오류: {e}")
```

[X] **returned_code를 확인하지 않음**
```python
result = await service.place_order(request)
# 성공이라고 가정!
```

[+] **트레이딩 작업에서 returned_code 확인**
```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"거래 실패: {result.comment}")
    return
```

## 도움 받기

- **Protobuf 타입**: 모든 protobuf 정의는 `package/MetaRpcMT5/` 폴더 확인
- **오류 코드**: [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) 참고
- **예제**: 동작하는 코드는 `examples/` 폴더 확인
- **API 문서**: 완전한 레퍼런스는 docs 폴더 참고

## 예제: 완전한 트레이딩 전략

적절한 오류 처리를 보여주는 완전한 예제입니다:

```python
async def run_user_code():
    """여러분의 sandbox 함수 - 여기에 코드를 작성하세요!"""

    try:
        # 구성 로드
        config = load_settings()
    except Exception as e:
        print(f"구성 오류: {e}")
        return

    try:
        # MT5에 연결
        account = await create_and_connect_mt5(config)
    except Exception as e:
        print(f"연결 오류: {e}")
        return

    # service와 sugar wrapper 생성
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config.get('test_symbol', 'EURUSD'))

    # 계좌 정보 조회
    try:
        balance = await sugar.get_balance()
        print(f"잔고: {balance:.2f}")
    except Exception as e:
        print(f"잔고 오류: {e}")
        return

    # 리스크 기반 포지션 크기 계산 (50 pip SL로 1%)
    try:
        volume = await sugar.calculate_position_size("EURUSD",
                                                      risk_percent=1.0,
                                                      sl_pips=50)
    except Exception as e:
        print(f"포지션 크기 오류: {e}")
        return

    # 계산된 볼륨으로 포지션 열기
    try:
        ticket = await sugar.buy_market_with_pips("EURUSD", volume,
                                                   sl_pips=50, tp_pips=100)
        print(f"[OK] 포지션 열림: #{ticket}, {volume:.2f} lot")
    except Exception as e:
        print(f"주문 오류: {e}")
        return

    print("전략 실행 완료!")


if __name__ == "__main__":
    asyncio.run(run_user_code())
```

**즐거운 트레이딩 되세요!**

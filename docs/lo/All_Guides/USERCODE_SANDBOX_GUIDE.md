# ຄູ່ມື User Code Sandbox

## ນີ້ແມ່ນຫຍັງ?

ນີ້ແມ່ນ **sandbox ຂອງທ່ານ** ສຳລັບຂຽນ code ຊື້ຂາຍ MT5 ໃນ Python. ການຕັ້ງຄ່າ connection ກຽມໄວ້ແລ້ວ ທ່ານພຽງແຕ່ເພີ່ມ logic ການຊື້ຂາຍ.

## 🏁 ເລີ່ມຕົ້ນດ່ວນ

1. **Case ເປີດໃຊ້ໃນ main.py ແລ້ວ**
   - ເປີດ `examples/main.py`
   - Case "17" ສຳລັບ user code sandbox ພ້ອມໃຊ້ງານ

2. **ເປີດ `examples/5_usercode/17_usercode.py`**
   - ຂຽນ code ຂອງທ່ານ ຫຼື ເອົາ `#` ອອກຈາກຕົວຢ່າງ

3. **ເປີດໃຊ້:**
   ```bash
   cd examples
   python main.py usercode
   ```

ພຽງເທົ່ານີ້ code ຂອງທ່ານກໍຈະເຮັດວຽກຜ່ານ connection ກັບ MT5.

## ວິທີໃຊ້

### ວິທີ 1: ເປີດໃຊ້ຕົວຢ່າງ

ໄຟລ໌ນີ້ມີຕົວຢ່າງພ້ອມໃຊ້ 5 ອັນ.

```python
# ຕົວຢ່າງ 1: ອ່ານ balance ຂອງ account (Sugar - ງ່າຍສຸດ)
# balance = await sugar.get_balance()
# print(f"ຍອດເງິນ: {balance:.2f}")
```

ເອົາ `#` ອອກເພື່ອເປີດໃຊ້.

### ວິທີ 2: ຂຽນ code ຂອງທ່ານເອງ

ເພີ່ມ logic ຂອງທ່ານລະຫວ່າງເຄື່ອງໝາຍ:

```python
# =================================================================
# ຂຽນ code ຢູ່ບ່ອນນີ້
# =================================================================

# ໃສ່ trading strategy ຂອງທ່ານຢູ່ບ່ອນນີ້...

# TODO: ໃສ່ logic ການຊື້ຂາຍຂອງທ່ານບ່ອນນີ້
```

## ຄຳສັ່ງທີ່ໃຊ້ໄດ້

ເປີດໃຊ້ code ດ້ວຍ:

```bash
# ຈາກໂຟນເດີ examples
python main.py usercode
python main.py 17
python main.py user
python main.py sandbox
```

## ສິ່ງທີ່ຕັ້ງຄ່າໄວ້ແລ້ວ

+ **Connection** - terminal MT5 ເຊື່ອມຕໍ່ຜ່ານ gRPC

+ **Configuration** - ໂຫຼດຈາກ `examples/0_common/settings.json`

+ **account** - gRPC client ລະດັບຕ່ຳ (MT5Account)

+ **service** - wrapper ລະດັບກາງ (MT5Service)

+ **sugar** - Sugar API ລະດັບສູງ (MT5Sugar)

+ **async/await** - methods ທັງໝົດໃຊ້ແບບ asynchronous

## 🧩 ໃຊ້ API ຫຼາຍລະດັບຮ່ວມກັນໄດ້ບໍ?

**ໄດ້.** ທ່ານໃຊ້ທັງສາມລະດັບໃນໄຟລ໌ດຽວກັນໄດ້:

```python
# Low-level (gRPC protobuf ໂດຍກົງ)
summary = await account.account_summary()
balance_pb = summary.account_balance

# ລະດັບກາງ (MT5Service)
account_info = await service.get_account_summary()
balance_svc = account_info.balance

# ລະດັບສູງ (MT5Sugar)
balance_sugar = await sugar.get_balance()
```

ໃຊ້ variables ທັງສາມໄດ້ພ້ອມກັນ:

- `account` - ຄວບຄຸມໄດ້ເຕັມທີ່ (gRPC protobuf)
- `service` - ໃຊ້ methods ທີ່ສະດວກ (Service layer)
- `sugar` - ໃຊ້ງານແບບງ່າຍທີ່ສຸດ (Sugar API)

## ອ້າງອີງດ່ວນ

### ອ່ານຂໍ້ມູນບັນຊີ

```python
# API ລະດັບສູງ (MT5Sugar) (ງ່າຍສຸດ)
balance = await sugar.get_balance()
print(f"ຍອດ balance: {balance:.2f}")

# API ລະດັບກາງ (MT5Service) (ລາຍລະອຽດຫຼາຍກວ່າ)
account_info = await service.get_account_summary()
print(f"ຍອດ balance: {account_info.balance:.2f} {account_info.currency}")
print(f"ມູນຄ່າບັນຊີ:  {account_info.equity:.2f}")

# API ລະດັບພື້ນຖານ (MT5Account, ຄວບຄຸມໄດ້ເຕັມທີ່)
summary = await account.account_summary()
print(f"ຍອດ balance: {summary.account_balance:.2f}")
```

### ອ່ານລາຄາປັດຈຸບັນ

```python
# API ລະດັບສູງ (MT5Sugar)
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
print(f"EURUSD: Bid={bid:.5f}, Ask={ask:.5f}")

# API ລະດັບກາງ (MT5Service)
tick = await service.get_symbol_tick("EURUSD")
print(f"EURUSD Bid: {tick.bid:.5f}, Ask: {tick.ask:.5f}")
```

### ເປີດ market order

```python
# API ລະດັບສູງ (MT5Sugar) (ງ່າຍສຸດ)
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"ເປີດ order ແລ້ວ: #{ticket}")
except Exception as e:
    print(f"ສົ່ງ order ບໍ່ສຳເລັດ: {e}")

# ກັບ SL/TP ເປັນ pips
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

# ຄຳນວນຂະໜາດ position ຕາມ risk (2% ກັບ SL 50 pips)
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

### ວາງ pending order

```python
# BUY LIMIT ດ້ວຍລາຄາແບບ absolute ແລະ SL/TP ເປັນ pips
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.0850,
                                          sl_pips=20, tp_pips=30)

# BUY STOP ດ້ວຍລາຄາແບບ absolute
ticket = await sugar.buy_stop("EURUSD", 0.01, price=1.0950)

# SELL LIMIT ດ້ວຍລາຄາແບບ absolute ແລະ SL/TP
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=1.1050,
                                           sl=1.1070, tp=1.1030)
```

### ອ່ານ positions ທີ່ເປີດຢູ່

```python
# API ລະດັບສູງ (MT5Sugar)
positions = await sugar.get_open_positions()
print(f"ຈຳນວນ positions ທີ່ເປີດຢູ່: {len(positions)}")
for pos in positions:
    print(f"  #{pos.ticket} {pos.symbol} {pos.volume:.2f} lot, "
          f"P/L: {pos.profit:.2f}")

# API ລະດັບກາງ (MT5Service) ກັບ filters
opened_data = await service.get_opened_orders()
positions = opened_data.position_infos
```

### ປິດ positions

```python
# ປິດ position ທີ່ລະບຸ
await sugar.close_position(ticket)

# ປິດ positions ທັງໝົດຂອງ symbol
await sugar.close_all_positions("EURUSD")

# ປິດ positions ທັງໝົດ (ທຸກ symbols)
await sugar.close_all_positions()
```

### ແກ້ໄຂ position

```python
# ປັບ SL/TP
await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)

# ປັບສະເພາະ Stop Loss
await sugar.modify_position_sl(ticket, sl=1.0850)

# ປັບສະເພາະ Take Profit
await sugar.modify_position_tp(ticket, tp=1.0950)
```

### ຄຳນວນຂະໜາດ position

```python
# ຄຳນວນຂະໜາດ position ຕາມ risk
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=20)
print(f"volume ສຳລັບ risk 2% ແລະ SL 20 pips: {volume:.2f} lot")

# ຈາກນັ້ນໃຊ້ volume ທີ່ຄຳນວນໄດ້
ticket = await sugar.buy_market("EURUSD", volume)
```

## Return Codes (RetCodes) — ລະຫັດຜົນລັບ

**ກວດສອບ returned_code ທຸກຄັ້ງຫຼັງດຳເນີນການຊື້ຂາຍ.**

```python
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

# ສ້າງ request
request = OrderSendRequest(
    symbol="EURUSD",
    volume=0.01,
    operation=pb_trading.TMT5_ORDER_TYPE_BUY,
    price=0.0,  # Market order (broker ຈະກຳນົດລາຄາ)
    # ... fields ອື່ນໆ
)

result = await service.place_order(request)

# ກວດ RetCode
if result.returned_code == 10009:  # ສຳເລັດສຳລັບ market orders
    print(f"[OK] ເປີດ order ແລ້ວ: #{result.order}")
elif result.returned_code == 10008:  # ສຳເລັດສຳລັບ pending orders
    print(f"[OK] ວາງຄຳສັ່ງລໍຖ້າແລ້ວ: #{result.order}")
else:
    print(f"[X] ສົ່ງ order ບໍ່ສຳເລັດ: {result.comment} (ລະຫັດ {result.returned_code})")
```

**RetCodes ທີ່ພົບບ່ອຍ:**

- `10009` - market order ສຳເລັດ
- `10008` - ວາງ pending order ສຳເລັດ
- `10019` - ເງິນບໍ່ພໍ (margin ບໍ່ພໍ)
- `10016` - stops ບໍ່ຖືກຕ້ອງ (SL/TP ໃກ້ລາຄາເກີນໄປ)
- `10018` - ຕະຫຼາດປິດ

ລາຍການເຕັມ: [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)

## ℹ️ error-handling

PyMT5 ໃຊ້ Python exceptions ສຳລັບ error-handling:

### 1. errors ຂອງ connection/network

```python
try:
    result = await service.place_order(request)
except Exception as e:
    print(f"ຂໍ້ຜິດພາດການເຊື່ອມຕໍ່ ຫຼື network: {e}")
    return
```

### 2. errors ຂອງການຊື້ຂາຍ (RetCode)

```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"broker ປະຕິເສດ trade: {result.comment}")
```

**ກວດສອບທັງສອງຢ່າງສະເໝີ.**

### ຮູບແບບທີ່ແນະນຳ

```python
try:
    result = await service.place_order(request)

    if result.returned_code == 10009:
        print(f"[OK] ສຳເລັດ: Order #{result.order}")
    else:
        print(f"[X] ລົ້ມເຫຼວ: {result.comment} (code: {result.returned_code})")

except Exception as e:
    print(f"[X] ຂໍ້ຜິດພາດ: {e}")
```

## 📝 ເອກະສານ

- [MT5Account Master Overview](../MT5Account/MT5Account.Master.Overview.md) - ເອກະສານ API ຄົບຖ້ວນ (43 methods)
- [MT5Service Overview](../MT5Service/MT5Service.Overview.md) - wrapper ລະດັບກາງ (37 methods)
- [MT5Sugar Master Overview](../MT5Sugar/MT5Sugar.Master.Overview.md) - Sugar API ລະດັບສູງ (62 methods + 7 properties)
- [ENUMS Usage Reference](ENUMS_USAGE_REFERENCE.md) - ENUMs ທັງໝົດໃນບ່ອນດຽວ

## 🔑 ການຕັ້ງຄ່າ

`load_settings()` ອ່ານການຕັ້ງຄ່າຈາກ `examples/0_common/settings.json`. ຕົວຢ່າງໃຊ້ config ນີ້ພຽງບ່ອນດຽວ ແລະ ບໍ່ມີ `.env` layer.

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

ຈຳເປັນ: `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`. `api_key` ໃສ່ຫຼືບໍ່ກໍໄດ້. ຖ້າບໍ່ໃສ່ ຈະໃຊ້ environment variable `MRPC_API_KEY` ກ່ອນ ແລ້ວຈຶ່ງໃຊ້ `"TRIAL"`.

ເບິ່ງ [`demo_helpers.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/0_common/demo_helpers.py) ສຳລັບ loader.

## ຄຳແນະນຳ

1. **ເລີ່ມຈາກງ່າຍໆ** - ເປີດໃຊ້ຕົວຢ່າງເທື່ອລະອັນ

2. **ໃຊ້ Sugar API** - Methods ເຊັ່ນ `buy_market_with_pips()` and 
`calculate_position_size()` ໃຊ້ງ່າຍກວ່າ low-level

3. **ກວດສອບ returned_code** - ກວດສອບຜົນການຊື້ຂາຍສະເໝີ (10009 = ສຳເລັດ)

4. **ທົດສອບໃນ demo** - ກວດສອບວ່າໃຊ້ບັນຊີ demo ກ່ອນ.

5. **ອ່ານເອກະສານ** - [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) ອະທິບາຍ error codes ທັງໝົດ

6. **ໃຊ້ async/await** - methods ທັງໝົດເປັນ asynchronous

7. **Type hints** - ໃຊ້ autocomplete ໃນ IDE ເພື່ອຂຽນ code ໄດ້ສະດວກຂຶ້ນ

8. **ເບິ່ງຕົວຢ່າງ** - ໃນ `examples/` ມີຕົວຢ່າງທີ່ໃຊ້ງານໄດ້ຫຼາຍກວ່າ 15 ອັນ

## ຂໍ້ຜິດພາດທີ່ພົບບ່ອຍ

[X] **ລືມໃຊ້ await**
```python
balance = sugar.get_balance()  # ຢ່າລືມ await!
```

[+] **ໃຊ້ await ສະເໝີ**
```python
balance = await sugar.get_balance()
```

[X] **ບໍ່ໄດ້ກວດສອບ exceptions**
```python
ticket = await sugar.buy_market("EURUSD", 0.01)  # ບໍ່ມີ try/except!
```

[+] **ຈັດການ exceptions ສະເໝີ**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"ເປີດ order ແລ້ວ: #{ticket}")
except Exception as e:
    print(f"ຂໍ້ຜິດພາດ: {e}")
```

[X] **ບໍ່ໄດ້ກວດສອບ returned_code**
```python
result = await service.place_order(request)
# ສົມມຸດວ່າສຳເລັດ!
```

[+] **ກວດສອບ returned_code ຫຼັງການຊື້ຂາຍ**
```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"ການຊື້ຂາຍລົ້ມເຫຼວ: {result.comment}")
    return
```

## ຂໍຄວາມຊ່ວຍເຫຼືອ

- **Protobuf types**: ເບິ່ງ definitions ທັງໝົດໃນ `package/MetaRpcMT5/`
- **ລະຫັດ error**: ເບິ່ງ [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)
- **ຕົວຢ່າງ**: ເບິ່ງ code ທີ່ໃຊ້ໄດ້ໃນ `examples/`
- **ເອກະສານ API**: ເບິ່ງລາຍລະອຽດຄົບຖ້ວນໃນ folder docs

## ຕົວຢ່າງ strategy ການຊື້ຂາຍຄົບຊຸດ

ຕົວຢ່າງຄົບຊຸດນີ້ສະແດງວິທີ error-handling:

```python
async def run_user_code():
    """Function ໃນ sandbox ຂອງທ່ານ - ຂຽນ code ຢູ່ບ່ອນນີ້!"""

    try:
        # ໂຫຼດການຕັ້ງຄ່າ
        config = load_settings()
    except Exception as e:
        print(f"ຂໍ້ຜິດພາດໃນ config: {e}")
        return

    try:
        # ເຊື່ອມຕໍ່ກັບ MT5
        account = await create_and_connect_mt5(config)
    except Exception as e:
        print(f"ຂໍ້ຜິດພາດການເຊື່ອມຕໍ່: {e}")
        return

    # ສ້າງ service ແລະ sugar wrappers
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config.get('test_symbol', 'EURUSD'))

    # ອ່ານຂໍ້ມູນບັນຊີ
    try:
        balance = await sugar.get_balance()
        print(f"ຍອດ balance: {balance:.2f}")
    except Exception as e:
        print(f"ຂໍ້ຜິດພາດຂໍ້ມູນ balance: {e}")
        return

    # ຄຳນວນຂະໜາດ position ຕາມ risk (1% ກັບ SL 50 pips)
    try:
        volume = await sugar.calculate_position_size("EURUSD",
                                                      risk_percent=1.0,
                                                      sl_pips=50)
    except Exception as e:
        print(f"ຂໍ້ຜິດພາດການຄຳນວນຂະໜາດ position: {e}")
        return

    # ເປີດ position ດ້ວຍ volume ທີ່ຄຳນວນໄດ້
    try:
        ticket = await sugar.buy_market_with_pips("EURUSD", volume,
                                                   sl_pips=50, tp_pips=100)
        print(f"[OK] ເປີດ position ແລ້ວ: #{ticket} ດ້ວຍ {volume:.2f} lot")
    except Exception as e:
        print(f"ຂໍ້ຜິດພາດຂອງ order: {e}")
        return

    print("ດຳເນີນການ strategy ສຳເລັດແລ້ວ!")


if __name__ == "__main__":
    asyncio.run(run_user_code())
```

**ຂໍໃຫ້ຊື້ຂາຍໄດ້ດີ!**

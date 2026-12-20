# Orchestrator ການຊື້ຂາຍແບບ Grid

> ວາງ pending stop order ເປັນຊຸດຕາມຂັ້ນລາຄາຄົງທີ່ອ້ອມລາຄາປັດຈຸບັນ. ເມື່ອ order ທີ່ລະດັບໃດຖືກເປີດແລະປິດ, ຈະວາງ order ໃໝ່ຄືນຢູ່ລະດັບນັ້ນ ເພື່ອຮັກສາ grid ໃຫ້ຄົງຢູ່ຕະຫຼອດການເຮັດວຽກ.

!!! warning "ສຳລັບສາທິດເທົ່ານັ້ນ — ຍັງບໍ່ພ້ອມໃຊ້ງານຈິງ"
    orchestrator ນີ້ສາທິດແນວຄິດຂອງ strategy ແລະ API call ທີ່ໃຊ້. ກ່ອນນຳໄປໃຊ້ຈິງ ຕ້ອງຈັດການຂະໜາດ position, ຄວບຄຸມ slippage, ບັນທຶກ log, ຕິດຕາມຜົນ ແລະທົດສອບຢ່າງລະອຽດ. ໃຫ້ລອງໃນ **demo account** ເທົ່ານັ້ນ.

→ ແຫຼ່ງທີ່ມາ: [`examples/4_orchestrators/13_grid_trader.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/13_grid_trader.py)

---

## ມັນເຮັດຫຍັງ

ສ້າງ grid ຂອງ pending order ທີ່ຫ່າງຈາກລາຄາກາງຂຶ້ນໄປແລະລົງມາຕາມຈຳນວນ pip ຄົງທີ່ ໂດຍກຳນົດ take-profit ຂອງແຕ່ລະ order ໄວ້ທີ່ລະດັບຖັດໄປ. ເມື່ອ order ຖືກເປີດແລະປິດຕາມ TP, ມັນຈະວາງ order ໃໝ່ຄືນຢູ່ລະດັບນັ້ນເພື່ອໃຫ້ grid ເຮັດວຽກຕໍ່ — ເໝາະກັບຕະຫຼາດທີ່ແກວ່ງໄປມາໃນກອບລາຄາ.

## ວິທີເຮັດວຽກ

1. ອ່ານລາຄາປັດຈຸບັນ ແລະຄຳນວນລະດັບ grid ອ້ອມລາຄານັ້ນ (ຈຸດກາງ).
2. ວາງ pending order — `BUY_STOP` ຢູ່ດ້ານເທິງ ແລະ `SELL_STOP` ຢູ່ດ້ານລຸ່ມສຳລັບ grid ແບບ hedging.
3. ກວດ ticket ຂອງ order/position ເປັນໄລຍະຜ່ານ `stream_opened_tickets()`.
4. ເມື່ອ order ຂອງລະດັບໃດຖືກເປີດແລະປິດຕາມ TP, ຈະວາງ order ໃໝ່ຄືນຢູ່ລະດັບນັ້ນ.
5. ຮັກສາໂຄງສ້າງໄວ້ຕາມ `duration_minutes`, ແລ້ວຍົກເລີກ pending order ທັງໝົດເມື່ອຢຸດ.

### ມີສອງໂໝດ

- **Hedging** (ສອງທິດທາງ): `BUY_STOP` ດ້ານເທິງ + `SELL_STOP` ດ້ານລຸ່ມ — ສາມາດຫາກຳໄລຈາກການແກວ່ງໄດ້ທັງສອງທິດທາງ.
- **Directional** (ທິດທາງດຽວ): ໃຊ້ພຽງ `BUY_STOP` ຫຼື `SELL_STOP` — ໄປຕາມແນວໂນ້ມທີ່ຊັດເຈນ ແລະມີການຊື້ຂາຍໜ້ອຍກວ່າ.

## ພາຣາມິເຕີ

| ພາຣາມິເຕີ | ປະເພດ | ຄ່າເລີ່ມຕົ້ນ | ຄວາມໝາຍ |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | ການວາງ order, ticket stream ແລະລາຄາສະເໜີ. |
| `sugar` | `MT5Sugar` | — | `get_symbol_info()` ເພື່ອອ່ານ point/digits. |
| `grid_type` | `GridType` | `HEDGING` | `HEDGING` ຫຼື `DIRECTIONAL`. |
| `grid_step_pips` | `float` | `20.0` | ໄລຍະຫ່າງລະຫວ່າງແຕ່ລະລະດັບ. |
| `levels_above` | `int` | `3` | ຈຳນວນລະດັບທີ່ຢູ່ເທິງຈຸດກາງ. |
| `levels_below` | `int` | `3` | ຈຳນວນລະດັບທີ່ຢູ່ລຸ່ມຈຸດກາງ. |
| `volume_per_level` | `float` | `0.01` | Volume ຂອງແຕ່ລະ order. |
| `take_profit_pips` | `float \| None` | `None` | ໄລຍະ TP (`None` → ໃຊ້ `grid_step_pips`). |
| `update_interval_ms` | `int` | `1000` | ໄລຍະຫ່າງການກວດ (ms). |
| `dry_run` | `bool` | `False` | ຈຳລອງການເຮັດວຽກໂດຍບໍ່ວາງ order ຈິງ. |

`await start(symbol, duration_minutes=3.0, cancellation_event=None)` ເລີ່ມວົງຈອນການເຮັດວຽກ.

## ຕົວຢ່າງ Grid

EURUSD, ລາຄາກາງ 1.2000, ໄລຍະ 20 pips, ສາມລະດັບດ້ານເທິງ / ສາມດ້ານລຸ່ມ (hedging):

```
1.2060 → BUY_STOP  (TP 1.2080)
1.2040 → BUY_STOP  (TP 1.2060)
1.2020 → BUY_STOP  (TP 1.2040)
1.2000 → ຈຸດກາງ
1.1980 → SELL_STOP (TP 1.1960)
1.1960 → SELL_STOP (TP 1.1940)
1.1940 → SELL_STOP (TP 1.1920)
```

ເມື່ອ BUY ຢູ່ 1.2020 ຖືກເປີດ ແລະປິດທີ່ TP (1.2040), ຈະວາງ `BUY_STOP` ໃໝ່ຄືນຢູ່ 1.2020.

## ວິທີເລີ່ມໃຊ້

```bash
cd examples
python main.py grid          # ຫຼືໃຊ້ຊື່ gridtrading ຫຼືເລືອກລາຍການ [13]
```

## ຕົວຢ່າງການໃຊ້ງານແບບສັ້ນ

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# GridType ຢູ່ໃນໂມດູນ orchestrator (13_grid_trader.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    orch = GridTradingOrchestrator(
        service, sugar,
        grid_type=GridType.HEDGING,
        grid_step_pips=20.0,
        levels_above=3,
        levels_below=3,
        volume_per_level=0.01,
    )
    await orch.start(symbol=config["test_symbol"], duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## method ຂອງ API ທີ່ໃຊ້

- **MT5Service:** `stream_opened_tickets()` (ຫຼັກ, ກວດເປັນໄລຍະ), `place_order()`, `close_order()`, `get_symbol_tick()`.
- **MT5Sugar:** `get_symbol_info()`, `get_balance()`, `get_price_info()`.

## ໝາຍເຫດ

- ເໝາະທີ່ສຸດກັບຕະຫຼາດທີ່ລາຄາແກວ່ງຢູ່ໃນກອບ; ຖ້າເກີດແນວໂນ້ມແຮງໄປທິດດຽວ ລາຄາຈະກະຕຸ້ນ stop ທາງຜິດຊ້ຳໆ (ໃຫ້ໃຊ້ `DIRECTIONAL`).
- ໃຊ້ `TMT5_ORDER_TYPE_BUY_STOP` / `TMT5_ORDER_TYPE_SELL_STOP` ກັບ `OrderSendRequest`; ຍົກເລີກ pending order ຜ່ານ `close_order()`.
- ຕິດຕາມ ticket ໂດຍ **ກວດເປັນໄລຍະ** (`stream_opened_tickets()`), ບໍ່ໄດ້ຕິດຕາມຕາມເຫດການຜ່ານ `stream_trade_updates()`.
- ເມື່ອຢຸດຢ່າງຮຽບຮ້ອຍ ຈະຍົກເລີກ pending order ທຸກລາຍການທີ່ grid ສ້າງໄວ້.

## ເບິ່ງເພີ່ມເຕີມ

- [Strategies — ພາບລວມຫຼັກ](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [ປັບສົມດຸນ Portfolio](PortfolioRebalancer.md)
- [ສະຕຣີມ gRPC](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md)

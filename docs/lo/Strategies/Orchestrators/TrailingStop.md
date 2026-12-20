# Orchestrator Trailing Stop

> ຈັດການ trailing stop-loss ອັດຕະໂນມັດພ້ອມປິດ position ຕາມເງື່ອນໄຂ. ເປີດ position ທົດສອບ, ຕິດຕາມແບບ real-time ແລະຂະຍັບ stop-loss ເຂົ້າໃກ້ລາຄາເພື່ອລັອກກຳໄລ — ພ້ອມປິດ position ທີ່ຢຸດເຄື່ອນໄຫວ ຫຼືຂາດທຶນ.

!!! warning "ສຳລັບສາທິດເທົ່ານັ້ນ — ຍັງບໍ່ພ້ອມໃຊ້ງານຈິງ"
    orchestrator ນີ້ສາທິດແນວຄິດຂອງ strategy ແລະ API call ທີ່ໃຊ້. ກ່ອນນຳໄປໃຊ້ຈິງ ຕ້ອງຈັດການຂະໜາດ position, ຄວບຄຸມ slippage, ບັນທຶກ log, ຕິດຕາມຜົນ ແລະທົດສອບຢ່າງລະອຽດ. ໃຫ້ລອງໃນ **demo account** ເທົ່ານັ້ນ.

→ ແຫຼ່ງທີ່ມາ: [`examples/4_orchestrators/11_trailing_stop.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/11_trailing_stop.py)

---

## ມັນເຮັດຫຍັງ

ຮັກສາ stop-loss ໃຫ້ເຄື່ອນຕາມຫຼັງ position ທີ່ກຳໄລ ເມື່ອລາຄາກັບທິດ stop-loss ຈະຊ່ວຍຮັກສາກຳໄລສ່ວນໃຫຍ່ໄວ້ ແທນທີ່ຈະສູນເສຍກຳໄລທັງໝົດ. ນອກນັ້ນຍັງມີທາງອອກເພື່ອຄວາມປອດໄພສອງຢ່າງ: ຂີດຈຳກັດການຂາດທຶນແບບຕາຍຕົວ ແລະ timeout ສຳລັບກໍລະນີທີ່ລາຄາບໍ່ໄປຕາມຄາດພາຍໃນເວລາກຳນົດ.

ມັນຈັດການ **ສະເພາະ position ທີ່ຕົນເອງເປີດ** (ຕິດຕາມດ້ວຍ ticket), ຈຶ່ງບໍ່ໄປປ່ຽນແປງສ່ວນອື່ນໃນບັນຊີ.

## ວິທີເຮັດວຽກ

1. ເປີດ position ທົດສອບ 2 ລາຍການອັດຕະໂນມັດ (BUY + SELL, `0.01` lot ຕໍ່ລາຍການ).
2. ຮັບ P&L ແບບ real-time ຂອງ position ເຫຼົ່ານັ້ນຜ່ານ `stream_position_profits()` ທຸກວິນາທີ.
3. **ກວດການປິດອັດຕະໂນມັດ** (ໃນທຸກການອັບເດດ):
   - ຂາດທຶນເກີນຄ່າ `max_loss_pips` → ປິດທັນທີ;
   - ກຳໄລບໍ່ຮອດຄ່າ `activation_profit_pips` ພາຍໃນ `max_wait_minutes` → ປິດ.
4. **ເລີ່ມ trailing** (ກຳໄລ ≥ `activation_profit_pips`):
   - stop ເລີ່ມເຄື່ອນຕາມລາຄາ ໂດຍຮັກສາໄລຍະຫ່າງ `trail_distance_pips`;
   - stop ເຄື່ອນໄປສະເພາະທິດທາງທີ່ເປັນຜົນດີ (ບໍ່ຂະຫຍາຍໄລຍະຄວາມສ່ຽງ).
5. ສະແດງສະຖານະລະອຽດພ້ອມເວລານັບຖອຍຫຼັງທຸກ 30 ວິນາທີ.
6. ເຮັດວຽກຕາມ `duration_minutes`, ແລ້ວສະແດງສະຫຼຸບ P&L ລວມ.

## ພາຣາມິເຕີ

| ພາຣາມິເຕີ | ປະເພດ | ຄ່າເລີ່ມຕົ້ນ | ຄວາມໝາຍ |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | facade ທີ່ລະບຸປະເພດ ສຳລັບ stream, ລາຄາສະເໜີ ແລະ `modify_order`. |
| `sugar` | `MT5Sugar` | — | helper ລະດັບສູງ (`buy_market`, `close_position`, `get_symbol_info`). |
| `trail_distance_pips` | `float` | `20.0` | ໄລຍະຫ່າງລະຫວ່າງລາຄາກັບ stop ເມື່ອ trailing ເຮັດວຽກແລ້ວ. |
| `activation_profit_pips` | `float` | `30.0` | ກຳໄລຕ່ຳສຸດກ່ອນເລີ່ມ trailing. |
| `update_interval_ms` | `int` | `1000` | ຄວາມຖີ່ທີ່ position stream ສົ່ງລາຍງານ (ms). |
| `symbols` | `list \| None` | `None` | ຈຳກັດໃຫ້ເຮັດວຽກກັບ symbol ເຫຼົ່ານີ້ (`None` = ທັງໝົດ). |
| `dry_run` | `bool` | `False` | ບັນທຶກການດຳເນີນການທີ່ຈະເຮັດ ໂດຍບໍ່ແກ້ໄຂ order ຈິງ. |
| `max_wait_minutes` | `float` | `2.0` | ປິດອັດຕະໂນມັດຖ້າ trailing ບໍ່ເລີ່ມເຮັດວຽກພາຍໃນເວລານີ້. |
| `max_loss_pips` | `float` | `50.0` | ປິດອັດຕະໂນມັດເມື່ອຂາດທຶນເກີນຄ່ານີ້. |
| `managed_tickets` | `list \| None` | `None` | ຈັດການສະເພາະ ticket ເຫຼົ່ານີ້ (`None` = ທຸກ position). |

`await start(duration_minutes=3.0, cancellation_event=None)` ເລີ່ມວົງຈອນການເຮັດວຽກ.

## ສະຖານະການຕົວຢ່າງ

BUY EURUSD ທີ່ 1.2000 — trail 20 pips, ເລີ່ມທີ່ 30 pips, ຂາດທຶນສູງສຸດ 50 pips, ລໍຖ້າສູງສຸດ 2 ນາທີ.

- **ມີກຳໄລ:** ລາຄາ → 1.2040 (+40p) ເລີ່ມ trailing, ຕັ້ງ SL ທີ່ 1.2020. ລາຄາ → 1.2060 (+60p), SL → 1.2040. ລາຄາກັບມາ 1.2038 → SL ທີ່ 1.2040 ຖືກກະຕຸ້ນ = **ລັອກກຳໄລ +40 pips**.
- **ບໍ່ເລີ່ມ trailing:** ລາຄາແກວ່ງ ±10p ເປັນເວລາ 2 ນາທີ (ບໍ່ຮອດ +30p) → ປິດອັດຕະໂນມັດໃກ້ຈຸດຄຸ້ມທຶນ.
- **ຂາດທຶນຫຼາຍ:** ລາຄາຫຼຸດມາ 1.1950 (−50p) → ປິດອັດຕະໂນມັດຕາມຂີດຈຳກັດການຂາດທຶນ.

## ວິທີເລີ່ມໃຊ້

```bash
cd examples
python main.py trailing      # ຫຼືໃຊ້ຊື່ trailingstop ຫຼືເລືອກລາຍການ [11]
```

## ຕົວຢ່າງການໃຊ້ງານແບບສັ້ນ

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    orch = TrailingStopOrchestrator(
        service, sugar,
        trail_distance_pips=20.0,
        activation_profit_pips=30.0,
        max_loss_pips=50.0,
        max_wait_minutes=2.0,
    )
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## method ຂອງ API ທີ່ໃຊ້

- **MT5Service:** `stream_position_profits()` (ຫຼັກ), `get_opened_orders()`, `modify_order()`, `get_symbol_tick()`.
- **MT5Sugar:** `buy_market()`, `sell_market()`, `close_position()`, `get_symbol_info()`.

## ໝາຍເຫດ

- ຂະຍັບ stop **ສະເພາະ** ໄປທິດທາງທີ່ເປັນຜົນດີ — ລັອກກຳໄລ ແລະບໍ່ເພີ່ມຄວາມສ່ຽງ.
- ຄຳນວນຂະໜາດ pip ແຍກຕາມ symbol: ສຳລັບ symbol ທີ່ມີ 3/5 ຕົວເລກ, 1 pip = 10 points.
- ຮັບ stream ທຸກ 1 ວິນາທີເພື່ອຫຼຸດ latency; `Ctrl+C` ຈະຢຸດຢ່າງຮຽບຮ້ອຍຜ່ານ cancellation event.
- `dry_run=True` ບັນທຶກທຸກການແກ້ໄຂ/ປິດທີ່ຈະເຮັດ ໂດຍບໍ່ປ່ຽນແປງບັນຊີ — ໃຊ້ເພື່ອເບິ່ງ logic ຢ່າງປອດໄພ.

## ເບິ່ງເພີ່ມເຕີມ

- [Strategies — ພາບລວມຫຼັກ](../Strategies.Master.Overview.md)
- [ປັບຂະໜາດ Position](PositionScaler.md) · [ຈັດການຄວາມສ່ຽງ](RiskManager.md)
- [ສະຕຣີມ gRPC](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)

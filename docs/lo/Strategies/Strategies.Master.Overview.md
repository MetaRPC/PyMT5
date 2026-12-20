# Strategies — ພາບລວມຫຼັກ

> ໜ້າດຽວສຳລັບເລືອກເບິ່ງໄວໆວ່າ PyMT5 SDK ມີ orchestrator ໃດແດ່, ຄວນເລືອກແນວໃດ, ເລີ່ມໃຊ້ແນວໃດ ແລະລິ້ງໄປຫາລາຍລະອຽດຂອງແຕ່ລະ strategy.

---

!!! warning "ເພື່ອການຮຽນຮູ້ແລະສາທິດເທົ່ານັ້ນ"
    orchestrator ແຕ່ລະລາຍການໃນນີ້ເປັນ **ຕົວຢ່າງສາທິດ** ການໃຊ້ PyMT5 API ແລະໃຊ້ເປັນແບບຕັ້ງຕົ້ນສຳລັບສ້າງ strategy ຂອງທ່ານເອງ. ມັນ **ບໍ່ແມ່ນ** ລະບົບຊື້ຂາຍທີ່ພ້ອມໃຊ້ງານຈິງ: ການວິເຄາະຕະຫຼາດເປັນແບບງ່າຍ, ການຄວບຄຸມຄວາມສ່ຽງມີຂອບເຂດໜ້ອຍ ແລະ logic ການດຳເນີນການເປັນພື້ນຖານ (ບໍ່ຈັດການ slippage ຫຼືກວດຫາສະພາບຕະຫຼາດທີ່ບໍ່ເປັນຜົນດີ).

    **ໃຫ້ໃຊ້ demo account ເທົ່ານັ້ນ.** ກ່ອນນຳໄປໃຊ້ກັບບັນຊີຈິງ: ຕ້ອງເຂົ້າໃຈ code ທຸກແຖວ, backtest, forward-test ໃນ demo ເປັນເວລາດົນ, ເພີ່ມການຈັດການຄວາມສ່ຽງທີ່ໃຊ້ງານຈິງ ແລະຕິດຕາມ/ແຈ້ງເຕືອນ. ການຊື້ຂາຍມີຄວາມສ່ຽງຂາດທຶນສູງ; ທ່ານເປັນຜູ້ຮັບຜິດຊອບຕໍ່ການຕັດສິນໃຈຂອງຕົນເອງ.

---

## Orchestrator ທີ່ມີໃຫ້

orchestrator ທັງຫ້າຢູ່ໃນ [`examples/4_orchestrators/`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators) ແລະເລີ່ມໃຊ້ຈາກເມນູແບບໂຕ້ຕອບ (`examples/main.py`).

| # | ກົນລະຍຸດ | ການເຮັດວຽກ | ເໝາະສຳລັບ | ຄຳສັ່ງເລີ່ມ |
| --- | --- | --- | --- | --- |
| 11 | **[Trailing Stop](Orchestrators/TrailingStop.md)** | ເລື່ອນ stop-loss ຕາມຫຼັງ position ທີ່ກຳໄລ; ປິດການຊື້ຂາຍທີ່ຢຸດນິ່ງ/ຂາດທຶນອັດຕະໂນມັດ. | ປ່ອຍໃຫ້ກຳໄລເພີ່ມຕໍ່ຢ່າງປອດໄພ | `python main.py trailing` |
| 12 | **[ປັບຂະໜາດ Position](Orchestrators/PositionScaler.md)** | ເພີ່ມ volume ຕາມລະດັບ — pyramiding ຫຼື averaging — ໂດຍຈຳກັດ volume ສູງສຸດ. | ຄ່ອຍໆເພີ່ມ position ຕາມການເຄື່ອນຂອງລາຄາ | `python main.py scaler` |
| 13 | **[Grid Trader](Orchestrators/GridTrader.md)** | grid ຂອງ pending order ທີ່ວາງ order ຄືນຢູ່ລະດັບເມື່ອ order ຖືກເປີດ. | ຕະຫຼາດທີ່ແກວ່ງໃນກອບລາຄາ | `python main.py grid` |
| 14 | **[ຈັດການຄວາມສ່ຽງ](Orchestrators/RiskManager.md)** | ປົກປ້ອງທັງບັນຊີ; ປິດທຸກຢ່າງເມື່ອເກີນຂີດຈຳກັດ. | ປົກປ້ອງບັນຊີ | `python main.py risk` |
| 15 | **[ປັບສົມດຸນ Portfolio](Orchestrators/PortfolioRebalancer.md)** | ຮັກສາສັດສ່ວນການຈັດສັນຂອງຫຼາຍ symbol ໃຫ້ຕາມເປົ້າໝາຍ. | portfolio ທີ່ມີຫຼາຍ symbol | `python main.py rebalancer` |

## ເລືອກຕາມເປົ້າໝາຍ

- **ປົກປ້ອງ position ທີ່ກຳໄລ** → [Trailing Stop](Orchestrators/TrailingStop.md)
- **ເພີ່ມຂະໜາດ position ທີລະຂັ້ນ** → [ປັບຂະໜາດ Position](Orchestrators/PositionScaler.md)
- **ຊື້ຂາຍອັດຕະໂນມັດໃນຕະຫຼາດທີ່ແກວ່ງໃນກອບ** → [Grid Trader](Orchestrators/GridTrader.md)
- **ບັງຄັບໃຊ້ຂີດຈຳກັດຄວາມສ່ຽງລະດັບບັນຊີ** → [ຈັດການຄວາມສ່ຽງ](Orchestrators/RiskManager.md)
- **ຖືຫຼາຍ symbol ຕາມສັດສ່ວນຄົງທີ່** → [ປັບສົມດຸນ Portfolio](Orchestrators/PortfolioRebalancer.md)

---

## Orchestrator ເຮັດວຽກຮ່ວມກັບ SDK ແນວໃດ

Orchestrator ຢູ່ເທິງ API ສາມຊັ້ນ — ເປັນ Python class ທົ່ວໄປທີ່ຄວບຄຸມ `MT5Service` ແລະ `MT5Sugar`:

```
ORCHESTRATORS  (examples/4_orchestrators/)
  Trailing Stop · Position Scaler · Grid Trader · Risk Manager · Portfolio Rebalancer
        │  async loop, ຮັບ position P&L ຜ່ານ stream, ຕັດສິນໃຈ ແລະຊື້ຂາຍ
        ▼
MT5Sugar      helper ລະດັບສູງ  (buy_market, close_position, get_symbol_info, …)
        ▼
MT5Service    facade ທີ່ລະບຸປະເພດ (stream_position_profits, modify_order, place_order, …)
        ▼
MT5Account    gRPC ລະດັບຕ່ຳ
```

orchestrator ແຕ່ລະລາຍການເຮັດວຽກແບບ **async**, ຕິດຕາມ position ຜ່ານ method ສະຕຣີມ (ສ່ວນໃຫຍ່ແມ່ນ `stream_position_profits()`) ແລະຢຸດຢ່າງຮຽບຮ້ອຍເມື່ອກົດ `Ctrl+C` ຜ່ານ cancellation event. ເບິ່ງ [ສະຕຣີມ gRPC](../All_Guides/GRPC_STREAM_MANAGEMENT.md) ສຳລັບຮູບແບບການສະຕຣີມ.

## ຮູບແບບການເລີ່ມໃຊ້ທົ່ວໄປ

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    # 1) ເຊື່ອມຕໍ່
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    # 2) ກຳນົດຄ່າ ແລະເລີ່ມ orchestrator
    orch = TrailingStopOrchestrator(service, sugar, trail_distance_pips=20.0)
    await orch.start(duration_minutes=3.0)

    # 3) ຕັດການເຊື່ອມຕໍ່
    await account.disconnect()

asyncio.run(main())
```

ວິທີລອງໃຊ້ທີ່ໄວທີ່ສຸດແມ່ນໃຊ້ເມນູ:

```bash
cd examples
python main.py              # ເມນູແບບໂຕ້ຕອບ
python main.py trailing     # ຫຼືເລືອກເລີ່ມໂດຍກົງ: trailing / scaler / grid / risk / rebalancer
```

## ພຶດຕິກຳທີ່ໃຊ້ຮ່ວມກັນ

- **ປອດໄພສຳລັບ demo:** demo ແຕ່ລະລາຍການເປີດ position ທົດສອບຂະໜາດນ້ອຍເອງ ແລະເມື່ອອອກຈະປິດ **ສະເພາະ position ເຫຼົ່ານັ້ນ**.
- **Pip ກັບ point:** ຄຳນວນຂະໜາດ pip ແຍກຕາມ symbol (ໃນ symbol ທີ່ມີ 3/5 ຕົວເລກ 1 pip = 10 points).
- **Dry run:** orchestrator ສ່ວນໃຫຍ່ຮັບ `dry_run=True` ເພື່ອບັນທຶກການຊື້ຂາຍທີ່ຈະເຮັດ ໂດຍບໍ່ປ່ຽນແປງບັນຊີ.
- **ຢຸດຢ່າງຮຽບຮ້ອຍ:** `Ctrl+C` ຢຸດ stream ແລະຈັດການລຶບ pending order/position ທີ່ຄ້າງຢູ່.

---

## ເອກະສານທີ່ກ່ຽວຂ້ອງ

- [MT5Account — Master Overview](../MT5Account/MT5Account.Master.Overview.md) — API gRPC ລະດັບຕ່ຳ.
- [MT5Service](../MT5Service/MT5Service.Overview.md) — method ຂອງ wrapper ທີ່ລະບຸປະເພດ.
- [MT5Sugar — Master Overview](../MT5Sugar/MT5Sugar.Master.Overview.md) — helper ລະດັບສູງ.
- [gRPC Streaming](../All_Guides/GRPC_STREAM_MANAGEMENT.md) — ການສະໝັກຮັບຂໍ້ມູນແລະການຢຸດ.
- [Sync vs Async](../All_Guides/SYNC_VS_ASYNC.md) — ຮູບແບບການໃຊ້ async.
- [UserCode Sandbox](../All_Guides/USERCODE_SANDBOX_GUIDE.md) — ຂຽນ strategy ຂອງຕົນເອງ.

## ລິ້ງໄປຫາແຕ່ລະໜ້າ

- [Trailing Stop](Orchestrators/TrailingStop.md)
- [ປັບຂະໜາດ Position](Orchestrators/PositionScaler.md)
- [Grid Trader](Orchestrators/GridTrader.md)
- [ຈັດການຄວາມສ່ຽງ](Orchestrators/RiskManager.md)
- [ປັບສົມດຸນ Portfolio](Orchestrators/PortfolioRebalancer.md)

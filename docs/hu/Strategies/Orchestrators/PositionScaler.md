# Position Scaler Orchestrator

> Volumen hozzáadása meglévő pozícióhoz előre definiált árszinteken — **pyramiding** nyertesbe vagy **averaging** veszteségesbe —, kemény összesített volumenplafon mellett.

!!! warning "Csak demonstráció — nem production kész"
    Ez az orchestrátor a stratégia ötletét és a mögöttes API-hívásokat mutatja. Valódi deploymenthez kell megfelelő pozícióméretezés, slippage-kontroll, naplózás, monitoring és alapos tesztelés. **Csak demo számlán** futtasd.

→ Forrás: [`examples/4_orchestrators/12_position_scaler.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/12_position_scaler.py)

---

## Mit csinál

Egyetlen alap pozíciót lépésekben skáláz. Amikor az ár eléri a következő konfigurált szintet, volumen szeletet ad hozzá, és feljegyzi, hogy a szint már tüzelődött (így ugyanazon a szinten nem dupláz). Az összes kitettség mindig `max_total_volume`-ra van szorítva.

## Hogyan működik

1. Kiválaszt egy alap pozíciót (tesztpozíciókat nyit, ha nincs átadva), és P&L-t streamel `stream_position_profits()`-szel.
2. Minden frissítésnél a profit/veszteséget pipben méri a konfigurált `scale_levels_pips` ellen.
3. Szint elérésekor hozzáadja az alap volumen `scale_volume_percent`-jét — ha az új összesen `max_total_volume` alatt marad, és van margin.
4. Minden szint **egyszer** tüzel. Élő progress bar és periodikus státusz mutatja az összes volument és a scale számlálót.

### Két mód

- **Pyramiding** (trendkövető): **nyereséges** pozíciókhoz ad `+30/+60/+90` pipnél. Alacsonyabb kockázat, valódi trend kell.
- **Averaging** (mean-reversion): **veszteséges** pozíciókhoz ad `−30/−60/−90` pipnél. Magasabb kockázat — szigorú limitekkel.

## Paraméterek

| Paraméter | Típus | Alapérték | Jelentés |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Streaming, quote-ok, számlaösszegzés. |
| `sugar` | `MT5Sugar` | — | `buy_market`/`sell_market`, margin és szimbólum helper-ek, `close_position`. |
| `scale_type` | `ScaleType` | `PYRAMIDING` | `PYRAMIDING` vagy `AVERAGING`. |
| `scale_levels_pips` | `list[float]` | `[30, 60, 90]` | Pip szintek, ahol volumen jön hozzá. |
| `scale_volume_percent` | `float` | `50.0` | Az alap volumen százaléka szintenként. |
| `max_total_volume` | `float` | `0.50` | Kemény plafon az összesített volumenre (lot). |
| `update_interval_ms` | `int` | `1000` | Pozíció stream intervallum (ms). |
| `dry_run` | `bool` | `False` | Hozzáadások szimulálása végrehajtás nélkül. |

`await start(symbol, base_ticket=None, duration_minutes=3.0, cancellation_event=None)` futtatja a loopot. Ha `base_ticket` nincs megadva, a demo saját tesztpozíciókat nyit.

## Példa forgatókönyv (pyramiding)

BUY EURUSD 1.2000, alap volumen `0.10`, szintek `+30/+60/+90`, 50% hozzáadás (`0.05`) szintenként, plafon `0.30`:

- ár → 1.2030 (+30p) → +0.05 → összesen 0.15
- ár → 1.2060 (+60p) → +0.05 → összesen 0.20
- ár → 1.2090 (+90p) → +0.05 → összesen 0.25

## Futtatás

```bash
cd examples
python main.py scaler        # vagy: positionscaler, vagy menüpont [12]
```

## Minimális használat

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# ScaleType az orchestrátor modulban van (12_position_scaler.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    orch = PositionScalerOrchestrator(
        service, sugar,
        scale_type=ScaleType.PYRAMIDING,
        scale_levels_pips=[30.0, 60.0, 90.0],
        scale_volume_percent=50.0,
        max_total_volume=0.30,
    )
    await orch.start(symbol=config["test_symbol"], duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Használt API-metódusok

- **MT5Service:** `stream_position_profits()` (mag), `get_opened_orders()`, `get_symbol_tick()`, `get_account_summary()`.
- **MT5Sugar:** `buy_market()` / `sell_market()`, `calculate_required_margin()`, `get_account_info()`, `get_symbol_info()`, `close_position()`.

## Megjegyzések

- Mindig betartja a `max_total_volume`-ot, és szabad margint ellenőriz hozzáadás előtt.
- Az **averaging** veszteségesekhez ad — ez a magasabb kockázatú mód; tartsd szorosra a `max_total_volume`-ot.
- A demo 2 kis tesztpozíciót nyit, az elsőt alapként, a másodikat backupként használja, és kilépéskor **csak** a saját tesztpozícióit zárja.

## Lásd még

- [Strategies — áttekintés](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)

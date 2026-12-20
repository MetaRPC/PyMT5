# Orkiestrator Position Scaler

> Dodaje wolumen do istniejącej pozycji na zdefiniowanych wcześniej poziomach cenowych — albo **piramidowanie** (pyramiding) na zyskownej pozycji, albo **uśrednianie** (averaging) na stratnej — przy zachowaniu twardego limitu wolumenu całkowitego.

!!! warning "Tylko demonstracja — nie gotowe do produkcji"
    Ten orkiestrator pokazuje ideę strategii i wywołania API za nią stojące. Rzeczywiste wdrożenie wymaga właściwego doboru wielkości pozycji, kontroli poślizgu, logowania, monitorowania i obszernego testowania. Uruchamiaj go wyłącznie na **koncie demo**.

→ Źródło: [`examples/4_orchestrators/12_position_scaler.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/12_position_scaler.py)

---

## Co robi

Skaluje pojedynczą pozycję bazową etapami. Za każdym razem, gdy cena osiąga kolejny skonfigurowany poziom, dodaje część wolumenu i zapisuje, że poziom został uruchomiony (więc nigdy nie podwaja na tym samym poziomie). Całkowita ekspozycja jest zawsze ograniczana do `max_total_volume`.

## Jak to działa

1. Wybiera pozycję bazową (otwiera pozycje testowe, jeśli żadna nie została przekazana) i streamuje jej P&L przez `stream_position_profits()`.
2. Przy każdej aktualizacji mierzy zysk/stratę w pips względem skonfigurowanych `scale_levels_pips`.
3. Gdy poziom zostaje osiągnięty, dodaje `scale_volume_percent` wolumenu bazowego — o ile nowy total pozostaje poniżej `max_total_volume` i pozwala na to depozyt.
4. Każdy poziom uruchamia się **raz**. Pasek postępu na żywo oraz okresowy status pokazują całkowity wolumen i liczbę skalowań.

### Dwa tryby

- **Pyramiding** (podążanie za trendem): dodaje do **zyskownych** pozycji przy `+30/+60/+90` pips. Niższe ryzyko, wymaga prawdziwego trendu.
- **Averaging** (powrót do średniej): dodaje do **stratnych** pozycji przy `−30/−60/−90` pips. Wyższe ryzyko — stosuj ścisłe limity.

## Parametry

| Parametr | Typ | Domyślnie | Znaczenie |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Streaming, notowania, podsumowanie konta. |
| `sugar` | `MT5Sugar` | — | `buy_market`/`sell_market`, pomocniki depozytu i symbolu, `close_position`. |
| `scale_type` | `ScaleType` | `PYRAMIDING` | `PYRAMIDING` lub `AVERAGING`. |
| `scale_levels_pips` | `list[float]` | `[30, 60, 90]` | Poziomy w pips, na których dodawany jest wolumen. |
| `scale_volume_percent` | `float` | `50.0` | Procent wolumenu bazowego dodawany na każdym poziomie. |
| `max_total_volume` | `float` | `0.50` | Twardy limit łącznego wolumenu (lots). |
| `update_interval_ms` | `int` | `1000` | Interwał stream pozycji (ms). |
| `dry_run` | `bool` | `False` | Symuluj dodawanie bez wykonywania. |

`await start(symbol, base_ticket=None, duration_minutes=3.0, cancellation_event=None)` uruchamia pętlę. Jeśli `base_ticket` zostanie pominięty, demo otwiera własne pozycje testowe.

## Przykładowy scenariusz (pyramiding)

BUY EURUSD po 1.2000, wolumen bazowy `0.10`, poziomy `+30/+60/+90`, dodawanie 50% (`0.05`) na poziom, limit `0.30`:

- cena → 1.2030 (+30p) → dodaj 0.05 → total 0.15
- cena → 1.2060 (+60p) → dodaj 0.05 → total 0.20
- cena → 1.2090 (+90p) → dodaj 0.05 → total 0.25

## Uruchom

```bash
cd examples
python main.py scaler        # lub: positionscaler, albo pozycja menu [12]
```

## Minimalne użycie

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# ScaleType znajduje się w module orkiestratora (12_position_scaler.py)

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

## Użyte metody API

- **MT5Service:** `stream_position_profits()` (główna), `get_opened_orders()`, `get_symbol_tick()`, `get_account_summary()`.
- **MT5Sugar:** `buy_market()` / `sell_market()`, `calculate_required_margin()`, `get_account_info()`, `get_symbol_info()`, `close_position()`.

## Uwagi

- Zawsze przestrzega `max_total_volume` i sprawdza wolny depozyt przed dodaniem.
- **Averaging** dodaje do stratnych pozycji — to tryb o wyższym ryzyku; utrzymuj `max_total_volume` nisko.
- Demo otwiera 2 małe pozycje testowe, używa pierwszej jako bazowej, a drugiej jako zapasowej, i przy wyjściu zamyka **tylko** własne pozycje testowe.

## Zobacz także

- [Strategie — przegląd główny](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)

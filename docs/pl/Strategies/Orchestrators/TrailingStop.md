# Orkiestrator Trailing Stop

> Automatyczne zarządzanie kroczącym stop-loss z inteligentnym automatycznym zamykaniem. Otwiera pozycje testowe, obserwuje je w czasie rzeczywistym i przesuwa stop-loss bliżej ceny, aby zabezpieczyć zysk — jednocześnie zamykając pozycje, które stoją w miejscu lub tracą.

!!! warning "Tylko demonstracja — nie gotowe do produkcji"
    Ten orkiestrator pokazuje ideę strategii i wywołania API za nią stojące. Rzeczywiste wdrożenie wymaga właściwego doboru wielkości pozycji, kontroli poślizgu, logowania, monitorowania i obszernego testowania. Uruchamiaj go wyłącznie na **koncie demo**.

→ Źródło: [`examples/4_orchestrators/11_trailing_stop.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/11_trailing_stop.py)

---

## Co robi

Utrzymuje ochronny stop-loss kroczący za zyskowną pozycją, tak aby po odwróceniu ceny zachować większość zysku zamiast oddawać go w całości. Egzekwuje również dwa zabezpieczające wyjścia: twardy limit straty oraz limit czasu typu „nie wypaliło na czas”.

Zarządza **tylko pozycjami, które sam otworzył** (śledzonymi po tickecie), więc pozostawia resztę konta nietkniętą.

## Jak to działa

1. Automatycznie otwiera 2 pozycje testowe (BUY + SELL, po `0.01` lota każda).
2. Streamuje dla nich P&L na żywo przez `stream_position_profits()` co sekundę.
3. **Kontrole automatycznego zamykania** (przy każdej aktualizacji):
   - strata przekracza `max_loss_pips` → zamknij natychmiast;
   - zysk nie osiągnął `activation_profit_pips` w ciągu `max_wait_minutes` → zamknij.
4. **Aktywacja trailingu** (zysk ≥ `activation_profit_pips`):
   - stop zaczyna podążać za ceną w odległości `trail_distance_pips` za nią;
   - stop porusza się wyłącznie w korzystnym kierunku (nigdy się nie poluzowuje).
5. Wyświetla szczegółowy status z licznikami odliczającymi co 30 sekund.
6. Działa przez `duration_minutes`, a następnie wyświetla podsumowanie z całkowitym P&L.

## Parametry

| Parametr | Typ | Domyślnie | Znaczenie |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Typowana fasada używana do streamingu, notowań i `modify_order`. |
| `sugar` | `MT5Sugar` | — | Pomocniki wysokiego poziomu (`buy_market`, `close_position`, `get_symbol_info`). |
| `trail_distance_pips` | `float` | `20.0` | Odległość utrzymywana między ceną a stopem, gdy trailing jest aktywny. |
| `activation_profit_pips` | `float` | `30.0` | Minimalny zysk, zanim trailing się włączy. |
| `update_interval_ms` | `int` | `1000` | Jak często stream pozycji raportuje (ms). |
| `symbols` | `list \| None` | `None` | Ogranicz do tych symboli (`None` = wszystkie). |
| `dry_run` | `bool` | `False` | Loguj planowane działania bez modyfikowania zleceń. |
| `max_wait_minutes` | `float` | `2.0` | Automatyczne zamknięcie, jeśli trailing nie aktywuje się w tym czasie. |
| `max_loss_pips` | `float` | `50.0` | Automatyczne zamknięcie, gdy strata to przekroczy. |
| `managed_tickets` | `list \| None` | `None` | Zarządzaj tylko tymi ticketami (`None` = każda pozycja). |

`await start(duration_minutes=3.0, cancellation_event=None)` uruchamia pętlę.

## Przykładowy scenariusz

BUY EURUSD po 1.2000 — trailing 20 pips, aktywacja 30 pips, maks. strata 50 pips, maks. oczekiwanie 2 min.

- **Zyskownie:** cena → 1.2040 (+40p) aktywuje trailing, SL ustawiony na 1.2020. Cena → 1.2060 (+60p), SL → 1.2040. Cena odwraca się do 1.2038 → SL na 1.2040 uruchamia się = **+40 pips zabezpieczone**.
- **Brak aktywacji:** cena oscyluje ±10p przez 2 minuty (nigdy nie osiąga +30p) → automatyczne zamknięcie w okolicach progu rentowności.
- **Duża strata:** cena spada do 1.1950 (−50p) → automatyczne zamknięcie na limicie straty.

## Uruchom

```bash
cd examples
python main.py trailing      # lub: trailingstop, albo pozycja menu [11]
```

## Minimalne użycie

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

## Użyte metody API

- **MT5Service:** `stream_position_profits()` (główna), `get_opened_orders()`, `modify_order()`, `get_symbol_tick()`.
- **MT5Sugar:** `buy_market()`, `sell_market()`, `close_position()`, `get_symbol_info()`.

## Uwagi

- Przesuwa stop **tylko** w korzystnym kierunku — zabezpiecza zysk, nigdy nie zwiększa ryzyka.
- Rozmiar pip jest wyliczany dla każdego symbolu: na symbolach 3/5-cyfrowych 1 pip = 10 points.
- Streaming (1 s) utrzymuje niskie opóźnienie; `Ctrl+C` wyzwala zgrabne zamknięcie przez zdarzenie anulowania.
- `dry_run=True` loguje każdą planowaną modyfikację/zamknięcie bez dotykania konta — używaj go, aby bezpiecznie obserwować logikę.

## Zobacz także

- [Strategie — przegląd główny](../Strategies.Master.Overview.md)
- [Position Scaler](PositionScaler.md) · [Risk Manager](RiskManager.md)
- [Streaming gRPC](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)

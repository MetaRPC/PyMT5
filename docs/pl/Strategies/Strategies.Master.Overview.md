# Strategie — przegląd główny

> Jedna strona do szybkiej orientacji: które orkiestratory są dostarczane z SDK PyMT5, jak wybrać jeden, jak go uruchomić, oraz linki do specyfikacji każdej strategii.

---

!!! warning "Wyłącznie do celów edukacyjnych i demonstracyjnych"
    Każdy orkiestrator tutaj to **przykład demonstracyjny**, który prezentuje API PyMT5 i służy jako szablon do budowania własnych strategii. **Nie** są to gotowe do produkcji systemy handlowe: analiza rynku jest uproszczona, kontrole ryzyka są minimalne, a logika wykonania jest podstawowa (brak obsługi poślizgu, brak wykrywania niekorzystnych warunków).

    **Używaj wyłącznie kont demo.** Przed czymkolwiek na żywo: zrozum każdą linię, przeprowadź backtesty, testuj na przód na demo przez długi czas, dodaj prawdziwe zarządzanie ryzykiem oraz dodaj monitorowanie/alerty. Handel wiąże się ze znacznym ryzykiem straty; odpowiadasz za własne decyzje.

---

## Orkiestratory

Wszystkie pięć znajduje się w [`examples/4_orchestrators/`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators) i uruchamia się z menu interaktywnego (`examples/main.py`).

| # | Strategia | Co robi | Najlepsze do | Uruchomienie |
| --- | --- | --- | --- | --- |
| 11 | **[Trailing Stop](Orchestrators/TrailingStop.md)** | Przesuwa stop-loss za zyskowną pozycją; automatycznie zamyka stojące/stratne transakcje. | Bezpieczne pozwalanie zyskom rosnąć | `python main.py trailing` |
| 12 | **[Position Scaler](Orchestrators/PositionScaler.md)** | Dodaje wolumen na poziomach — piramidowanie lub uśrednianie — w ramach limitu wolumenu. | Skalowanie w ruch | `python main.py scaler` |
| 13 | **[Grid Trader](Orchestrators/GridTrader.md)** | Siatka zleceń oczekujących, która odnawia poziomy w miarę ich wypełniania. | Rynki w konsolidacji / oscylujące | `python main.py grid` |
| 14 | **[Risk Manager](Orchestrators/RiskManager.md)** | Strażnik całego konta; zamyka wszystko, gdy limit zostanie przekroczony. | Ochrona konta | `python main.py risk` |
| 15 | **[Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)** | Utrzymuje alokacje wielu symboli przy docelowych wagach. | Portfele wielosymbolowe | `python main.py rebalancer` |

## Wybierz według celu

- **Chroń otwartą zyskowną pozycję** → [Trailing Stop](Orchestrators/TrailingStop.md)
- **Buduj większą pozycję krok po kroku** → [Position Scaler](Orchestrators/PositionScaler.md)
- **Handluj automatycznie w zakresie bocznym** → [Grid Trader](Orchestrators/GridTrader.md)
- **Egzekwuj limity ryzyka na poziomie konta** → [Risk Manager](Orchestrators/RiskManager.md)
- **Utrzymuj kilka symboli przy stałych wagach** → [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)

---

## Jak orkiestrator wpasowuje się w SDK

Orkiestratory znajdują się na szczycie trójwarstwowego API — to zwykłe klasy Python, które sterują `MT5Service` i `MT5Sugar`:

```
ORCHESTRATORS  (examples/4_orchestrators/)
  Trailing Stop · Position Scaler · Grid Trader · Risk Manager · Portfolio Rebalancer
        │  pętla asynchroniczna, streamuje P&L pozycji, decyduje, handluje
        ▼
MT5Sugar      pomocniki wysokiego poziomu  (buy_market, close_position, get_symbol_info, …)
        ▼
MT5Service    typowana fasada        (stream_position_profits, modify_order, place_order, …)
        ▼
MT5Account    niskopoziomowe gRPC
```

Każdy orkiestrator jest **asynchroniczny**, monitoruje pozycje przez metodę streamingu (głównie `stream_position_profits()`) i zgrabnie się zamyka po `Ctrl+C` za pomocą zdarzenia anulowania. Zobacz [Streaming gRPC](../All_Guides/GRPC_STREAM_MANAGEMENT.md) dla modelu streamingu.

## Wspólny wzorzec uruchamiania

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    # 1) połącz
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    # 2) skonfiguruj + uruchom orkiestrator
    orch = TrailingStopOrchestrator(service, sugar, trail_distance_pips=20.0)
    await orch.start(duration_minutes=3.0)

    # 3) rozłącz
    await account.disconnect()

asyncio.run(main())
```

Najszybszy sposób, aby wypróbować którykolwiek z nich, to menu:

```bash
cd examples
python main.py              # menu interaktywne
python main.py trailing     # lub uruchom jeden bezpośrednio: trailing / scaler / grid / risk / rebalancer
```

## Wspólne zachowanie

- **Bezpieczne dla demo:** każde demo otwiera własne małe pozycje testowe i zamyka **tylko te** przy wyjściu.
- **Pips a points:** rozmiar pip jest wyliczany dla każdego symbolu (na symbolach 3/5-cyfrowych 1 pip = 10 points).
- **Dry run:** większość orkiestratorów przyjmuje `dry_run=True`, aby logować planowane transakcje bez dotykania konta.
- **Zgrabne zatrzymanie:** `Ctrl+C` anuluje stream i czyści zlecenia/pozycje oczekujące.

---

## Powiązana dokumentacja

- [MT5Account — przegląd główny](../MT5Account/MT5Account.Master.Overview.md) — niskopoziomowe API gRPC.
- [MT5Service](../MT5Service/MT5Service.Overview.md) — typowane metody wrapperów.
- [MT5Sugar — przegląd główny](../MT5Sugar/MT5Sugar.Master.Overview.md) — pomocniki wysokiego poziomu.
- [Streaming gRPC](../All_Guides/GRPC_STREAM_MANAGEMENT.md) — subskrypcje i anulowanie.
- [Sync a Async](../All_Guides/SYNC_VS_ASYNC.md) — wzorce asynchroniczne.
- [Sandbox UserCode](../All_Guides/USERCODE_SANDBOX_GUIDE.md) — napisz własną strategię.

## Szybki skok

- [Trailing Stop](Orchestrators/TrailingStop.md)
- [Position Scaler](Orchestrators/PositionScaler.md)
- [Grid Trader](Orchestrators/GridTrader.md)
- [Risk Manager](Orchestrators/RiskManager.md)
- [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)

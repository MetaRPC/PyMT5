# Orchestrateur Grid Trading

> Place un réseau d'ordres stop en attente à des pas de prix fixes autour du prix courant, puis réamorce un niveau chaque fois que son ordre se déclenche et se ferme — en gardant la grille intacte pendant toute l'exécution.

!!! warning "Démonstration uniquement — non prête pour la production"
    Cet orchestrateur montre l'idée de la stratégie et les appels d'API qui la sous-tendent. Un déploiement réel nécessite un dimensionnement de position adéquat, un contrôle du slippage, de la journalisation, de la surveillance et des tests approfondis. Exécutez-le uniquement sur un **compte démo**.

→ Source : [`examples/4_orchestrators/13_grid_trader.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/13_grid_trader.py)

---

## Ce qu'il fait

Construit une grille d'ordres en attente à un pas fixe en pips au-dessus et au-dessous d'un prix central, chacun avec un take-profit fixé au niveau suivant. À mesure que les ordres déclenchés se ferment à leur TP, il place un nouvel ordre au même niveau pour que la grille continue de fonctionner — idéal pour les marchés en range, oscillants.

## Comment ça fonctionne

1. Lit le prix courant et calcule les niveaux de la grille autour de lui (le centre).
2. Place des ordres en attente — `BUY_STOP` au-dessus et `SELL_STOP` en dessous pour une grille de couverture.
3. Interroge les tickets d'ordres/positions via `stream_opened_tickets()`.
4. Lorsqu'un ordre d'un niveau se déclenche et se ferme par TP, place un nouvel ordre à ce niveau.
5. Maintient la structure pendant `duration_minutes`, puis annule tous les ordres en attente à l'arrêt.

### Deux modes

- **Couverture** (bidirectionnelle) : `BUY_STOP` au-dessus + `SELL_STOP` en dessous — profite des oscillations dans les deux sens.
- **Directionnel** (à sens unique) : uniquement `BUY_STOP` ou uniquement `SELL_STOP` — suit une tendance claire, activité plus faible.

## Paramètres

| Paramètre | Type | Par défaut | Signification |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Placement d'ordres, stream de tickets, cotations. |
| `sugar` | `MT5Sugar` | — | `get_symbol_info()` pour point/digits. |
| `grid_type` | `GridType` | `HEDGING` | `HEDGING` ou `DIRECTIONAL`. |
| `grid_step_pips` | `float` | `20.0` | Distance entre les niveaux. |
| `levels_above` | `int` | `3` | Nombre de niveaux au-dessus du centre. |
| `levels_below` | `int` | `3` | Nombre de niveaux en dessous du centre. |
| `volume_per_level` | `float` | `0.01` | Volume pour chaque ordre. |
| `take_profit_pips` | `float \| None` | `None` | Distance du TP (`None` → utilise `grid_step_pips`). |
| `update_interval_ms` | `int` | `1000` | Intervalle d'interrogation (ms). |
| `dry_run` | `bool` | `False` | Simuler sans placer d'ordres réels. |

`await start(symbol, duration_minutes=3.0, cancellation_event=None)` lance la boucle.

## Exemple de grille

EURUSD, centre 1.2000, pas 20 pips, 3 au-dessus / 3 en dessous (couverture) :

```
1.2060 → BUY_STOP  (TP 1.2080)
1.2040 → BUY_STOP  (TP 1.2060)
1.2020 → BUY_STOP  (TP 1.2040)
1.2000 → CENTER
1.1980 → SELL_STOP (TP 1.1960)
1.1960 → SELL_STOP (TP 1.1940)
1.1940 → SELL_STOP (TP 1.1920)
```

Lorsque le BUY à 1.2020 se déclenche et se ferme à son TP (1.2040), un nouveau `BUY_STOP` est placé à nouveau à 1.2020.

## L'exécuter

```bash
cd examples
python main.py grid          # ou : gridtrading, ou l'entrée de menu [13]
```

## Utilisation minimale

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# GridType se trouve dans le module de l'orchestrateur (13_grid_trader.py)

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

## Méthodes d'API utilisées

- **MT5Service :** `stream_opened_tickets()` (cœur, interrogation), `place_order()`, `close_order()`, `get_symbol_tick()`.
- **MT5Sugar :** `get_symbol_info()`, `get_balance()`, `get_price_info()`.

## Notes

- Fonctionne le mieux sur les marchés **en range** ; une forte tendance à sens unique touchera sans cesse les stops du mauvais côté (utilisez `DIRECTIONAL` dans ce cas).
- Utilise `TMT5_ORDER_TYPE_BUY_STOP` / `TMT5_ORDER_TYPE_SELL_STOP` avec `OrderSendRequest` ; les ordres en attente sont annulés via `close_order()`.
- Le suivi des tickets repose sur l'**interrogation** (`stream_opened_tickets()`), et non sur `stream_trade_updates()` basé sur les événements.
- L'arrêt propre annule chaque ordre en attente créé par la grille.

## Voir aussi

- [Stratégies — Vue d'ensemble générale](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Portfolio Rebalancer](PortfolioRebalancer.md)
- [Streaming gRPC](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md)

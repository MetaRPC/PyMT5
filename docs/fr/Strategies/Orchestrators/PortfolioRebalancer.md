# Orchestrateur Portfolio Rebalancer

> Maintient un portefeuille multi-symboles à ses pondérations cibles. Il dimensionne les positions à partir de l'equity du compte, surveille la part de chaque symbole, et trade pour ramener les allocations dès qu'elles dérivent au-delà d'un seuil.

!!! warning "Démonstration uniquement — non prête pour la production"
    Cet orchestrateur montre l'idée de la stratégie et les appels d'API qui la sous-tendent. Un déploiement réel nécessite un dimensionnement de position adéquat, un contrôle du slippage, de la journalisation, de la surveillance et des tests approfondis. Exécutez-le uniquement sur un **compte démo**.

→ Source : [`examples/4_orchestrators/15_portfolio_rebalancer.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/15_portfolio_rebalancer.py)

---

## Ce qu'il fait

Maintient une allocation cible sur plusieurs symboles (par ex. EURUSD 40 % / GBPUSD 30 % / USDJPY 30 %). Il calcule le bon volume pour chaque cible à partir de l'equity courante, ouvre les positions, puis surveille la part de chaque symbole dans l'equity. Lorsqu'un symbole dérive au-delà de `rebalance_threshold`, il trade pour rétablir les cibles.

## Comment ça fonctionne

1. Lit l'equity du compte et calcule les volumes par symbole à partir des pourcentages cibles.
   *(par ex. equity 9 600 $ → EURUSD 40 % ≈ 0.64 lot, GBPUSD 30 % ≈ 0.48 lot)*
2. Ouvre les positions du portefeuille (une par cible).
3. Stream le P&L via `stream_position_profits()` et recalcule la part courante de chaque symbole.
4. Lorsque l'écart d'un symbole dépasse `rebalance_threshold`, déclenche un rééquilibrage — réduire les symboles surpondérés, renforcer les sous-pondérés.
5. S'exécute pendant `duration_minutes`, puis ferme toutes les positions du portefeuille à la sortie.

## Paramètres

| Paramètre | Type | Par défaut | Signification |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Streaming et cotations. |
| `sugar` | `MT5Sugar` | — | Infos de compte, positions, infos de symbole, ouverture/fermeture. |
| `targets` | `list[PortfolioTarget]` | — | Allocation cible (voir ci-dessous). |
| `rebalance_threshold` | `float` | `5.0` | Écart minimum en % qui déclenche un rééquilibrage. |
| `check_interval_ms` | `int` | `5000` | Fréquence de revérification de l'allocation (ms). |
| `dry_run` | `bool` | `False` | Journaliser les rééquilibrages sans les exécuter. |

Champs de `PortfolioTarget` : `symbol: str`, `target_percent: float` (0–100), `direction: str` (`"BUY"` ou `"SELL"`).

`await start(duration_minutes=3.0, cancellation_event=None)` lance la boucle.

## Scénario d'exemple

Cible EURUSD 40 % / GBPUSD 30 % / USDJPY 30 %. Après des mouvements de prix : EURUSD dérive à 50 % (+10 %), GBPUSD et USDJPY à 25 % chacun (−5 %). Rééquilibrage → réduire EURUSD, renforcer GBPUSD et USDJPY → retour à 40/30/30.

## L'exécuter

```bash
cd examples
python main.py rebalancer    # ou : portfolio, ou l'entrée de menu [15]
```

## Utilisation minimale

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# PortfolioTarget se trouve dans le module de l'orchestrateur (15_portfolio_rebalancer.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    targets = [
        PortfolioTarget("EURUSD", 40.0, "BUY"),
        PortfolioTarget("GBPUSD", 30.0, "BUY"),
        PortfolioTarget("USDJPY", 30.0, "BUY"),
    ]
    orch = PortfolioRebalancerOrchestrator(
        service, sugar,
        targets=targets,
        rebalance_threshold=5.0,
    )
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Méthodes d'API utilisées

- **MT5Service :** `stream_position_profits()`, `get_symbol_tick()`, `close_order()` (fermeture des positions via `OrderCloseRequest`).
- **MT5Sugar :** `get_account_info()`, `get_open_positions()`, `buy_market()` / `sell_market()`.

## Notes

- Les volumes sont calculés à partir de l'equity et des pourcentages cibles, de sorte que les positions de démo peuvent être assez grandes (souvent 0.5–1.0 lot chacune) ; un plafond de sécurité de 5.0 lots s'applique.
- La démo est **compatible DEMO** : elle utilise une estimation de marge simple (≈ 6 000 $ par lot) et ignore `order_check()` / `order_calc_margin()`.
- Toutes les positions du portefeuille sont fermées automatiquement à la fin de l'exécution.

## Voir aussi

- [Stratégies — Vue d'ensemble générale](../Strategies.Master.Overview.md)
- [Grid Trader](GridTrader.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)

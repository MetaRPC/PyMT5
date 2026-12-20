# Stratégies — Vue d'ensemble générale

> Une page pour s'orienter rapidement : quels orchestrateurs sont fournis avec le SDK PyMT5, comment en choisir un, comment l'exécuter, et des liens vers chaque spécification de stratégie.

---

!!! warning "À but éducatif et de démonstration uniquement"
    Chaque orchestrateur présenté ici est un **exemple de démonstration** qui illustre l'API PyMT5 et sert de modèle pour construire vos propres stratégies. Ce ne sont **pas** des systèmes de trading prêts pour la production : l'analyse de marché est simplifiée, les contrôles de risque sont minimaux, et la logique d'exécution est basique (pas de gestion du slippage, pas de détection de conditions défavorables).

    **Utilisez uniquement des comptes démo.** Avant tout passage en réel : comprenez chaque ligne, backtestez, forward-testez sur démo pendant une longue période, ajoutez une vraie gestion du risque, et ajoutez la surveillance et les alertes. Le trading comporte un risque de perte substantiel ; vous êtes responsable de vos propres décisions.

---

## Les orchestrateurs

Les cinq se trouvent dans [`examples/4_orchestrators/`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators) et s'exécutent depuis le menu interactif (`examples/main.py`).

| # | Stratégie | Ce qu'il fait | Idéal pour | Exécution |
| --- | --- | --- | --- | --- |
| 11 | **[Trailing Stop](Orchestrators/TrailingStop.md)** | Fait suivre le stop-loss derrière une position gagnante ; ferme automatiquement les trades qui stagnent ou perdent. | Laisser courir le profit en toute sécurité | `python main.py trailing` |
| 12 | **[Position Scaler](Orchestrators/PositionScaler.md)** | Ajoute du volume à des niveaux — pyramiding ou averaging — sous un plafond de volume. | Renforcer une position sur un mouvement | `python main.py scaler` |
| 13 | **[Grid Trader](Orchestrators/GridTrader.md)** | Grille d'ordres en attente qui réamorce les niveaux au fur et à mesure qu'ils sont exécutés. | Marchés en range / oscillants | `python main.py grid` |
| 14 | **[Risk Manager](Orchestrators/RiskManager.md)** | Gardien à l'échelle du compte ; ferme tout lorsqu'une limite est franchie. | Protéger le compte | `python main.py risk` |
| 15 | **[Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)** | Maintient les allocations multi-symboles aux pondérations cibles. | Portefeuilles multi-symboles | `python main.py rebalancer` |

## En choisir un selon l'objectif

- **Protéger une position gagnante ouverte** → [Trailing Stop](Orchestrators/TrailingStop.md)
- **Construire une position plus grande étape par étape** → [Position Scaler](Orchestrators/PositionScaler.md)
- **Trader automatiquement un range latéral** → [Grid Trader](Orchestrators/GridTrader.md)
- **Imposer des limites de risque au niveau du compte** → [Risk Manager](Orchestrators/RiskManager.md)
- **Détenir plusieurs symboles à des pondérations fixes** → [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)

---

## Comment un orchestrateur s'intègre au SDK

Les orchestrateurs reposent sur l'API à trois couches — ce sont de simples classes Python qui pilotent `MT5Service` et `MT5Sugar` :

```
ORCHESTRATEURS  (examples/4_orchestrators/)
  Trailing Stop · Position Scaler · Grid Trader · Risk Manager · Portfolio Rebalancer
        │  boucle async, stream le P&L des positions, décide, trade
        ▼
MT5Sugar      helpers de haut niveau  (buy_market, close_position, get_symbol_info, …)
        ▼
MT5Service    façade typée        (stream_position_profits, modify_order, place_order, …)
        ▼
MT5Account    gRPC de bas niveau
```

Chaque orchestrateur est **async**, surveille les positions via une méthode de streaming (le plus souvent `stream_position_profits()`), et s'arrête proprement sur `Ctrl+C` via un événement d'annulation. Voir [Streaming gRPC](../All_Guides/GRPC_STREAM_MANAGEMENT.md) pour le modèle de streaming.

## Schéma d'exécution courant

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    # 1) se connecter
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    # 2) configurer + exécuter un orchestrateur
    orch = TrailingStopOrchestrator(service, sugar, trail_distance_pips=20.0)
    await orch.start(duration_minutes=3.0)

    # 3) se déconnecter
    await account.disconnect()

asyncio.run(main())
```

Le moyen le plus rapide d'en essayer un est le menu :

```bash
cd examples
python main.py              # menu interactif
python main.py trailing     # ou en exécuter un directement : trailing / scaler / grid / risk / rebalancer
```

## Comportement commun

- **Sûr en démo :** chaque démo ouvre ses propres petites positions de test et ne ferme **que celles-ci** à la sortie.
- **Pips vs points :** la taille du pip est dérivée par symbole (sur les symboles à 3/5 décimales, 1 pip = 10 points).
- **Dry run :** la plupart des orchestrateurs acceptent `dry_run=True` pour journaliser les trades prévus sans toucher au compte.
- **Arrêt propre :** `Ctrl+C` annule le stream et nettoie les ordres/positions en attente.

---

## Documentation associée

- [MT5Account — Vue d'ensemble générale](../MT5Account/MT5Account.Master.Overview.md) — API gRPC de bas niveau.
- [MT5Service](../MT5Service/MT5Service.Overview.md) — méthodes du wrapper typé.
- [MT5Sugar — Vue d'ensemble générale](../MT5Sugar/MT5Sugar.Master.Overview.md) — helpers de haut niveau.
- [Streaming gRPC](../All_Guides/GRPC_STREAM_MANAGEMENT.md) — abonnements et annulation.
- [Synchrone vs Asynchrone](../All_Guides/SYNC_VS_ASYNC.md) — patterns asynchrones.
- [Sandbox UserCode](../All_Guides/USERCODE_SANDBOX_GUIDE.md) — écrire votre propre stratégie.

## Accès rapide

- [Trailing Stop](Orchestrators/TrailingStop.md)
- [Position Scaler](Orchestrators/PositionScaler.md)
- [Grid Trader](Orchestrators/GridTrader.md)
- [Risk Manager](Orchestrators/RiskManager.md)
- [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)

# Orchestrateur Trailing Stop

> Gestion automatisée du stop-loss suiveur avec fermeture automatique intelligente. Ouvre des positions de test, les surveille en temps réel, et rapproche le stop-loss du prix pour sécuriser le profit — tout en coupant les positions qui stagnent ou perdent.

!!! warning "Démonstration uniquement — non prête pour la production"
    Cet orchestrateur montre l'idée de la stratégie et les appels d'API qui la sous-tendent. Un déploiement réel nécessite un dimensionnement de position adéquat, un contrôle du slippage, de la journalisation, de la surveillance et des tests approfondis. Exécutez-le uniquement sur un **compte démo**.

→ Source : [`examples/4_orchestrators/11_trailing_stop.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/11_trailing_stop.py)

---

## Ce qu'il fait

Maintient un stop-loss protecteur qui suit une position profitable de sorte que, une fois le prix retourné, vous conserviez l'essentiel du gain au lieu de tout rendre. Il impose également deux sorties de sécurité : un plafond de perte strict, et un timeout « ça n'a pas fonctionné à temps ».

Il gère **uniquement les positions qu'il a ouvertes** (suivies par ticket), de sorte qu'il laisse le reste de votre compte intact.

## Comment ça fonctionne

1. Ouvre automatiquement 2 positions de test (BUY + SELL, `0.01` lot chacune).
2. Stream leur P&L en direct via `stream_position_profits()` chaque seconde.
3. **Vérifications de fermeture automatique** (à chaque mise à jour) :
   - la perte dépasse `max_loss_pips` → fermeture immédiate ;
   - le profit n'a pas atteint `activation_profit_pips` dans les `max_wait_minutes` → fermeture.
4. **Activation du suivi** (profit ≥ `activation_profit_pips`) :
   - le stop commence à suivre le prix à `trail_distance_pips` derrière lui ;
   - le stop ne se déplace jamais que dans la direction favorable (il ne se desserre jamais).
5. Affiche un statut détaillé avec des minuteurs de compte à rebours toutes les 30 secondes.
6. S'exécute pendant `duration_minutes`, puis affiche un résumé avec le P&L total.

## Paramètres

| Paramètre | Type | Par défaut | Signification |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Façade typée utilisée pour le streaming, les cotations et `modify_order`. |
| `sugar` | `MT5Sugar` | — | Helpers de haut niveau (`buy_market`, `close_position`, `get_symbol_info`). |
| `trail_distance_pips` | `float` | `20.0` | Distance maintenue entre le prix et le stop une fois le suivi actif. |
| `activation_profit_pips` | `float` | `30.0` | Profit minimum avant l'activation du suivi. |
| `update_interval_ms` | `int` | `1000` | Fréquence à laquelle le stream de position émet (ms). |
| `symbols` | `list \| None` | `None` | Restreindre à ces symboles (`None` = tous). |
| `dry_run` | `bool` | `False` | Journaliser les actions prévues sans modifier les ordres. |
| `max_wait_minutes` | `float` | `2.0` | Fermeture automatique si le suivi ne s'active jamais dans ce délai. |
| `max_loss_pips` | `float` | `50.0` | Fermeture automatique dès que la perte dépasse cette valeur. |
| `managed_tickets` | `list \| None` | `None` | Ne gérer que ces tickets (`None` = toutes les positions). |

`await start(duration_minutes=3.0, cancellation_event=None)` lance la boucle.

## Scénario d'exemple

BUY EURUSD à 1.2000 — suivi 20 pips, activation 30 pips, perte max 50 pips, attente max 2 min.

- **Profitable :** le prix → 1.2040 (+40p) active le suivi, le SL est fixé à 1.2020. Le prix → 1.2060 (+60p), SL → 1.2040. Le prix retombe à 1.2038 → le SL à 1.2040 se déclenche = **+40 pips sécurisés**.
- **Pas d'activation :** le prix oscille de ±10p pendant 2 minutes (n'atteint jamais +30p) → fermeture automatique autour du seuil de rentabilité.
- **Grosse perte :** le prix chute à 1.1950 (−50p) → fermeture automatique au plafond de perte.

## L'exécuter

```bash
cd examples
python main.py trailing      # ou : trailingstop, ou l'entrée de menu [11]
```

## Utilisation minimale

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

## Méthodes d'API utilisées

- **MT5Service :** `stream_position_profits()` (cœur), `get_opened_orders()`, `modify_order()`, `get_symbol_tick()`.
- **MT5Sugar :** `buy_market()`, `sell_market()`, `close_position()`, `get_symbol_info()`.

## Notes

- Déplace le stop **uniquement** dans la direction favorable — il sécurise le profit, n'élargit jamais le risque.
- La taille du pip est dérivée par symbole : sur les symboles à 3/5 décimales, 1 pip = 10 points.
- Le streaming (1 s) maintient une faible latence ; `Ctrl+C` déclenche un arrêt propre via l'événement d'annulation.
- `dry_run=True` journalise chaque modification/fermeture prévue sans toucher au compte — utilisez-le pour observer la logique en toute sécurité.

## Voir aussi

- [Stratégies — Vue d'ensemble générale](../Strategies.Master.Overview.md)
- [Position Scaler](PositionScaler.md) · [Risk Manager](RiskManager.md)
- [Streaming gRPC](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)

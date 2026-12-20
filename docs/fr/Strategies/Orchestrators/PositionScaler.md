# Orchestrateur Position Scaler

> Ajoute du volume à une position existante à des niveaux de prix prédéfinis — soit en **pyramiding** sur une position gagnante, soit en **averaging** sur une position perdante — tout en respectant un plafond de volume total strict.

!!! warning "Démonstration uniquement — non prête pour la production"
    Cet orchestrateur montre l'idée de la stratégie et les appels d'API qui la sous-tendent. Un déploiement réel nécessite un dimensionnement de position adéquat, un contrôle du slippage, de la journalisation, de la surveillance et des tests approfondis. Exécutez-le uniquement sur un **compte démo**.

→ Source : [`examples/4_orchestrators/12_position_scaler.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/12_position_scaler.py)

---

## Ce qu'il fait

Renforce une seule position de base par étapes. Chaque fois que le prix atteint le niveau configuré suivant, il ajoute une tranche de volume et enregistre que le niveau s'est déclenché (de sorte qu'il ne double jamais sur le même niveau). L'exposition totale est toujours bornée à `max_total_volume`.

## Comment ça fonctionne

1. Choisit une position de base (ouvre des positions de test si aucune n'est passée) et stream son P&L via `stream_position_profits()`.
2. À chaque mise à jour, mesure le profit/perte en pips par rapport aux `scale_levels_pips` configurés.
3. Lorsqu'un niveau est atteint, ajoute `scale_volume_percent` du volume de base — tant que le nouveau total reste sous `max_total_volume` et que la marge le permet.
4. Chaque niveau se déclenche **une seule fois**. Une barre de progression en direct et un statut périodique affichent le volume total et le nombre de renforcements.

### Deux modes

- **Pyramiding** (suivi de tendance) : ajoute aux positions **profitables** à `+30/+60/+90` pips. Risque plus faible, nécessite une vraie tendance.
- **Averaging** (retour à la moyenne) : ajoute aux positions **perdantes** à `−30/−60/−90` pips. Risque plus élevé — utilisez des limites strictes.

## Paramètres

| Paramètre | Type | Par défaut | Signification |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Streaming, cotations, résumé du compte. |
| `sugar` | `MT5Sugar` | — | `buy_market`/`sell_market`, helpers de marge et de symbole, `close_position`. |
| `scale_type` | `ScaleType` | `PYRAMIDING` | `PYRAMIDING` ou `AVERAGING`. |
| `scale_levels_pips` | `list[float]` | `[30, 60, 90]` | Niveaux en pips auxquels ajouter du volume. |
| `scale_volume_percent` | `float` | `50.0` | Pourcentage du volume de base ajouté par niveau. |
| `max_total_volume` | `float` | `0.50` | Plafond strict sur le volume combiné (lots). |
| `update_interval_ms` | `int` | `1000` | Intervalle du stream de position (ms). |
| `dry_run` | `bool` | `False` | Simuler les ajouts sans les exécuter. |

`await start(symbol, base_ticket=None, duration_minutes=3.0, cancellation_event=None)` lance la boucle. Si `base_ticket` est omis, la démo ouvre ses propres positions de test.

## Scénario d'exemple (pyramiding)

BUY EURUSD à 1.2000, volume de base `0.10`, niveaux `+30/+60/+90`, ajout de 50 % (`0.05`) par niveau, plafond `0.30` :

- prix → 1.2030 (+30p) → ajout 0.05 → total 0.15
- prix → 1.2060 (+60p) → ajout 0.05 → total 0.20
- prix → 1.2090 (+90p) → ajout 0.05 → total 0.25

## L'exécuter

```bash
cd examples
python main.py scaler        # ou : positionscaler, ou l'entrée de menu [12]
```

## Utilisation minimale

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# ScaleType se trouve dans le module de l'orchestrateur (12_position_scaler.py)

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

## Méthodes d'API utilisées

- **MT5Service :** `stream_position_profits()` (cœur), `get_opened_orders()`, `get_symbol_tick()`, `get_account_summary()`.
- **MT5Sugar :** `buy_market()` / `sell_market()`, `calculate_required_margin()`, `get_account_info()`, `get_symbol_info()`, `close_position()`.

## Notes

- Respecte toujours `max_total_volume`, et vérifie la marge libre avant d'ajouter.
- L'**averaging** ajoute aux positions perdantes — c'est le mode le plus risqué ; gardez `max_total_volume` serré.
- La démo ouvre 2 petites positions de test, utilise la première comme base et la seconde comme secours, et ne ferme **que** ses propres positions de test à la sortie.

## Voir aussi

- [Stratégies — Vue d'ensemble générale](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)

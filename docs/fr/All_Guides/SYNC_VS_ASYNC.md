# L'async dans PyMT5 (et comment passer en sync vous-même)

> **PyMT5 est async uniquement.** Chaque méthode de `MT5Account`, `MT5Service` et `MT5Sugar` est une coroutine que vous `await` — il n'y a aucune variante synchrone. Cette page explique *pourquoi*, et montre comment envelopper vous-même l'API async dans une interface synchrone si votre projet en a besoin.

---

## Pourquoi async ?

Le SDK dialogue avec le terminal via **gRPC**, et la charge de travail consiste presque entièrement à attendre le réseau. `asyncio` épouse cette forme :

- **Le streaming est continu.** Les ticks, événements de trade et mises à jour du profit des positions arrivent comme un stream sans fin. Un générateur async (`async for`) permet à un seul thread de gérer ce stream et de rester réactif entre les événements — un appel bloquant par mise à jour figerait le programme.
- **De nombreux appels se chevauchent.** Les cotations, ordres et lectures de compte sur plusieurs symboles peuvent être émis en parallèle avec `asyncio.gather` au lieu d'un après l'autre, afin que leurs aller-retours se chevauchent.
- **Pas de thread-par-connexion.** Une seule event loop multiplexe des milliers d'appels en cours sans pool de threads, ce qui est exactement ce qu'il faut pour un bot ou un service.
- **Cela correspond au transport.** `grpc.aio` (gRPC async) est la base sur laquelle le SDK est construit, il y a donc un modèle d'exécution unique et cohérent de bout en bout.

Le SDK s'engage donc sur un seul modèle — async — plutôt que de livrer deux API parallèles.

```python
summary = await service.get_account_summary()   # ✅ à await
summary = service.get_account_summary()          # ❌ ceci est un objet coroutine, pas des données
```

### Exécuter de l'async depuis un script normal

Vous n'avez pas besoin d'un framework — enveloppez votre coroutine d'entrée dans `asyncio.run(...)` :

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    summary = await service.get_account_summary()
    print(f"Solde : {summary.balance}, Equity: {summary.equity}")

    await account.disconnect()

asyncio.run(main())
```

Dans Jupyter, la loop tourne déjà, donc vous `await` directement dans une cellule.

---

## Construire vous-même un wrapper synchrone

Parfois vous *devez* appeler depuis du code synchrone — un code hérité, un framework web sync, un simple script REPL, ou une bibliothèque qui doit exposer une API bloquante. Vous pouvez envelopper PyMT5 vous-même ; le SDK ne vous en empêche pas.

### ⚠️ Pourquoi pas simplement `asyncio.run()` par appel

`asyncio.run()` crée une **nouvelle event loop** à chaque fois et la ferme ensuite. Le canal gRPC du SDK est lié à la loop sur laquelle il a été créé, donc vous **ne pouvez pas** vous connecter sous un `asyncio.run()` puis réutiliser cet `account` sous un `asyncio.run()` ultérieur — le second appel tourne sur une loop différente et le canal casse.

`asyncio.run()` convient donc uniquement pour une **unique coroutine autonome** qui se connecte, travaille et se déconnecte d'un seul tenant :

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5

def get_balance_once() -> float:
    async def _run():
        account = await create_and_connect_mt5(load_settings())
        try:
            return (await MT5Service(account).get_account_summary()).balance
        finally:
            await account.disconnect()
    return asyncio.run(_run())   # connecter + lire + déconnecter, en une fois

balance = get_balance_once()
```

### ✅ Le motif réutilisable : une loop persistante dans un thread d'arrière-plan

Pour vous connecter une fois puis faire **de nombreux** appels synchrones, exécutez une seule event loop dans un thread daemon et soumettez-lui des coroutines avec `run_coroutine_threadsafe`. Tout — y compris la connexion — tourne sur cette unique loop, donc le canal reste valide :

```python
import asyncio
import threading
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

class SyncMT5:
    """Piloter l'API async PyMT5 depuis du code synchrone via une seule loop d'arrière-plan."""

    def __init__(self):
        self._loop = asyncio.new_event_loop()
        self._thread = threading.Thread(target=self._loop.run_forever, daemon=True)
        self._thread.start()

    def run(self, coro):
        """Soumettre une coroutine à la loop d'arrière-plan et bloquer jusqu'à son résultat."""
        return asyncio.run_coroutine_threadsafe(coro, self._loop).result()

    def close(self):
        self._loop.call_soon_threadsafe(self._loop.stop)
        self._thread.join()


# --- usage : a l'air synchrone, le SDK reste async en dessous ---
mt5 = SyncMT5()

config = load_settings()
account = mt5.run(create_and_connect_mt5(config))   # connexion SUR la loop d'arrière-plan
service = MT5Service(account)
sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

summary = mt5.run(service.get_account_summary())     # appel bloquant
print(f"Solde : {summary.balance}")

ticket = mt5.run(sugar.buy_market("EURUSD", 0.01))   # autre appel bloquant
print(f"Ouvert #{ticket}")

mt5.run(account.disconnect())
mt5.close()
```

Chaque `mt5.run(...)` bloque jusqu'à ce que la coroutine se termine et renvoie sa valeur (ou relève son exception), de sorte que le reste de votre code peut être du synchrone pur.

### Quand ça en vaut la peine — et quand non

- **Ça en vaut la peine :** un script ponctuel, du code de liaison dans une application synchrone, ou exposer un petit helper bloquant à des collègues qui n'utilisent pas `asyncio`.
- **À éviter pour le streaming.** Les streams sont des générateurs `async for` ; les forcer à travers une facade sync revient à bloquer l'appelant à chaque événement, ce qui en annule l'intérêt. Consommez les streams en code async.
- **À éviter pour une concurrence sensible à la performance.** Le gain de l'async, c'est le chevauchement des appels ; un wrapper sync les sérialise de nouveau. Si vous avez besoin de débit, écrivez de l'async.

---

## Résumé

- Le SDK est **async uniquement** — `await` tout ; il n'y a pas de méthodes sync à appeler.
- Exécutez-le depuis un script avec **`asyncio.run(main())`** ; `await` directement dans une application async ou Jupyter.
- Besoin d'une interface bloquante ? Construisez-la vous-même : `asyncio.run()` pour un unique appel autonome, ou un **wrapper à loop persistante en arrière-plan** (`run_coroutine_threadsafe`) pour vous connecter une fois et faire de nombreux appels sync.
- Gardez le **streaming et le travail à forte concurrence en async** — c'est à cela que sert le modèle.

## Voir aussi

- [Premiers pas](GETTING_STARTED.md) — installation et première connexion.
- [Streaming gRPC](GRPC_STREAM_MANAGEMENT.md) — abonnements, annulation, reconnexion.
- [Votre premier projet](Your_First_Project.md) — un script complet exécutable.

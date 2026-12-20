# La famille de SDK MetaRPC

> Où se situe PyMT5 — et comment il s'associe au **Trade Copier** ([PyCopier](https://github.com/MetaRPC/PyCopier)) pour répliquer une stratégie entre comptes.

MetaRPC propose deux familles de SDK. Elles partagent la **même clé d'API propriétaire**, le **même transport gRPC-sur-TLS** vers `*.mrpc.pro`, le même portail [mrpc.pro](https://mrpc.pro/explorer/mt5-client) et le même onboarding démo — mais elles font des travaux différents.

| Famille | Rôle | Endpoint | SDK |
| ------ | --- | -------- | ---- |
| **SDK Terminal** | opérer **un** compte de trading — connecter, lire, trader, streamer | `mt5.mrpc.pro:443` (MT5) | **PyMT5**, GoMT5, CSharpMT5, CppMT5, NodeMT5, RubyMT5, RustMT5 (+ variantes MT4) |
| **SDK Copier** | répliquer les trades **entre** comptes (maître → suiveurs) | `copy.mrpc.pro:443` | [PyCopier](https://github.com/MetaRPC/PyCopier), RubyCopier, NodeCopier, GoCopier, CSharpCopier, … |

**PyMT5 est un SDK Terminal.** Lorsque vous voulez *répliquer* vers d'autres comptes ce qui se passe sur un compte, tournez-vous vers le SDK **Copier** — en Python c'est **[PyCopier](https://github.com/MetaRPC/PyCopier)** (`pycopier`).

---

## Relation entre PyMT5 et PyCopier

|  | **PyMT5** (ce SDK) | **PyCopier** |
| --- | --- | --- |
| Portée | un compte | une **paire** maître → suiveur |
| Fait | `quick_connect`, cotations, `buy_market_with_sltp`, streams | `start` · `list` · `pause` · `remove` d'un copieur |
| Endpoint | `mt5.mrpc.pro:443` | `copy.mrpc.pro:443` |
| Raisonne en | ticks, positions, ordres | dimensionnement par risque, pause/reprise, logs de copie |
| Style | **async** (`await`) | **async** (`await`) |

**En une phrase :** PyMT5 est l'endroit où les trades sont *produits et observés* sur un compte ; PyCopier est la façon dont ils sont *distribués* aux suiveurs.

Les deux sont natifs `asyncio`, donc ils s'insèrent dans la même event loop — vous pouvez piloter le maître avec PyMT5 et ouvrir un copieur avec PyCopier depuis le même `async def main()`.

---

## Comment le copieur connecte les comptes

Un copieur enregistre **deux** comptes — un `master` et un `slave` — chacun décrit par un `pycopier.Account` :

```python
Account(type="MT5", user=12345, password="...", server="Broker-Server", name="", id="")
```

| Champ | Signification |
| ----- | ------- |
| `type` | route du compte — `"MT5"`, `"MT4"`, `"CT"` (cTrader), `"TL"` (TradeLocker), plus les variantes `*_MTAPI` / `*_MRPC`. Le déploiement doit activer la route. |
| `user` | login (int) |
| `password` | mot de passe du compte |
| `server` | serveur / cluster du broker |
| `id` | id de terminal/session connecté — **requis uniquement pour `CT` / `TL`** ; pour MT5 laissez-le vide et le copieur se connecte par identifiants. Préservez son format exact si vous en passez un. |

> Il n'y a **pas de helper de pont GUID** dans PyCopier (contrairement à certains SDK frères). Pour MT4/MT5, le copieur connecte lui-même le maître et le slave à partir de `user` / `password` / `server` — vous ne lui passez **pas** un handle de session PyMT5.

---

## Installer PyCopier

PyCopier est une **installation depuis les sources** (pas de téléchargement de runtime séparé), Python **3.10+** :

```bash
git clone https://github.com/MetaRPC/PyCopier.git
cd PyCopier
python -m pip install -e .
```

Puis :

```python
from pycopier import CopierService, StartRequest, Account
```

### La clé propriétaire (`user_key`)

Le copieur s'authentifie avec votre **clé d'API propriétaire**, passée en `user_key` (envoyée comme en-tête de métadonnées gRPC `apikey`) :

```python
svc = CopierService("copy.mrpc.pro:443", user_key=os.environ["MRPC_API_KEY"])
```

- `manager_key` est optionnel et prend par défaut la valeur de `user_key`.
- **`TRIAL` n'est pas accepté** par le copieur — il lui faut une vraie clé propriétaire (ASCII imprimable, sans espaces). `CopierService.start` sur une clé TRIAL/vide lève un `ValueError`, pas une réponse `ok=False`.

---

## De bout en bout : exécuter une stratégie sur le maître, répliquer vers un suiveur

```python
import asyncio, os
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pycopier import CopierService, StartRequest, Account

KEY = os.environ["MRPC_API_KEY"]   # clé propriétaire — TRIAL n'est PAS accepté par le copieur

async def main():
    # 1 · Opère le compte MAÎTRE avec PyMT5 (SDK Terminal, mt5.mrpc.pro)
    account = MT5Account.create(
        user=int(os.environ["MASTER_LOGIN"]),
        password=os.environ["MASTER_PASSWORD"],
        grpc_server="mt5.mrpc.pro:443",
    )
    master = MT5Sugar(MT5Service(account))
    await master.quick_connect("FxPro-MT5 Demo")

    # ... produit/observe des trades sur le maître comme d'habitude, p. ex. :
    # await master.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)

    # 2 · Démarre un copieur : MAÎTRE -> SUIVEUR (PyCopier, sur copy.mrpc.pro)
    svc = CopierService("copy.mrpc.pro:443", user_key=KEY)
    req = StartRequest(
        risk_type="LotMultiplier",     # ou "FixedLot" / "FixedBalanceMultiplier"
        risk_value="1.0",              # STRING décimale — lots ou multiplicateur
        copy_sl=True,
        copy_tp=True,
        master=Account(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                       password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo"),
        slave=Account(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
                      password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo"),
    )
    rep = await svc.start(req)
    if not rep.ok:
        raise SystemExit(f"copier start failed: {rep.error}")
    print(f"copieur #{rep.copier_id} en cours d'exécution")

    # 3 · Gère-le
    await svc.pause(rep.copier_id, True)    # pause
    await svc.pause(rep.copier_id, False)   # reprise (il n'y a pas de resume() séparé — pause(id, False))
    # await svc.remove(rep.copier_id)       # démonter
    await svc.close()

asyncio.run(main())
```

### La même chose avec le builder fluide (`CopierSugar`)

```python
from pycopier import CopierSugar

rep = await (
    CopierSugar.create()
    .with_credentials(os.environ["MRPC_API_KEY"])
    .from_master(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                 password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo")
    .to_slave(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
              password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo")
    .with_lot_multiplier(1.0)   # ou .with_fixed_lot(0.10)
    .copy_sl().copy_tp()
    .start()
)
```

---

## Les opérations principales du copieur

Toutes les méthodes sont **async** et renvoient de simples objets de réponse :

| Appel | Renvoie | Notes |
| ---- | ------- | ----- |
| `await svc.start(request)` | `StartReply(ok, copier_id, error)` | démarre la copie maître → slave ; timeout ~180 s |
| `await svc.list()` | `ListReply(ok, copiers, error)` | chaque `CopierSummary` a `id`, `type`/`user`/`server` du maître/slave, `risk_type`, `risk_value`, `paused`, `pause_reason` |
| `await svc.pause(copier_id, paused)` | `SimpleReply` | `paused=True` met en pause, `paused=False` reprend |
| `await svc.remove(copier_id)` | `SimpleReply` | supprime le copieur |
| `async for log in svc.stream_trade_logs(copier_id)` | stream `TradeLog` | événements de copie en direct |
| `await svc.close()` | — | ferme le canal client |

### Dimensionnement par risque (`risk_type`)

| `risk_type` | Signification de `risk_value` |
| ----------- | ------------------ |
| `LotMultiplier` (par défaut) | multiplie le lot du maître par ce facteur |
| `FixedLot` | ouvre toujours ce nombre de lots sur le suiveur |
| `FixedBalanceMultiplier` | met à l'échelle selon le ratio de balance (définissez `fixed_master_balance` comme dénominateur) |

(Deux autres politiques de dimensionnement existent mais ne sont pas documentées ici.)

---

## Pièges

- **`start` / `list` / `pause` / `remove` transforment les erreurs gRPC en réponses `ok=False`** ; les erreurs de *configuration* (clé incorrecte/vide/TRIAL) lèvent des exceptions à la place — gérez les deux.
- **Détruire le client n'arrête pas un copieur côté serveur.** Appelez `remove()` pour réellement en démonter un ; `close()` ne ferme que votre canal local.
- **La facturation peut bloquer une reprise** — un `pause(id, False)` peut revenir avec `ok=False` et un `pause_reason`.
- Le wrapper expose les routes **principales** (`start` / `list` / `pause` / `remove` + stream de trade-log), pas toutes les routes REST du service.

---

### Voir aussi

- **[PyCopier sur GitHub](https://github.com/MetaRPC/PyCopier)** — sources, exemples (`examples/list.py`, `examples/sizing_preview.py`), et référence.
- [Premiers pas](./GETTING_STARTED.md) · [Votre premier projet](./Your_First_Project.md) — le côté PyMT5 (SDK Terminal).
- [MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client) — votre clé propriétaire et les protos bruts.

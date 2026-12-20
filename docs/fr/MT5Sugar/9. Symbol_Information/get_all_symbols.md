# Obtenir tous les symboles (`get_all_symbols`)

> **Méthode Sugar :** renvoie la liste complète de tous les symboles de trading disponibles.

**Informations sur l'API :**

* **Méthode :** `sugar.get_all_symbols()`
* **Renvoie :** une liste de noms de symboles (chaînes)
* **Couche :** HIGH (MT5Sugar)

---

## Signature de la méthode

```python
async def get_all_symbols(self) -> List[str]
```

---

## 🔽 Paramètres d'entrée

Aucun paramètre requis.

---

## Valeur de retour

| Type | Description |
|------|-------------|
| `List[str]` | Liste de tous les noms de symboles disponibles (par exemple ["EURUSD", "GBPUSD", ...]) |

---

## 🏛️ L'essentiel

**Ce qu'elle fait :**

- Récupère la liste complète de tous les symboles disponibles chez le broker
- Utilise une récupération par lots optimisée avec pagination
- Renvoie 100 symboles par page
- Plus efficace que des requêtes individuelles par symbole

**Comportements clés :**

- Gère automatiquement la pagination
- Renvoie TOUS les symboles (pas seulement les visibles)
- Récupère 100 symboles par requête
- Peut renvoyer des centaines de symboles
- Renvoie uniquement les noms de symboles (pas l'information complète)

---

## ⚡ Sous le capot

```
MT5Sugar.get_all_symbols()
    ↓ boucle avec pagination (100 par page)
    ↓ appelle
MT5Service.get_symbol_params_many(name_filter=None)
    ↓ appelle
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ terminal MT5
    ↓ extrait les noms de symboles depuis SymbolParams
```

**Chaîne d'appels :**

1. Sugar démarre la boucle de pagination (page=1, size=100)
2. Sugar appelle Service.get_symbol_params_many() sans filtre
3. Service transmet à Account.symbol_params_many()
4. Account envoie la requête gRPC au terminal
5. Sugar extrait le nom de chaque SymbolParams
6. Poursuit la pagination jusqu'à ce que tous les symboles soient récupérés
7. Renvoie la liste complète des noms de symboles

**Fichiers associés :**

- Sugar : `src/pymt5/mt5_sugar.py:1642`
- Service : `src/pymt5/mt5_service.py:658`
- Account : `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## Quand l'utiliser

**Utilisez `get_all_symbols()` quand :**

- Vous construisez une interface de sélection de symboles
- Vous scannez tous les symboles à la recherche d'opportunités
- Vous validez des listes de symboles
- Vous découvrez les instruments disponibles
- Vous proposez une autocomplétion des symboles

**À ne pas utiliser quand :**

- Vous avez seulement besoin de symboles précis (codez-les en dur)
- Vous avez seulement besoin des paires forex (utilisez une approche filtrée)
- Vous avez besoin de l'information complète du symbole (utilisez `get_symbol_info()`)
- Vous vérifiez l'existence d'un seul symbole (utilisez `is_symbol_available()`)

---

## 🔗 Exemples

### Exemple 1 : lister tous les symboles disponibles

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def list_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Obtenir tous les symboles
    symbols = await sugar.get_all_symbols()

    print(f"Total des symboles disponibles : {len(symbols)}")
    print(f"10 premiers symboles : {symbols[:10]}")

# Sortie :
# Total des symboles disponibles : 358
# 10 premiers symboles : ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', 'CADCHF', 'CADJPY', 'CHFJPY', 'EURAUD', 'EURCAD']
```

### Exemple 2 : trouver uniquement les paires forex

```python
async def find_forex_pairs():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Obtenir tous les symboles
    all_symbols = await sugar.get_all_symbols()

    # Codes de devises forex courants
    currencies = ['EUR', 'USD', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'NZD']

    # Filtrer les paires forex (les deux devises figurent dans la liste courante)
    forex_pairs = [
        s for s in all_symbols
        if len(s) == 6 and s[:3] in currencies and s[3:] in currencies
    ]

    print(f"Paires forex : {len(forex_pairs)}")
    print(forex_pairs)

# Sortie :
# Paires forex : 28
# ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', ...]
```

### Exemple 3 : rechercher des symboles précis

```python
async def search_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Obtenir tous les symboles
    all_symbols = await sugar.get_all_symbols()

    # Trouver les symboles de l'or
    gold_symbols = [s for s in all_symbols if 'XAU' in s or 'GOLD' in s]
    print(f"Symboles de l'or : {gold_symbols}")

    # Trouver les paires EUR
    eur_pairs = [s for s in all_symbols if s.startswith('EUR')]
    print(f"Paires EUR ({len(eur_pairs)}) : {eur_pairs}")

    # Trouver les cryptos
    crypto = [s for s in all_symbols if 'BTC' in s or 'ETH' in s]
    print(f"Crypto : {crypto}")
```

---

## Pièges courants

**Piège 1 : attendre des résultats triés**
```python
# Les symboles peuvent ne pas être dans l'ordre alphabétique
symbols = await sugar.get_all_symbols()
# L'ordre dépend de la réponse du broker
```

**Solution :** triez manuellement si nécessaire
```python
symbols = await sugar.get_all_symbols()
symbols_sorted = sorted(symbols)
```

**Piège 2 : ne pas mettre les résultats en cache**
```python
# Récupérer tous les symboles à répétition est lent
for i in range(10):
    symbols = await sugar.get_all_symbols()  # Lent !
    # Faire quelque chose avec symbols
```

**Solution :** mettez la liste en cache
```python
# Récupérer une seule fois
symbols_cache = await sugar.get_all_symbols()

# Utiliser la liste en cache
for i in range(10):
    # Utiliser symbols_cache
    pass
```

**Piège 3 : supposer que tous les symboles sont tradables**
```python
# Tous les symboles ne sont pas forcément tradables actuellement
symbols = await sugar.get_all_symbols()

# Certains peuvent être désactivés ou restreints
for symbol in symbols:
    await sugar.buy_market(symbol, volume=0.01)  # Peut échouer !
```

**Solution :** vérifiez d'abord que le symbole est tradable
```python
symbols = await sugar.get_all_symbols()

for symbol in symbols:
    # Vérifier la disponibilité
    is_available = await sugar.is_symbol_available(symbol)

    if is_available:
        # Il est maintenant sûr de trader
        pass
```

---

## Astuces

**Astuce 1 : mettre les symboles en cache avec un TTL**
```python
from datetime import datetime, timedelta

class SymbolCache:
    def __init__(self, ttl_minutes=60):
        self.symbols = None
        self.last_fetch = None
        self.ttl = timedelta(minutes=ttl_minutes)

    async def get_symbols(self, sugar):
        """Obtenir les symboles avec un cache d'1 heure."""
        now = datetime.now()

        if self.symbols is None or (now - self.last_fetch) > self.ttl:
            self.symbols = await sugar.get_all_symbols()
            self.last_fetch = now

        return self.symbols

# Utilisation
cache = SymbolCache(ttl_minutes=60)
symbols = await cache.get_symbols(sugar)
```

**Astuce 2 : regrouper les symboles par type**
```python
from collections import defaultdict

async def group_symbols_by_type():
    """Regrouper les symboles en catégories."""
    symbols = await sugar.get_all_symbols()

    groups = defaultdict(list)

    for symbol in symbols:
        if 'XAU' in symbol or 'GOLD' in symbol:
            groups['Metals'].append(symbol)
        elif 'BTC' in symbol or 'ETH' in symbol:
            groups['Crypto'].append(symbol)
        elif len(symbol) == 6:  # Probablement du forex
            groups['Forex'].append(symbol)
        else:
            groups['Other'].append(symbol)

    for category, syms in groups.items():
        print(f"{category} : {len(syms)} symboles")
```

**Astuce 3 : créer une autocomplétion de symboles**
```python
async def autocomplete_symbol(prefix: str):
    """Autocompléter les noms de symboles."""
    all_symbols = await sugar.get_all_symbols()

    # Trouver les correspondances
    matches = [s for s in all_symbols if s.startswith(prefix.upper())]

    return matches[:10]  # Renvoyer les 10 meilleures correspondances

# Utilisation
matches = await autocomplete_symbol("EUR")
print(matches)  # ['EURAUD', 'EURCAD', 'EURCHF', ...]
```

---

## 📚 Voir aussi

- [get_symbol_info](get_symbol_info.md) - Obtenir les paramètres complets du symbole
- [is_symbol_available](is_symbol_available.md) - Vérifier si un symbole existe
- [get_symbol_digits](get_symbol_digits.md) - Obtenir le nombre de décimales d'un symbole

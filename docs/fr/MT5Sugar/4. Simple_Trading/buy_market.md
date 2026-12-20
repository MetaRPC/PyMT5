# Ouvrir une position BUY au marché (`buy_market`)

> **Méthode Sugar :** ouvre une position BUY au prix de marché actuel en un seul appel.

**Informations sur l'API :**

* **Méthode :** `sugar.buy_market(symbol, volume, comment, magic)`
* **Retourne :** le numéro de ticket de la position (`int`)
* **Couche :** HIGH (MT5Sugar)

---

## Signature de la méthode

```python
async def buy_market(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 Paramètres d'entrée

| Paramètre | Type | Requis | Par défaut | Description |
|-----------|------|--------|------------|-------------|
| `symbol` | `Optional[str]` | Non | `None` | Symbole de trading (utilise le défaut si non spécifié) |
| `volume` | `float` | Non | `0.01` | Volume de la position en lots |
| `comment` | `str` | Non | `""` | Commentaire de l'ordre (visible dans le terminal) |
| `magic` | `int` | Non | `0` | Magic number pour l'identification de l'ordre |

---

## Valeur de retour

| Type | Description |
|------|-------------|
| `int` | Numéro de ticket de la position (identifiant unique) |

**Lève :**

- `ValueError` si le symbole n'est pas spécifié et qu'aucun défaut n'est défini
- `RuntimeError` si l'exécution de l'ordre échoue (returned_code != 10009)

---

## 🏛️ Essentiels

**Ce qu'elle fait :**

- Récupère le prix ASK actuel depuis le terminal
- Crée une requête d'ordre BUY au marché
- Exécute l'ordre avec une tolérance de slippage de 10 points
- Retourne le numéro de ticket en cas de succès

**Comportements clés :**

- BUY = profit lorsque le prix MONTE
- Utilise le prix ASK (prix plus élevé)
- Slippage par défaut : 10 points
- Lève une exception si l'ordre échoue
- La position s'ouvre immédiatement au marché

---

## ⚡ Sous le capot

```
MT5Sugar.buy_market()
    ↓ récupère le prix
MT5Service.get_symbol_tick()
    ↓ construit OrderSendRequest
MT5Service.place_order()
    ↓ appelle
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Chaîne d'appels :**

1. Sugar récupère le tick actuel via la couche Service
2. Sugar construit OrderSendRequest avec TMT5_ORDER_TYPE_BUY
3. Sugar appelle Service.place_order() avec la requête
4. Le service transmet à Account.order_send()
5. Le compte envoie la requête gRPC au terminal
6. Sugar valide returned_code == 10009 (TRADE_RETCODE_DONE)
7. Retourne le numéro de ticket depuis result.order

**Fichiers associés :**

- Sugar: `src/pymt5/mt5_sugar.py:568`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Quand l'utiliser

**Utilisez `buy_market()` lorsque :**

- Vous vous attendez à ce que le prix MONTE
- Vous avez besoin d'une exécution immédiate de la position
- Vous n'avez pas besoin de Stop Loss ni de Take Profit (entrée simple)
- Vous construisez des stratégies de trading de base

**Ne l'utilisez pas lorsque :**

- Vous avez besoin de SL/TP à l'entrée (utilisez `buy_market_with_sltp()`)
- Vous voulez entrer à un prix précis (utilisez `buy_limit()` ou `buy_stop()`)
- Le marché est fermé ou illiquide
- Le prix bouge trop vite (envisagez des ordres en attente)

---

## 🔗 Exemples

### Exemple 1 : Position BUY de base

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Ouvrir une position BUY avec le volume par défaut (0.01 lot)
    ticket = await sugar.buy_market()
    print(f"Position ouverte : #{ticket}")

# Sortie :
# Position ouverte : #123456789
```

### Exemple 2 : BUY avec des paramètres personnalisés

```python
async def buy_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Ouvrir une position BUY de 0.1 lot sur GBPUSD
    ticket = await sugar.buy_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bull trend entry",
        magic=12345
    )

    print(f"GBPUSD BUY : ticket #{ticket}")
```

### Exemple 3 : Gestion des erreurs

```python
async def safe_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Succès ! Ticket : {ticket}")

        # Obtenir le balance actuel après le trade
        balance = await sugar.get_balance()
        print(f"Nouveau balance : ${balance}")

    except RuntimeError as e:
        print(f"Échec de l'ordre : {e}")
        # Gérer l'échec (p. ex. marge insuffisante, marché fermé)
```

---

## Pièges courants

**Piège 1 : Aucun symbole spécifié**
```python
# ERREUR : aucun symbole par défaut défini
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
ticket = await sugar.buy_market()  # Lève une ValueError
```

**Solution :** définissez toujours un défaut ou passez le symbole explicitement
```python
# Option 1 : définir un défaut
sugar = MT5Sugar(..., default_symbol="EURUSD")
ticket = await sugar.buy_market()

# Option 2 : le passer explicitement
ticket = await sugar.buy_market(symbol="EURUSD")
```

**Piège 2 : Marge insuffisante**
```python
# ERREUR : tenter d'ouvrir une position plus grande que la marge du compte ne le permet
try:
    ticket = await sugar.buy_market(volume=10.0)  # Trop grand
except RuntimeError as e:
    print(e)  # "Order failed: code=10019, comment=Insufficient margin"
```

**Solution :** vérifiez la marge libre avant de trader
```python
free_margin = await sugar.get_free_margin()
# Calculer un volume sûr en fonction de la marge libre
safe_volume = min(requested_volume, free_margin / margin_per_lot)
```

**Piège 3 : Marché fermé**
```python
# ERREUR : tenter de trader pendant le week-end ou les jours fériés
try:
    ticket = await sugar.buy_market()  # Marché fermé
except RuntimeError as e:
    print(e)  # "Order failed: code=10018, comment=Market is closed"
```

**Solution :** vérifiez les heures du marché ou gérez proprement
```python
try:
    ticket = await sugar.buy_market()
except RuntimeError as e:
    if "Market is closed" in str(e):
        print("Marché fermé, nouvel essai plus tard")
    else:
        raise
```

---

## Astuces de pro

**Astuce 1 : Enregistrez le ticket pour les opérations ultérieures**
```python
# Ouvrir la position et enregistrer le ticket
ticket = await sugar.buy_market(volume=0.1)

# Plus tard : fermer cette position précise
await sugar.close_position(ticket)
```

**Astuce 2 : Utilisez les magic numbers pour regrouper les trades**
```python
# Les trades de la stratégie 1 utilisent magic 1000
ticket1 = await sugar.buy_market(magic=1000)

# Les trades de la stratégie 2 utilisent magic 2000
ticket2 = await sugar.buy_market(magic=2000)

# Fermer uniquement les trades de la stratégie 1 en filtrant le magic number
```

**Astuce 3 : Vérifiez le prix avant d'ouvrir**
```python
# Valider que le prix d'entrée est raisonnable
bid = await sugar.get_bid()
ask = await sugar.get_ask()
spread = ask - bid

# Ne trader que si le spread est raisonnable
if spread < 0.0005:  # 5 pips pour EURUSD
    ticket = await sugar.buy_market()
else:
    print(f"Spread trop large : {spread}")
```

---

## 📚 Voir aussi

- [sell_market](sell_market.md) - Ouvrir une position SELL au marché
- [buy_limit](buy_limit.md) - Placer un ordre en attente BUY LIMIT
- [buy_stop](buy_stop.md) - Placer un ordre en attente BUY STOP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Ouvrir un BUY avec SL/TP
- [close_position](../6.%20Position_Management/close_position.md) - Fermer une position par ticket

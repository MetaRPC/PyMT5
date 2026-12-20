# Placer un ordre BUY LIMIT (`buy_limit`)

> **Méthode Sugar :** place un ordre en attente BUY LIMIT pour acheter sous le prix actuel.

**Informations sur l'API :**

* **Méthode :** `sugar.buy_limit(symbol, volume, price, comment, magic)`
* **Retourne :** le numéro de ticket de l'ordre (`int`)
* **Couche :** HIGH (MT5Sugar)

---

## Signature de la méthode

```python
async def buy_limit(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 Paramètres d'entrée

| Paramètre | Type | Requis | Par défaut | Description |
|-----------|------|--------|------------|-------------|
| `symbol` | `Optional[str]` | Non | `None` | Symbole de trading (utilise le défaut si non spécifié) |
| `volume` | `float` | Non | `0.01` | Volume de l'ordre en lots |
| `price` | `float` | Oui | `0.0` | Prix limite (doit être EN DESSOUS du ASK actuel) |
| `comment` | `str` | Non | `""` | Commentaire de l'ordre (visible dans le terminal) |
| `magic` | `int` | Non | `0` | Magic number pour l'identification de l'ordre |

---

## Valeur de retour

| Type | Description |
|------|-------------|
| `int` | Numéro de ticket de l'ordre (identifiant unique) |

**Lève :**

- `ValueError` si le symbole n'est pas spécifié et qu'aucun défaut n'est défini
- `RuntimeError` si le placement de l'ordre échoue (returned_code != 10009)

---

## 🏛️ Essentiels

**Ce qu'elle fait :**

- Crée un ordre en attente BUY LIMIT
- L'ordre se déclenche lorsque le prix ASK tombe au niveau spécifié
- Se convertit automatiquement en position BUY une fois déclenché
- L'ordre reste en attente jusqu'à son déclenchement ou son annulation

**Comportements clés :**

- Le prix du BUY LIMIT doit être EN DESSOUS du ASK actuel
- L'ordre s'exécute uniquement au prix spécifié ou mieux
- Utilisé pour acheter à un prix plus bas (buy the dip)
- N'utilise pas de slippage (l'ordre limit se remplit au prix exact)

---

## ⚡ Sous le capot

```
MT5Sugar.buy_limit()
    ↓ construit OrderSendRequest
MT5Service.place_order()
    ↓ appelle
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Chaîne d'appels :**

1. Sugar construit OrderSendRequest avec TMT5_ORDER_TYPE_BUY_LIMIT
2. Sugar appelle Service.place_order() avec la requête
3. Le service transmet à Account.order_send()
4. Le compte envoie la requête gRPC au terminal
5. Sugar valide returned_code == 10009 (TRADE_RETCODE_DONE)
6. Retourne le ticket de l'ordre depuis result.order
7. L'ordre reste en attente dans le terminal jusqu'à ce que le prix soit atteint

**Fichiers associés :**

- Sugar: `src/pymt5/mt5_sugar.py:658`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Quand l'utiliser

**Utilisez `buy_limit()` lorsque :**

- Vous voulez acheter à un prix plus bas (attendre un repli)
- Vous planifiez l'entrée avant que le prix n'atteigne un niveau
- Vous évitez de payer le spread d'une exécution immédiate
- Vous mettez en œuvre une stratégie buy the dip

**Ne l'utilisez pas lorsque :**

- Vous avez besoin d'une position immédiate (utilisez `buy_market()`)
- Vous voulez acheter au-dessus du prix actuel (utilisez `buy_stop()`)
- Le prix pourrait ne jamais atteindre le niveau limite (envisagez un ordre au marché)

---

## 🔗 Exemples

### Exemple 1 : Ordre Buy Limit de base

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_the_dip():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ASK actuel : 1.0850
    # Placer un BUY LIMIT à 1.0840 (sous le prix actuel)
    ticket = await sugar.buy_limit(
        price=1.0840,
        volume=0.1,
        comment="Buy dip at 1.0840"
    )

    print(f"Ordre BUY LIMIT placé : #{ticket}")

# Sortie :
# Ordre BUY LIMIT placé : #123456791
```

### Exemple 2 : Plusieurs ordres limit (grid trading)

```python
async def buy_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Prix actuel : 1.0850
    # Placer des ordres BUY LIMIT à plusieurs niveaux
    levels = [1.0840, 1.0830, 1.0820, 1.0810]

    tickets = []
    for price in levels:
        ticket = await sugar.buy_limit(
            price=price,
            volume=0.01,
            comment=f"Grid buy at {price}"
        )
        tickets.append(ticket)
        print(f"Ordre #{ticket} à {price}")

    print(f"Total d'ordres placés : {len(tickets)}")
```

### Exemple 3 : Ordre limit conditionnel

```python
async def smart_limit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Obtenir le prix actuel
    ask = await sugar.get_ask()

    # Placer un limit 20 pips sous le prix actuel
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    limit_price = ask - (20 * point * 10)  # 20 pips en dessous

    # Garantir que le prix est raisonnable
    if limit_price > 0:
        ticket = await sugar.buy_limit(
            price=limit_price,
            volume=0.1,
            comment=f"Limit 20 pips below"
        )
        print(f"BUY LIMIT fixé à {limit_price}")
    else:
        print("Prix limite calculé invalide")
```

---

## Pièges courants

**Piège 1 : Prix au-dessus du ASK actuel**
```python
# ERREUR : le BUY LIMIT doit être EN DESSOUS du prix actuel
# ASK actuel : 1.0850
try:
    ticket = await sugar.buy_limit(price=1.0860)  # Au-dessus du prix actuel
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY LIMIT"
```

**Solution :** garantissez que le prix limite est sous le ASK actuel
```python
ask = await sugar.get_ask()  # 1.0850
limit_price = ask - 0.0010   # 1.0840 (sous le prix actuel)
ticket = await sugar.buy_limit(price=limit_price)
```

**Piège 2 : Mauvais format de prix**
```python
# ERREUR : utiliser des pips au lieu d'un prix
ticket = await sugar.buy_limit(price=20)  # FAUX : 20 n'est pas un prix
```

**Solution :** utilisez un prix réel, pas des pips
```python
# Obtenir d'abord le prix actuel
ask = await sugar.get_ask()  # 1.0850

# Calculer le prix cible
target = ask - 0.0020  # 20 pips en dessous pour EURUSD

ticket = await sugar.buy_limit(price=target)  # 1.0830
```

---

## Astuces de pro

**Astuce 1 : Utilisez les décimales du symbole pour la précision du prix**
```python
# Garantir que le prix a le bon nombre de décimales
symbol_info = await sugar.get_symbol_info()
digits = symbol_info.digits

# Arrondir le prix limite aux décimales du symbole
ask = await sugar.get_ask()
limit_price = round(ask - 0.0020, digits)

ticket = await sugar.buy_limit(price=limit_price)
```

**Astuce 2 : Surveillez les ordres en attente**
```python
# Placer un ordre limit
ticket = await sugar.buy_limit(price=1.0840)

# Vérifier si l'ordre est toujours en attente ou rempli
orders = await sugar._service.get_opened_orders()

for order in orders.order_infos:
    if order.ticket == ticket:
        print(f"Ordre {ticket} toujours en attente")
        break
else:
    print(f"Ordre {ticket} rempli (devenu position)")
```

**Astuce 3 : Combiner avec un Stop Loss**
```python
# Placer un ordre limit, puis modifier avec SL une fois rempli
ticket = await sugar.buy_limit(price=1.0840, volume=0.1)

# Attendre que l'ordre soit rempli (devient une position)
# Puis ajouter le stop loss
try:
    await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0820  # SL de 20 pips
    )
except ValueError:
    print("Ordre pas encore rempli")
```

---

## 📚 Voir aussi

- [sell_limit](sell_limit.md) - Placer un ordre en attente SELL LIMIT
- [buy_stop](buy_stop.md) - Placer un ordre en attente BUY STOP
- [buy_market](buy_market.md) - Ouvrir une position BUY immédiatement
- [buy_limit_with_sltp](../5.%20Trading_With_SLTP/buy_limit_with_sltp.md) - BUY LIMIT avec SL/TP

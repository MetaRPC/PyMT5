# Placer un ordre SELL STOP (`sell_stop`)

> **Méthode Sugar :** place un ordre en attente SELL STOP pour vendre sous le prix actuel (entrée sur cassure baissière).

**Informations sur l'API :**

* **Méthode :** `sugar.sell_stop(symbol, volume, price, comment, magic)`
* **Retourne :** le numéro de ticket de l'ordre (`int`)
* **Couche :** HIGH (MT5Sugar)

---

## Signature de la méthode

```python
async def sell_stop(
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
| `price` | `float` | Oui | `0.0` | Prix stop (doit être EN DESSOUS du BID actuel) |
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

- Crée un ordre en attente SELL STOP
- L'ordre se déclenche lorsque le prix BID tombe au niveau spécifié
- Se convertit automatiquement en position SELL une fois déclenché
- L'ordre reste en attente jusqu'à son déclenchement ou son annulation

**Comportements clés :**

- Le prix du SELL STOP doit être EN DESSOUS du BID actuel
- Utilisé pour le trading de cassure baissière (vendre quand le prix casse le support)
- S'exécute au marché une fois le prix stop atteint (pas au prix exact)
- Utile pour le suivi de tendance et les stratégies de cassure de support

---

## ⚡ Sous le capot

```
MT5Sugar.sell_stop()
    ↓ construit OrderSendRequest
MT5Service.place_order()
    ↓ appelle
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Chaîne d'appels :**

1. Sugar construit OrderSendRequest avec TMT5_ORDER_TYPE_SELL_STOP
2. Sugar appelle Service.place_order() avec la requête
3. Le service transmet à Account.order_send()
4. Le compte envoie la requête gRPC au terminal
5. Sugar valide returned_code == 10009 (TRADE_RETCODE_DONE)
6. Retourne le ticket de l'ordre depuis result.order
7. L'ordre reste en attente jusqu'à ce que le prix atteigne le niveau stop

**Fichiers associés :**

- Sugar: `src/pymt5/mt5_sugar.py:778`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Quand l'utiliser

**Utilisez `sell_stop()` lorsque :**

- Vous tradez des cassures sous le support
- Vous suivez une tendance baissière (vendre le momentum)
- Vous voulez entrer seulement si le prix confirme la direction
- Vous mettez en œuvre des stratégies de cassure baissière

**Ne l'utilisez pas lorsque :**

- Vous avez besoin d'une position immédiate (utilisez `sell_market()`)
- Vous voulez vendre à un prix plus élevé (utilisez `sell_limit()`)
- Le prix pourrait se retourner avant d'atteindre le stop
- Dans un marché en range (fausses cassures baissières)

---

## 🔗 Exemples

### Exemple 1 : Entrée de base sur cassure baissière

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakdown_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # BID actuel : 1.0850
    # Support à 1.0830
    # Placer un SELL STOP sous le support
    ticket = await sugar.sell_stop(
        price=1.0825,
        volume=0.1,
        comment="Breakdown sell at 1.0825"
    )

    print(f"Ordre SELL STOP placé : #{ticket}")

# Sortie :
# Ordre SELL STOP placé : #123456794
```

### Exemple 2 : Plusieurs niveaux de support

```python
async def tiered_breakdown():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Prix actuel : 1.0850
    # Niveaux de support clés
    supports = [1.0830, 1.0800, 1.0770]

    tickets = []
    for support in supports:
        # Placer un SELL STOP légèrement sous chaque support
        stop_price = support - 0.0005  # 5 pips en dessous

        ticket = await sugar.sell_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakdown {support}"
        )
        tickets.append(ticket)
        print(f"SELL STOP à {stop_price} : #{ticket}")

    print(f"Total d'ordres de cassure baissière : {len(tickets)}")
```

### Exemple 3 : Suivi de tendance avec SELL STOP

```python
async def downtrend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Obtenir le bas actuel
    bid = await sugar.get_bid()

    # Placer un SELL STOP 20 pips sous le prix actuel
    # (entre seulement si la tendance baissière continue)
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = bid - (20 * point * 10)  # 20 pips en dessous

    ticket = await sugar.sell_stop(
        price=stop_price,
        volume=0.1,
        comment="Downtrend confirmation"
    )

    print(f"SELL STOP à {stop_price} (confirme la tendance baissière)")
    print(f"Ordre : #{ticket}")
```

---

## Pièges courants

**Piège 1 : Prix au-dessus du BID actuel**
```python
# ERREUR : le SELL STOP doit être EN DESSOUS du prix actuel
# BID actuel : 1.0850
try:
    ticket = await sugar.sell_stop(price=1.0860)  # Au-dessus du prix actuel
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL STOP"
```

**Solution :** garantissez que le prix stop est sous le BID actuel
```python
bid = await sugar.get_bid()  # 1.0850
stop_price = bid - 0.0020    # 1.0830 (sous le prix actuel)
ticket = await sugar.sell_stop(price=stop_price)
```

**Piège 2 : Confondre SELL STOP et SELL LIMIT**
```python
# SELL LIMIT : vendre AU-DESSUS du prix actuel (meilleur prix)
# SELL STOP : vendre EN DESSOUS du prix actuel (cassure baissière)

# Prix actuel : 1.0850

# LIMIT : vendre si le prix monte à 1.0870
sell_limit = await sugar.sell_limit(price=1.0870)

# STOP : vendre si le prix tombe à 1.0830
sell_stop = await sugar.sell_stop(price=1.0830)
```

**Piège 3 : Fausses cassures baissières**
```python
# Le prix touche le niveau stop puis se retourne
# L'ordre est déclenché à 1.0830, puis le prix monte à 1.0850
# Résultat : perte immédiate

# Ordre stop placé à 1.0830
ticket = await sugar.sell_stop(price=1.0830)
# Le prix chute brusquement à 1.0829 (déclenche l'ordre)
# Le prix remonte à 1.0850 (perte)
```

**Solution :** placez le stop au-delà d'un niveau significatif avec une marge
```python
# Ajouter une marge au-delà du support
support = 1.0830
buffer = 0.0005  # Marge de 5 pips

stop_price = support - buffer  # 1.0825
ticket = await sugar.sell_stop(price=stop_price)
```

---

## Astuces de pro

**Astuce 1 : Utiliser avec le plus bas journalier**
```python
# Stratégie de cassure baissière : vendre sous le plus bas d'hier
yesterday_low = 1.0835

# Placer un SELL STOP 5 pips en dessous
stop_price = yesterday_low - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    volume=0.1,
    comment="Below yesterday low"
)
```

**Astuce 2 : Combiner avec plusieurs unités de temps**
```python
# Placer un SELL STOP sous le support sur plusieurs unités de temps
h4_support = 1.0830
h1_support = 1.0840
m15_support = 1.0845

# Utiliser le support le plus fort (le plus bas)
main_support = min(h4_support, h1_support, m15_support)

# Placer sous le support le plus fort
stop_price = main_support - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    comment="Multi-timeframe breakdown"
)
```

---

## 📚 Voir aussi

- [buy_stop](buy_stop.md) - Placer un ordre en attente BUY STOP
- [sell_limit](sell_limit.md) - Placer un ordre en attente SELL LIMIT
- [sell_market](sell_market.md) - Ouvrir une position SELL immédiatement


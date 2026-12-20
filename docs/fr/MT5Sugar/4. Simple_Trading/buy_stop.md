# Placer un ordre BUY STOP (`buy_stop`)

> **Méthode Sugar :** place un ordre en attente BUY STOP pour acheter au-dessus du prix actuel (entrée sur cassure).

**Informations sur l'API :**

* **Méthode :** `sugar.buy_stop(symbol, volume, price, comment, magic)`
* **Retourne :** le numéro de ticket de l'ordre (`int`)
* **Couche :** HIGH (MT5Sugar)

---

## Signature de la méthode

```python
async def buy_stop(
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
| `price` | `float` | Oui | `0.0` | Prix stop (doit être AU-DESSUS du ASK actuel) |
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

- Crée un ordre en attente BUY STOP
- L'ordre se déclenche lorsque le prix ASK monte au niveau spécifié
- Se convertit automatiquement en position BUY une fois déclenché
- L'ordre reste en attente jusqu'à son déclenchement ou son annulation

**Comportements clés :**

- Le prix du BUY STOP doit être AU-DESSUS du ASK actuel
- Utilisé pour le trading de cassure (acheter quand le prix casse la résistance)
- S'exécute au marché une fois le prix stop atteint (pas au prix exact)
- Utile pour les stratégies de suivi de tendance

---

## ⚡ Sous le capot

```
MT5Sugar.buy_stop()
    ↓ construit OrderSendRequest
MT5Service.place_order()
    ↓ appelle
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Chaîne d'appels :**

1. Sugar construit OrderSendRequest avec TMT5_ORDER_TYPE_BUY_STOP
2. Sugar appelle Service.place_order() avec la requête
3. Le service transmet à Account.order_send()
4. Le compte envoie la requête gRPC au terminal
5. Sugar valide returned_code == 10009 (TRADE_RETCODE_DONE)
6. Retourne le ticket de l'ordre depuis result.order
7. L'ordre reste en attente jusqu'à ce que le prix atteigne le niveau stop

**Fichiers associés :**

- Sugar: `src/pymt5/mt5_sugar.py:738`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Quand l'utiliser

**Utilisez `buy_stop()` lorsque :**

- Vous tradez des cassures au-dessus de la résistance
- Vous suivez une tendance haussière (acheter le momentum)
- Vous voulez entrer seulement si le prix confirme la direction
- Vous mettez en œuvre des stratégies de cassure

**Ne l'utilisez pas lorsque :**

- Vous avez besoin d'une position immédiate (utilisez `buy_market()`)
- Vous voulez acheter à un prix plus bas (utilisez `buy_limit()`)
- Le prix pourrait se retourner avant d'atteindre le stop
- Dans un marché en range (fausses cassures)

---

## 🔗 Exemples

### Exemple 1 : Entrée de base sur cassure

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakout_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ASK actuel : 1.0850
    # Résistance à 1.0870
    # Placer un BUY STOP au-dessus de la résistance
    ticket = await sugar.buy_stop(
        price=1.0875,
        volume=0.1,
        comment="Breakout buy at 1.0875"
    )

    print(f"Ordre BUY STOP placé : #{ticket}")

# Sortie :
# Ordre BUY STOP placé : #123456793
```

### Exemple 2 : Plusieurs niveaux de cassure

```python
async def tiered_breakout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Prix actuel : 1.0850
    # Niveaux de résistance clés
    resistances = [1.0870, 1.0900, 1.0930]

    tickets = []
    for resistance in resistances:
        # Placer un BUY STOP légèrement au-dessus de chaque résistance
        stop_price = resistance + 0.0005  # 5 pips au-dessus

        ticket = await sugar.buy_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakout {resistance}"
        )
        tickets.append(ticket)
        print(f"BUY STOP à {stop_price} : #{ticket}")

    print(f"Total d'ordres de cassure : {len(tickets)}")
```

### Exemple 3 : Suivi de tendance avec BUY STOP

```python
async def trend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Obtenir le haut actuel
    ask = await sugar.get_ask()

    # Placer un BUY STOP 20 pips au-dessus du prix actuel
    # (entre seulement si la tendance haussière continue)
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = ask + (20 * point * 10)  # 20 pips au-dessus

    ticket = await sugar.buy_stop(
        price=stop_price,
        volume=0.1,
        comment="Trend confirmation"
    )

    print(f"BUY STOP à {stop_price} (confirme la tendance haussière)")
    print(f"Ordre : #{ticket}")
```

---

## Pièges courants

**Piège 1 : Prix en dessous du ASK actuel**
```python
# ERREUR : le BUY STOP doit être AU-DESSUS du prix actuel
# ASK actuel : 1.0850
try:
    ticket = await sugar.buy_stop(price=1.0840)  # Sous le prix actuel
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY STOP"
```

**Solution :** garantissez que le prix stop est au-dessus du ASK actuel
```python
ask = await sugar.get_ask()  # 1.0850
stop_price = ask + 0.0020    # 1.0870 (au-dessus du prix actuel)
ticket = await sugar.buy_stop(price=stop_price)
```

**Piège 2 : Confondre BUY STOP et BUY LIMIT**
```python
# BUY LIMIT : acheter EN DESSOUS du prix actuel (meilleur prix)
# BUY STOP : acheter AU-DESSUS du prix actuel (cassure)

# Prix actuel : 1.0850

# LIMIT : acheter si le prix tombe à 1.0840
buy_limit = await sugar.buy_limit(price=1.0840)

# STOP : acheter si le prix monte à 1.0870
buy_stop = await sugar.buy_stop(price=1.0870)
```

**Piège 3 : Fausses cassures**
```python
# Le prix touche le niveau stop puis se retourne
# L'ordre est déclenché à 1.0870, puis le prix tombe à 1.0850
# Résultat : perte immédiate

# Ordre stop placé à 1.0870
ticket = await sugar.buy_stop(price=1.0870)
# Le prix monte brusquement à 1.0871 (déclenche l'ordre)
# Le prix retombe à 1.0850 (perte)
```

**Solution :** placez le stop au-delà d'un niveau significatif avec une marge
```python
# Ajouter une marge au-delà de la résistance
resistance = 1.0870
buffer = 0.0005  # Marge de 5 pips

stop_price = resistance + buffer  # 1.0875
ticket = await sugar.buy_stop(price=stop_price)
```

---

## Astuces de pro

**Astuce 1 : Combiner avec un Stop Loss**
```python
# Placer un BUY STOP avec un plan de SL immédiat
stop_price = 1.0870
stop_loss = 1.0850  # 20 pips sous l'entrée

# Placer l'ordre
ticket = await sugar.buy_stop(price=stop_price)

# Une fois l'ordre rempli (devient une position), ajouter le SL
# Surveiller et modifier une fois la position ouverte
```

**Astuce 2 : Utiliser avec le plus haut journalier**
```python
# Stratégie de cassure : acheter au-dessus du plus haut d'hier
yesterday_high = 1.0865

# Placer un BUY STOP 5 pips au-dessus
stop_price = yesterday_high + 0.0005

ticket = await sugar.buy_stop(
    price=stop_price,
    volume=0.1,
    comment="Above yesterday high"
)
```

---

## 📚 Voir aussi

- [sell_stop](sell_stop.md) - Placer un ordre en attente SELL STOP
- [buy_limit](buy_limit.md) - Placer un ordre en attente BUY LIMIT
- [buy_market](buy_market.md) - Ouvrir une position BUY immédiatement

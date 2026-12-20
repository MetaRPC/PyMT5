# Placer un BUY LIMIT avec SL/TP (`buy_limit_with_sltp`)

> **Méthode Sugar :** place un ordre en attente BUY LIMIT avec Stop Loss et Take Profit.

**Informations sur l'API :**

* **Méthode :** `sugar.buy_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Renvoie :** le numéro de ticket de l'ordre (`int`)
* **Couche :** HIGH (MT5Sugar)

---

## Signature de la méthode

```python
async def buy_limit_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
    sl: Optional[float] = None,
    tp: Optional[float] = None,
    sl_pips: Optional[float] = None,
    tp_pips: Optional[float] = None,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 Paramètres d'entrée

| Paramètre | Type | Obligatoire | Par défaut | Description |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Non | `None` | Symbole de trading (utilise la valeur par défaut si non spécifié) |
| `volume` | `float` | Non | `0.01` | Volume de l'ordre en lots |
| `price` | `float` | Oui | `0.0` | Prix limite (doit être INFÉRIEUR à l'ASK actuel) |
| `sl` | `Optional[float]` | Non | `None` | Prix du Stop Loss (prix absolu) |
| `tp` | `Optional[float]` | Non | `None` | Prix du Take Profit (prix absolu) |
| `sl_pips` | `Optional[float]` | Non | `None` | Stop Loss en pips depuis l'entrée (alternative à sl) |
| `tp_pips` | `Optional[float]` | Non | `None` | Take Profit en pips depuis l'entrée (alternative à tp) |
| `comment` | `str` | Non | `""` | Commentaire de l'ordre (visible dans le terminal) |
| `magic` | `int` | Non | `0` | Numéro magique pour l'identification de l'ordre |

---

## Valeur de retour

| Type | Description |
|------|-------------|
| `int` | Numéro de ticket de l'ordre (identifiant unique) |

**Lève :**

- `ValueError` si le symbole n'est pas spécifié et qu'aucune valeur par défaut n'est définie
- `RuntimeError` si le placement de l'ordre échoue (returned_code != 10009)

---

## 🏛️ L'essentiel

**Ce qu'elle fait :**

- Place un ordre BUY LIMIT en dessous du prix actuel
- Définit le SL/TP sur l'ordre en attente
- Lorsque l'ordre est exécuté, le SL/TP est automatiquement actif
- Prend en charge à la fois les prix absolus et les pips depuis l'entrée

**Comportements clés :**

- Le prix du BUY LIMIT doit être INFÉRIEUR à l'ASK actuel
- Le SL/TP est calculé à partir du prix d'entrée (pas du prix actuel)
- BUY : SL en dessous de l'entrée, TP au-dessus de l'entrée
- Le calcul des pips utilise le prix d'entrée comme référence
- L'ordre reste en attente jusqu'à ce que le prix soit atteint

---

## ⚡ Sous le capot

```
MT5Sugar.buy_limit_with_sltp()
    ↓ si des pips sont fournis, récupère
MT5Sugar.get_symbol_info()
    ↓ calcule le SL/TP à partir du prix d'entrée
    ↓ construit OrderSendRequest avec SL/TP
MT5Service.place_order()
    ↓ appelle
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ Terminal MT5
```

**Chaîne d'appels :**

1. Sugar valide le paramètre de prix d'entrée
2. Si sl_pips ou tp_pips est fourni, récupère les informations du symbole pour la valeur du point
3. Calcule le SL/TP à partir du prix d'entrée : SL = price - (pips × point × 10), TP = price + (pips × point × 10)
4. Construit OrderSendRequest avec TMT5_ORDER_TYPE_BUY_LIMIT et SL/TP
5. Envoie l'ordre via Service → Account → gRPC
6. Renvoie le ticket de l'ordre ; l'ordre reste en attente

**Fichiers associés :**

- Sugar : `src/pymt5/mt5_sugar.py:984`
- Service : `src/pymt5/mt5_service.py:929`
- Account : `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Quand l'utiliser

**Utilisez `buy_limit_with_sltp()` quand :**

- Vous voulez acheter à un prix plus bas avec une gestion du risque automatique
- Vous planifiez une entrée avec un SL/TP prédéfini
- Stratégie d'achat sur repli (buy the dip) avec protection
- Vous préparez des ordres avant que le marché ne bouge

**À éviter quand :**

- Vous avez besoin d'une entrée immédiate (utilisez `buy_market_with_sltp()`)
- Vous voulez modifier le SL/TP après l'exécution de l'ordre
- Le prix pourrait ne jamais atteindre le niveau limite

---

## 🔗 Exemples

### Exemple 1 : achat sur repli avec protection en pips

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_dip_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ASK actuel : 1.0850
    # Place un BUY LIMIT à 1.0840 avec SL/TP
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0840,
        volume=0.1,
        sl_pips=50,   # 50 pips en dessous de l'entrée 1.0840
        tp_pips=100,  # 100 pips au-dessus de l'entrée 1.0840
        comment="Buy dip protected"
    )

    print(f"Ordre BUY LIMIT : #{ticket} à 1.0840")
    print(f"Une fois exécuté : SL=1.0790, TP=1.0940")
```

### Exemple 2 : entrée sur un niveau de support

```python
async def buy_at_support():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Support à 1.0820
    support = 1.0820

    # Place un BUY LIMIT au support avec SL/TP absolus
    ticket = await sugar.buy_limit_with_sltp(
        price=support,
        volume=0.1,
        sl=support - 0.0030,  # SL 30 pips en dessous du support
        tp=support + 0.0100,  # TP 100 pips au-dessus
        comment="Support bounce"
    )

    print(f"Ordre au support {support} : #{ticket}")
```

### Exemple 3 : trading en grille avec protection

```python
async def protected_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ASK actuel : 1.0850
    # Place une grille d'ordres BUY LIMIT en dessous
    base_price = 1.0840
    grid_step = 0.0010  # 10 pips

    tickets = []
    for i in range(5):
        entry_price = base_price - (i * grid_step)

        ticket = await sugar.buy_limit_with_sltp(
            price=entry_price,
            volume=0.01,
            sl_pips=50,
            tp_pips=100,
            comment=f"Grid {i+1} at {entry_price}"
        )
        tickets.append(ticket)
        print(f"Ordre de grille #{ticket} à {entry_price}")

    print(f"Total des ordres de grille : {len(tickets)}")
```

---

## Pièges courants

**Piège 1 : utiliser le prix actuel pour le calcul du SL/TP**
```python
# FAUX : calculer le SL/TP à partir du prix actuel
ask = await sugar.get_ask()  # 1.0850
entry_price = 1.0840

# ERREUR : le SL/TP doit être relatif à l'entrée (1.0840), pas au prix actuel (1.0850)
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=ask - 0.0050,  # FAUX : basé sur le prix actuel
    tp=ask + 0.0100   # FAUX : basé sur le prix actuel
)
```

**Solution :** calculez le SL/TP à partir du prix d'entrée ou utilisez les pips
```python
entry_price = 1.0840

# Option 1 : utiliser les pips (calcul automatique depuis l'entrée)
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)

# Option 2 : calculer à partir du prix d'entrée
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=entry_price - 0.0050,  # Depuis l'entrée
    tp=entry_price + 0.0100   # Depuis l'entrée
)
```

**Piège 2 : prix d'entrée au-dessus de l'ASK actuel**
```python
# ERREUR : le BUY LIMIT doit être EN DESSOUS du prix actuel
ask = await sugar.get_ask()  # 1.0850

try:
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0860,  # Au-dessus de l'ASK actuel
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price"
```

**Solution :** assurez-vous que le prix limite est en dessous de l'ASK actuel
```python
ask = await sugar.get_ask()  # 1.0850
entry_price = ask - 0.0010   # 1.0840 (en dessous)

ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**Piège 3 : oublier le sens du SL/TP**
```python
# ERREUR : SL au-dessus de l'entrée, TP en dessous de l'entrée (à l'envers !)
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl=1.0850,  # FAUX : au-dessus de l'entrée
    tp=1.0830   # FAUX : en dessous de l'entrée
)
```

**Solution :** BUY = SL en dessous, TP au-dessus
```python
entry = 1.0840

ticket = await sugar.buy_limit_with_sltp(
    price=entry,
    sl=entry - 0.0050,  # En dessous de l'entrée
    tp=entry + 0.0100   # Au-dessus de l'entrée
)
```

---

## Conseils de pro

**Conseil 1 : utilisez les pips pour des ordres propres**
```python
# Les pips calculent automatiquement le bon SL/TP depuis l'entrée
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    volume=0.1,
    sl_pips=50,   # Sera 1.0790
    tp_pips=100,  # Sera 1.0940
    comment="Clean setup"
)
```

**Conseil 2 : placez les ordres en amont de niveaux connus**
```python
# Calendrier économique : support à 1.0820
# Placez l'ordre avant que le marché n'atteigne le niveau
ticket = await sugar.buy_limit_with_sltp(
    price=1.0820,
    volume=0.1,
    sl_pips=30,
    tp_pips=90,
    comment="Pre-placed at support"
)
# L'ordre attend que le prix descende à 1.0820
```

**Conseil 3 : vérifiez l'état de l'ordre plus tard**
```python
# Place l'ordre
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl_pips=50,
    tp_pips=100
)

# Plus tard : vérifiez s'il a été exécuté
positions = await sugar._service.get_opened_orders()

filled = False
for pos in positions.position_infos:
    if pos.ticket == ticket:
        filled = True
        print(f"Ordre #{ticket} exécuté et désormais une position")
        break

if not filled:
    print(f"Ordre #{ticket} toujours en attente")
```

---

## 📚 Voir aussi

- [sell_limit_with_sltp](sell_limit_with_sltp.md) - SELL LIMIT avec SL/TP
- [buy_market_with_sltp](buy_market_with_sltp.md) - BUY au marché avec SL/TP
- [buy_limit](../4.%20Simple_Trading/buy_limit.md) - BUY LIMIT sans SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Modifier le SL/TP après exécution

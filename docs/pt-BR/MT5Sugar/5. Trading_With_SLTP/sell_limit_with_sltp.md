# Colocar SELL LIMIT com SL/TP (`sell_limit_with_sltp`)

> **Método Sugar:** Coloca uma ordem pendente SELL LIMIT com Stop Loss e Take Profit.

**Informações da API:**

* **Método:** `sugar.sell_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Retorna:** Número do ticket da ordem (`int`)
* **Camada:** ALTA (MT5Sugar)

---

## Assinatura do método

```python
async def sell_limit_with_sltp(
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

## 🔽 Parâmetros de entrada

| Parâmetro | Tipo | Obrigatório | Padrão | Descrição |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Não | `None` | Símbolo de trading (usa o padrão se não especificado) |
| `volume` | `float` | Não | `0.01` | Volume da ordem em lots |
| `price` | `float` | Sim | `0.0` | Preço limite (deve estar ACIMA do BID atual) |
| `sl` | `Optional[float]` | Não | `None` | Preço do Stop Loss (preço absoluto) |
| `tp` | `Optional[float]` | Não | `None` | Preço do Take Profit (preço absoluto) |
| `sl_pips` | `Optional[float]` | Não | `None` | Stop Loss em pips a partir da entrada (alternativa ao sl) |
| `tp_pips` | `Optional[float]` | Não | `None` | Take Profit em pips a partir da entrada (alternativa ao tp) |
| `comment` | `str` | Não | `""` | Comentário da ordem (visível no terminal) |
| `magic` | `int` | Não | `0` | Magic number para identificação da ordem |

---

## Valor de retorno

| Tipo | Descrição |
|------|-------------|
| `int` | Número do ticket da ordem (identificador único) |

**Lança:**

- `ValueError` se o símbolo não for especificado e não houver padrão definido
- `RuntimeError` se a colocação da ordem falhar (returned_code != 10009)

---

## 🏛️ Essencial

**O que faz:**

- Coloca uma ordem SELL LIMIT acima do preço atual
- Define SL/TP na ordem pendente
- Quando a ordem é preenchida, SL/TP ficam automaticamente ativos
- Suporta tanto preços absolutos quanto pips a partir da entrada

**Comportamentos-chave:**

- O preço do SELL LIMIT deve estar ACIMA do BID atual
- SL/TP calculados a partir do preço de entrada (não do preço atual)
- SELL: SL acima da entrada, TP abaixo da entrada
- O cálculo de pips usa o preço de entrada como referência
- A ordem permanece pendente até o preço ser atingido

---

## ⚡ Nos bastidores

```
MT5Sugar.sell_limit_with_sltp()
    ↓ se pips forem fornecidos, busca
MT5Sugar.get_symbol_info()
    ↓ calcula SL/TP a partir do preço de entrada
    ↓ monta OrderSendRequest com SL/TP
MT5Service.place_order()
    ↓ chama
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ Terminal MT5
```

**Cadeia de chamadas:**

1. O Sugar valida o parâmetro do preço de entrada
2. Se sl_pips ou tp_pips forem fornecidos, busca as informações do símbolo para o valor do point
3. Calcula SL/TP a partir do preço de entrada: SL = price + (pips × point × 10), TP = price - (pips × point × 10)
4. Monta OrderSendRequest com TMT5_ORDER_TYPE_SELL_LIMIT e SL/TP
5. Envia a ordem por Service → Account → gRPC
6. Retorna o ticket da ordem, a ordem permanece pendente

**Arquivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:1059`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Quando usar

**Use `sell_limit_with_sltp()` quando:**

- Quiser vender a um preço mais alto com gerenciamento de risco automático
- Planejar a entrada com SL/TP predefinidos
- Usar a estratégia de vender na alta (sell the rally) com proteção
- Configurar ordens antes de o mercado se mover

**Não use quando:**

- Precisar de entrada imediata (use `sell_market_with_sltp()`)
- Quiser modificar SL/TP após o preenchimento da ordem
- O preço possa nunca atingir o nível limite

---

## 🔗 Exemplos

### Exemplo 1: Vender na Alta com Proteção em Pips

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_rally_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # BID atual: 1.0850
    # Coloca SELL LIMIT em 1.0870 com SL/TP
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0870,
        volume=0.1,
        sl_pips=50,   # 50 pips acima da entrada 1.0870
        tp_pips=100,  # 100 pips abaixo da entrada 1.0870
        comment="Sell rally protected"
    )

    print(f"Ordem SELL LIMIT: #{ticket} em 1.0870")
    print(f"Quando preenchida: SL=1.0920, TP=1.0770")
```

### Exemplo 2: Entrada em Nível de Resistência

```python
async def sell_at_resistance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Resistência em 1.0900
    resistance = 1.0900

    # Coloca SELL LIMIT na resistência com SL/TP absolutos
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.1,
        sl=resistance + 0.0030,  # SL 30 pips acima da resistência
        tp=resistance - 0.0100,  # TP 100 pips abaixo
        comment="Resistance rejection"
    )

    print(f"Ordem na resistência {resistance}: #{ticket}")
```

### Exemplo 3: Escada de Alvos de Lucro

```python
async def profit_ladder():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Abre a posição SELL primeiro
    sell_ticket = await sugar.sell_market(volume=0.3)

    # Depois coloca ordens SELL LIMIT como alvos de lucro
    bid = await sugar.get_bid()  # 1.0850

    targets = [
        (0.1, bid + 0.0030, 50),   # +30 pips: fecha 0.1, SL 50
        (0.1, bid + 0.0050, 30),   # +50 pips: fecha 0.1, SL 30
        (0.1, bid + 0.0100, 20)    # +100 pips: fecha 0.1, SL 20
    ]

    tickets = []
    for volume, entry, sl_pips in targets:
        ticket = await sugar.sell_limit_with_sltp(
            price=entry,
            volume=volume,
            sl_pips=sl_pips,
            tp_pips=50,
            comment=f"Target at {entry}"
        )
        tickets.append(ticket)
        print(f"Alvo de lucro #{ticket} em {entry}")
```

---

## Armadilhas comuns

**Armadilha 1: Preço de entrada abaixo do BID atual**
```python
# ERRO: SELL LIMIT deve estar ACIMA do preço atual
bid = await sugar.get_bid()  # 1.0850

try:
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0840,  # Abaixo do BID atual
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price"
```

**Solução:** Garanta que o preço limite esteja acima do BID atual
```python
bid = await sugar.get_bid()  # 1.0850
entry_price = bid + 0.0020   # 1.0870 (acima)

ticket = await sugar.sell_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**Armadilha 2: Direção errada de SL/TP para SELL**
```python
# ERRO: SL abaixo da entrada, TP acima da entrada (invertido!)
ticket = await sugar.sell_limit_with_sltp(
    price=1.0870,
    sl=1.0850,  # ERRADO: Abaixo da entrada
    tp=1.0900   # ERRADO: Acima da entrada
)
```

**Solução:** SELL = SL acima, TP abaixo
```python
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # Acima da entrada (1.0920)
    tp=entry - 0.0100   # Abaixo da entrada (1.0770)
)
```

**Armadilha 3: Calcular a partir do preço atual em vez da entrada**
```python
# ERRADO: SL/TP relativos ao atual, não à entrada
bid = await sugar.get_bid()  # 1.0850
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=bid + 0.0050,  # ERRADO: A partir do atual (1.0900)
    tp=bid - 0.0100   # ERRADO: A partir do atual (1.0750)
)
# Quando a ordem for preenchida em 1.0870, o SL fica a apenas 30 pips!
```

**Solução:** Use pips ou calcule a partir do preço de entrada
```python
entry = 1.0870

# Opção 1: Use pips (automático)
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl_pips=50,   # 50 pips a partir da entrada
    tp_pips=100   # 100 pips a partir da entrada
)

# Opção 2: Calcule a partir da entrada
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # A partir da entrada
    tp=entry - 0.0100   # A partir da entrada
)
```

---

## Dicas profissionais

**Dica 1: Pré-coloque ordens em níveis-chave**
```python
# Coloca ordens antes de o mercado atingir a resistência
resistances = [1.0900, 1.0950, 1.1000]

tickets = []
for resistance in resistances:
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.01,
        sl_pips=50,
        tp_pips=100,
        comment=f"R at {resistance}"
    )
    tickets.append(ticket)

print(f"Colocadas {len(tickets)} ordens de resistência")
```

**Dica 2: SL dinâmico baseado na distância da entrada**
```python
# SL mais apertado para alvos mais próximos
bid = await sugar.get_bid()  # 1.0850

targets = [
    (1.0860, 30),  # Alvo próximo = SL apertado
    (1.0880, 40),  # Alvo médio = SL médio
    (1.0900, 50)   # Alvo distante = SL mais amplo
]

for entry, sl_pips in targets:
    ticket = await sugar.sell_limit_with_sltp(
        price=entry,
        volume=0.01,
        sl_pips=sl_pips,
        tp_pips=100,
        comment=f"Entry {entry}, SL {sl_pips}"
    )
```

**Dica 3: Combine com escalonamento de posição**
```python
# Abre uma posição pequena, adiciona mais com limites
initial = await sugar.sell_market_with_sltp(
    volume=0.05,
    sl_pips=50,
    tp_pips=150
)

# Adiciona mais se o preço subir até a resistência
bid = await sugar.get_bid()
add_on = await sugar.sell_limit_with_sltp(
    price=bid + 0.0020,  # 20 pips acima
    volume=0.05,
    sl_pips=50,
    tp_pips=150,
    comment="Add-on position"
)

print(f"Inicial: #{initial}, Adicional: #{add_on}")
```

---

## 📚 Veja também

- [buy_limit_with_sltp](buy_limit_with_sltp.md) - BUY LIMIT com SL/TP
- [sell_market_with_sltp](sell_market_with_sltp.md) - SELL a mercado com SL/TP
- [sell_limit](../4.%20Simple_Trading/sell_limit.md) - SELL LIMIT sem SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Modificar SL/TP após o preenchimento

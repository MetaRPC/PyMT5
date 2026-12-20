# Colocar BUY LIMIT com SL/TP (`buy_limit_with_sltp`)

> **Método Sugar:** Coloca uma ordem pendente BUY LIMIT com Stop Loss e Take Profit.

**Informações da API:**

* **Método:** `sugar.buy_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Retorna:** Número do ticket da ordem (`int`)
* **Camada:** ALTA (MT5Sugar)

---

## Assinatura do método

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

## 🔽 Parâmetros de entrada

| Parâmetro | Tipo | Obrigatório | Padrão | Descrição |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Não | `None` | Símbolo de trading (usa o padrão se não especificado) |
| `volume` | `float` | Não | `0.01` | Volume da ordem em lots |
| `price` | `float` | Sim | `0.0` | Preço limite (deve estar ABAIXO do ASK atual) |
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

- Coloca uma ordem BUY LIMIT abaixo do preço atual
- Define SL/TP na ordem pendente
- Quando a ordem é preenchida, SL/TP ficam automaticamente ativos
- Suporta tanto preços absolutos quanto pips a partir da entrada

**Comportamentos-chave:**

- O preço do BUY LIMIT deve estar ABAIXO do ASK atual
- SL/TP calculados a partir do preço de entrada (não do preço atual)
- BUY: SL abaixo da entrada, TP acima da entrada
- O cálculo de pips usa o preço de entrada como referência
- A ordem permanece pendente até o preço ser atingido

---

## ⚡ Nos bastidores

```
MT5Sugar.buy_limit_with_sltp()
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
3. Calcula SL/TP a partir do preço de entrada: SL = price - (pips × point × 10), TP = price + (pips × point × 10)
4. Monta OrderSendRequest com TMT5_ORDER_TYPE_BUY_LIMIT e SL/TP
5. Envia a ordem por Service → Account → gRPC
6. Retorna o ticket da ordem, a ordem permanece pendente

**Arquivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:984`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Quando usar

**Use `buy_limit_with_sltp()` quando:**

- Quiser comprar a um preço mais baixo com gerenciamento de risco automático
- Planejar a entrada com SL/TP predefinidos
- Usar a estratégia de comprar na queda (buy the dip) com proteção
- Configurar ordens antes de o mercado se mover

**Não use quando:**

- Precisar de entrada imediata (use `buy_market_with_sltp()`)
- Quiser modificar SL/TP após o preenchimento da ordem
- O preço possa nunca atingir o nível limite

---

## 🔗 Exemplos

### Exemplo 1: Comprar na Queda com Proteção em Pips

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

    # ASK atual: 1.0850
    # Coloca BUY LIMIT em 1.0840 com SL/TP
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0840,
        volume=0.1,
        sl_pips=50,   # 50 pips abaixo da entrada 1.0840
        tp_pips=100,  # 100 pips acima da entrada 1.0840
        comment="Buy dip protected"
    )

    print(f"Ordem BUY LIMIT: #{ticket} em 1.0840")
    print(f"Quando preenchida: SL=1.0790, TP=1.0940")
```

### Exemplo 2: Entrada em Nível de Suporte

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

    # Suporte em 1.0820
    support = 1.0820

    # Coloca BUY LIMIT no suporte com SL/TP absolutos
    ticket = await sugar.buy_limit_with_sltp(
        price=support,
        volume=0.1,
        sl=support - 0.0030,  # SL 30 pips abaixo do suporte
        tp=support + 0.0100,  # TP 100 pips acima
        comment="Support bounce"
    )

    print(f"Ordem no suporte {support}: #{ticket}")
```

### Exemplo 3: Grid Trading com Proteção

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

    # ASK atual: 1.0850
    # Coloca um grid de ordens BUY LIMIT abaixo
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
        print(f"Ordem de grid #{ticket} em {entry_price}")

    print(f"Total de ordens de grid: {len(tickets)}")
```

---

## Armadilhas comuns

**Armadilha 1: Usar o preço atual para o cálculo de SL/TP**
```python
# ERRADO: Calcular SL/TP a partir do preço atual
ask = await sugar.get_ask()  # 1.0850
entry_price = 1.0840

# ERRO: SL/TP devem ser relativos à entrada (1.0840), não ao atual (1.0850)
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=ask - 0.0050,  # ERRADO: Baseado no preço atual
    tp=ask + 0.0100   # ERRADO: Baseado no preço atual
)
```

**Solução:** Calcule SL/TP a partir do preço de entrada ou use pips
```python
entry_price = 1.0840

# Opção 1: Use pips (cálculo automático a partir da entrada)
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)

# Opção 2: Calcule a partir do preço de entrada
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=entry_price - 0.0050,  # A partir da entrada
    tp=entry_price + 0.0100   # A partir da entrada
)
```

**Armadilha 2: Preço de entrada acima do ASK atual**
```python
# ERRO: BUY LIMIT deve estar ABAIXO do preço atual
ask = await sugar.get_ask()  # 1.0850

try:
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0860,  # Acima do ASK atual
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price"
```

**Solução:** Garanta que o preço limite esteja abaixo do ASK atual
```python
ask = await sugar.get_ask()  # 1.0850
entry_price = ask - 0.0010   # 1.0840 (abaixo)

ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**Armadilha 3: Esquecer a direção do SL/TP**
```python
# ERRO: SL acima da entrada, TP abaixo da entrada (invertido!)
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl=1.0850,  # ERRADO: Acima da entrada
    tp=1.0830   # ERRADO: Abaixo da entrada
)
```

**Solução:** BUY = SL abaixo, TP acima
```python
entry = 1.0840

ticket = await sugar.buy_limit_with_sltp(
    price=entry,
    sl=entry - 0.0050,  # Abaixo da entrada
    tp=entry + 0.0100   # Acima da entrada
)
```

---

## Dicas profissionais

**Dica 1: Use pips para ordens limpas**
```python
# Os pips calculam automaticamente o SL/TP correto a partir da entrada
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    volume=0.1,
    sl_pips=50,   # Será 1.0790
    tp_pips=100,  # Será 1.0940
    comment="Clean setup"
)
```

**Dica 2: Coloque ordens à frente de níveis conhecidos**
```python
# Calendário econômico: suporte em 1.0820
# Coloque a ordem antes de o mercado atingir o nível
ticket = await sugar.buy_limit_with_sltp(
    price=1.0820,
    volume=0.1,
    sl_pips=30,
    tp_pips=90,
    comment="Pre-placed at support"
)
# A ordem aguarda até o preço cair para 1.0820
```

**Dica 3: Verifique o status da ordem mais tarde**
```python
# Coloca a ordem
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl_pips=50,
    tp_pips=100
)

# Mais tarde: verifica se foi preenchida
positions = await sugar._service.get_opened_orders()

filled = False
for pos in positions.position_infos:
    if pos.ticket == ticket:
        filled = True
        print(f"Ordem #{ticket} preenchida e agora é uma posição")
        break

if not filled:
    print(f"Ordem #{ticket} ainda pendente")
```

---

## 📚 Veja também

- [sell_limit_with_sltp](sell_limit_with_sltp.md) - SELL LIMIT com SL/TP
- [buy_market_with_sltp](buy_market_with_sltp.md) - BUY a mercado com SL/TP
- [buy_limit](../4.%20Simple_Trading/buy_limit.md) - BUY LIMIT sem SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Modificar SL/TP após o preenchimento

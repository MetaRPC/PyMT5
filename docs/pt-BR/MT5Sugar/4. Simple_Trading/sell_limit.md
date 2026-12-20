# Place SELL LIMIT Order (`sell_limit`)

> **Método Sugar:** Coloca uma ordem pendente SELL LIMIT para vender acima do preço atual.

**Informações da API:**

* **Método:** `sugar.sell_limit(symbol, volume, price, comment, magic)`
* **Retorna:** Número do ticket da ordem (`int`)
* **Camada:** HIGH (MT5Sugar)

---

## Assinatura do Método

```python
async def sell_limit(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 Parâmetros de Entrada

| Parâmetro | Tipo | Obrigatório | Padrão | Descrição |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Não | `None` | Símbolo de trading (usa o padrão se não especificado) |
| `volume` | `float` | Não | `0.01` | Volume da ordem em lots |
| `price` | `float` | Sim | `0.0` | Preço limit (deve estar ACIMA do BID atual) |
| `comment` | `str` | Não | `""` | Comentário da ordem (visível no terminal) |
| `magic` | `int` | Não | `0` | Magic number para identificação da ordem |

---

## Valor de Retorno

| Tipo | Descrição |
|------|-------------|
| `int` | Número do ticket da ordem (identificador único) |

**Levanta:**

- `ValueError` se o símbolo não for especificado e nenhum padrão estiver definido
- `RuntimeError` se a colocação da ordem falhar (returned_code != 10009)

---

## 🏛️ Essencial

**O que faz:**

- Cria uma ordem pendente SELL LIMIT
- A ordem dispara quando o preço BID sobe até o nível especificado
- Converte-se automaticamente em posição SELL quando disparada
- A ordem permanece pendente até ser disparada ou cancelada

**Comportamentos principais:**

- O preço do SELL LIMIT deve estar ACIMA do BID atual
- A ordem executa apenas ao preço especificado ou melhor
- Usado para vender a um preço maior (vender na alta)
- Não usa slippage (a ordem limit é preenchida ao preço exato)

---

## ⚡ Nos Bastidores

```
MT5Sugar.sell_limit()
    ↓ monta OrderSendRequest
MT5Service.place_order()
    ↓ chama
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ Terminal MT5
```

**Cadeia de chamadas:**

1. O Sugar monta OrderSendRequest com TMT5_ORDER_TYPE_SELL_LIMIT
2. O Sugar chama Service.place_order() com a solicitação
3. O Service repassa para Account.order_send()
4. O Account envia a solicitação gRPC ao terminal
5. O Sugar valida returned_code == 10009 (TRADE_RETCODE_DONE)
6. Retorna o ticket da ordem a partir de result.order
7. A ordem permanece pendente no terminal até o preço ser atingido

**Arquivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:698`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Quando Usar

**Use `sell_limit()` quando:**

- Quiser vender a um preço maior (aguardar uma alta)
- Planejar a entrada antes de o preço atingir o nível
- Esperar que o preço suba e depois caia (vender no topo)
- Implementar a estratégia de vender na alta

**Não use quando:**

- Precisar de uma posição imediata (use `sell_market()`)
- Quiser vender abaixo do preço atual (use `sell_stop()`)
- O preço pode nunca atingir o nível limit (considere uma ordem a mercado)

---

## 🔗 Exemplos

### Exemplo 1: Ordem Sell Limit Básica

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_the_rally():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # BID atual: 1.0850
    # Coloca SELL LIMIT em 1.0860 (acima do preço atual)
    ticket = await sugar.sell_limit(
        price=1.0860,
        volume=0.1,
        comment="Sell rally at 1.0860"
    )

    print(f"ordem SELL LIMIT colocada: #{ticket}")

# Saída:
# ordem SELL LIMIT colocada: #123456792
```

### Exemplo 2: Alvos de Take Profit

```python
async def profit_targets():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Abre primeiro uma posição BUY
    buy_ticket = await sugar.buy_market(volume=0.3)
    print(f"Posição BUY: #{buy_ticket}")

    # Define ordens SELL LIMIT como alvos de lucro
    # Preço atual: 1.0850
    bid = await sugar.get_bid()

    targets = [
        (0.1, bid + 0.0030),  # Take profit de 30 pips: 0.1 lot
        (0.1, bid + 0.0050),  # Take profit de 50 pips: 0.1 lot
        (0.1, bid + 0.0100)   # Take profit de 100 pips: 0.1 lot
    ]

    for volume, price in targets:
        ticket = await sugar.sell_limit(
            price=price,
            volume=volume,
            comment=f"TP at {price}"
        )
        print(f"Alvo de lucro #{ticket} em {price}")
```

### Exemplo 3: Venda em Nível de Resistência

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

    # Nível de resistência conhecido
    resistance = 1.0900

    # Preço atual
    bid = await sugar.get_bid()

    # Só coloca a ordem se estiver abaixo da resistência
    if bid < resistance:
        ticket = await sugar.sell_limit(
            price=resistance,
            volume=0.1,
            comment="Sell at resistance"
        )
        print(f"SELL LIMIT na resistência {resistance}: #{ticket}")

        # Distância até a resistência
        pips_away = (resistance - bid) / 0.0001
        print(f"A resistência está a {pips_away:.1f} pips de distância")
    else:
        print("Já acima do nível de resistência")
```

---

## Armadilhas Comuns

**Armadilha 1: Preço abaixo do BID atual**
```python
# ERRO: o SELL LIMIT deve estar ACIMA do preço atual
# BID atual: 1.0850
try:
    ticket = await sugar.sell_limit(price=1.0840)  # Abaixo do preço atual
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL LIMIT"
```

**Solução:** Garanta que o preço limit esteja acima do BID atual
```python
bid = await sugar.get_bid()  # 1.0850
limit_price = bid + 0.0010   # 1.0860 (acima do atual)
ticket = await sugar.sell_limit(price=limit_price)
```

**Armadilha 2: Confundir com o fechamento de um BUY**
```python
# ERRADO: Achar que o SELL LIMIT fechará uma posição BUY
buy_ticket = await sugar.buy_market()

# Isto NÃO fecha a posição BUY
# Cria uma NOVA ordem pendente SELL LIMIT
sell_ticket = await sugar.sell_limit(price=1.0870)

# Para fechar a posição BUY, use:
await sugar.close_position(buy_ticket)
```

**Armadilha 3: Longe demais do preço atual**
```python
# A ordem pode nunca ser preenchida se o preço estiver longe demais
bid = await sugar.get_bid()  # 1.0850

# Colocando 500 pips acima (pode nunca ser atingido)
ticket = await sugar.sell_limit(price=bid + 0.0500)  # 1.1350
# A ordem fica pendente indefinidamente
```

**Solução:** Use alvos de preço realistas
```python
bid = await sugar.get_bid()

# Alvo razoável: 20-50 pips acima
realistic_target = bid + 0.0030  # 30 pips
ticket = await sugar.sell_limit(price=realistic_target)
```

---

## Dicas Profissionais

**Dica 1: Estratégia de venda em grid**
```python
# Coloca múltiplas ordens SELL LIMIT acima do preço atual
bid = await sugar.get_bid()

# Cria um grid a cada 10 pips
for i in range(1, 6):
    price = bid + (i * 0.0010)  # +10, +20, +30, +40, +50 pips
    ticket = await sugar.sell_limit(
        price=price,
        volume=0.01,
        comment=f"Grid sell {i}"
    )
    print(f"Nível do grid {i}: {price}")
```

**Dica 2: Combine com suporte/resistência**
```python
# Análise técnica: coloca a ordem na resistência
resistance_levels = [1.0900, 1.0950, 1.1000]

bid = await sugar.get_bid()

# Coloca o SELL LIMIT na resistência mais próxima acima
for level in resistance_levels:
    if level > bid:
        ticket = await sugar.sell_limit(
            price=level,
            volume=0.1,
            comment=f"Resistance at {level}"
        )
        print(f"Ordem colocada na resistência: {level}")
        break
```

---

## 📚 Veja Também

- [buy_limit](buy_limit.md) - Colocar ordem pendente BUY LIMIT
- [sell_stop](sell_stop.md) - Colocar ordem pendente SELL STOP
- [sell_market](sell_market.md) - Abrir posição SELL imediatamente
- [sell_limit_with_sltp](../5.%20Trading_With_SLTP/sell_limit_with_sltp.md) - SELL LIMIT com SL/TP

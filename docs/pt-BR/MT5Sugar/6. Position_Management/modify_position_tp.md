# Modify Position Take Profit Only (`modify_position_tp`)

> **Método Sugar:** Método de conveniência para modificar apenas o Take Profit de uma posição.

**Informações da API:**

* **Método:** `sugar.modify_position_tp(ticket, tp)`
* **Retorna:** `True` se modificada com sucesso, `False` caso contrário
* **Camada:** HIGH (MT5Sugar)

---

## Assinatura do Método

```python
async def modify_position_tp(self, ticket: int, tp: float) -> bool
```

---

## 🔽 Parâmetros de Entrada

| Parâmetro | Tipo | Obrigatório | Padrão | Descrição |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Sim | - | Número do ticket da posição |
| `tp` | `float` | Sim | - | Novo preço de Take Profit |

---

## Valor de Retorno

| Tipo | Descrição |
|------|-------------|
| `bool` | `True` se a modificação for bem-sucedida (return_code == 10009), `False` caso contrário |

**Lança:**
- `ValueError` se a posição com o ticket fornecido não for encontrada

---

## 🏛️ Essencial

**O que faz:**

- Modifica apenas o preço do Take Profit
- Mantém o Stop Loss inalterado
- Wrapper de conveniência em torno de `modify_position_sltp()`
- Sintaxe mais limpa para modificações apenas de TP

**Comportamentos principais:**

- O Stop Loss permanece inalterado
- Deve respeitar o nível mínimo de stop do broker
- O TP deve ser válido para a direção da posição
- Internamente chama `modify_position_sltp(ticket, sl=None, tp=tp)`

---

## ⚡ Nos Bastidores

```
MT5Sugar.modify_position_tp()
    ↓ chama
MT5Sugar.modify_position_sltp(ticket, sl=None, tp=tp)
    ↓ obtém a posição
MT5Service.get_opened_orders()
    ↓ monta OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ Terminal MT5
```

**Cadeia de chamadas:**

1. O Sugar chama modify_position_sltp() com o parâmetro tp e sl=None
2. Veja [modify_position_sltp](modify_position_sltp.md) para a cadeia completa
3. O valor do Stop Loss é preservado da posição atual

**Arquivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:1315`
- Chamada interna: `src/pymt5/mt5_sugar.py:1196`

---

## Quando Usar

**Use `modify_position_tp()` quando:**

- Precisar alterar apenas o Take Profit
- Estender o alvo de lucro
- Adicionar TP a uma posição sem TP
- O Stop Loss deve permanecer inalterado

**Não use quando:**

- Precisar modificar tanto SL quanto TP (use `modify_position_sltp()`)
- Quiser modificar apenas o SL (use `modify_position_sl()`)

---

## 🔗 Exemplos

### Exemplo 1: Adicionar TP a uma Posição

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Abre a posição sem TP
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None  # Sem TP inicialmente
    )

    print(f"Posição aberta: #{ticket} apenas com SL")

    # Depois, adiciona o Take Profit
    entry = 1.0850
    tp_price = entry + 0.0100  # TP de 100 pips

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"TP adicionado em {tp_price}")

```

### Exemplo 2: Estender o Alvo de Lucro

```python
async def extend_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Abre com TP conservador
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=50  # R/R conservador de 1:1
    )

    entry = await sugar.get_ask()
    initial_tp = entry + 0.0050

    print(f"TP inicial: {initial_tp} (50 pips)")

    # Se a tendência continuar, estende o TP
    await asyncio.sleep(300)

    current = await sugar.get_bid()
    if current > entry + 0.0030:
        # Estende o TP para 100 pips
        new_tp = entry + 0.0100

        success = await sugar.modify_position_tp(ticket, tp=new_tp)

        if success:
            print(f"TP estendido para {new_tp} (100 pips)")

```

### Exemplo 3: TP Dinâmico Baseado na Volatilidade

```python
async def dynamic_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Abre a posição
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None
    )

    entry = await sugar.get_ask()

    # Calcula o TP com base no movimento recente de preço (simplificado)
    # Em um cenário real, use ATR ou outra medida de volatilidade
    spread = await sugar.get_spread()
    volatility_multiplier = 3

    # Define o TP em 3x o spread atual
    tp_distance = spread * volatility_multiplier
    tp_price = entry + tp_distance

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"TP dinâmico definido em {tp_price}")
        print(f"Distância do TP: {tp_distance:.5f}")

```

---

## Armadilhas Comuns

**Armadilha 1: Esquecer que o SL permanece inalterado**
```python
# Se a posição tinha SL em 1.0800, ele permanece em 1.0800
await sugar.modify_position_tp(ticket, tp=1.0950)

# O SL continua em 1.0800, não foi removido
```

**Solução:** Para modificar também o SL, use modify_position_sltp()
```python
# Modifica ambos
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**Armadilha 2: Direção errada do TP**
```python
# Posição BUY em 1.0850
ticket = await sugar.buy_market()

# ERRO: TP abaixo do preço de entrada
await sugar.modify_position_tp(ticket, tp=1.0800)  # Direção errada
```

**Solução:** Lembre-se de BUY: TP acima da entrada
```python
await sugar.modify_position_tp(ticket, tp=1.0950)  # Correto
```

**Armadilha 3: Definir o TP próximo demais**
```python
# O broker exige uma distância mínima
bid = await sugar.get_bid()  # 1.0850

# ERRO: TP a apenas 2 pips de distância (o mínimo do broker é 10)
await sugar.modify_position_tp(ticket, tp=bid + 0.0002)
# Retorna False
```

**Solução:** Respeite o nível mínimo de stop do broker
```python
bid = await sugar.get_bid()

# Use pelo menos o mínimo do broker (ex.: 10 pips)
await sugar.modify_position_tp(ticket, tp=bid + 0.0010)
```

---

## Dicas Profissionais

**Dica 1: Remova o TP definindo-o como 0**
```python
# Remove o Take Profit (mantém o SL)
await sugar.modify_position_tp(ticket, tp=0.0)
```

**Dica 2: Escale o TP conforme o tamanho da posição**
```python
# Posições maiores = TP mais próximo (menos risco)
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.volume >= 0.5:
        # Posição grande: TP conservador (50 pips)
        tp = pos.price_open + 0.0050
    else:
        # Posição pequena: TP agressivo (100 pips)
        tp = pos.price_open + 0.0100

    # Para posições BUY
    if pos.type == 0:  # BUY
        await sugar.modify_position_tp(pos.ticket, tp=tp)
```

**Dica 3: Ajuste progressivo do TP**
```python
# Estende o TP conforme a posição entra em lucro
entry = 1.0850
tps = [1.0900, 1.0950, 1.1000]  # Alvos progressivos

for new_tp in tps:
    # Aguarda o preço se aproximar do TP atual
    while await sugar.get_bid() < new_tp - 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_tp(ticket, tp=new_tp)
    print(f"TP estendido para {new_tp}")
```

---

## 📚 Veja Também

- [modify_position_sl](modify_position_sl.md) - Modificar apenas o Stop Loss
- [modify_position_sltp](modify_position_sltp.md) - Modificar SL e TP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Abrir com SL/TP
- [close_position](close_position.md) - Fechar posição

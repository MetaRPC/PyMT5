# Close Position Partially (`close_position_partial`)

> **Método Sugar:** Fecha parte de uma posição pelo volume especificado.

**Informações da API:**

* **Método:** `sugar.close_position_partial(ticket, volume)`
* **Retorna:** `True` se o fechamento parcial for bem-sucedido, `False` caso contrário
* **Camada:** HIGH (MT5Sugar)

---

## Assinatura do Método

```python
async def close_position_partial(self, ticket: int, volume: float) -> bool
```

---

## 🔽 Parâmetros de Entrada

| Parâmetro | Tipo | Obrigatório | Padrão | Descrição |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Sim | - | Número do ticket da posição |
| `volume` | `float` | Sim | - | Volume a fechar (deve ser menor que o volume da posição) |

---

## Valor de Retorno

| Tipo | Descrição |
|------|-------------|
| `bool` | `True` se o fechamento parcial for bem-sucedido (return_code == 10009), `False` caso contrário |

**Lança:**

- `ValueError` se a posição não for encontrada
- `ValueError` se volume >= volume da posição

---

## 🏛️ Essencial

**O que faz:**

- Fecha o volume especificado de uma posição aberta
- O volume restante permanece como a posição original
- Cria uma ordem de mercado oposta para o volume especificado
- O ticket da posição original permanece com volume reduzido

**Comportamentos principais:**

- O volume deve ser menor que o volume da posição
- Posições BUY: fecham com SELL no preço BID
- Posições SELL: fecham com BUY no preço ASK
- A posição restante mantém o mesmo número de ticket
- Usa o slippage padrão de 10 points

---

## ⚡ Nos Bastidores

```
MT5Sugar.close_position_partial()
    ↓ obtém a posição
MT5Service.get_opened_orders()
    ↓ valida volume < position.volume
    ↓ determina o tipo de ordem oposta
    ↓ obtém o preço atual
MT5Service.get_symbol_tick()
    ↓ monta OrderSendRequest (direção oposta)
MT5Service.place_order()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ Terminal MT5
```

**Cadeia de chamadas:**

1. O Sugar obtém todas as posições para encontrar o ticket correspondente
2. Lança ValueError se a posição não for encontrada
3. Valida volume < position.volume (lança se >=)
4. Determina o tipo de ordem oposta (BUY→SELL, SELL→BUY)
5. Obtém o preço do tick atual (BID para SELL, ASK para BUY)
6. Cria OrderSendRequest com a operação oposta e o volume parcial
7. Envia a ordem por Service.place_order()
8. Retorna True se returned_code == 10009

**Arquivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:1241`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Quando Usar

**Use `close_position_partial()` quando:**

- Realizar lucros parciais em alvos
- Reduzir posições gradualmente (scaling out)
- Reduzir a exposição mantendo a posição aberta
- Implementar estratégias de saída em camadas

**Não use quando:**

- Quiser fechar a posição inteira (use `close_position()`)
- O volume for igual ou maior que o volume da posição
- A posição já estiver fechada

---

## 🔗 Exemplos

### Exemplo 1: Realizar Metade do Lucro

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def take_half_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Abre posição de 0.1 lot
    ticket = await sugar.buy_market(volume=0.10)
    print(f"Posição aberta: #{ticket}, 0.10 lots")

    # Aguarda lucro (simplificado)
    profit = await sugar.get_floating_profit()
    while profit < 50:
        await asyncio.sleep(5)
        profit = await sugar.get_floating_profit()

    # Fecha metade da posição
    success = await sugar.close_position_partial(ticket, volume=0.05)

    if success:
        print("Fechou 0.05 lots, 0.05 lots restantes")
    else:
        print("Falha no fechamento parcial")

```

### Exemplo 2: Estratégia de Saída em Camadas

```python
async def tiered_exit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Abre posição de 0.3 lot
    ticket = await sugar.buy_market(volume=0.30)
    entry_price = await sugar.get_ask()

    print(f"Posição: #{ticket}, 0.30 lots em {entry_price}")

    # Sai em 3 etapas
    targets = [
        (entry_price + 0.0030, 0.10, "Alvo 1: +30 pips"),
        (entry_price + 0.0060, 0.10, "Alvo 2: +60 pips"),
        (entry_price + 0.0100, 0.10, "Alvo 3: +100 pips")
    ]

    for target_price, close_volume, label in targets:
        # Aguarda o preço atingir o alvo
        while True:
            current = await sugar.get_bid()

            if current >= target_price:
                success = await sugar.close_position_partial(
                    ticket,
                    volume=close_volume
                )

                if success:
                    print(f"{label} - Fechou {close_volume} lots")
                    break

            await asyncio.sleep(5)

    print("Todos os alvos atingidos, posição totalmente fechada")

```

### Exemplo 3: Redução de Risco no Lucro

```python
async def reduce_risk_on_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Abre a posição
    ticket = await sugar.buy_market(volume=0.20)
    entry_price = await sugar.get_ask()

    # Fecha 75% quando estiver com 50 pips de lucro, deixa 25% correr
    while True:
        current_price = await sugar.get_bid()
        profit_pips = (current_price - entry_price) / 0.0001

        if profit_pips >= 50:
            # Fecha 0.15 lots (75%), mantém 0.05 lots (25%)
            success = await sugar.close_position_partial(
                ticket,
                volume=0.15
            )

            if success:
                print("Fechou 75%, deixando 25% correr com trailing stop")

                # Move os 0.05 lots restantes para break-even
                await sugar.modify_position_sltp(
                    ticket,
                    sl=entry_price,
                    tp=None
                )
                break

        await asyncio.sleep(5)

```

---

## Armadilhas Comuns

**Armadilha 1: Volume grande demais**
```python
# A posição tem 0.10 lots
ticket = await sugar.buy_market(volume=0.10)

# ERRO: Não é possível fechar 0.10 ou mais
try:
    await sugar.close_position_partial(ticket, volume=0.10)
except ValueError as e:
    print(e)  # "Partial volume must be less than position volume"
```

**Solução:** Sempre feche menos que o volume da posição
```python
# Fecha parte, não tudo
await sugar.close_position_partial(ticket, volume=0.05)  # OK
await sugar.close_position_partial(ticket, volume=0.09)  # OK
```

**Armadilha 2: Não rastrear o volume restante**
```python
# Abre 0.10 lots
ticket = await sugar.buy_market(volume=0.10)

# Fecha 0.05 lots
await sugar.close_position_partial(ticket, volume=0.05)

# ERRO: Não é possível fechar 0.06 (só restam 0.05)
await sugar.close_position_partial(ticket, volume=0.06)
```

**Solução:** Rastreie ou verifique o volume restante
```python
# Verifica o volume da posição antes de fechar
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        remaining = pos.volume
        print(f"Volume restante: {remaining}")

        # Fecha apenas o que resta
        close_vol = min(0.05, remaining)
        await sugar.close_position_partial(ticket, close_vol)
```

**Armadilha 3: Fechamentos parciais múltiplos não atualizando o volume**
```python
# Abre 0.30 lots
ticket = await sugar.buy_market(volume=0.30)

# Fecha em etapas
await sugar.close_position_partial(ticket, 0.10)  # Restam 0.20
await sugar.close_position_partial(ticket, 0.10)  # Restam 0.10
await sugar.close_position_partial(ticket, 0.10)  # Restam 0.00

# ERRO: Posição totalmente fechada, ticket inválido para mais parciais
await sugar.close_position_partial(ticket, 0.05)
```

**Solução:** Verifique se a posição ainda existe
```python
# Após cada fechamento parcial, confirme se a posição existe
success = await sugar.close_position_partial(ticket, 0.10)

if success:
    # Verifica se a posição ainda existe
    positions_data = await sugar._service.get_opened_orders()
    still_open = any(p.ticket == ticket for p in positions_data.position_infos)

    if not still_open:
        print("Posição totalmente fechada")
```

---

## Dicas Profissionais

**Dica 1: Reduza a posição por percentual (scale out)**
```python
# Obtém o volume atual da posição
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        # Fecha 50% da posição
        close_volume = pos.volume * 0.5

        await sugar.close_position_partial(ticket, close_volume)
        print(f"Fechou 50%: {close_volume} lots")
```

**Dica 2: Combine com ajuste de SL**
```python
# Fecha parcial e move o SL para break-even
entry_price = 1.0850

# Fecha 50%
await sugar.close_position_partial(ticket, volume=0.05)

# Move o SL para break-even no restante
await sugar.modify_position_sltp(ticket, sl=entry_price, tp=None)
```

**Dica 3: Estratégia de saída em pirâmide**
```python
# Sai em pirâmide (valores maiores primeiro)
total_volume = 0.30

exits = [
    (0.15, "50%"),  # Fecha metade
    (0.10, "33%"),  # Fecha um terço do restante
    (0.05, "17%")   # Deixa um pequeno valor correr
]

for volume, label in exits:
    success = await sugar.close_position_partial(ticket, volume)

    if success:
        print(f"Fechou {label}: {volume} lots")

    await asyncio.sleep(60)  # Aguarda entre as saídas
```

---

## 📚 Veja Também

- [close_position](close_position.md) - Fechar a posição inteira
- [close_all_positions](close_all_positions.md) - Fechar todas as posições
- [modify_position_sltp](modify_position_sltp.md) - Modificar SL/TP
- [buy_market](../4.%20Simple_Trading/buy_market.md) - Abrir posição BUY

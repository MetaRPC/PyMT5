# Abrir posição BUY com SL/TP (`buy_market_with_sltp`)

> **Método Sugar:** Abre uma posição BUY a mercado com Stop Loss e Take Profit em uma única chamada.

**Informações da API:**

* **Método:** `sugar.buy_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Retorna:** Número do ticket da posição (`int`)
* **Camada:** ALTA (MT5Sugar)

---

## Assinatura do método

```python
async def buy_market_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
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
| `volume` | `float` | Não | `0.01` | Volume da posição em lots |
| `sl` | `Optional[float]` | Não | `None` | Preço do Stop Loss (preço absoluto) |
| `tp` | `Optional[float]` | Não | `None` | Preço do Take Profit (preço absoluto) |
| `sl_pips` | `Optional[float]` | Não | `None` | Stop Loss em pips (alternativa ao sl) |
| `tp_pips` | `Optional[float]` | Não | `None` | Take Profit em pips (alternativa ao tp) |
| `comment` | `str` | Não | `""` | Comentário da ordem (visível no terminal) |
| `magic` | `int` | Não | `0` | Magic number para identificação da ordem |

---

## Valor de retorno

| Tipo | Descrição |
|------|-------------|
| `int` | Número do ticket da posição (identificador único) |

**Lança:**

- `ValueError` se o símbolo não for especificado e não houver padrão definido
- `RuntimeError` se a execução da ordem falhar (returned_code != 10009)

---

## 🏛️ Essencial

**O que faz:**

- Abre uma posição BUY ao preço ASK atual
- Define Stop Loss e Take Profit automaticamente
- Suporta tanto preços absolutos quanto notação em pips
- Calcula SL/TP a partir dos pips usando o valor do point do símbolo

**Comportamentos-chave:**

- BUY: SL abaixo da entrada, TP acima da entrada
- Pode usar preços absolutos (sl, tp) OU pips (sl_pips, tp_pips)
- Cálculo de pips: `preço ± (pips × point × 10)`
- Busca as informações do símbolo se pips forem usados
- Slippage padrão: 10 points

---

## ⚡ Nos bastidores

```
MT5Sugar.buy_market_with_sltp()
    ↓ busca o preço
MT5Service.get_symbol_tick()
    ↓ se pips forem fornecidos, busca
MT5Sugar.get_symbol_info()
    ↓ calcula os preços de SL/TP
    ↓ monta OrderSendRequest com SL/TP
MT5Service.place_order()
    ↓ chama
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ Terminal MT5
```

**Cadeia de chamadas:**

1. O Sugar busca o tick atual (preço ASK)
2. Se sl_pips ou tp_pips forem fornecidos, busca as informações do símbolo para o valor do point
3. Calcula os preços de SL/TP: SL = ask - (pips × point × 10), TP = ask + (pips × point × 10)
4. Monta OrderSendRequest com os campos stop_loss e take_profit
5. Envia a ordem por Service → Account → gRPC
6. Retorna o número do ticket em caso de sucesso

**Arquivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:824`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Quando usar

**Use `buy_market_with_sltp()` quando:**

- Precisar de gerenciamento de risco desde a entrada (SL/TP obrigatórios)
- Quiser definir SL/TP em pips (mais fácil do que calcular preços)
- Implementar estratégias automatizadas com risk/reward fixo
- Precisar abrir a posição com proteção imediatamente

**Não use quando:**

- Quiser adicionar SL/TP depois (use `buy_market()` e então `modify_position_sltp()`)
- Precisar de lógica complexa de modificação de ordem
- SL/TP não forem necessários inicialmente

---

## 🔗 Exemplos

### Exemplo 1: Usando Pips (Recomendado)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Abre BUY com 50 pips de SL e 100 pips de TP
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Stop Loss 50 pips abaixo da entrada
        tp_pips=100,  # Take Profit 100 pips acima da entrada
        comment="1:2 risk/reward"
    )

    print(f"Posição BUY aberta: #{ticket}")
    print(f"SL: 50 pips, TP: 100 pips (1:2 R/R)")

# Saída:
# Posição BUY aberta: #123456795
# SL: 50 pips, TP: 100 pips (1:2 R/R)
```

### Exemplo 2: Usando Preços Absolutos

```python
async def buy_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Obtém o preço atual
    ask = await sugar.get_ask()  # 1.0850

    # Abre BUY com preços específicos de SL/TP
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl=1.0800,  # Stop Loss em 1.0800
        tp=1.0950,  # Take Profit em 1.0950
        comment="Support/Resistance levels"
    )

    print(f"BUY em {ask}")
    print(f"SL: 1.0800, TP: 1.0950")
```

### Exemplo 3: Estratégia de Gerenciamento de Risco

```python
async def fixed_risk_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Risco fixo: 1% do saldo da conta
    balance = await sugar.get_balance()
    risk_amount = balance * 0.01  # 1% de risco

    # Calcula o volume com base em um SL de 50 pips
    # Para EURUSD: 1 pip = $1 por 0.1 lot
    sl_pips = 50
    volume = risk_amount / (sl_pips * 10)  # Simplificado

    # Abre com risk/reward 1:2
    ticket = await sugar.buy_market_with_sltp(
        volume=round(volume, 2),
        sl_pips=50,
        tp_pips=100,  # 2x de reward
        comment=f"1% risk = ${risk_amount:.2f}"
    )

    print(f"Posição: #{ticket}")
    print(f"Risco: ${risk_amount:.2f} (1% de ${balance})")
    print(f"Volume: {volume:.2f} lots")
```

---

## Armadilhas comuns

**Armadilha 1: Misturar pips e preços**
```python
# ERRO: Não misture sl/tp com sl_pips/tp_pips
ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,      # Preço absoluto
    tp_pips=100     # Pips
)
# Ambos serão usados, tp_pips sobrescreve tp
```

**Solução:** Use ou preços absolutos OU pips, não os dois
```python
# Opção 1: Tudo em pips
ticket = await sugar.buy_market_with_sltp(sl_pips=50, tp_pips=100)

# Opção 2: Tudo absoluto
ticket = await sugar.buy_market_with_sltp(sl=1.0800, tp=1.0950)
```

**Armadilha 2: Direção errada de SL/TP para BUY**
```python
# ERRO: SL acima da entrada, TP abaixo da entrada (invertido!)
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0900,  # ERRADO: SL acima da entrada
    tp=1.0800   # ERRADO: TP abaixo da entrada
)
# A ordem provavelmente falhará ou será acionada imediatamente
```

**Solução:** Lembre-se BUY: SL abaixo, TP acima
```python
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,  # Correto: SL abaixo da entrada (50 pips)
    tp=1.0950   # Correto: TP acima da entrada (100 pips)
)
```

**Armadilha 3: SL/TP muito próximos da entrada**
```python
# ERRO: Nível mínimo de stop do broker não respeitado
try:
    ticket = await sugar.buy_market_with_sltp(
        sl_pips=1,   # Muito próximo (o mínimo do broker é 10 pips)
        tp_pips=2
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid stops"
```

**Solução:** Verifique o nível mínimo de stop do broker
```python
# Use distâncias razoáveis de SL/TP
ticket = await sugar.buy_market_with_sltp(
    sl_pips=20,   # Acima do mínimo do broker
    tp_pips=40
)
```

---

## Dicas profissionais

**Dica 1: Proporção rápida de risk/reward 1:2**
```python
# Defina o TP como 2x o SL para R/R 1:2
sl_pips = 50
tp_pips = sl_pips * 2  # 100 pips

ticket = await sugar.buy_market_with_sltp(
    volume=0.1,
    sl_pips=sl_pips,
    tp_pips=tp_pips,
    comment="1:2 R/R"
)
```

**Dica 2: Use pips para risco consistente entre símbolos**
```python
# Os mesmos valores em pips funcionam entre símbolos diferentes
for symbol in ["EURUSD", "GBPUSD", "USDJPY"]:
    ticket = await sugar.buy_market_with_sltp(
        symbol=symbol,
        volume=0.01,
        sl_pips=50,
        tp_pips=100
    )
    print(f"Posição {symbol}: #{ticket}")
```

**Dica 3: Calcule o valor real do risco**
```python
# Verifique o risco real em dólares antes de operar
sl_pips = 50
volume = 0.1

# Para EURUSD: 1 pip ≈ $1 por 0.1 lot
risk_dollars = sl_pips * (volume / 0.1) * 1

print(f"Risco: ${risk_dollars} para {volume} lots com SL de {sl_pips} pips")

if risk_dollars <= 100:  # Verificação de risco máximo
    ticket = await sugar.buy_market_with_sltp(
        volume=volume,
        sl_pips=sl_pips,
        tp_pips=sl_pips * 2
    )
```

---

## 📚 Veja também

- [sell_market_with_sltp](sell_market_with_sltp.md) - Abrir SELL com SL/TP
- [buy_limit_with_sltp](buy_limit_with_sltp.md) - BUY LIMIT com SL/TP
- [buy_market](../4.%20Simple_Trading/buy_market.md) - Abrir BUY sem SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Modificar SL/TP após a abertura

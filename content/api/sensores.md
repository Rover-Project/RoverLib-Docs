# Sensores

## Lidar TF-Luna

Mede a distância de um único ponto à frente do sensor. Pelo `Rover`, é acessado como `rover.lidar`.

A faixa garantida pelo fabricante vai de **0,2 m a 8 m**. Abaixo de 20 cm o sensor ainda responde (nos testes, uma mão a 7–8 cm foi lida corretamente), mas sem precisão garantida: para detectar obstáculos, use limites de 20 cm ou mais em `is_obstacle()`.

```python
import time
from roverlib import Lidar

with Lidar() as lidar:
    time.sleep(0.1)     # espera a primeira leitura
    if lidar.is_obstacle(30):
        print("Obstáculo a menos de 30 cm!")
```

### Ligação do Lidar

![Pinos do TF-Luna](../assets/tf-luna-pinos.png)

Com o sensor nessa posição, os pinos são numerados de 1 a 6, da direita para a esquerda:

| Pino do TF-Luna | Raspberry Pi |
|---|---|
| 1 (VCC) | 5 V |
| 2 (RX) | pino 8 (GPIO 14) |
| 3 (TX) | pino 10 (GPIO 15) |
| 4 (GND) | GND |
| 5 (configuração) | 3,3 V: modo serial |
| 6 | não ligar |

A porta serial precisa estar ativada: veja [Instalação](../instalacao.md).

### Leituras

As leituras chegam em segundo plano. Logo após `start()` (ou ao entrar no `with`) ainda não há leitura: `get_distance()` devolve `None` e `is_obstacle()` devolve `True`. Por isso o exemplo espera um pouco antes de consultar o sensor; em um laço que lê o Lidar várias vezes, basta ignorar o `None` das primeiras chamadas.

Se o sensor ficar mais de 0,2 s sem enviar dados (cabo solto, desligamento por temperatura), a última leitura deixa de valer: `get_distance()` devolve `None` e `is_obstacle()` devolve `True`, para o Rover parar. `is_responding()` diferencia esse caso de um obstáculo real.

Se a temperatura do chip passar de 65 °C, o Lidar é desligado por segurança (com um aviso no terminal).

::: roverlib.plugins.lidar.lidar.Lidar

## Lidar simulado

Usado pelo `rover.lidar` fora da Raspberry Pi. A distância é a que você definir com `set_distance()`.

O `VirtualLidar` se comporta como o Lidar real: antes de `start()` e depois de `stop()` não há leitura (`get_read()` devolve `(-1, -1, -1)`, `get_distance()` devolve `None` e `is_obstacle()` devolve `True`). A única diferença é que a leitura simulada já está disponível logo após `start()`, sem esperar o primeiro quadro. Pelo `rover.lidar` nada disso aparece, porque o `Rover` já chama `start()`.

```python
rover.lidar.set_distance(20)     # simula um obstáculo a 20 cm
rover.lidar.is_obstacle(30)      # True
```

::: roverlib.plugins.lidar.virtual.VirtualLidar

## Giroscópio MPU6050

Mede quanto o Rover girou. Pelo `Rover`, é acessado como `rover.imu`. A ligação, os exemplos e os cuidados estão no guia [Giroscópio](../giroscopio.md).

```python
from roverlib import MPU6050

with MPU6050() as imu:        # o Rover precisa estar parado: calibra por 1 s
    print(imu.get_yaw())      # graus girados desde o início (positivo = direita)
```

::: roverlib.plugins.imu.mpu6050.MPU6050

## Giroscópio simulado

Usado pelo `rover.imu` fora da Raspberry Pi. O giro é o que você definir com `set_turn_rate()` ou `set_yaw()`; ele não acompanha os motores simulados.

::: roverlib.plugins.imu.virtual.VirtualImu

## Interfaces

O que todo Lidar e todo sensor de movimento da RoverLib precisam ter. Úteis para quem vai [criar um plugin](../arquitetura.md#estendendo-a-biblioteca).

::: roverlib.plugins.lidar.interface.LidarInterface

::: roverlib.plugins.imu.interface.ImuInterface

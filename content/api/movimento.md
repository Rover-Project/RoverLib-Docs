# Movimento

`Robot` controla os dois motores do Rover. Pelo `Rover`, ele é acessado como `rover.move`.

Fora da Raspberry Pi (ou com `simulate=True` / `ROVER_SIMULATE=1`), os motores são simulados pelo `VirtualMotor`.

::: roverlib.modules.movement.robot.Robot

::: roverlib.modules.movement.motorCalibration.Calibration

::: roverlib.modules.movement.PID.PID

## Base móvel

O `Robot` comanda as rodas por uma base. A do Rover atual é a `L298NBase`; para usar outra eletrônica, veja o [README do plugin base](https://github.com/Rover-Project/Rover/tree/main/roverlib/src/roverlib/plugins/base).

::: roverlib.plugins.base.interface.BaseInterface

::: roverlib.plugins.base.l298n.L298NBase

::: roverlib.plugins.base.exceptions.BaseNotMeasured

## Drivers de motor

Usados internamente pela `L298NBase`. Só é preciso usá-los diretamente para controlar um motor isolado, por exemplo para testar a ligação:

```python
import time
from roverlib.plugins.motor import MotorDriver     # no PC: VirtualMotor

motor = MotorDriver(pins=(17, 26))                 # motor direito
motor.initialize()
try:
    motor.set_movement(40, "FORWARD")
    time.sleep(1)
finally:
    motor.cleanup()
```

Teste com as rodas suspensas. Se a roda girar ao contrário, inverta a ordem dos pinos no `config.yaml`.

::: roverlib.plugins.motor.interface.MotorInterface

::: roverlib.plugins.motor.motor_driver.MotorDriver

::: roverlib.plugins.motor.virtual.VirtualMotor

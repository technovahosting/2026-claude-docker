# Por qué Docker se atasca

Casi todos los que empiezan con Docker por su cuenta se quedan en el mismo punto: copian una orden
de un tutorial, funciona, y no saben qué hicieron. A la primera falla, no saben por dónde mirar.
No es falta de capacidad. Es cómo se suele enseñar.

## Las cinco causas

### 1. Se copia sin distinguir imagen de contenedor
Los tutoriales empiezan con una orden larga llena de opciones. Funciona, y parece que se aprendió.
Pero sin la diferencia entre **imagen** (la plantilla) y **contenedor** (la plantilla en marcha),
nada de lo que viene después se entiende.

**Qué hacen los que avanzan:** empiezan por el ciclo de vida más simple (crear, mirar, apagar,
encender, borrar) hasta que les aburre. Son los [capítulos 1 y 2](capitulos/cap1.html).

### 2. No se leen los errores
Docker casi siempre dice qué pasa: «el nombre ya está en uso», «el puerto ya está ocupado»,
«falta esta variable». El mensaje está en inglés y asusta, así que se busca otra orden en internet.

**Qué hacen los que avanzan:** leen el error entero antes de hacer nada. Y saben las dos órdenes de
diagnóstico: `docker ps -a` (¿existe?, ¿está apagado?) y `docker logs` (¿qué dijo antes de apagarse?).

### 3. Se quiere entender todo antes de usarlo
Redes, capas, orquestación, Kubernetes... Nada de eso hace falta para tener un sistema funcionando
en contenedores. Hace falta: imagen, contenedor, puerto, volumen y Compose.

**Qué hacen los que avanzan:** anotan la duda en una lista (`progreso.md`) y siguen.

### 4. El agente lo hace todo y no se aprende nada
Con un agente, en dos minutos hay un Dockerfile y un `compose.yaml` que funcionan. El problema llega
después: algo falla en el servidor, el agente propone borrar un volumen, y quien aprueba no sabe
que ahí estaba la base de datos.

**Qué hacen los que avanzan:** aprenden a mano lo básico y luego usan el agente para ir más rápido,
no para no saber. Antes de aprobar una orden, **predicen** qué va a hacer. Son los [capítulos 6 a 8](capitulos/cap6.html).

### 5. Estudiar a ratos largos y separados
Tres horas un domingo y nada hasta el domingo siguiente: se olvida casi todo.

**Qué hacen los que avanzan:** 40 minutos al día, seis días. Ver la [ruta](02-ruta-6-semanas.md).

## Las tres reglas de este curso

1. **Primero a mano, después con el agente.** Dos semanas de órdenes escritas por ti.
2. **Predecir antes de ejecutar.** También cuando la orden la propone el agente.
3. **Poco y diario.** La carga horaria está pensada para eso.

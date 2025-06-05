# BlackStone Ruleta

Una aplicación web moderna y responsiva que genera códigos QR para acceder a una ruleta de premios basados en el monto de la compra.

## Características

- 🧾 Generador de QR con monto de compra
- 🎰 Ruleta de premios interactiva
- 🔒 Tokens JWT para seguridad
- 📱 Diseño responsivo
- 🎨 Interfaz moderna con Material UI

## Requisitos

- Node.js 18.0.0 o superior
- NPM 8.0.0 o superior

## Configuración

1. Clonar el repositorio:
```bash
git clone <url-del-repositorio>
cd blackstone-ruleta
```

2. Instalar dependencias:
```bash
npm install
```

3. Crear archivo de variables de entorno:
Crear un archivo `.env.local` en la raíz del proyecto con el siguiente contenido:
```
JWT_SECRET=tu_clave_secreta_aqui
```

4. Iniciar el servidor de desarrollo:
```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:3000`

## Uso

1. En la página principal, ingrese el monto de la compra en guaraníes
2. Presione "Generar QR" para crear un código QR
3. Escanee el código QR con un dispositivo móvil
4. ¡Gire la ruleta para obtener su premio!

## Tecnologías

- Next.js 14
- React 18
- TypeScript
- Material UI
- JWT para tokens seguros
- QR Code generator
- React Custom Roulette 
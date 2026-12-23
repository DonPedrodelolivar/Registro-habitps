# Registro de hábitos

Aplicación web de seguimiento de hábitos con calendario. Al marcar un hábito, envía un email a la dirección configurada.

Stack: HTML/JS estático + Azure Static Web Apps (plan Free) + Azure Functions (API) + Azure Communication Services (Email).

## Estructura

```
index.html                 Interfaz (calendario y hábitos)
staticwebapp.config.json   Configuración de Static Web Apps
api/package.json           Dependencias de la API
api/notify/function.json   Definición de la función HTTP
api/notify/index.js        Lógica: valida y envía el email
```

## 1. Crear Azure Communication Services

1. En el portal de Azure, crea un recurso **Communication Service** (región cercana, por ejemplo *West Europe*).
2. Crea un recurso **Email Communication Service** y, dentro, un **dominio gestionado por Azure** (`AzureManagedDomain`). Espera a que aparezca como aprovisionado.
3. Conecta el dominio al recurso Communication Service (*Domains → Connect domain*).
4. En el recurso Communication Service, ve a **Settings → Keys** y copia la **cadena de conexión**.
5. Copia la dirección remitente: `DoNotReply@<identificador>.azurecomm.net` (aparece en *MailFrom addresses* del dominio).

> Cuenta de prueba: las suscripciones nuevas pueden tener restricciones de envío. Si el correo no llega, revisa en el recurso de Email si hay límites activos y, si es necesario, añade tu dirección como destinatario verificado.

## 2. Subir el código a GitHub

```bash
git init
git add .
git commit -m "Registro de hábitos"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/registro-habitos.git
git push -u origin main
```

## 3. Crear la Static Web App

1. Portal de Azure → **Create → Static Web App** (plan **Free**).
2. Conéctala a tu repositorio de GitHub (rama `main`).
3. Configura el build así:
   - **App location:** `/`
   - **Api location:** `api`
   - **Output location:** (vacío)
4. Azure creará un workflow de GitHub Actions que despliega la app automáticamente con cada `push`.

## 4. Configurar las variables de entorno

En la Static Web App: **Settings → Environment variables** (o **Configuration**), añade:

| Nombre | Valor |
|---|---|
| `ACS_CONNECTION_STRING` | Cadena de conexión de Communication Services |
| `ACS_SENDER` | `DoNotReply@<id>.azurecomm.net` |
| `ALLOWED_EMAIL` | Tu dirección de correo (la única a la que se enviarán avisos) |
| `NOTIFY_KEY` | Una clave larga y aleatoria que tú elijas |

Para generar una clave segura puedes usar: `node -e "console.log(require('crypto').randomBytes(24).toString('hex'))"`

Guarda los cambios y vuelve a desplegar si Azure lo pide.

## 5. Usar la app

1. Abre la URL de la Static Web App.
2. En **Configuración de email**, introduce tu email (el mismo que `ALLOWED_EMAIL`) y la `NOTIFY_KEY`.
3. Añade hábitos, selecciona un día en el calendario y marca los que hayas cumplido. Recibirás un email por cada hábito marcado.

## Seguridad

- La clave `NOTIFY_KEY` no está en el código; cada usuario la introduce en su navegador.
- La función solo envía correos a `ALLOWED_EMAIL`, así que no puede usarse para enviar spam a otras direcciones.
- Nunca subas las cadenas de conexión ni las claves al repositorio.

## Desarrollo en local (opcional)

```bash
npm install -g @azure/static-web-apps-cli azure-functions-core-tools@4
cd api && npm install && cd ..
swa start . --api-location api
```

Para probar en local, crea `api/local.settings.json` con las variables de entorno (ese archivo no debe subirse a GitHub; añádelo a `.gitignore`).

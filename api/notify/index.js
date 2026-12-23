const { EmailClient } = require("@azure/communication-email");

const json = (status, body) => ({
  status,
  headers: { "Content-Type": "application/json" },
  body,
});

module.exports = async function (context, req) {
  // 1. Comprobar la clave secreta
  const expectedKey = process.env.NOTIFY_KEY;
  if (!expectedKey || req.headers["x-api-key"] !== expectedKey) {
    context.res = json(401, { error: "No autorizado" });
    return;
  }

  // 2. Validar los datos
  const { to, habit, date, time } = req.body || {};
  const allowed = (process.env.ALLOWED_EMAIL || "").toLowerCase();
  if (!to || !habit || !date || typeof to !== "string") {
    context.res = json(400, { error: "Faltan datos" });
    return;
  }
  // Solo se envía a la dirección autorizada, para que la función no sirva como correo abierto
  if (to.trim().toLowerCase() !== allowed) {
    context.res = json(403, { error: "Destinatario no permitido" });
    return;
  }

  const safeHabit = String(habit).slice(0, 100);
  const safeDate = String(date).slice(0, 20);
  const safeTime = String(time || "").slice(0, 10);

  // 3. Enviar el correo con Azure Communication Services
  try {
    const client = new EmailClient(process.env.ACS_CONNECTION_STRING);
    const poller = await client.beginSend({
      senderAddress: process.env.ACS_SENDER,
      content: {
        subject: `Hábito completado: ${safeHabit}`,
        plainText: `Has completado el hábito "${safeHabit}" el ${safeDate} a las ${safeTime}.`,
      },
      recipients: { to: [{ address: allowed }] },
    });
    await poller.pollUntilDone();
    context.res = json(200, { ok: true });
  } catch (err) {
    context.log.error("Error enviando email:", err);
    context.res = json(500, { error: "Error al enviar el email" });
  }
};

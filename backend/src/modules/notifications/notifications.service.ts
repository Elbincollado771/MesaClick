import nodemailer, { Transporter } from 'nodemailer';
import { env } from '../../config/env';

export interface ReservationEmailInput {
  correo: string;
  nombre: string;
  codigo: string;
  fecha: string;
  hora: string;
  cantidadPersonas: number;
  mesaNumero: number;
  token: string;
}

export interface ReservationEmailResult {
  enviado: boolean;
  enlaceGestion: string;
  previewUrl: string | null;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function hasRealSmtpConfig(): boolean {
  const { host, user, pass } = env.smtp;
  return Boolean(
    host &&
    host !== 'smtp.example.com' &&
    user &&
    user !== 'usuario@example.com' &&
    pass &&
    pass !== 'tu_password_smtp',
  );
}

export class NotificationsService {
  private transporterPromise: Promise<{
    transporter: Transporter;
    isEthereal: boolean;
  } | null> | null = null;

  getStatus() {
    return {
      module: 'notifications',
      ready: true,
      smtpConfigured: hasRealSmtpConfig(),
    };
  }

  private async getTransporter() {
    if (!this.transporterPromise) {
      this.transporterPromise = this.initTransporter();
    }
    return this.transporterPromise;
  }

  private async initTransporter(): Promise<{
    transporter: Transporter;
    isEthereal: boolean;
  } | null> {
    if (hasRealSmtpConfig()) {
      return {
        transporter: nodemailer.createTransport({
          host: env.smtp.host,
          port: env.smtp.port,
          secure: env.smtp.port === 465,
          connectionTimeout: 5000,
          greetingTimeout: 5000,
          auth: {
            user: env.smtp.user,
            pass: env.smtp.pass,
          },
        }),
        isEthereal: false,
      };
    }

    try {
      const testAccount = await nodemailer.createTestAccount();
      return {
        transporter: nodemailer.createTransport({
          host: testAccount.smtp.host,
          port: testAccount.smtp.port,
          secure: testAccount.smtp.secure,
          connectionTimeout: 5000,
          greetingTimeout: 5000,
          auth: {
            user: testAccount.user,
            pass: testAccount.pass,
          },
        }),
        isEthereal: true,
      };
    } catch {
      return null;
    }
  }

  async sendReservationEmail(
    input: ReservationEmailInput,
  ): Promise<ReservationEmailResult> {
    const enlaceGestion = `${env.frontendUrl}/reserva/gestionar?token=${encodeURIComponent(input.token)}`;

    if (process.env.DISABLE_EMAIL === 'true' || env.nodeEnv === 'test') {
      return { enviado: false, enlaceGestion, previewUrl: null };
    }

    try {
      const setup = await this.getTransporter();
      if (!setup) {
        console.log(
          `[MesaClick Mail] Sin SMTP disponible. Enlace de gestión para ${input.codigo}: ${enlaceGestion}`,
        );
        return { enviado: false, enlaceGestion, previewUrl: null };
      }

      const nombreSeguro = escapeHtml(input.nombre);
      const info = await setup.transporter.sendMail({
        from: env.smtp.from,
        to: input.correo,
        subject: `MesaClick — Confirma tu reserva ${input.codigo}`,
        text: [
          `Hola ${input.nombre},`,
          `Tu reserva ${input.codigo} quedó registrada:`,
          `- Fecha: ${input.fecha}`,
          `- Hora: ${input.hora}`,
          `- Personas: ${input.cantidadPersonas}`,
          `- Mesa asignada: Mesa ${input.mesaNumero}`,
          ``,
          `Confirma o cancela tu reserva aquí: ${enlaceGestion}`,
        ].join('\n'),
        html: `
          <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;color:#1f2937;">
            <h2 style="color:#4f46e5;">¡Reserva registrada en MesaClick!</h2>
            <p>Hola <strong>${nombreSeguro}</strong>, recibimos tu solicitud con código <strong>${input.codigo}</strong>.</p>
            <ul>
              <li><strong>Fecha:</strong> ${input.fecha}</li>
              <li><strong>Hora:</strong> ${input.hora}</li>
              <li><strong>Personas:</strong> ${input.cantidadPersonas}</li>
              <li><strong>Mesa asignada:</strong> Mesa ${input.mesaNumero}</li>
            </ul>
            <p style="margin:24px 0;">
              <a href="${enlaceGestion}" style="background:#4f46e5;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:bold;">
                Confirmar o cancelar reserva
              </a>
            </p>
            <p style="font-size:12px;color:#6b7280;">Si el botón no funciona, copia este enlace:<br/>${enlaceGestion}</p>
          </div>
        `,
      });

      const rawPreview = setup.isEthereal
        ? nodemailer.getTestMessageUrl(info)
        : false;
      const previewUrl = typeof rawPreview === 'string' ? rawPreview : null;

      console.log(
        `[MesaClick Mail] Correo enviado a ${input.correo} (${input.codigo}). Enlace: ${enlaceGestion}${previewUrl ? ` | Vista previa Ethereal: ${previewUrl}` : ''}`,
      );

      return { enviado: true, enlaceGestion, previewUrl };
    } catch (error) {
      console.error(
        `[MesaClick Mail] No se pudo enviar correo (${input.codigo}). Enlace: ${enlaceGestion}`,
        error,
      );
      return { enviado: false, enlaceGestion, previewUrl: null };
    }
  }
}

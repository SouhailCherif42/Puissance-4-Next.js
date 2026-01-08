import { promises as fs } from 'fs';
import path from 'path';
import mjml2html from 'mjml';
import nodemailer from 'nodemailer';

const transport = nodemailer.createTransport({
  // For dev: use console transport (send to console) or configure SMTP via env
  host: process.env.SMTP_HOST || 'localhost',
  port: Number(process.env.SMTP_PORT || 1025),
  secure: false,
  auth: process.env.SMTP_USER
    ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
    : undefined,
  tls: { rejectUnauthorized: false },
});

export async function sendVerificationEmail(to: string, name: string | null, link: string) {
  // Read the MJML template from the emails folder and replace placeholders
  try {
    const mjmlPath = path.join(process.cwd(), 'emails', 'verify.mjml');
    let mjmlTemplate = await fs.readFile(mjmlPath, 'utf-8');

    mjmlTemplate = mjmlTemplate.replace(/{{\s*name\s*}}/g, name || '');
    mjmlTemplate = mjmlTemplate.replace(/{{\s*link\s*}}/g, link);

    const { html, errors } = mjml2html(mjmlTemplate);
    if (errors && errors.length) {
      console.warn('MJML render warnings:', errors);
    }

    const info = await transport.sendMail({
      from: process.env.EMAIL_FROM || 'no-reply@puissance4.local',
      to,
      subject: 'Vérifiez votre email — Puissance 4',
      html,
      text: `Veuillez vérifier votre email: ${link}`,
    });

    // In dev, nodemailer with localhost:1025 will print to console via maildev/mailhog
    console.log('Sent verification email:', info);
  } catch (err) {
    console.error('Failed to send verification email:', err);
    throw err;
  }
}

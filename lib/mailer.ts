import { promises as fs } from 'fs';
import path from 'path';
import nodemailer from 'nodemailer';

// Configuration du transporteur pour Nodemailer
const transport = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'localhost',
  port: Number(process.env.SMTP_PORT || 1025),
  secure: false, // false = pas SSL, true = SSL
  auth: process.env.SMTP_USER
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
      : undefined,
  tls: { rejectUnauthorized: false },
});

/**
 * Envoie un email de vérification
 * @param to - l'adresse email du destinataire
 * @param name - nom du destinataire
 * @param link - lien de vérification
 */
export async function sendVerificationEmail(to: string, name: string | null, link: string) {
  try {
    // Lire le template HTML
    const htmlPath = path.join(process.cwd(), 'emails', 'verify.html');
    let htmlTemplate = await fs.readFile(htmlPath, 'utf-8');

    // Remplacer les variables {{name}} et {{link}}
    htmlTemplate = htmlTemplate.replace(/{{\s*name\s*}}/g, name || '');
    htmlTemplate = htmlTemplate.replace(/{{\s*link\s*}}/g, link);

    // Envoyer l'email
    const info = await transport.sendMail({
      from: process.env.EMAIL_FROM || 'no-reply@puissance4.local',
      to,
      subject: 'Vérifiez votre email — Puissance 4',
      html: htmlTemplate,
      text: `Veuillez vérifier votre email: ${link}`, // version texte
    });

    console.log('Email envoyé avec succès :', info);
  } catch (err) {
    console.error('Échec de l\'envoi de l\'email :', err);
    throw err;
  }
}

import nodemailer, { type Transporter } from "nodemailer";

/**
 * Mails de la boutique, par SMTP. Le site n'avait aucun envoi de mail avant elle.
 * Variables : SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM.
 */

let transport: Transporter | null = null;

function exiger(nom: string): string {
  const v = process.env[nom];
  if (!v) throw new Error(`${nom} environment variable is required`);
  return v;
}

function transporteur(): Transporter {
  if (!transport) {
    const port = Number(process.env.SMTP_PORT ?? 587);
    transport = nodemailer.createTransport({
      host: exiger("SMTP_HOST"),
      port,
      secure: port === 465,
      auth: { user: exiger("SMTP_USER"), pass: exiger("SMTP_PASS") },
    });
  }
  return transport;
}

export interface Mail {
  a: string;
  sujet: string;
  texte: string;
  /** Le bouton « Répondre » vise cette adresse (le client qui écrit au service client). */
  repondreA?: string;
  pieces?: { nom: string; contenu: Buffer | Uint8Array }[];
}

export async function envoyerMail(m: Mail): Promise<void> {
  await transporteur().sendMail({
    from: exiger("MAIL_FROM"),
    to: m.a,
    subject: m.sujet,
    replyTo: m.repondreA,
    text: m.texte,
    attachments: m.pieces?.map((p) => ({ filename: p.nom, content: Buffer.from(p.contenu) })),
  });
}

/**
 * Un mail transactionnel ne doit jamais faire échouer ce qui l'a déclenché (un
 * paiement déjà encaissé, une expédition) : l'échec part au journal, avec le
 * destinataire et le sujet, et la fonction rend false pour que l'admin l'affiche.
 */
export async function envoyerSansBloquer(m: Mail): Promise<boolean> {
  try {
    await envoyerMail(m);
    return true;
  } catch (cause) {
    console.error(`[mail] échec de « ${m.sujet} » vers ${m.a} :`, cause instanceof Error ? cause.message : cause);
    return false;
  }
}

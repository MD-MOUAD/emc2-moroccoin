import { config } from "../config/app.config";
import { resend } from "./resendClient";

type Params = {
  to: string | string[];
  subject: string;
  text: string;
  html: string;
  from?: string;
};

const mailer_sender =
  config.NODE_ENV === "production"
    ? `no-reply <${config.MAILER_SENDER}>`
    : `no-reply <onboarding@resend.dev>`;

export const sendEmail = async ({
  to,
  from = mailer_sender,
  subject,
  text,
  html,
}: Params) => {
  try {
    console.log("Sending email to", to);
    const mailer_receiver =
      config.NODE_ENV === "production" ? to : "mouadmouadkhanouch@gmail.com";
    const { data, error } = await resend.emails.send({
      from,
      to: Array.isArray(mailer_receiver) ? mailer_receiver : [mailer_receiver],
      text,
      subject,
      html,
    });

    if (error) {
      throw new Error(`Resend error: ${error.message}`);
    }

    return data;
  } catch (err) {
    console.error("Failed to send email:", err);
  }
};

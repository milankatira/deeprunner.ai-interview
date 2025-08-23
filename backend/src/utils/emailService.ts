import logger from "./logger";

interface EmailOptions {
  to: string;
  subject: string;
  text: string;
}

export const sendEmail = (options: EmailOptions) => {
  logger.info('---- Sending Email ----');
  logger.info(`To: ${options.to}`);
  logger.info(`Subject: ${options.subject}`);
  logger.info(`Text: ${options.text}`);
  logger.info('-----------------------');
};
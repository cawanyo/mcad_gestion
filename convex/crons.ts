import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

// Rappel la veille de chaque service à 20h (heure de Paris). Le cron est
// calé sur l'horloge (:00, :15, :30, :45) : le premier passage après 20h00
// envoie les rappels, les suivants rattrapent les affectations tardives.
crons.cron(
  "eve-of-service-reminders",
  "*/15 * * * *",
  internal.reminders.checkAndSendEveReminders,
  {}
);

export default crons;

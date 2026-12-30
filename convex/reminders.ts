import { internalMutation, mutation, MutationCtx } from "./_generated/server";
import { v } from "convex/values";
import { Id } from "./_generated/dataModel";
import { notifyUser } from "./lib/notify";
import { requireAuth } from "./lib/auth";

/** Heure (Paris) du rappel envoyé la veille de chaque service. */
export const REMINDER_HOUR = 20;

/**
 * Horodatage (ms epoch) de la veille d'un événement à REMINDER_HOUR heure de
 * Paris, heure d'été comprise.
 */
export function getEveReminderTimestamp(eventStartsAt: number): number {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: "Europe/Paris",
    year: "numeric",
    month: "numeric",
    day: "numeric",
  });
  const parts = formatter.formatToParts(new Date(eventStartsAt));
  const year = parseInt(parts.find((p) => p.type === "year")!.value, 10);
  const month = parseInt(parts.find((p) => p.type === "month")!.value, 10);
  const day = parseInt(parts.find((p) => p.type === "day")!.value, 10);

  // Start from REMINDER_HOUR UTC the day before, then shift by Paris' offset.
  let candidate = Date.UTC(year, month - 1, day - 1, REMINDER_HOUR, 0, 0);
  const parisHour = parseInt(
    new Intl.DateTimeFormat("en-US", {
      timeZone: "Europe/Paris",
      hour: "numeric",
      hourCycle: "h23",
    }).format(new Date(candidate)),
    10
  );
  candidate -= (parisHour - REMINDER_HOUR) * 3600 * 1000;
  return candidate;
}

/**
 * Formatage de l'horaire en français (ex: "09:30 à 11:30").
 */
function formatEventTime(startsAt: number, endsAt?: number): string {
  const timeFormatter = new Intl.DateTimeFormat("fr-FR", {
    timeZone: "Europe/Paris",
    hour: "2-digit",
    minute: "2-digit",
  });
  const startStr = timeFormatter.format(new Date(startsAt));
  if (!endsAt) return startStr;
  const endStr = timeFormatter.format(new Date(endsAt));
  return `${startStr} à ${endStr}`;
}

async function doCheckAndSendEveReminders(ctx: MutationCtx, force = false) {
  const now = Date.now();

  // Services in the next 36 h; each one is reminded once its eve at
  // REMINDER_HOUR (Paris) has passed. Runs every 15 min, so a run that is
  // missed, or an assignment made after 20h, is caught by the next one.
  const upcomingEvents = await ctx.db
    .query("events")
    .withIndex("startsAt", (q) => q.gte("startsAt", now).lte("startsAt", now + 36 * 3600 * 1000))
    .collect();

  let sentCount = 0;

  for (const event of upcomingEvents) {
    if (event.status === "CANCELLED") continue;
    if (!force && now < getEveReminderTimestamp(event.startsAt)) continue;

    const assignments = await ctx.db
      .query("assignments")
      .withIndex("eventId", (q) => q.eq("eventId", event._id))
      .collect();

    for (const assignment of assignments) {
      if (await sendReminder(ctx, assignment._id)) sentCount++;
    }
  }

  return { success: true, sentCount };
}

// Sends one assignment's reminder unless it is cancelled or already sent.
// The serviceValidations row is the "sent" marker: it is created here when
// missing, otherwise the 15-minute cron would send the same reminder again.
async function sendReminder(ctx: MutationCtx, assignmentId: Id<"assignments">): Promise<boolean> {
  const assignment = await ctx.db.get(assignmentId);
  if (!assignment || assignment.status === "CANCELLED" || assignment.status === "DECLINED") return false;

  const event = await ctx.db.get(assignment.eventId);
  if (!event || event.status === "CANCELLED") return false;

  const validation = await ctx.db
    .query("serviceValidations")
    .withIndex("eventUserPole", (q) =>
      q.eq("eventId", assignment.eventId).eq("userId", assignment.userId).eq("poleId", assignment.poleId)
    )
    .first();
  if (validation?.reminderSentAt) return false;

  const [user, pole] = await Promise.all([ctx.db.get(assignment.userId), ctx.db.get(assignment.poleId)]);
  if (!user || !pole) return false;

  const timeStr = formatEventTime(event.startsAt, event.endsAt);
  await notifyUser(ctx, {
    userId: assignment.userId,
    title: `Demain : ${event.title}`,
    message: `${user.firstName ? `${user.firstName}, vous` : "Vous"} servez demain avec le pôle ${pole.name}, ${timeStr}. Bon service !`,
    type: "SERVICE_REMINDER",
    linkUrl: `/calendar?eventId=${event._id}`,
  });

  const sentAt = Date.now();
  if (validation) {
    await ctx.db.patch(validation._id, {
      reminderSentAt: sentAt,
      reminderCount: (validation.reminderCount || 0) + 1,
      updatedAt: sentAt,
    });
  } else {
    await ctx.db.insert("serviceValidations", {
      eventId: assignment.eventId,
      userId: assignment.userId,
      poleId: assignment.poleId,
      status: "PENDING",
      reminderSentAt: sentAt,
      reminderCount: 1,
      updatedAt: sentAt,
    });
  }
  return true;
}

/**
 * Envoi ponctuel de rappel pour une affectation individuelle (scheduler runAt)
 */
// No longer scheduled (the cron covers every assignment), but jobs queued by
// older code still call it: send only if it is really the eve at 20h, so a
// job queued for 18h or for a since-moved service doesn't fire early.
export const sendReminderForSingleAssignment = internalMutation({
  args: { assignmentId: v.id("assignments") },
  handler: async (ctx, { assignmentId }) => {
    const assignment = await ctx.db.get(assignmentId);
    const event = assignment ? await ctx.db.get(assignment.eventId) : null;
    if (!event) return { skipped: true };
    const now = Date.now();
    if (now < getEveReminderTimestamp(event.startsAt) || now >= event.startsAt) return { skipped: true };
    return { sent: await sendReminder(ctx, assignmentId) };
  },
});

/**
 * Exécuté automatiquement par le cron pour vérifier et envoyer les rappels de veille à 20h
 */
export const checkAndSendEveReminders = internalMutation({
  args: { force: v.optional(v.boolean()) },
  handler: async (ctx, { force }) => {
    return await doCheckAndSendEveReminders(ctx, force || false);
  },
});

/**
 * Déclenchement manuel ou test pour responsables/admins
 */
export const triggerEveRemindersNow = mutation({
  args: {},
  handler: async (ctx) => {
    await requireAuth(ctx);
    return await doCheckAndSendEveReminders(ctx, true);
  },
});

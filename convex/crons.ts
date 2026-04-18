import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";
import { internalAction } from "./_generated/server";

// ── Cron: check every minute for messages ready to be delivered ───────────────
export const checkDeliveries = internalAction({
  args: {},
  handler: async (ctx) => {
    // Get all messages that are past their delivery time but not yet delivered
    const pending = await ctx.runQuery(internal.messages.getPendingDeliveries, {});

    for (const message of pending) {
      // Mark as delivered in the database
      await ctx.runMutation(internal.messages.markDelivered, {
        messageId: message._id,
      });

      // Send email notification if user opted in
      if (message.emailNotification) {
        await ctx.runAction(internal.delivery.sendDeliveryEmail, {
          messageId: message._id,
          userId: message.userId,
          title: message.title,
        });
      }
    }
  },
});

const crons = cronJobs();

// Run delivery check every minute (like node-cron)
crons.interval(
  "check message deliveries",
  { minutes: 1 },
  internal.crons.checkDeliveries,
  {}
);

export default crons;

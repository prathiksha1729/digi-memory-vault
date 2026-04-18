import { v } from "convex/values";
import { mutation, query, internalMutation, internalQuery } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

// ── Create a new time-locked message ──────────────────────────────────────────
export const create = mutation({
  args: {
    title: v.string(),
    encryptedContent: v.string(), // Already AES-encrypted on the client
    deliveryTime: v.number(),
    emotion: v.union(
      v.literal("Happy"),
      v.literal("Sad"),
      v.literal("Motivated"),
      v.literal("Nostalgic"),
      v.literal("Hopeful")
    ),
    isSurprise: v.optional(v.boolean()),
    isPublic: v.optional(v.boolean()),
    emailNotification: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    return await ctx.db.insert("messages", {
      userId,
      title: args.title,
      encryptedContent: args.encryptedContent,
      deliveryTime: args.deliveryTime,
      isDelivered: args.deliveryTime <= Date.now(), // immediately delivered if past
      emotion: args.emotion,
      isSurprise: args.isSurprise,
      isPublic: args.isPublic,
      emailNotification: args.emailNotification,
    });
  },
});

// ── List all messages for the current user ────────────────────────────────────
export const listMine = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    return await ctx.db
      .query("messages")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .collect();
  },
});

// ── Dashboard stats ───────────────────────────────────────────────────────────
export const getStats = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    const all = await ctx.db
      .query("messages")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    const delivered = all.filter((m) => m.isDelivered);
    const pending = all.filter((m) => !m.isDelivered);

    // Emotion breakdown for pie chart
    const emotionCounts: Record<string, number> = {};
    for (const m of all) {
      emotionCounts[m.emotion] = (emotionCounts[m.emotion] || 0) + 1;
    }

    // Monthly creation trend (last 6 months) for bar chart
    const now = Date.now();
    const monthlyData: Record<string, number> = {};
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now);
      d.setMonth(d.getMonth() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      monthlyData[key] = 0;
    }
    for (const m of all) {
      const d = new Date(m._creationTime);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      if (key in monthlyData) monthlyData[key]++;
    }

    return {
      total: all.length,
      delivered: delivered.length,
      pending: pending.length,
      emotionCounts,
      monthlyData,
    };
  },
});

// ── Delete a message ──────────────────────────────────────────────────────────
export const remove = mutation({
  args: { messageId: v.id("messages") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const message = await ctx.db.get(args.messageId);
    if (!message || message.userId !== userId) throw new Error("Not authorized");

    await ctx.db.delete(args.messageId);
  },
});

// ── Internal: get all undelivered messages past their delivery time ───────────
export const getPendingDeliveries = internalQuery({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    return await ctx.db
      .query("messages")
      .withIndex("by_delivered_and_time", (q) =>
        q.eq("isDelivered", false).lt("deliveryTime", now)
      )
      .collect();
  },
});

// ── Internal: mark a message as delivered ────────────────────────────────────
export const markDelivered = internalMutation({
  args: { messageId: v.id("messages") },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.messageId, {
      isDelivered: true,
      deliveredAt: Date.now(),
    });
  },
});

// ── Internal: get user email for notification ─────────────────────────────────
export const getUserEmail = internalQuery({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.userId);
    return { email: user?.email ?? null, name: user?.name ?? "Friend" };
  },
});

// ── Public messages (delivered + public) ─────────────────────────────────────
export const listPublic = query({
  args: {},
  handler: async (ctx) => {
    const all = await ctx.db.query("messages").order("desc").collect();
    return all.filter((m) => m.isPublic && m.isDelivered).slice(0, 20);
  },
});

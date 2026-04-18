import { defineSchema, defineTable } from "convex/server";
import { authTables } from "@convex-dev/auth/server";
import { v } from "convex/values";

const applicationTables = {
  messages: defineTable({
    userId: v.id("users"),
    title: v.string(),
    // AES-encrypted content stored as string (encrypted on client)
    encryptedContent: v.string(),
    deliveryTime: v.number(), // Unix timestamp in ms
    isDelivered: v.boolean(),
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
    deliveredAt: v.optional(v.number()),
  })
    .index("by_user", ["userId"])
    .index("by_user_and_delivered", ["userId", "isDelivered"])
    .index("by_delivered_and_time", ["isDelivered", "deliveryTime"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});

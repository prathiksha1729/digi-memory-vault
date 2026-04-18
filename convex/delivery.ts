"use node";
// Node.js action for sending email notifications via Resend
import { internalAction } from "./_generated/server";
import { internal } from "./_generated/api";
import { v } from "convex/values";
import { Resend } from "resend";

// ── Send email notification when a message is delivered ───────────────────────
export const sendDeliveryEmail = internalAction({
  args: {
    messageId: v.id("messages"),
    userId: v.id("users"),
    title: v.string(),
  },
  handler: async (ctx, args) => {
    // Get user email
    const user = await ctx.runQuery(internal.messages.getUserEmail, {
      userId: args.userId,
    });

    if (!user?.email) return;

    // Ensure API key exists — skip silently if not configured
    if (!process.env.RESEND_API_KEY) {
      console.log("RESEND_API_KEY not set, skipping email notification");
      return;
    }

    const resend = new Resend(process.env.RESEND_API_KEY);

    try {
      await resend.emails.send({
        // ✅ Use this for testing (works without domain setup)
        from: "onboarding@resend.dev",

        // 👉 After verifying your domain in Resend, switch to:
        // from: "Digital Memory Vault <noreply@memvault.app>",

        to: user.email,
        subject: `🔓 Your memory "${args.title}" has been unlocked!`,
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 24px;">
            <h1 style="color: #7c3aed;">🗝️ Digital Memory Vault</h1>
            <p>Hi ${user.name ?? "there"},</p>
            <p>Your time-locked memory <strong>"${args.title}"</strong> has just been unlocked!</p>
            <p>Log in to your vault to read your message from the past.</p>
            <a href="${process.env.SITE_URL ?? "https://your-app.com"}" 
               style="display:inline-block;background:#7c3aed;color:white;padding:12px 24px;border-radius:8px;text-decoration:none;margin-top:16px;">
              Open My Vault
            </a>
            <p style="color:#888;margin-top:24px;font-size:12px;">
              Digital Memory Vault — Messages from your past self
            </p>
          </div>
        `,
      });

      console.log("✅ Email sent successfully to:", user.email);
    } catch (error) {
      console.error("❌ Failed to send email:", error);
      throw error;
    }
  },
});
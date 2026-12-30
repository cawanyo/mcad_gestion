import { convexAuth, createAccount, retrieveAccount, modifyAccountCredentials } from "@convex-dev/auth/server";
import { ConvexCredentials } from "@convex-dev/auth/providers/ConvexCredentials";
import bcrypt from "bcryptjs";
import { v, ConvexError } from "convex/values";
import { normalizePhone } from "./phone";
import { internal } from "./_generated/api";
import { action, internalQuery, type ActionCtx } from "./_generated/server";
import { requireAuth } from "./lib/auth";

const PROVIDER_ID = "phone-password";

export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
  providers: [
    ConvexCredentials({
      id: PROVIDER_ID,
      // Convex Auth calls hashSecret/verifySecret inside its `auth:store`
      // *mutation*, which has a hard 1s limit — bcrypt there started timing
      // out and blocked every login. So bcrypt runs in the action instead
      // (see verifyPassword/hashPassword below): callers always hand
      // createAccount/modifyAccountCredentials an already-bcrypted secret,
      // and never pass a secret to retrieveAccount.
      crypto: {
        hashSecret: async (secret) => secret,
        verifySecret: async (secret, hash) => bcrypt.compareSync(secret, hash),
      },
      authorize: async (params, ctx) => {
        const phone = normalizePhone(String(params.phone ?? ""));
        const password = String(params.password ?? "");
        const flow = String(params.flow ?? "signIn");

        if (!phone || !password) {
          throw new ConvexError("Numéro de téléphone et mot de passe requis.");
        }

        if (flow === "signUp") {
          const firstName = String(params.firstName ?? "").trim();
          const lastName = String(params.lastName ?? "").trim();
          // ConvexError so the message reaches the page in production too
          // (plain Error messages are redacted to "Server Error").
          if (!firstName || !lastName) {
            throw new ConvexError("Prénom et nom requis.");
          }
          if (password.length < 4) {
            throw new ConvexError("Le mot de passe doit comporter au moins 4 caractères.");
          }
          const existing = await ctx.runQuery(internal.auth.getAccountSecret, { phone });
          if (existing) {
            throw new ConvexError("Ce numéro est déjà inscrit. Connectez-vous ou demandez à un responsable de réinitialiser votre mot de passe.");
          }

          const birthDateRaw = params.birthDate ? String(params.birthDate) : "";
          const departmentId = await ctx.runQuery(internal.registration.getDefaultDepartmentId, {});

          const { user } = await createAccount(ctx, {
            provider: PROVIDER_ID,
            account: { id: phone, secret: hashPassword(password) },
            profile: {
              phone,
              firstName,
              lastName,
              gender: params.gender ? String(params.gender) : "HOMME",
              role: "MEMBER",
              status: "ACTIVE",
              avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(firstName + lastName)}`,
              // Spread in rather than set to `undefined`: Convex documents
              // don't have a concept of a field explicitly set to
              // undefined, only present-or-absent.
              ...(birthDateRaw ? { birthDate: new Date(birthDateRaw).getTime() } : {}),
              ...(departmentId ? { departmentId } : {}),
            },
          });

          const poleIds = Array.isArray(params.poleIds) ? (params.poleIds as string[]) : [];
          await ctx.runMutation(internal.registration.completeSignUp, {
            userId: user._id,
            poleIds,
            motivation: params.motivation ? String(params.motivation) : undefined,
          });

          return { userId: user._id };
        }

        await verifyPassword(ctx, phone, password);
        const { user } = await retrieveAccount(ctx, {
          provider: PROVIDER_ID,
          account: { id: phone },
        });
        return { userId: user._id };
      },
    }),
  ],
});

export function hashPassword(password: string): string {
  return bcrypt.hashSync(password, 10);
}

export const getAccountSecret = internalQuery({
  args: { phone: v.string() },
  handler: async (ctx, { phone }) => {
    const account = await ctx.db
      .query("authAccounts")
      .withIndex("providerAndAccountId", (q) =>
        q.eq("provider", PROVIDER_ID).eq("providerAccountId", phone),
      )
      .unique();
    return account ? { secret: account.secret ?? "" } : null;
  },
});

// Runs bcrypt in the calling action (no 1s mutation limit). Throws the same
// error names Convex Auth's retrieveAccount would.
export async function verifyPassword(ctx: ActionCtx, phone: string, password: string) {
  const account = await ctx.runQuery(internal.auth.getAccountSecret, { phone });
  if (!account) throw new Error("InvalidAccountId");
  if (!account.secret || !bcrypt.compareSync(password, account.secret)) {
    throw new Error("InvalidSecret");
  }
}

// Internal: resolves and authorizes the reset-password action's target.
// modifyAccountCredentials only runs from an action (it needs
// ActionCtx to reach the authAccounts table through the auth
// component), and actions have no ctx.db of their own — so the
// SUPER_ADMIN check and the phone lookup both happen here first.
export const getPasswordResetTarget = internalQuery({
  args: { targetUserId: v.id("users") },
  handler: async (ctx, { targetUserId }) => {
    const actor = await requireAuth(ctx);
    if (actor.role !== "SUPER_ADMIN") {
      throw new ConvexError("Réservé aux super administrateurs.");
    }
    const target = await ctx.db.get(targetUserId);
    if (!target) throw new ConvexError("Membre introuvable.");
    if (!target.phone) throw new ConvexError("Ce membre n'a pas de numéro de téléphone associé.");
    return { phone: target.phone };
  },
});

export const adminResetPassword = action({
  args: { targetUserId: v.id("users"), newPassword: v.string() },
  handler: async (ctx, { targetUserId, newPassword }): Promise<{ success: true }> => {
    const trimmed = newPassword.trim();
    if (trimmed.length < 4) {
      throw new ConvexError("Le mot de passe doit comporter au moins 4 caractères.");
    }

    const { phone } = await ctx.runQuery(internal.auth.getPasswordResetTarget, { targetUserId });

    await modifyAccountCredentials(ctx, {
      provider: PROVIDER_ID,
      account: { id: phone, secret: hashPassword(trimmed) },
    });

    return { success: true };
  },
});

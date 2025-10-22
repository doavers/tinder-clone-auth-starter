import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { user, verification, session, account } from "@/db/schema/auth";
import { eq } from "drizzle-orm";
import crypto from "crypto";
import { auth } from "@/lib/auth";

export async function POST(request: NextRequest) {
    try {
        const { token, password } = await request.json();

        if (!token || !password) {
            return NextResponse.json(
                { error: "Reset token and password are required" },
                { status: 400 }
            );
        }

        // Validate password strength
        if (password.length < 8) {
            return NextResponse.json(
                { error: "Password must be at least 8 characters long" },
                { status: 400 }
            );
        }

        if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)) {
            return NextResponse.json(
                { error: "Password must contain at least one uppercase letter, one lowercase letter, and one number" },
                { status: 400 }
            );
        }

        // Hash the token to compare with stored value
        const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

        // Check if token exists and is not expired
        const existingToken = await db
            .select()
            .from(verification)
            .where(eq(verification.value, hashedToken))
            .limit(1);

        if (existingToken.length === 0) {
            return NextResponse.json(
                { error: "Invalid reset token" },
                { status: 400 }
            );
        }

        const resetToken = existingToken[0];

        // Check if token has expired
        if (new Date() > resetToken.expiresAt) {
            // Clean up expired token
            await db.delete(verification).where(eq(verification.id, resetToken.id));
            return NextResponse.json(
                { error: "Reset token has expired" },
                { status: 400 }
            );
        }

        // Find the user by email
        const userToUpdate = await db
            .select()
            .from(user)
            .where(eq(user.email, resetToken.identifier))
            .limit(1);

        if (userToUpdate.length === 0) {
            return NextResponse.json(
                { error: "User not found" },
                { status: 404 }
            );
        }

        // Hash the new password using better-auth's internal method
        const hashedPassword = await auth.options.password?.hash?.(password);

        if (!hashedPassword) {
            return NextResponse.json(
                { error: "Failed to hash password" },
                { status: 500 }
            );
        }

        // Update the user's password
        await db
            .update(user)
            .set({
                updatedAt: new Date(),
            })
            .where(eq(user.id, userToUpdate[0].id));

        // Update the account password
        await db
            .update(account)
            .set({
                password: hashedPassword,
                updatedAt: new Date(),
            })
            .where(eq(account.userId, userToUpdate[0].id));

        // Invalidate all existing sessions for this user (force re-authentication)
        await db.delete(session).where(eq(session.userId, userToUpdate[0].id));

        // Mark the reset token as used by deleting it
        await db.delete(verification).where(eq(verification.id, resetToken.id));

        return NextResponse.json({
            message: "Password has been reset successfully",
        });

    } catch (error) {
        console.error("Password reset error:", error);
        return NextResponse.json(
            { error: "An unexpected error occurred" },
            { status: 500 }
        );
    }
}
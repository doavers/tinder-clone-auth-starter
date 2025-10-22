import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { verification } from "@/db/schema/auth";
import { eq } from "drizzle-orm";
import crypto from "crypto";

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const token = searchParams.get("token");

        if (!token) {
            return NextResponse.json(
                { error: "Reset token is required" },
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

        return NextResponse.json({
            valid: true,
            email: resetToken.identifier,
        });

    } catch (error) {
        console.error("Token validation error:", error);
        return NextResponse.json(
            { error: "An unexpected error occurred" },
            { status: 500 }
        );
    }
}
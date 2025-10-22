import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { user, verification } from "@/db/schema/auth";
import { eq } from "drizzle-orm";
import { Resend } from "resend";
import crypto from "crypto";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: NextRequest) {
    try {
        const { email } = await request.json();

        if (!email) {
            return NextResponse.json(
                { error: "Email is required" },
                { status: 400 }
            );
        }

        // Check if user exists
        const existingUser = await db
            .select()
            .from(user)
            .where(eq(user.email, email))
            .limit(1);

        if (existingUser.length === 0) {
            // Generic success message to prevent user enumeration
            return NextResponse.json({
                message: "If an account with that email exists, a password reset link has been sent."
            });
        }

        // Generate secure reset token
        const resetToken = crypto.randomBytes(32).toString("hex");
        const hashedToken = crypto.createHash("sha256").update(resetToken).digest("hex");

        // Set expiration to 1 hour from now
        const expiresAt = new Date();
        expiresAt.setHours(expiresAt.getHours() + 1);

        // Clean up any existing reset tokens for this user
        await db
            .delete(verification)
            .where(eq(verification.identifier, email));

        // Store the hashed token in the verification table
        await db.insert(verification).values({
            id: crypto.randomUUID(),
            identifier: email,
            value: hashedToken,
            expiresAt,
        });

        // Create reset URL - use the current request's origin for flexibility
        const baseUrl = request.nextUrl.origin;
        const resetUrl = `${baseUrl}/reset-password/${resetToken}`;

        // Send reset email
        try {
            const emailResponse = await resend.emails.send({
                from: process.env.FROM_EMAIL_ADDRESS || "onboarding@resend.dev",
                to: email,
                subject: "Reset your password",
                html: `
                    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                        <div style="text-align: center; margin-bottom: 30px;">
                            <h1 style="color: #333; margin-bottom: 10px;">Reset Your Password</h1>
                            <p style="color: #666;">You requested a password reset for your account</p>
                        </div>

                        <div style="background: #f8f9fa; padding: 30px; border-radius: 8px; margin-bottom: 30px;">
                            <p style="color: #333; margin-bottom: 20px;">
                                Hi ${existingUser[0].name || "there"},
                            </p>
                            <p style="color: #666; line-height: 1.6; margin-bottom: 25px;">
                                We received a request to reset the password for your account.
                                Click the button below to set a new password:
                            </p>

                            <div style="text-align: center;">
                                <a href="${resetUrl}"
                                   style="background: #007bff; color: white; padding: 12px 30px;
                                          text-decoration: none; border-radius: 5px; display: inline-block;
                                          font-weight: bold; margin: 20px 0;">
                                    Reset Password
                                </a>
                            </div>

                            <p style="color: #666; font-size: 14px; margin-top: 25px;">
                                This link will expire in 1 hour for security reasons.
                            </p>
                        </div>

                        <div style="border-top: 1px solid #eee; padding-top: 20px; text-align: center;">
                            <p style="color: #999; font-size: 14px; margin-bottom: 10px;">
                                If you didn't request this password reset, you can safely ignore this email.
                            </p>
                            <p style="color: #999; font-size: 14px;">
                                Your password will remain unchanged unless you click the reset link above.
                            </p>
                        </div>

                        <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee;">
                            <p style="color: #999; font-size: 12px;">
                                This is an automated message, please do not reply to this email.
                            </p>
                        </div>
                    </div>
                `,
            });

            if (emailResponse.error) {
                console.error("Email sending error:", emailResponse.error);
                // Still return success to prevent user enumeration, but log the error
                return NextResponse.json({
                    message: "If an account with that email exists, a password reset link has been sent."
                });
            }
        } catch (emailError) {
            console.error("Email service error:", emailError);
            // Still return success to prevent user enumeration
            return NextResponse.json({
                message: "If an account with that email exists, a password reset link has been sent."
            });
        }

        return NextResponse.json({
            message: "If an account with that email exists, a password reset link has been sent."
        });

    } catch (error) {
        console.error("Forgot password error:", error);
        return NextResponse.json(
            { error: "An unexpected error occurred" },
            { status: 500 }
        );
    }
}
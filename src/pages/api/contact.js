import { Resend } from "resend";

function escapeHtml(value) {
    return value.replace(/[&<>"']/g, (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
    })[character]);
}

export const prerender = false;

export async function POST({ request, redirect }) {
    const formData = await request.formData();

    if (formData.get("extra_field_c71")) {
        return redirect("/thanks", 303);
    }

    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const message = String(formData.get("message") ?? "").trim();
    const emailLooksValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (
        !name ||
        !emailLooksValid ||
        !message ||
        name.length > 100 ||
        message.length > 2000
    ) {
        return redirect("/error", 303);
    }

    const RESEND_API_KEY = process.env.RESEND_API_KEY || import.meta.env.RESEND_API_KEY;
    const CONTACT_TO_EMAIL = process.env.CONTACT_TO_EMAIL || import.meta.env.CONTACT_TO_EMAIL;
    if (!RESEND_API_KEY || !CONTACT_TO_EMAIL) {
        console.error("Missing RESEND_API_KEY or CONTACT_TO_EMAIL");
        return redirect("/error", 303);
    }

    const resend = new Resend(RESEND_API_KEY);
    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safeMessage = escapeHtml(message).replace(/\r\n|\r|\n/g, "<br>");
    const { error } = await resend.emails.send({
        from: "Website Contact <onboarding@resend.dev>",
        to: CONTACT_TO_EMAIL,
        replyTo: email,
        subject: "New message from your website",
        text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
        html: `
            <div style="margin:0;padding:32px 16px;background-color:#f1f5f9;font-family:Arial,Helvetica,sans-serif;color:#0f172a;">
                <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:600px;margin:0 auto;background-color:#ffffff;border-collapse:collapse;">
                    <tr>
                        <td style="padding:24px 28px;background-color:#020617;border-bottom:3px solid #22d3ee;">
                            <span style="font-size:22px;font-weight:700;letter-spacing:2px;color:#22d3ee;">CARL<span style="color:#facc15;">.</span></span>
                            <div style="margin-top:12px;font-size:12px;font-weight:700;letter-spacing:2px;color:#cbd5e1;">NEW WEBSITE MESSAGE</div>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:28px;">
                            <h1 style="margin:0 0 20px;font-size:22px;line-height:1.3;color:#0f172a;">You received a new message</h1>
                            <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse:collapse;">
                                <tr>
                                    <td style="padding:0 0 6px;font-size:12px;font-weight:700;letter-spacing:1px;color:#64748b;">FROM</td>
                                </tr>
                                <tr>
                                    <td style="padding:0 0 18px;font-size:16px;font-weight:700;color:#0f172a;">${safeName}</td>
                                </tr>
                                <tr>
                                    <td style="padding:0 0 6px;font-size:12px;font-weight:700;letter-spacing:1px;color:#64748b;">EMAIL</td>
                                </tr>
                                <tr>
                                    <td style="padding:0 0 22px;font-size:15px;">
                                        <a href="mailto:${safeEmail}" style="color:#0891b2;text-decoration:underline;">${safeEmail}</a>
                                    </td>
                                </tr>
                            </table>
                            <div style="padding:18px 20px;border-left:3px solid #22d3ee;background-color:#f8fafc;font-size:15px;line-height:1.7;color:#334155;">${safeMessage}</div>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:16px 28px;border-top:1px solid #e2e8f0;font-size:12px;color:#64748b;">Portfolio contact form</td>
                    </tr>
                </table>
            </div>
        `,
    });

    if (error) {
        console.error(error);
        return redirect("/error", 303);
    }
    return redirect("/thanks", 303);
}
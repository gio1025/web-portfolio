const MAX_BODY_BYTES = 12_000;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function jsonResponse(body, status = 200) {
    return new Response(JSON.stringify(body), {
        status,
        headers: {
            "Cache-Control": "no-store",
            "Content-Type": "application/json; charset=utf-8",
            "X-Content-Type-Options": "nosniff"
        }
    });
}

async function readJsonBody(request) {
    if (!request.body) {
        return { error: "A request body is required.", status: 400 };
    }

    const reader = request.body.getReader();
    const chunks = [];
    let size = 0;

    try {
        while (true) {
            const { done, value } = await reader.read();
            if (done) {
                break;
            }

            size += value.byteLength;
            if (size > MAX_BODY_BYTES) {
                try {
                    await reader.cancel();
                } catch (error) {
                    console.error("Could not cancel an oversized contact request.", error);
                }
                return { error: "The message is too large.", status: 413 };
            }

            chunks.push(value);
        }
    } catch (error) {
        console.error("Could not read the contact form request body.", error);
        return { error: "The request could not be read.", status: 400 };
    }

    const body = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) {
        body.set(chunk, offset);
        offset += chunk.byteLength;
    }

    try {
        return { value: JSON.parse(new TextDecoder().decode(body)) };
    } catch {
        return { error: "The request body must be valid JSON.", status: 400 };
    }
}

function getStringField(body, name) {
    if (typeof body[name] !== "string") {
        return "";
    }
    return body[name].trim();
}

export async function onRequest({ request, env }) {
    if (request.method !== "POST") {
        return jsonResponse({ error: "Method not allowed." }, 405);
    }

    const requestOrigin = request.headers.get("Origin");
    if (requestOrigin && requestOrigin !== new URL(request.url).origin) {
        return jsonResponse({ error: "Request origin is not allowed." }, 403);
    }

    const contentType = request.headers.get("Content-Type")?.split(";", 1)[0].trim().toLowerCase();
    if (contentType !== "application/json") {
        return jsonResponse({ error: "Content-Type must be application/json." }, 415);
    }

    const parsedBody = await readJsonBody(request);
    if (parsedBody.error) {
        return jsonResponse({ error: parsedBody.error }, parsedBody.status);
    }

    const body = parsedBody.value;
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        return jsonResponse({ error: "The request body must be an object." }, 400);
    }

    const website = getStringField(body, "website");
    if (website) {
        return jsonResponse({ error: "The message could not be accepted." }, 400);
    }

    const name = getStringField(body, "name").replace(/[\r\n]+/g, " ");
    const email = getStringField(body, "email");
    const subject = getStringField(body, "subject").replace(/[\r\n]+/g, " ");
    const message = getStringField(body, "message");

    if (!name || !email || !subject || !message) {
        return jsonResponse({ error: "Please complete all required fields." }, 400);
    }

    if (name.length > 80 || email.length > 254 || subject.length > 120 || message.length > 5000) {
        return jsonResponse({ error: "Please shorten the message fields and try again." }, 400);
    }

    if (!EMAIL_PATTERN.test(email)) {
        return jsonResponse({ error: "Enter a valid email address." }, 400);
    }

    if (!env.RESEND_API_KEY || !env.CONTACT_EMAIL || !env.RESEND_FROM_EMAIL) {
        console.error("Contact form email configuration is incomplete.");
        return jsonResponse({ error: "The contact form is temporarily unavailable." }, 503);
    }

    let providerResponse;
    try {
        providerResponse = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${env.RESEND_API_KEY}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                from: env.RESEND_FROM_EMAIL,
                to: [env.CONTACT_EMAIL],
                reply_to: email,
                subject: `Portfolio inquiry: ${subject}`,
                text: `Name: ${name}\nReply email: ${email}\n\nMessage:\n${message}`
            })
        });
    } catch (error) {
        console.error("Contact form email provider request failed.", error);
        return jsonResponse({ error: "Your message could not be sent. Please try again later." }, 502);
    }

    if (!providerResponse.ok) {
        console.error("Contact form email provider returned status", providerResponse.status);
        return jsonResponse({ error: "Your message could not be sent. Please try again later." }, 502);
    }

    return jsonResponse({ message: "Your message was sent. Thank you!" });
}

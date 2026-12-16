import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS"
};

function respond(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" }
  });
}

function escapeHtml(value: string) {
  const entities: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  };
  return value.replace(/[&<>"']/g, (character) => entities[character] || character);
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (request.method !== "POST") {
    return respond(405, { error: "Method not allowed." });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const resendApiKey = Deno.env.get("RESEND_API_KEY");
  const fromEmail = Deno.env.get("RESEND_FROM_EMAIL");
  const inboxEmail = Deno.env.get("CONTACT_INBOX_EMAIL") || "husaynomar2020@gmail.com";
  if (!supabaseUrl || !serviceRoleKey || !resendApiKey || !fromEmail) {
    console.error("Contact notification is missing required server configuration.");
    return respond(503, { error: "Contact email is not configured." });
  }

  let messageId = "";
  try {
    const body = await request.json();
    messageId = String(body.message_id || "");
  } catch {
    return respond(400, { error: "A valid contact message ID is required." });
  }
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(messageId)) {
    return respond(400, { error: "A valid contact message ID is required." });
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false }
  });
  const { data: message, error: messageError } = await supabase
    .from("contact_messages")
    .select("id, name, email, topic, message, email_sent_at")
    .eq("id", messageId)
    .single();
  if (messageError || !message) {
    console.error("Could not load a contact message for email notification.", messageError);
    return respond(404, { error: "The contact message could not be found." });
  }
  if (message.email_sent_at) {
    return respond(200, { sent: true, already_sent: true });
  }

  const safe = {
    name: escapeHtml(message.name),
    email: escapeHtml(message.email),
    topic: escapeHtml(message.topic),
    text: escapeHtml(message.message)
  };
  const subjectTopic = message.topic.replace(/[\r\n]+/g, " ").slice(0, 60);
  let emailResponse: Response;
  try {
    emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `umufasha-contact-${message.id}`
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [inboxEmail],
        reply_to: message.email,
        subject: `New Umufasha contact: ${subjectTopic}`,
        html: `<h2>New Umufasha contact message</h2>
          <p><strong>Topic:</strong> ${safe.topic}</p>
          <p><strong>From:</strong> ${safe.name} (${safe.email})</p>
          <p><strong>Message:</strong><br>${safe.text.replace(/\n/g, "<br>")}</p>`
      })
    });
  } catch (error) {
    console.error("The contact email provider could not be reached.", error);
    return respond(502, { error: "The message was saved, but its email notification could not be sent." });
  }
  if (!emailResponse.ok) {
    console.error("The email provider rejected the contact notification.", await emailResponse.text());
    return respond(502, { error: "The message was saved, but its email notification could not be sent." });
  }

  const { error: updateError } = await supabase
    .from("contact_messages")
    .update({ email_sent_at: new Date().toISOString() })
    .eq("id", message.id);
  if (updateError) {
    console.error("The contact email was sent, but its delivery time could not be recorded.", updateError);
  }
  return respond(200, { sent: true });
});

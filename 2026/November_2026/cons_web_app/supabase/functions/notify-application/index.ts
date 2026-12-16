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

  const authorization = request.headers.get("Authorization");
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const resendApiKey = Deno.env.get("RESEND_API_KEY");
  const fromEmail = Deno.env.get("RESEND_FROM_EMAIL");
  const inboxEmail = Deno.env.get("APPLICATION_INBOX_EMAIL") || "husaynomar2020@gmail.com";
  if (!authorization || !supabaseUrl || !serviceRoleKey || !resendApiKey || !fromEmail) {
    console.error("Application notification is missing required server configuration.");
    return respond(503, { error: "Application email is not configured." });
  }

  const token = authorization.replace(/^Bearer\s+/i, "");
  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false }
  });
  const { data: userData, error: userError } = await supabase.auth.getUser(token);
  if (userError || !userData.user) {
    return respond(401, { error: "Sign in before sending an application." });
  }

  let applicationId = "";
  try {
    const body = await request.json();
    applicationId = String(body.application_id || "");
  } catch {
    return respond(400, { error: "A valid application ID is required." });
  }
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(applicationId)) {
    return respond(400, { error: "A valid application ID is required." });
  }

  const { data: application, error: applicationError } = await supabase
    .from("applications")
    .select("id, user_id, listing_title, listing_type, applicant_name, applicant_email, applicant_phone, applicant_headline, applicant_bio, message, document_path, email_sent_at")
    .eq("id", applicationId)
    .single();
  if (applicationError || !application) {
    console.error("Could not load the application for email notification.", applicationError);
    return respond(404, { error: "The application could not be found." });
  }
  if (
    application.user_id !== userData.user.id ||
    application.applicant_email.toLowerCase() !== (userData.user.email || "").toLowerCase()
  ) {
    return respond(403, { error: "You can only send email for your own application." });
  }
  if (application.email_sent_at) {
    return respond(200, { sent: true, already_sent: true });
  }

  const { data: document, error: documentError } = await supabase.storage
    .from("umufasha-application-files")
    .createSignedUrl(application.document_path, 7 * 24 * 60 * 60);
  if (documentError || !document?.signedUrl) {
    console.error("Could not create an application document link.", documentError);
    return respond(500, { error: "The application document could not be prepared." });
  }

  const safe = {
    title: escapeHtml(application.listing_title),
    type: escapeHtml(application.listing_type),
    name: escapeHtml(application.applicant_name),
    email: escapeHtml(application.applicant_email),
    phone: escapeHtml(application.applicant_phone),
    headline: escapeHtml(application.applicant_headline),
    bio: escapeHtml(application.applicant_bio),
    message: escapeHtml(application.message),
    documentUrl: escapeHtml(document.signedUrl)
  };
  const subjectTitle = application.listing_title.replace(/[\r\n]+/g, " ").slice(0, 100);
  let emailResponse: Response;
  try {
    emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `umufasha-application-${application.id}`
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [inboxEmail],
        reply_to: application.applicant_email,
        subject: `New Umufasha application: ${subjectTitle}`,
        html: `<h2>New ${safe.type} application: ${safe.title}</h2>
          <p><strong>Applicant:</strong> ${safe.name}</p>
          <p><strong>Email:</strong> ${safe.email}</p>
          <p><strong>Phone:</strong> ${safe.phone}</p>
          <p><strong>Professional headline:</strong> ${safe.headline}</p>
          <p><strong>Profile summary:</strong><br>${safe.bio.replace(/\n/g, "<br>")}</p>
          <p><strong>Message:</strong><br>${safe.message.replace(/\n/g, "<br>")}</p>
          <p><a href="${safe.documentUrl}">Open the applicant's private PDF document (link expires in 7 days)</a></p>`
      })
    });
  } catch (error) {
    console.error("The application email provider could not be reached.", error);
    return respond(502, { error: "The application was saved, but its email notification could not be sent." });
  }
  if (!emailResponse.ok) {
    console.error("The email provider rejected the application notification.", await emailResponse.text());
    return respond(502, { error: "The application was saved, but its email notification could not be sent." });
  }

  const { error: updateError } = await supabase
    .from("applications")
    .update({ email_sent_at: new Date().toISOString() })
    .eq("id", application.id);
  if (updateError) {
    console.error("The email was sent, but its delivery time could not be recorded.", updateError);
  }
  return respond(200, { sent: true });
});

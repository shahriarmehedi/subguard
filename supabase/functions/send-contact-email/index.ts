import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ContactEmailRequest {
  name: string;
  email: string;
  subject: string;
  message: string;
}

// Input validation
const validateContactInput = (data: any): data is ContactEmailRequest => {
  if (!data || typeof data !== 'object') return false;
  
  const { name, email, subject, message } = data;
  
  // Check required fields
  if (!name || !email || !subject || !message) return false;
  
  // Type checks
  if (typeof name !== 'string' || typeof email !== 'string' || 
      typeof subject !== 'string' || typeof message !== 'string') return false;
  
  // Length limits
  if (name.length > 100 || subject.length > 200 || message.length > 2000) return false;
  
  // Email format validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email) || email.length > 255) return false;
  
  return true;
};

// Sanitize string input
const sanitizeString = (input: string): string => {
  return input
    .trim()
    .replace(/[<>]/g, '')
    .replace(/javascript:/gi, '')
    .slice(0, 2000);
};

// Rate limiting store (in-memory for simplicity)
const rateLimitStore = new Map<string, { count: number; lastReset: number }>();
const RATE_LIMIT_WINDOW = 15 * 60 * 1000; // 15 minutes
const MAX_REQUESTS = 5; // 5 requests per window

const checkRateLimit = (ip: string): boolean => {
  const now = Date.now();
  const record = rateLimitStore.get(ip);
  
  if (!record || now - record.lastReset > RATE_LIMIT_WINDOW) {
    rateLimitStore.set(ip, { count: 1, lastReset: now });
    return true;
  }
  
  if (record.count >= MAX_REQUESTS) {
    return false;
  }
  
  record.count++;
  return true;
};

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Rate limiting check
    const clientIP = req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "unknown";
    if (!checkRateLimit(clientIP)) {
      return new Response(JSON.stringify({ 
        success: false, 
        error: "Too many requests. Please wait before sending another message." 
      }), {
        status: 429,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const requestData = await req.json();
    
    // Validate input
    if (!validateContactInput(requestData)) {
      return new Response(JSON.stringify({ 
        success: false, 
        error: "Invalid input data. Please check all fields and try again." 
      }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const { name, email, subject, message } = requestData;
    
    // Sanitize inputs
    const sanitizedName = sanitizeString(name);
    const sanitizedSubject = sanitizeString(subject);
    const sanitizedMessage = sanitizeString(message);
    
    console.log("Sending contact email from:", email, "subject:", sanitizedSubject);

    const emailResponse = await resend.emails.send({
      from: "SubGuard Support <onboarding@resend.dev>",
      to: ["hello@subguard.co"],
      reply_to: email,
      subject: `Support Request: ${sanitizedSubject}`,
      html: `
        <h2>New Support Request from SubGuard</h2>
        <div style="background: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3>Contact Information:</h3>
          <p><strong>Name:</strong> ${sanitizedName}</p>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>Subject:</strong> ${sanitizedSubject}</p>
        </div>
        <div style="margin: 20px 0;">
          <h3>Message:</h3>
          <div style="background: white; padding: 15px; border-left: 4px solid #007bff; border-radius: 4px;">
            ${sanitizedMessage.replace(/\n/g, '<br>')}
          </div>
        </div>
        <hr style="margin: 30px 0;">
        <p style="color: #666; font-size: 12px;">
          This email was sent from the SubGuard support form. Please reply directly to ${email}.
        </p>
      `,
    });

    console.log("Contact email sent successfully:", emailResponse);

    return new Response(JSON.stringify({ 
      success: true, 
      message: "Your message has been sent successfully. We'll get back to you soon!" 
    }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("Error in send-contact-email function:", error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: "Failed to send message. Please try again later." 
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface TicketData {
  subject: string;
  description: string;
  category: 'billing' | 'technical' | 'feature_request' | 'bug_report' | 'general';
  priority: 'low' | 'normal' | 'high' | 'urgent';
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Create Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    );

    // Get authenticated user
    const {
      data: { user },
      error: userError,
    } = await supabaseClient.auth.getUser();

    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { 
          status: 401, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    if (req.method === 'GET') {
      // Fetch user's tickets
      const { data: tickets, error } = await supabaseClient
        .from('support_tickets')
        .select(`
          *,
          ticket_responses (
            id,
            message,
            created_at,
            user_id,
            admin_id
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching tickets:', error);
        return new Response(
          JSON.stringify({ error: 'Failed to fetch tickets' }),
          { 
            status: 500, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
      }

      return new Response(
        JSON.stringify({ tickets }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    if (req.method === 'POST') {
      const ticketData: TicketData = await req.json();

      // Validate required fields
      if (!ticketData.subject || !ticketData.description || !ticketData.category) {
        return new Response(
          JSON.stringify({ error: 'Missing required fields' }),
          { 
            status: 400, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
      }

      // Create new ticket
      const { data: ticket, error } = await supabaseClient
        .from('support_tickets')
        .insert({
          user_id: user.id,
          subject: ticketData.subject,
          description: ticketData.description,
          category: ticketData.category,
          priority: ticketData.priority || 'normal',
          status: 'open'
        })
        .select()
        .single();

      if (error) {
        console.error('Error creating ticket:', error);
        return new Response(
          JSON.stringify({ error: 'Failed to create ticket' }),
          { 
            status: 500, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
      }

      // Send notification email to support team (optional)
      try {
        await supabaseClient.functions.invoke('send-contact-email', {
          body: {
            name: user.user_metadata?.full_name || user.email,
            email: user.email,
            subject: `New Support Ticket: ${ticketData.subject}`,
            message: `
Ticket ID: ${ticket.id}
Category: ${ticketData.category}
Priority: ${ticketData.priority}

Description:
${ticketData.description}

User: ${user.email}
            `.trim()
          }
        });
      } catch (emailError) {
        console.error('Failed to send notification email:', emailError);
        // Don't fail the ticket creation if email fails
      }

      return new Response(
        JSON.stringify({ ticket }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    if (req.method === 'PATCH') {
      const { ticketId, ...updateData } = await req.json();

      if (!ticketId) {
        return new Response(
          JSON.stringify({ error: 'Ticket ID is required' }),
          { 
            status: 400, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
      }

      // Update ticket (users can only update their own tickets)
      const { data: ticket, error } = await supabaseClient
        .from('support_tickets')
        .update(updateData)
        .eq('id', ticketId)
        .eq('user_id', user.id)
        .select()
        .single();

      if (error) {
        console.error('Error updating ticket:', error);
        return new Response(
          JSON.stringify({ error: 'Failed to update ticket' }),
          { 
            status: 500, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
      }

      return new Response(
        JSON.stringify({ ticket }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    return new Response(
      JSON.stringify({ error: 'Method not allowed' }),
      { 
        status: 405, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );

  } catch (error) {
    console.error('Support tickets error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});
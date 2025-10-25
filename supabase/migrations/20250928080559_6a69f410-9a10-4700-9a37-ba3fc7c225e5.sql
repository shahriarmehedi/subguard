-- Create support tickets table
CREATE TABLE IF NOT EXISTS public.support_tickets (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL,
    subject TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('billing', 'technical', 'feature_request', 'bug_report', 'general')),
    priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'waiting_response', 'closed')),
    assigned_to TEXT,
    resolution_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    closed_at TIMESTAMP WITH TIME ZONE
);

-- Enable Row Level Security
ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;

-- Create policies for support tickets
CREATE POLICY "Users can view their own tickets" 
ON public.support_tickets 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own tickets" 
ON public.support_tickets 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own tickets" 
ON public.support_tickets 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Create ticket responses table for conversation threads
CREATE TABLE IF NOT EXISTS public.ticket_responses (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    ticket_id UUID NOT NULL REFERENCES public.support_tickets(id) ON DELETE CASCADE,
    user_id UUID,
    admin_id UUID,
    message TEXT NOT NULL,
    is_internal_note BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security for responses
ALTER TABLE public.ticket_responses ENABLE ROW LEVEL SECURITY;

-- Create policies for ticket responses
CREATE POLICY "Users can view responses to their tickets" 
ON public.ticket_responses 
FOR SELECT 
USING (
    EXISTS (
        SELECT 1 FROM public.support_tickets st 
        WHERE st.id = ticket_responses.ticket_id 
        AND st.user_id = auth.uid()
    )
    AND is_internal_note = false
);

CREATE POLICY "Users can create responses to their tickets" 
ON public.ticket_responses 
FOR INSERT 
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.support_tickets st 
        WHERE st.id = ticket_responses.ticket_id 
        AND st.user_id = auth.uid()
    )
    AND user_id = auth.uid()
    AND is_internal_note = false
);

-- Create updated_at trigger for support_tickets
CREATE TRIGGER update_support_tickets_updated_at
    BEFORE UPDATE ON public.support_tickets
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();
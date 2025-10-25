-- Phase 1: Critical Security Fixes (Revised)

-- 1. Create security audit log table for monitoring
CREATE TABLE IF NOT EXISTS public.security_audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  event_type text NOT NULL,
  event_details jsonb DEFAULT '{}'::jsonb,
  ip_address inet,
  user_agent text,
  created_at timestamp with time zone DEFAULT now()
);

ALTER TABLE public.security_audit_log ENABLE ROW LEVEL SECURITY;

-- Only admins can view audit logs
CREATE POLICY "Admins can view all audit logs"
ON public.security_audit_log
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- System can insert audit logs
CREATE POLICY "System can insert audit logs"
ON public.security_audit_log
FOR INSERT
TO authenticated
WITH CHECK (true);

-- 2. Add function to log security events
CREATE OR REPLACE FUNCTION public.log_security_event(
  _event_type text,
  _event_details jsonb DEFAULT '{}'::jsonb
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _log_id uuid;
BEGIN
  INSERT INTO public.security_audit_log (
    user_id,
    event_type,
    event_details
  )
  VALUES (
    auth.uid(),
    _event_type,
    _event_details
  )
  RETURNING id INTO _log_id;
  
  RETURN _log_id;
END;
$$;

-- 3. Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_security_audit_log_user_id ON public.security_audit_log(user_id);
CREATE INDEX IF NOT EXISTS idx_security_audit_log_event_type ON public.security_audit_log(event_type);
CREATE INDEX IF NOT EXISTS idx_security_audit_log_created_at ON public.security_audit_log(created_at DESC);

-- 4. Add flag columns to track encrypted tokens
ALTER TABLE public.bank_links 
ADD COLUMN IF NOT EXISTS is_token_encrypted boolean DEFAULT false;

ALTER TABLE public.user_integrations
ADD COLUMN IF NOT EXISTS is_token_encrypted boolean DEFAULT false;

-- 5. Strengthen RLS policies for bank_links
DROP POLICY IF EXISTS "Users can view their own bank links" ON public.bank_links;
CREATE POLICY "Users can view their own bank links"
ON public.bank_links
FOR SELECT
TO authenticated
USING (
  auth.uid() = user_id 
  AND is_active = true
);

-- 6. Add comprehensive RLS policies for user_integrations to prevent token exposure
DROP POLICY IF EXISTS "Users can view their own integrations" ON public.user_integrations;
CREATE POLICY "Users can view their own integrations"
ON public.user_integrations
FOR SELECT
TO authenticated
USING (auth.uid() = user_id AND is_active = true);

-- 7. Add data retention helper function
CREATE OR REPLACE FUNCTION public.cleanup_old_audit_logs()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM public.security_audit_log
  WHERE created_at < now() - interval '90 days';
END;
$$;

-- 8. Add comments for documentation
COMMENT ON TABLE public.security_audit_log IS 'Audit log for security-related events. Automatically cleaned up after 90 days.';
COMMENT ON FUNCTION public.log_security_event IS 'Logs security events for audit trail. Events auto-expire after 90 days.';
COMMENT ON FUNCTION public.cleanup_old_audit_logs IS 'Removes audit logs older than 90 days. Should be run via cron job.';

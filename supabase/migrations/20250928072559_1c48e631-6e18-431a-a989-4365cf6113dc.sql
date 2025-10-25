-- Fix RLS policy for affiliate_conversions table
CREATE POLICY "Users can view conversions from their clicks" 
ON public.affiliate_conversions 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.affiliate_clicks ac 
    WHERE ac.id = affiliate_conversions.affiliate_click_id 
    AND ac.user_id = auth.uid()
  )
);

CREATE POLICY "System can create affiliate conversions" 
ON public.affiliate_conversions 
FOR INSERT 
WITH CHECK (true);
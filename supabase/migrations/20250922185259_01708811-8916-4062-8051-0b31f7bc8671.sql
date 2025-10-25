-- Add missing owner column to subscriptions table
ALTER TABLE public.subscriptions 
ADD COLUMN owner TEXT;

-- Add performance indexes for queries
CREATE INDEX idx_subscriptions_renewal_date ON public.subscriptions(renewal_date);
CREATE INDEX idx_subscriptions_user_id ON public.subscriptions(user_id);

-- Seed sample subscription data (12 realistic subscriptions)
INSERT INTO public.subscriptions (user_id, name, vendor, cost, renewal_date, category, owner, status, description, payment_method, currency) VALUES
-- Using a placeholder user_id that will be replaced with actual auth user IDs
('00000000-0000-0000-0000-000000000000', 'Figma Pro', 'Figma Inc.', 12.00, '2025-10-02', 'Design', 'John Smith', 'active', 'Professional design tool with advanced features', 'Credit Card', 'USD'),
('00000000-0000-0000-0000-000000000000', 'Notion Pro', 'Notion Labs Inc.', 10.00, '2025-09-15', 'Productivity', 'Sarah Johnson', 'active', 'All-in-one workspace for notes and project management', 'Credit Card', 'USD'),
('00000000-0000-0000-0000-000000000000', 'Adobe Creative Cloud', 'Adobe Inc.', 52.99, '2025-11-20', 'Design', 'Mike Chen', 'active', 'Complete creative suite with Photoshop, Illustrator, and more', 'Credit Card', 'USD'),
('00000000-0000-0000-0000-000000000000', 'Spotify Premium', 'Spotify AB', 9.99, '2025-08-28', 'Entertainment', 'Lisa Anderson', 'active', 'Ad-free music streaming with offline downloads', 'PayPal', 'USD'),
('00000000-0000-0000-0000-000000000000', 'Netflix Premium', 'Netflix Inc.', 15.49, '2025-09-10', 'Entertainment', 'David Wilson', 'active', '4K streaming for up to 4 screens simultaneously', 'Credit Card', 'USD'),
('00000000-0000-0000-0000-000000000000', 'GitHub Pro', 'GitHub Inc.', 4.00, '2025-12-01', 'Development', 'Alex Rodriguez', 'active', 'Advanced collaboration features for developers', 'Credit Card', 'USD'),
('00000000-0000-0000-0000-000000000000', 'Slack Pro', 'Slack Technologies', 7.25, '2025-10-15', 'Communication', 'Emma Davis', 'active', 'Enhanced team communication and collaboration', 'Credit Card', 'USD'),
('00000000-0000-0000-0000-000000000000', 'Zoom Pro', 'Zoom Video Communications', 14.99, '2025-09-25', 'Communication', 'Tom Brown', 'active', 'Professional video conferencing with advanced features', 'Credit Card', 'USD'),
('00000000-0000-0000-0000-000000000000', 'Canva Pro', 'Canva Pty Ltd', 14.99, '2025-11-05', 'Design', 'Sophie Taylor', 'active', 'Professional design platform with premium templates', 'Credit Card', 'USD'),
('00000000-0000-0000-0000-000000000000', 'Grammarly Premium', 'Grammarly Inc.', 11.66, '2025-08-30', 'Productivity', 'James Wilson', 'active', 'AI-powered writing assistant with advanced suggestions', 'Credit Card', 'USD'),
('00000000-0000-0000-0000-000000000000', 'Loom Business', 'Loom Inc.', 8.00, '2025-10-08', 'Productivity', 'Maya Patel', 'active', 'Screen recording and video messaging platform', 'Credit Card', 'USD'),
('00000000-0000-0000-0000-000000000000', 'Linear Pro', 'Linear Orbit Inc.', 8.00, '2025-11-12', 'Productivity', 'Chris Johnson', 'active', 'Modern issue tracking and project management', 'Credit Card', 'USD');
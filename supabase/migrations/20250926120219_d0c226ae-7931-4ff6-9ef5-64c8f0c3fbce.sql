-- Phase 2: Team Infrastructure and Advanced Features

-- Update user roles enum to include team roles
ALTER TYPE app_role ADD VALUE IF NOT EXISTS 'team_owner';
ALTER TYPE app_role ADD VALUE IF NOT EXISTS 'team_member';

-- Create teams table
CREATE TABLE public.teams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  owner_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  plan_type text DEFAULT 'basic',
  member_limit int DEFAULT 5,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create team members table
CREATE TABLE public.team_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id uuid REFERENCES public.teams(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  role text DEFAULT 'member' CHECK (role IN ('owner', 'member')),
  joined_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now(),
  UNIQUE(team_id, user_id)
);

-- Create team invitations table
CREATE TABLE public.team_invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id uuid REFERENCES public.teams(id) ON DELETE CASCADE,
  email text NOT NULL,
  invited_by uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined', 'expired')),
  expires_at timestamptz DEFAULT (now() + interval '7 days'),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Add team_id to subscriptions table for team-scoped subscriptions
ALTER TABLE public.subscriptions ADD COLUMN team_id uuid REFERENCES public.teams(id) ON DELETE SET NULL;

-- Create cancellation attempts table
CREATE TABLE public.cancellation_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  subscription_id uuid REFERENCES public.subscriptions(id) ON DELETE CASCADE,
  method text NOT NULL CHECK (method IN ('email', 'phone', 'chat', 'portal')),
  status text DEFAULT 'attempted' CHECK (status IN ('attempted', 'successful', 'failed')),
  notes text,
  attempted_at timestamptz DEFAULT now(),
  completed_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Create vendor contacts table for cancellation info
CREATE TABLE public.vendor_contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_name text NOT NULL UNIQUE,
  cancellation_email text,
  cancellation_phone text,
  cancellation_url text,
  cancellation_method text DEFAULT 'email',
  difficulty_rating int DEFAULT 3 CHECK (difficulty_rating >= 1 AND difficulty_rating <= 5),
  average_time_days int DEFAULT 7,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create affiliate links table
CREATE TABLE public.affiliate_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  service_name text NOT NULL,
  alternative_to text NOT NULL,
  affiliate_url text NOT NULL,
  commission_rate decimal(5,2),
  description text,
  category text,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create affiliate tracking tables
CREATE TABLE public.affiliate_clicks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id),
  affiliate_link_id uuid REFERENCES public.affiliate_links(id) ON DELETE CASCADE,
  clicked_at timestamptz DEFAULT now(),
  ip_address inet,
  user_agent text
);

CREATE TABLE public.affiliate_conversions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  affiliate_click_id uuid REFERENCES public.affiliate_clicks(id) ON DELETE CASCADE,
  conversion_value decimal(10,2),
  commission_earned decimal(10,2),
  converted_at timestamptz DEFAULT now()
);

-- Create reports table for saved custom reports
CREATE TABLE public.reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  team_id uuid REFERENCES public.teams(id) ON DELETE CASCADE,
  name text NOT NULL,
  type text NOT NULL CHECK (type IN ('expense', 'savings', 'category', 'custom')),
  filters jsonb DEFAULT '{}',
  schedule text CHECK (schedule IN ('manual', 'daily', 'weekly', 'monthly')),
  last_generated_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS on all new tables
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cancellation_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vendor_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_clicks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_conversions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;

-- RLS Policies for teams
CREATE POLICY "Users can view teams they are members of" ON public.teams
  FOR SELECT USING (
    auth.uid() = owner_id OR 
    EXISTS (SELECT 1 FROM public.team_members WHERE team_id = id AND user_id = auth.uid())
  );

CREATE POLICY "Team owners can update their teams" ON public.teams
  FOR UPDATE USING (auth.uid() = owner_id);

CREATE POLICY "Users can create teams" ON public.teams
  FOR INSERT WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Team owners can delete their teams" ON public.teams
  FOR DELETE USING (auth.uid() = owner_id);

-- RLS Policies for team members
CREATE POLICY "Users can view team memberships for their teams" ON public.team_members
  FOR SELECT USING (
    auth.uid() = user_id OR
    EXISTS (SELECT 1 FROM public.teams WHERE id = team_id AND owner_id = auth.uid())
  );

CREATE POLICY "Team owners can manage team members" ON public.team_members
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.teams WHERE id = team_id AND owner_id = auth.uid())
  );

-- RLS Policies for team invitations
CREATE POLICY "Users can view invitations for their teams or sent to them" ON public.team_invitations
  FOR SELECT USING (
    auth.uid() = invited_by OR
    EXISTS (SELECT 1 FROM public.teams WHERE id = team_id AND owner_id = auth.uid()) OR
    EXISTS (SELECT 1 FROM auth.users WHERE id = auth.uid() AND email = team_invitations.email)
  );

CREATE POLICY "Team owners can manage invitations" ON public.team_invitations
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.teams WHERE id = team_id AND owner_id = auth.uid())
  );

-- RLS Policies for cancellation attempts
CREATE POLICY "Users can view their own cancellation attempts" ON public.cancellation_attempts
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own cancellation attempts" ON public.cancellation_attempts
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own cancellation attempts" ON public.cancellation_attempts
  FOR UPDATE USING (auth.uid() = user_id);

-- RLS Policies for vendor contacts (public read, admin write)
CREATE POLICY "Everyone can view vendor contacts" ON public.vendor_contacts
  FOR SELECT USING (true);

-- RLS Policies for affiliate links (public read)
CREATE POLICY "Everyone can view active affiliate links" ON public.affiliate_links
  FOR SELECT USING (is_active = true);

-- RLS Policies for affiliate clicks
CREATE POLICY "Users can view their own clicks" ON public.affiliate_clicks
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own clicks" ON public.affiliate_clicks
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- RLS Policies for reports
CREATE POLICY "Users can manage their own reports" ON public.reports
  FOR ALL USING (
    auth.uid() = user_id OR
    (team_id IS NOT NULL AND EXISTS (
      SELECT 1 FROM public.team_members 
      WHERE team_id = reports.team_id AND user_id = auth.uid()
    ))
  );

-- Add triggers for updated_at
CREATE TRIGGER update_teams_updated_at BEFORE UPDATE ON public.teams
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_team_invitations_updated_at BEFORE UPDATE ON public.team_invitations
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_vendor_contacts_updated_at BEFORE UPDATE ON public.vendor_contacts
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_affiliate_links_updated_at BEFORE UPDATE ON public.affiliate_links
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_reports_updated_at BEFORE UPDATE ON public.reports
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Insert some initial vendor contact data
INSERT INTO public.vendor_contacts (vendor_name, cancellation_email, cancellation_method, difficulty_rating, average_time_days, notes) VALUES
('Netflix', 'help@netflix.com', 'portal', 2, 1, 'Can cancel directly through account settings'),
('Spotify', 'support@spotify.com', 'portal', 2, 1, 'Cancel through Premium page in account'),
('Adobe Creative Cloud', 'cancel@adobe.com', 'email', 4, 14, 'May require multiple contacts, often tries retention offers'),
('Microsoft Office 365', 'support@microsoft.com', 'portal', 3, 3, 'Cancel through Microsoft account subscriptions'),
('Zoom Pro', 'support@zoom.us', 'portal', 2, 1, 'Cancel through Zoom web portal'),
('Slack', 'feedback@slack.com', 'email', 3, 7, 'Contact through support for cancellation'),
('Figma', 'support@figma.com', 'email', 2, 3, 'Email support for cancellation'),
('Notion', 'team@makenotion.com', 'email', 2, 2, 'Cancel through workspace settings or email'),
('Grammarly', 'support@grammarly.com', 'portal', 2, 1, 'Cancel through account settings'),
('Canva Pro', 'support@canva.com', 'portal', 2, 1, 'Cancel through account billing settings');

-- Insert some initial affiliate links
INSERT INTO public.affiliate_links (service_name, alternative_to, affiliate_url, commission_rate, description, category, is_active) VALUES
('Canva Pro', 'Adobe Creative Cloud', 'https://canva.com/join/affordable-design', 15.00, 'Affordable design alternative to Adobe Creative Suite', 'design', true),
('LibreOffice', 'Microsoft Office 365', 'https://libreoffice.org', 0.00, 'Free office suite alternative', 'productivity', true),
('GIMP', 'Adobe Photoshop', 'https://gimp.org', 0.00, 'Free image editing software', 'design', true),
('Discord', 'Slack', 'https://discord.com', 0.00, 'Free team communication tool', 'communication', true),
('Google Workspace', 'Microsoft Office 365', 'https://workspace.google.com', 20.00, 'Cloud-based productivity suite', 'productivity', true);
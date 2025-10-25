-- Remove "Any feature recommendation?" thread
-- This will automatically remove all associated replies due to CASCADE delete
DELETE FROM public.forum_threads 
WHERE id = '44699aa2-61a0-4f03-bcba-c0a129c11204';
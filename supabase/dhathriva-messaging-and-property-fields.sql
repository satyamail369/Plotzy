-- 1) Add residential-only fields to properties.
-- Existing listings remain valid; non-residential properties should store NULL.
ALTER TABLE public.properties
  ADD COLUMN IF NOT EXISTS balconies integer,
  ADD COLUMN IF NOT EXISTS furnishing_status text;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'properties_furnishing_status_check'
      AND conrelid = 'public.properties'::regclass
  ) THEN
    ALTER TABLE public.properties
      ADD CONSTRAINT properties_furnishing_status_check
      CHECK (
        furnishing_status IS NULL OR
        furnishing_status IN ('Fully Furnished', 'Semi-Furnished', 'Unfurnished')
      );
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'properties_balconies_nonnegative_check'
      AND conrelid = 'public.properties'::regclass
  ) THEN
    ALTER TABLE public.properties
      ADD CONSTRAINT properties_balconies_nonnegative_check
      CHECK (balconies IS NULL OR balconies >= 0);
  END IF;
END $$;

-- 2) Conversation messages for each existing property enquiry.
CREATE TABLE IF NOT EXISTS public.enquiry_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_id uuid NOT NULL
    REFERENCES public.property_enquiries(id) ON DELETE CASCADE,
  sender_id uuid NOT NULL
    REFERENCES auth.users(id) ON DELETE CASCADE,
  message text NOT NULL
    CHECK (char_length(trim(message)) BETWEEN 1 AND 5000),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS enquiry_messages_enquiry_created_idx
  ON public.enquiry_messages (enquiry_id, created_at);

ALTER TABLE public.enquiry_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Participants can read enquiry messages"
  ON public.enquiry_messages;
DROP POLICY IF EXISTS "Participants can send enquiry messages"
  ON public.enquiry_messages;

CREATE POLICY "Participants can read enquiry messages"
ON public.enquiry_messages
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.property_enquiries e
    WHERE e.id = enquiry_messages.enquiry_id
      AND (e.buyer_id = (SELECT auth.uid()) OR e.seller_id = (SELECT auth.uid()))
  )
);

CREATE POLICY "Participants can send enquiry messages"
ON public.enquiry_messages
FOR INSERT
TO authenticated
WITH CHECK (
  sender_id = (SELECT auth.uid())
  AND EXISTS (
    SELECT 1
    FROM public.property_enquiries e
    WHERE e.id = enquiry_messages.enquiry_id
      AND (e.buyer_id = (SELECT auth.uid()) OR e.seller_id = (SELECT auth.uid()))
  )
);

GRANT SELECT, INSERT ON public.enquiry_messages TO authenticated;

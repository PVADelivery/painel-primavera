DROP POLICY IF EXISTS "regions_authenticated_read" ON public.regions;

CREATE POLICY "regions_role_read"
ON public.regions
FOR SELECT
TO authenticated
USING (
  public.has_role(auth.uid(), 'admin'::app_role)
  OR (
    is_active = true
    AND (
      public.has_role(auth.uid(), 'company'::app_role)
      OR public.has_role(auth.uid(), 'driver'::app_role)
    )
  )
);
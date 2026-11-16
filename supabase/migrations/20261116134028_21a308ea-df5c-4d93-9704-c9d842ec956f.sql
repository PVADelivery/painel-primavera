ALTER FUNCTION public.rpc_deduct_customer_credits(uuid,numeric,text,text,text) SET search_path = public;
ALTER FUNCTION public.rpc_add_customer_credits(uuid,text,text,numeric,numeric,text,text) SET search_path = public;

-- regions
DROP POLICY IF EXISTS "Permitir leitura publica de regioes" ON public.regions;
DROP POLICY IF EXISTS "regions_public_select" ON public.regions;
CREATE POLICY "regions_authenticated_read" ON public.regions FOR SELECT TO authenticated USING (auth.uid() IS NOT NULL);

-- deliveries (scoped policies already exist)
DROP POLICY IF EXISTS "deliveries_select_scoped" ON public.deliveries;
DROP POLICY IF EXISTS "deliveries_update_all" ON public.deliveries;
DROP POLICY IF EXISTS "deliveries_insert_scoped" ON public.deliveries;

-- company_cash_flow
DROP POLICY IF EXISTS "company_cash_flow_merchant_all" ON public.company_cash_flow;
CREATE POLICY "company_cash_flow_owner_or_admin" ON public.company_cash_flow FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin'::app_role) OR public.user_owns_company(company_id))
  WITH CHECK (public.has_role(auth.uid(),'admin'::app_role) OR public.user_owns_company(company_id));

-- merchant_credit_payouts
DROP POLICY IF EXISTS "merchant_credit_payouts_admin_all" ON public.merchant_credit_payouts;
CREATE POLICY "merchant_credit_payouts_admin_manage" ON public.merchant_credit_payouts FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin'::app_role)) WITH CHECK (public.has_role(auth.uid(),'admin'::app_role));
CREATE POLICY "merchant_credit_payouts_owner_read" ON public.merchant_credit_payouts FOR SELECT TO authenticated
  USING (public.user_owns_company(company_id));

-- coupons
DROP POLICY IF EXISTS "coupons_company_all" ON public.coupons;
DROP POLICY IF EXISTS "coupons_company_read" ON public.coupons;
CREATE POLICY "coupons_company_owner_manage" ON public.coupons FOR ALL TO authenticated
  USING (company_id IS NOT NULL AND public.user_owns_company(company_id))
  WITH CHECK (company_id IS NOT NULL AND public.user_owns_company(company_id));

-- pricing
DROP POLICY IF EXISTS "pricing_rules_public_select" ON public.pricing_rules;
DROP POLICY IF EXISTS "pricing_tables_public_select" ON public.pricing_tables;

-- device_tokens
DROP POLICY IF EXISTS "Permitir atualizacao de device_tokens" ON public.device_tokens;
DROP POLICY IF EXISTS "Permitir insercao de device_tokens" ON public.device_tokens;
DROP POLICY IF EXISTS "Permitir leitura de device_tokens" ON public.device_tokens;
CREATE POLICY "device_tokens_own_select" ON public.device_tokens FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(),'admin'::app_role));
CREATE POLICY "device_tokens_own_insert" ON public.device_tokens FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "device_tokens_own_update" ON public.device_tokens FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- companies / products public reads (scoped + RPC alternatives exist)
DROP POLICY IF EXISTS "companies_public_select" ON public.companies;
DROP POLICY IF EXISTS "products_public_select" ON public.products;

-- properties & vehicles
DROP POLICY IF EXISTS "properties_all_access" ON public.properties;
CREATE POLICY "properties_read_active" ON public.properties FOR SELECT USING (is_active = true OR owner_id = auth.uid() OR public.has_role(auth.uid(),'admin'::app_role));
CREATE POLICY "properties_owner_write" ON public.properties FOR ALL TO authenticated
  USING (owner_id = auth.uid() OR public.has_role(auth.uid(),'admin'::app_role))
  WITH CHECK (owner_id = auth.uid() OR public.has_role(auth.uid(),'admin'::app_role));
DROP POLICY IF EXISTS "vehicles_all_access" ON public.vehicles;
CREATE POLICY "vehicles_read_active" ON public.vehicles FOR SELECT USING (is_active = true OR owner_id = auth.uid() OR public.has_role(auth.uid(),'admin'::app_role));
CREATE POLICY "vehicles_owner_write" ON public.vehicles FOR ALL TO authenticated
  USING (owner_id = auth.uid() OR public.has_role(auth.uid(),'admin'::app_role))
  WITH CHECK (owner_id = auth.uid() OR public.has_role(auth.uid(),'admin'::app_role));

-- chat_messages
DROP POLICY IF EXISTS "chat_messages_all_access" ON public.chat_messages;
CREATE POLICY "chat_messages_participants_read" ON public.chat_messages FOR SELECT TO authenticated
  USING (sender_id = auth.uid() OR receiver_id = auth.uid() OR public.has_role(auth.uid(),'admin'::app_role));
CREATE POLICY "chat_messages_sender_insert" ON public.chat_messages FOR INSERT TO authenticated WITH CHECK (sender_id = auth.uid());
CREATE POLICY "chat_messages_receiver_update" ON public.chat_messages FOR UPDATE TO authenticated
  USING (receiver_id = auth.uid() OR sender_id = auth.uid()) WITH CHECK (receiver_id = auth.uid() OR sender_id = auth.uid());

-- customer credits
DROP POLICY IF EXISTS "Admin tem controle total de transações" ON public.customer_credit_transactions;
CREATE POLICY "customer_credit_transactions_admin_all" ON public.customer_credit_transactions FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin'::app_role)) WITH CHECK (public.has_role(auth.uid(),'admin'::app_role));
DROP POLICY IF EXISTS "Admin tem controle total de créditos" ON public.customer_credits;
CREATE POLICY "customer_credits_admin_all" ON public.customer_credits FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin'::app_role)) WITH CHECK (public.has_role(auth.uid(),'admin'::app_role));

-- ride_requests
DROP POLICY IF EXISTS "ride_requests_update_all" ON public.ride_requests;
CREATE POLICY "ride_requests_update_scoped" ON public.ride_requests FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(),'admin'::app_role) OR user_id = auth.uid() OR driver_id IN (SELECT id FROM public.delivery_drivers WHERE user_id = auth.uid()))
  WITH CHECK (public.has_role(auth.uid(),'admin'::app_role) OR user_id = auth.uid() OR driver_id IN (SELECT id FROM public.delivery_drivers WHERE user_id = auth.uid()));

-- business_directory
DROP POLICY IF EXISTS "business_directory_open" ON public.business_directory;
CREATE POLICY "business_directory_public_read" ON public.business_directory FOR SELECT USING (auth.role() IN ('anon','authenticated'));
CREATE POLICY "business_directory_admin_write" ON public.business_directory FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin'::app_role)) WITH CHECK (public.has_role(auth.uid(),'admin'::app_role));

-- storage
DROP POLICY IF EXISTS "avatars_allow_all" ON storage.objects;
DROP POLICY IF EXISTS "store_assets_allow_all" ON storage.objects;
CREATE POLICY "avatars_read" ON storage.objects FOR SELECT USING (bucket_id = 'avatars');
CREATE POLICY "avatars_owner_insert" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'avatars' AND (storage.foldername(name))[1] = (select auth.uid()::text));
CREATE POLICY "avatars_owner_update" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = (select auth.uid()::text)) WITH CHECK (bucket_id = 'avatars' AND (storage.foldername(name))[1] = (select auth.uid()::text));
CREATE POLICY "store_assets_read" ON storage.objects FOR SELECT USING (bucket_id = 'store-assets');
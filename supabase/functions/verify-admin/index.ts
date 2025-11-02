import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { username, password } = await req.json();
    
    console.log('Admin verification attempt for username:', username);

    // Hardcoded admin credentials (secure backend check)
    const ADMIN_USERNAME = 'DHARANI';
    const ADMIN_PASSWORD = 'dharani';

    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
      // Create a Supabase client
      const supabaseUrl = Deno.env.get('SUPABASE_URL') as string;
      const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') as string;
      const supabase = createClient(supabaseUrl, supabaseKey);

      // Check if admin user exists in auth
      const { data: users } = await supabase.auth.admin.listUsers();
      let adminUser = users?.users.find((u: any) => u.email === 'admin@rapidassist.hub');

      if (!adminUser) {
        // Create admin user if doesn't exist
        const { data: newUser, error: createError } = await supabase.auth.admin.createUser({
          email: 'admin@rapidassist.hub',
          password: ADMIN_PASSWORD,
          email_confirm: true,
          user_metadata: { full_name: 'System Admin' }
        });

        if (createError) {
          console.error('Error creating admin user:', createError);
          throw createError;
        }

        adminUser = newUser.user;

        // Assign admin role
        const { error: roleError } = await supabase
          .from('user_roles')
          .insert({ user_id: adminUser!.id, role: 'admin' });

        if (roleError) {
          console.error('Error assigning admin role:', roleError);
        }
      }

      // Ensure admin password matches current credentials
      const { data: updatedUser, error: updateError } = await supabase.auth.admin.updateUserById(adminUser!.id, {
        password: ADMIN_PASSWORD,
      });

      if (updateError) {
        console.error('Error updating admin password:', updateError);
        // Continue even if update fails; sign-in will validate
      }

      // Sign in the admin user and return session
      const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
        email: 'admin@rapidassist.hub',
        password: ADMIN_PASSWORD,
      });

      if (signInError) {
        console.error('Sign in error:', signInError);
        throw signInError;
      }

      console.log('Admin authentication successful');

      return new Response(
        JSON.stringify({ 
          success: true, 
          session: signInData.session,
          user: signInData.user
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Invalid credentials provided');
    return new Response(
      JSON.stringify({ success: false, message: 'Invalid credentials' }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 401 }
    );

  } catch (error) {
    console.error('Error in verify-admin function:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return new Response(
      JSON.stringify({ success: false, message: errorMessage }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    );
  }
});
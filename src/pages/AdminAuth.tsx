import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { AdminLoginForm } from "@/components/AdminLoginForm";
import { supabase } from "@/integrations/supabase/client";
import { Shield } from "lucide-react";

const AdminAuth = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const checkAdmin = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        const { data: roles } = await supabase
          .from('user_roles')
          .select('role')
          .eq('user_id', session.user.id)
          .eq('role', 'admin')
          .maybeSingle();
        
        if (roles) {
          navigate("/admin");
        }
      }
    };
    
    checkAdmin();
  }, [navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-primary/20 p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="h-14 w-14 rounded-full bg-primary/20 flex items-center justify-center ring-4 ring-primary/10">
              <Shield className="h-8 w-8 text-primary" />
            </div>
            <h1 className="text-3xl font-bold text-foreground">Admin Portal</h1>
          </div>
          <p className="text-muted-foreground">
            Public Complaint Management System
          </p>
        </div>
        <AdminLoginForm onSuccess={() => navigate("/admin")} />
      </div>
    </div>
  );
};

export default AdminAuth;
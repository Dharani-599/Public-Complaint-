import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { MapView } from "@/components/MapView";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LogOut, Shield, Clock, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

interface Report {
  id: string;
  type: string;
  description: string;
  location: string;
  latitude: number;
  longitude: number;
  contact: string;
  status: string;
  created_at: string;
}

const Admin = () => {
  const navigate = useNavigate();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAdmin = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate("/admin-auth");
        return;
      }

      const { data: roles } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', session.user.id)
        .eq('role', 'admin')
        .maybeSingle();

      if (!roles) {
        toast.error("Unauthorized access");
        navigate("/");
        return;
      }

      fetchReports();
    };

    checkAdmin();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!session) {
        navigate("/admin-auth");
      }
    });

    // Real-time subscription
    const channel = supabase
      .channel('reports-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'reports'
        },
        () => {
          fetchReports();
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
      channel.unsubscribe();
    };
  }, [navigate]);

  const fetchReports = async () => {
    try {
      const { data, error } = await supabase
        .from('reports')
        .select('*')
        .neq('status', 'Resolved')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setReports(data || []);
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (reportId: string, newStatus: string) => {
    try {
      if (newStatus === 'Resolved') {
        // Delete the report instead of updating status
        const { error } = await supabase
          .from('reports')
          .delete()
          .eq('id', reportId);

        if (error) throw error;
        toast.success("Report resolved and removed");
      } else {
        const { error } = await supabase
          .from('reports')
          .update({ status: newStatus })
          .eq('id', reportId);

        if (error) throw error;
        toast.success("Status updated successfully");
      }
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    toast.success("Signed out successfully");
    navigate("/");
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'Pending':
        return 'destructive';
      case 'In Progress':
        return 'default';
      default:
        return 'secondary';
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/50 backdrop-blur">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center">
              <Shield className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">Admin Dashboard</h1>
              <p className="text-xs text-muted-foreground">Public Complain Management</p>
            </div>
          </div>
          <Button onClick={handleSignOut} variant="outline" size="sm">
            <LogOut className="h-4 w-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-foreground">Active Reports</h2>
              <Badge variant="outline" className="text-sm">
                {reports.length} Active
              </Badge>
            </div>
            
            <div className="space-y-4 max-h-[800px] overflow-y-auto pr-2">
              {loading ? (
                <p className="text-muted-foreground">Loading reports...</p>
              ) : reports.length === 0 ? (
                <Card>
                  <CardContent className="py-8 text-center text-muted-foreground">
                    No active reports
                  </CardContent>
                </Card>
              ) : (
                reports.map((report) => (
                  <Card key={report.id} className="border-l-4 border-l-primary">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="h-5 w-5 text-primary" />
                          <CardTitle className="text-lg">{report.type}</CardTitle>
                        </div>
                        <Badge variant={getStatusBadgeVariant(report.status)}>
                          {report.status}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <p className="text-sm text-muted-foreground">{report.description}</p>
                      <div className="space-y-1 text-sm">
                        <p><span className="font-semibold">Location:</span> {report.location}</p>
                        <p><span className="font-semibold">Contact:</span> {report.contact}</p>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          {new Date(report.created_at).toLocaleString()}
                        </div>
                      </div>
                      <div className="flex gap-2 pt-2">
                        {report.status !== 'In Progress' && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleStatusUpdate(report.id, 'In Progress')}
                            className="flex-1"
                          >
                            Mark In Progress
                          </Button>
                        )}
                        <Button
                          size="sm"
                          onClick={() => handleStatusUpdate(report.id, 'Resolved')}
                          className="flex-1 bg-success hover:bg-success/90"
                        >
                          Resolve
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-foreground">Live Map</h2>
            <div className="h-[800px]">
              <MapView reports={reports} interactive={false} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Admin;
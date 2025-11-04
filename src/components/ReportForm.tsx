import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { AlertCircle, MapPin } from "lucide-react";

interface ReportFormProps {
  location: { lat: number; lng: number } | null;
  onLocationSelect: () => void;
}

export const ReportForm = ({ location, onLocationSelect }: ReportFormProps) => {
  const [type, setType] = useState("");
  const [description, setDescription] = useState("");
  const [contact, setContact] = useState("");
  const [locationName, setLocationName] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!location) {
      toast.error("Please select a location on the map");
      return;
    }

    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        toast.error("You must be logged in to submit a report");
        return;
      }

      const { error } = await supabase.from('reports').insert({
        user_id: user.id,
        type,
        description,
        location: locationName,
        latitude: location.lat,
        longitude: location.lng,
        contact,
        status: 'Pending'
      });

      if (error) throw error;

      toast.success("Your Complain has been submitted successfully!");
      
      // Reset form
      setType("");
      setDescription("");
      setContact("");
      setLocationName("");
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border-primary/20 bg-card/95 backdrop-blur">
      <CardHeader>
        <div className="flex items-center gap-2">
          <AlertCircle className="h-6 w-6 text-primary" />
          <CardTitle className="text-xl font-bold">Complain Managenment</CardTitle>
        </div>
        <CardDescription>
          Provide details about the Complain
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="type">Select Complain Category *</Label>
            <Select value={type} onValueChange={setType} required>
              <SelectTrigger className="bg-background">
                <SelectValue placeholder="Select Complain Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Street Light">Street Light</SelectItem>
                <SelectItem value="Water">Water Supply</SelectItem>
                <SelectItem value="Electricity">Electricity</SelectItem>
                <SelectItem value="Transport">Transport</SelectItem>
                <SelectItem value="Road">Road Rupture</SelectItem>
                <SelectItem value="Other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              placeholder="Describe your Complaint in Detail..."
              className="bg-background min-h-[100px]"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="location">Location Name *</Label>
            <Input
              id="location"
              type="text"
              value={locationName}
              onChange={(e) => setLocationName(e.target.value)}
              required
              placeholder="e.g., Main Street near City Hall"
              className="bg-background"
            />
          </div>

          <div className="space-y-2">
            <Label>GPS Coordinates *</Label>
            <Button
              type="button"
              variant="outline"
              className="w-full justify-start"
              onClick={onLocationSelect}
            >
              <MapPin className="mr-2 h-4 w-4" />
              {location 
                ? `Selected: ${location.lat.toFixed(6)}, ${location.lng.toFixed(6)}`
                : "Click map to select location"}
            </Button>
          </div>

          <div className="space-y-2">
            <Label htmlFor="contact">Contact Number *</Label>
            <Input
              id="contact"
              type="tel"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              required
              placeholder="+1 234 567 8900"
              className="bg-background"
            />
          </div>

          <Button 
            type="submit" 
            className="w-full font-semibold bg-primary hover:bg-primary/90" 
            disabled={loading || !location}
          >
            {loading ? "Submitting..." : "Submit Complaint Report"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};
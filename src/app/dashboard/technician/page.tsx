import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function TechnicianDashboardPage() {
  return (
    <div className="fixmate-container py-10">
      <Card>
        <CardHeader>
          <CardTitle>Technician Dashboard</CardTitle>
          <CardDescription>
            Publish repair services, update job statuses, and monitor earnings.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Technician overview stats and charts will appear here in Phase 6.
        </CardContent>
      </Card>
    </div>
  );
}

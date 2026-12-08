import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminDashboardPage() {
  return (
    <div className="fixmate-container py-10">
      <Card>
        <CardHeader>
          <CardTitle>Admin Dashboard</CardTitle>
          <CardDescription>
            Moderate services, manage user roles, and oversee all bookings and transactions.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Admin overview stats and charts will appear here in Phase 6.
        </CardContent>
      </Card>
    </div>
  );
}

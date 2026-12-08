import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function CustomerDashboardPage() {
  return (
    <div className="fixmate-container py-10">
      <Card>
        <CardHeader>
          <CardTitle>Customer Dashboard</CardTitle>
          <CardDescription>
            Manage your repair requests, track job progress, and view payments.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Customer overview stats and charts will appear here in Phase 6.
        </CardContent>
      </Card>
    </div>
  );
}

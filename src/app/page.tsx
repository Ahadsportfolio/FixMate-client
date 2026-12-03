import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function HomePage() {
  return (
    <main className="fixmate-container flex flex-1 items-center justify-center py-16">
      <Card className="max-w-lg w-full">
        <CardHeader>
          <CardTitle className="text-2xl">FixMate</CardTitle>
          <CardDescription>
            Verified device and home appliance repair booking platform.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Button>Browse Services</Button>
          <Button variant="outline">How It Works</Button>
        </CardContent>
      </Card>
    </main>
  );
}

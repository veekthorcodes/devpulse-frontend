import { useGitHubActivity } from "./api";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

// Simple heat map visualization (you can replace with a proper chart library)
export function GitHubActivity() {
  const { data, isLoading, error } = useGitHubActivity();

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>GitHub Activity</CardTitle>
          <CardDescription>Loading your contribution data...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-5/6" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>GitHub Activity</CardTitle>
          <CardDescription>Failed to load activity</CardDescription>
        </CardHeader>
        <CardContent>
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {error instanceof Error ? error.message : "An error occurred"}
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  if (!data) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>GitHub Activity</CardTitle>
          <CardDescription>No activity data available</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  // Sort dates and get last 52 weeks for display
  const sortedDates = Object.entries(data.activity)
    .sort(([dateA], [dateB]) => dateA.localeCompare(dateB))
    .slice(-365); // Last year

  // Simple visualization - replace with a proper heat map component
  return (
    <Card>
      <CardHeader>
        <CardTitle>GitHub Activity - {data.githubUsername}</CardTitle>
        <CardDescription>
          Your contribution activity over time
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1">
            {sortedDates.map(([date, count]) => (
              <div
                key={date}
                className="h-3 w-3 rounded-sm transition-colors"
                style={{
                  backgroundColor: getHeatMapColor(count),
                }}
                title={`${date}: ${count} contributions`}
              />
            ))}
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="font-medium">Total Contributions</p>
              <p className="text-2xl font-bold">
                {Object.values(data.activity).reduce((a, b) => a + b, 0)}
              </p>
            </div>
            <div>
              <p className="font-medium">Active Days</p>
              <p className="text-2xl font-bold">
                {Object.values(data.activity).filter(c => c > 0).length}
              </p>
            </div>
          </div>

          <p className="text-xs text-muted-foreground">
            Last updated: {new Date().toLocaleDateString()}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

// Simple color scale for heat map
function getHeatMapColor(count: number): string {
  if (count === 0) return '#ebedf0';
  if (count < 5) return '#9be9a8';
  if (count < 10) return '#40c463';
  if (count < 20) return '#30a14e';
  return '#216e39';
}

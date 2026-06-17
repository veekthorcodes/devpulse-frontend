import { useState } from "react";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { ActivityHeatmap } from "./activity-heatmap";
import { useCommitActivity, useAzureActivity, useBitbucketActivity } from "./api";
import { useConnections } from "../connections/api";

const currentYear = new Date().getFullYear();
const YEARS = Array.from({ length: 5 }, (_, i) => currentYear - i);

export function ActivityPage() {
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const { data: connections, isLoading: connectionsLoading } = useConnections();

  const hasGitHub = connections?.some(c => c.provider === "GITHUB") ?? false;
  const hasAzure = connections?.some(c => c.provider === "AZURE_DEVOPS") ?? false;
  const hasBitbucket = connections?.some(c => c.provider === "BITBUCKET") ?? false;

  const githubActivity = useCommitActivity(selectedYear, hasGitHub);
  const azureActivity = useAzureActivity(selectedYear, hasAzure);
  const bitbucketActivity = useBitbucketActivity(selectedYear, hasBitbucket);

  const noConnections = !connectionsLoading && !hasGitHub && !hasAzure && !hasBitbucket;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Activity</h2>
          <p className="text-muted-foreground">
            View commit activity across your connected providers.
          </p>
        </div>

        <Select
          value={String(selectedYear)}
          onValueChange={(v) => setSelectedYear(Number(v))}
        >
          <SelectTrigger className="w-[120px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {YEARS.map((y) => (
              <SelectItem key={y} value={String(y)}>
                {y}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {connectionsLoading && (
        <Card>
          <CardHeader>
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-4 w-64" />
          </CardHeader>
          <CardContent>
            <HeatmapSkeleton />
          </CardContent>
        </Card>
      )}

      {noConnections && (
        <Card>
          <CardContent className="py-8">
            <p className="text-center text-muted-foreground">
              No providers connected. Go to Connections to add one.
            </p>
          </CardContent>
        </Card>
      )}

      {hasGitHub && (
        <Card>
          <CardHeader>
            <CardTitle>GitHub Activity</CardTitle>
            <CardDescription>
              Your GitHub contribution heatmap.
            </CardDescription>
            {githubActivity.data && (
              <CardAction>
                <div className="text-right text-sm text-muted-foreground">
                  <p>@{githubActivity.data.githubUsername}</p>
                  <p className="font-medium text-foreground">
                    {Object.values(githubActivity.data.activity).reduce((a, b) => a + b, 0)} contributions
                  </p>
                </div>
              </CardAction>
            )}
          </CardHeader>
          <CardContent className="space-y-6">
            {githubActivity.isLoading && <HeatmapSkeleton />}

            {githubActivity.isError && (
              <p className="text-sm text-destructive">
                {githubActivity.error instanceof Error
                  ? githubActivity.error.message
                  : "Failed to load GitHub activity"}
              </p>
            )}

            {githubActivity.data && (
              <ActivityHeatmap activity={githubActivity.data.activity} year={selectedYear} />
            )}
          </CardContent>
        </Card>
      )}

      {hasAzure && (
        <Card>
          <CardHeader>
            <CardTitle>Azure DevOps Activity</CardTitle>
            <CardDescription>
              Your Azure DevOps commit heatmap.
            </CardDescription>
            {azureActivity.data && (
              <CardAction>
                <div className="text-right text-sm text-muted-foreground">
                  <p>
                    {azureActivity.data.email}
                    {azureActivity.data.organization && (
                      <> &middot; {azureActivity.data.organization}</>
                    )}
                    {azureActivity.data.project && (
                      <> / {azureActivity.data.project}</>
                    )}
                  </p>
                  <p className="font-medium text-foreground">
                    {Object.values(azureActivity.data.activity).reduce((a, b) => a + b, 0)} contributions
                  </p>
                </div>
              </CardAction>
            )}
          </CardHeader>
          <CardContent className="space-y-6">
            {azureActivity.isLoading && <HeatmapSkeleton />}

            {azureActivity.isError && (
              <p className="text-sm text-destructive">
                {azureActivity.error instanceof Error
                  ? azureActivity.error.message
                  : "Failed to load Azure DevOps activity"}
              </p>
            )}

            {azureActivity.data && (
              <ActivityHeatmap activity={azureActivity.data.activity} year={selectedYear} />
            )}
          </CardContent>
        </Card>
      )}

      {hasBitbucket && (
        <Card>
          <CardHeader>
            <CardTitle>Bitbucket Activity</CardTitle>
            <CardDescription>
              Your Bitbucket commit heatmap.
            </CardDescription>
            {bitbucketActivity.data && (
              <CardAction>
                <div className="text-right text-sm text-muted-foreground">
                  <p>
                    {bitbucketActivity.data.username}
                    {bitbucketActivity.data.workspace && (
                      <> &middot; {bitbucketActivity.data.workspace}</>
                    )}
                  </p>
                  <p className="font-medium text-foreground">
                    {Object.values(bitbucketActivity.data.activity).reduce((a, b) => a + b, 0)} contributions
                  </p>
                </div>
              </CardAction>
            )}
          </CardHeader>
          <CardContent className="space-y-6">
            {bitbucketActivity.isLoading && <HeatmapSkeleton />}

            {bitbucketActivity.isError && (
              <p className="text-sm text-destructive">
                {bitbucketActivity.error instanceof Error
                  ? bitbucketActivity.error.message
                  : "Failed to load Bitbucket activity"}
              </p>
            )}

            {bitbucketActivity.data && (
              <ActivityHeatmap activity={bitbucketActivity.data.activity} year={selectedYear} />
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

const SKELETON_WEEKS = 53;
const SKELETON_ROWS = 7;
const CELL = 14;
const GAP = 3;

function HeatmapSkeleton() {
  return (
    <div className="space-y-2">
      <div className="overflow-x-auto">
        {/* Month label placeholders */}
        <div className="flex gap-6 mb-1">
          {Array.from({ length: 12 }).map((_, i) => (
            <Skeleton key={i} className="h-3 w-6" />
          ))}
        </div>

        {/* Grid of cells */}
        <div
          className="inline-grid"
          style={{
            gridTemplateColumns: `repeat(${SKELETON_WEEKS}, ${CELL}px)`,
            gap: GAP,
          }}
        >
          {Array.from({ length: SKELETON_WEEKS }).map((_, col) => (
            <div key={col} className="flex flex-col" style={{ gap: GAP }}>
              {Array.from({ length: SKELETON_ROWS }).map((_, row) => (
                <Skeleton
                  key={row}
                  className="rounded-sm"
                  style={{ width: CELL, height: CELL }}
                />
              ))}
            </div>
          ))}
        </div>

        {/* Legend placeholder */}
        <div className="mt-2 flex items-center gap-1">
          <Skeleton className="h-3 w-6" />
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="rounded-sm" style={{ width: CELL, height: CELL }} />
          ))}
          <Skeleton className="h-3 w-7" />
        </div>
      </div>
    </div>
  );
}

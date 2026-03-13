import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { get, post, del } from "@/api/client";

export type Provider = "GITHUB" | "AZURE_DEVOPS" | "BITBUCKET";

export interface GitHubConnectionDetails {
  repoScope?: string;
  gistScope?: boolean;
  organizations?: string[];
  tokenExpiresAt?: string;
}

export interface AzureConnectionDetails {
  organization: string;
  project?: string;
  allProjects?: boolean;
  repositories?: string[];
  instance?: string;
}

export interface BitbucketConnectionDetails {
  workspace: string;
}

export interface ConnectionResponse {
  id: string;
  provider: Provider;
  providerUsername: string;
  accessToken: string;
  connectedAt: string;
  providerDetails?: GitHubConnectionDetails | AzureConnectionDetails | BitbucketConnectionDetails;
}

export interface ConnectionFilters {
  provider?: Provider;
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
}

export interface GitHubConnectRequest {
  accessToken: string;
}

export interface AzureConnectRequest {
  accessToken: string;
  organization: string;
  project?: string;
  allProjects?: boolean;
}

export interface BitbucketConnectRequest {
  email: string;
  apiToken: string;
  workspace: string;
}

const CONNECTIONS_PATH = '/connections';
const GITHUB_PATH = '/connections/github';
const AZURE_PATH = '/connections/azure';
const BITBUCKET_PATH = '/connections/bitbucket';

export function useConnections(filters?: ConnectionFilters) {
  const params = new URLSearchParams();
  if (filters?.provider) params.append('provider', filters.provider);
  if (filters?.sortBy) params.append('sortBy', filters.sortBy);
  if (filters?.sortDir) params.append('sortDir', filters.sortDir);

  const queryString = params.toString();
  const url = `${CONNECTIONS_PATH}${queryString ? `?${queryString}` : ''}`;

  return useQuery({
    queryKey: ['connections', filters],
    queryFn: () => get<ConnectionResponse[]>(url),
  });
}

export function useConnectGitHub() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: GitHubConnectRequest) =>
      post<ConnectionResponse>(GITHUB_PATH, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['connections'] });
    },
  });
}

export function useConnectAzure() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: AzureConnectRequest) =>
      post<ConnectionResponse>(AZURE_PATH, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['connections'] });
    },
  });
}

export function useConnectBitbucket() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: BitbucketConnectRequest) =>
      post<ConnectionResponse>(BITBUCKET_PATH, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['connections'] });
    },
  });
}

export function useDisconnect() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (provider: Provider) =>
      del<void>(`${CONNECTIONS_PATH}/${provider.toLowerCase()}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['connections'] });
    },
  });
}

export function useGitHubActivity() {
  return useQuery({
    queryKey: ['github', 'activity'],
    queryFn: () => get<CommitActivityResponse>(`${GITHUB_PATH}/activity`),
  });
}

export function useAzureActivity() {
  return useQuery({
    queryKey: ['azure', 'activity'],
    queryFn: () => get<AzureActivityResponse>(`${AZURE_PATH}/activity`),
  });
}

export interface CommitActivityResponse {
  githubUsername: string;
  activity: Record<string, number>;
}

export interface AzureActivityResponse {
  email: string;
  organization: string;
  project: string;
  activity: Record<string, number>;
}

export interface BitbucketActivityResponse {
  username: string;
  workspace: string;
  activity: Record<string, number>;
}

export function useHasGitHubConnection() {
  const { data: connections } = useConnections();
  return connections?.some(conn => conn.provider === 'GITHUB') ?? false;
}

export function useHasAzureConnection() {
  const { data: connections } = useConnections();
  return connections?.some(conn => conn.provider === 'AZURE_DEVOPS') ?? false;
}

export function useHasBitbucketConnection() {
  const { data: connections } = useConnections();
  return connections?.some(conn => conn.provider === 'BITBUCKET') ?? false;
}

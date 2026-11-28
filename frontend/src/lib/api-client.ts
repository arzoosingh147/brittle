import { Repository, PullRequestReview, ReviewMetricsSummary } from "@/types";

const getBaseUrl = (): string => {
  if (typeof window !== "undefined") {
    const customUrl = process.env.NEXT_PUBLIC_API_URL;
    if (customUrl && customUrl !== "/api/v1") {
      return customUrl.endsWith("/api/v1") ? customUrl : `${customUrl.replace(/\/+$/, "")}/api/v1`;
    }
    // Connect directly to FastAPI on port 8000 to bypass Next.js 15 proxy POST streaming issues
    return "http://127.0.0.1:8000/api/v1";
  }
  const serverUrl = process.env.INTERNAL_BACKEND_URL || process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api/v1";
  return serverUrl.endsWith("/api/v1") ? serverUrl : `${serverUrl.replace(/\/+$/, "")}/api/v1`;
};

const API_BASE_URL = getBaseUrl();

export class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(status: number, message: string, data?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let errorData = null;
    try {
      errorData = await response.json();
    } catch {
      // ignore
    }
    throw new ApiError(
      response.status,
      (errorData as { detail?: string })?.detail || `API request failed with status ${response.status}`,
      errorData
    );
  }

  return response.json() as Promise<T>;
}

export const apiClient = {
  // Repositories
  async getRepositories(): Promise<Repository[]> {
    return request<Repository[]>("/repos");
  },

  async getRepository(id: number): Promise<Repository> {
    return request<Repository>(`/repos/${id}`);
  },

  async triggerIndexing(id: number): Promise<{ message: string; status: string }> {
    return request<{ message: string; status: string }>(`/repos/${id}/index`, {
      method: "POST",
    });
  },

  async createRepository(data: {
    name: string;
    owner?: string;
    default_branch?: string;
    is_private?: boolean;
    rules?: Record<string, unknown>;
    auto_index?: boolean;
  }): Promise<Repository> {
    return request<Repository>("/repos", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async deleteRepository(id: number): Promise<{ message: string; id: number }> {
    return request<{ message: string; id: number }>(`/repos/${id}`, {
      method: "DELETE",
    });
  },

  async updateRules(id: number, rules: Record<string, unknown>): Promise<Repository> {
    return request<Repository>(`/repos/${id}/rules`, {
      method: "PUT",
      body: JSON.stringify({ rules }),
    });
  },

  async getGitHubPrs(repoId: number): Promise<Array<{
    number: number;
    title: string;
    author: string;
    html_url: string;
    created_at: string;
  }>> {
    return request<Array<{
      number: number;
      title: string;
      author: string;
      html_url: string;
      created_at: string;
    }>>(`/repos/${repoId}/github-prs`);
  },

  // Reviews
  async getReviews(repoId?: number): Promise<PullRequestReview[]> {
    const query = repoId ? `?repo_id=${repoId}` : "";
    return request<PullRequestReview[]>(`/reviews${query}`);
  },

  async getReview(id: number): Promise<PullRequestReview> {
    return request<PullRequestReview>(`/reviews/${id}`);
  },

  async deleteReview(id: number): Promise<{ message: string; id: number }> {
    return request<{ message: string; id: number }>(`/reviews/${id}`, {
      method: "DELETE",
    });
  },

  async clearAllReviews(repoId?: number): Promise<{ message: string; count: number }> {
    const query = repoId ? `?repo_id=${repoId}` : "";
    return request<{ message: string; count: number }>(`/reviews${query}`, {
      method: "DELETE",
    });
  },

  async getMetrics(repoId?: number): Promise<ReviewMetricsSummary> {
    const query = repoId ? `?repo_id=${repoId}` : "";
    return request<ReviewMetricsSummary>(`/reviews/metrics/summary${query}`);
  },

  async reviewPr(data: {
    repo_id?: number;
    owner?: string;
    repo?: string;
    pr_number?: number;
    pr_url?: string;
  }): Promise<PullRequestReview> {
    return request<PullRequestReview>("/reviews/review-pr", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async simulateReview(): Promise<{ message: string; review_id: number; pr_number: number }> {
    return request<{ message: string; review_id: number; pr_number: number }>("/reviews/simulate", {
      method: "POST",
    });
  },

  async publishReviewToGithub(reviewId: number, token?: string): Promise<{
    status: string;
    message: string;
    html_url?: string;
    github_review_id?: number;
  }> {
    const q = token ? `?github_token=${encodeURIComponent(token)}` : "";
    return request<{
      status: string;
      message: string;
      html_url?: string;
      github_review_id?: number;
    }>(`/reviews/${reviewId}/publish-github${q}`, {
      method: "POST",
    });
  },

  async searchCodebase(repoId: number, query: string): Promise<{
    query: string;
    repository_id: number;
    results: Array<{
      file_path: string;
      start_line: number;
      end_line: number;
      chunk_type: string;
      content: string;
    }>;
  }> {
    return request<{
      query: string;
      repository_id: number;
      results: Array<{
        file_path: string;
        start_line: number;
        end_line: number;
        chunk_type: string;
        content: string;
      }>;
    }>(`/repos/${repoId}/search?q=${encodeURIComponent(query)}`);
  },

  // Interactive Chat with PR
  async chatWithReview(
    reviewId: number,
    data: { message: string; history?: Array<{ role: string; content: string }> }
  ): Promise<{ reply: string; review_id: number }> {
    return request<{ reply: string; review_id: number }>(`/reviews/${reviewId}/chat`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  // AI Unit Test Generator
  async generateTests(
    reviewId: number,
    data: { language?: string; test_framework?: string } = {}
  ): Promise<{
    language: string;
    framework: string;
    test_code: string;
    test_file_name: string;
    explanation: string;
    coverage_summary: string[];
  }> {
    return request<{
      language: string;
      framework: string;
      test_code: string;
      test_file_name: string;
      explanation: string;
      coverage_summary: string[];
    }>(`/reviews/${reviewId}/generate-tests`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  // Analytics Trends & Hotspots
  async getAnalyticsTrends(repoId?: number): Promise<{
    total_reviews: number;
    avg_risk_score: number;
    health_score: number;
    trend_points: Array<{
      id: number;
      pr_number: number;
      title: string;
      risk_score: number;
      created_at: string;
      security_issues: number;
      perf_issues: number;
      quality_issues: number;
      total_issues: number;
    }>;
    category_distribution: {
      security: number;
      performance: number;
      quality: number;
      total: number;
    };
    hotspot_files: Array<{
      file_path: string;
      flagged_count: number;
    }>;
  }> {
    const q = repoId ? `?repo_id=${repoId}` : "";
    return request(`/reviews/analytics/trends${q}`);
  },

  // Compliance Rule Packs
  async getRulePacks(): Promise<
    Array<{
      id: string;
      name: string;
      category: string;
      badge: string;
      description: string;
      rules: Record<string, unknown>;
    }>
  > {
    return request("/repos/rule-packs/catalog");
  },
};

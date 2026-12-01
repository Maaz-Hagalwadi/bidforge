import { useEffect, useState } from 'react';
import { jobsApi } from '@/api/jobs';
import type { JobResponse, PublicJobStats } from '@/types/job';

export interface LiveMarketplace extends PublicJobStats {
  loading: boolean;
  latest: JobResponse[];
}

const EMPTY_STATS: PublicJobStats = { openJobs: 0, postedThisWeek: 0, categoriesHiring: 0, completedJobs: 0 };

/**
 * Real numbers only. Stats come from the public `GET /jobs/public-stats` endpoint
 * (works for everyone, including logged-in clients). The latest-jobs list comes
 * from `GET /jobs`, which clients can't call — for them the list is simply empty.
 */
export function useLiveMarketplace(): LiveMarketplace {
  const [state, setState] = useState<LiveMarketplace>({ loading: true, latest: [], ...EMPTY_STATS });

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      jobsApi.getPublicStats().catch(() => EMPTY_STATS),
      jobsApi.getAll({ page: 0, size: 3, sort: 'createdAt,desc' }).then(p => p.content).catch(() => [] as JobResponse[]),
    ]).then(([stats, latest]) => {
      if (!cancelled) setState({ loading: false, latest, ...stats });
    });
    return () => { cancelled = true; };
  }, []);

  return state;
}

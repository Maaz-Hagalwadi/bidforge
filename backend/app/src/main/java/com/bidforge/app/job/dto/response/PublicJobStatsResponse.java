package com.bidforge.app.job.dto.response;

/** Aggregate, non-identifying marketplace numbers shown on the public landing page. */
public record PublicJobStatsResponse(
        long openJobs,
        long postedThisWeek,
        long categoriesHiring,
        long completedJobs
) {}

package com.bidforge.job.dashboard;

import com.bidforge.job.bid.BidRepository;
import com.bidforge.job.bid.BidStatus;
import com.bidforge.job.job.JobRepository;
import com.bidforge.job.job.enums.JobStatus;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class JobDashboardService {

    private final JobRepository jobRepository;
    private final BidRepository bidRepository;

    public Map<String, Object> getClientStats(Long clientId) {
        var jobs = jobRepository.findByClientId(clientId);
        long activeJobs = jobs.stream().filter(j -> j.getStatus() == JobStatus.OPEN).count();
        long totalBids = jobs.stream().mapToLong(j -> bidRepository.countByJobId(j.getId())).sum();
        Map<String, Object> stats = new HashMap<>();
        stats.put("activeJobs", activeJobs);
        stats.put("totalJobs", (long) jobs.size());
        stats.put("totalBids", totalBids);
        stats.put("openJobs", activeJobs);
        return stats;
    }

    public Map<String, Object> getFreelancerStats(Long freelancerId) {
        var bids = bidRepository.findByFreelancerId(freelancerId);
        long activeBids = bids.stream().filter(b -> b.getStatus() == BidStatus.PENDING).count();
        LocalDateTime sevenDaysFromNow = LocalDateTime.now().plusDays(7);
        long bidsEndingSoon = bids.stream()
                .filter(b -> b.getStatus() == BidStatus.PENDING)
                .filter(b -> b.getJob() != null && b.getJob().getDeadline() != null
                        && b.getJob().getDeadline().isBefore(sevenDaysFromNow))
                .count();
        Map<String, Object> stats = new HashMap<>();
        stats.put("activeBids", activeBids);
        stats.put("pendingBids", activeBids);
        stats.put("bidsEndingSoon", bidsEndingSoon);
        stats.put("totalBids", (long) bids.size());
        return stats;
    }
}

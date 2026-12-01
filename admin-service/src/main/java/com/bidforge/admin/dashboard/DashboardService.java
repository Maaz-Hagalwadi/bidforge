package com.bidforge.admin.dashboard;

import com.bidforge.admin.dashboard.clients.AuthDashboardClient;
import com.bidforge.admin.dashboard.clients.ContractDashboardClient;
import com.bidforge.admin.dashboard.clients.JobDashboardClient;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.*;

@Slf4j
@Service
@RequiredArgsConstructor
public class DashboardService {

    private final JobDashboardClient jobClient;
    private final ContractDashboardClient contractClient;
    private final AuthDashboardClient authClient;

    public Map<String, Object> getClientDashboard(Long userId) {
        Map<String, Object> jobStats = new HashMap<>();
        Map<String, Object> contractStats = new HashMap<>();
        List topFreelancers = new ArrayList<>();

        try { jobStats = jobClient.getClientStats(userId); }
        catch (Exception e) { log.warn("Failed to fetch job stats for client {}: {}", userId, e.getMessage()); }

        try { contractStats = contractClient.getClientStats(userId); }
        catch (Exception e) { log.warn("Failed to fetch contract stats for client {}: {}", userId, e.getMessage()); }

        try { topFreelancers = authClient.getTopFreelancers(); }
        catch (Exception e) { log.warn("Failed to fetch top freelancers: {}", e.getMessage()); }

        Map<String, Object> overview = new HashMap<>();
        overview.put("activeJobs", jobStats.getOrDefault("activeJobs", 0));
        overview.put("activeJobsChangePercent", jobStats.getOrDefault("activeJobsChangePercent", 0));
        overview.put("totalJobs", jobStats.getOrDefault("totalJobs", 0));
        overview.put("totalBids", jobStats.getOrDefault("totalBids", 0));
        overview.put("bidsChange", jobStats.getOrDefault("bidsChange", ""));
        overview.put("ongoingContracts", contractStats.getOrDefault("ongoingContracts", 0));
        overview.put("contractsChangePercent", contractStats.getOrDefault("contractsChangePercent", 0));
        overview.put("completedContracts", contractStats.getOrDefault("completedContracts", 0));
        overview.put("totalSpent", contractStats.getOrDefault("totalSpent", 0.0));

        Map<String, Object> result = new HashMap<>();
        result.put("overview", overview);
        result.put("recentProjects", jobStats.getOrDefault("recentProjects", List.of()));
        result.put("recommendedFreelancers", topFreelancers);
        result.put("news", List.of(Map.of(
            "title", "Escrow Protection Active",
            "description", "Your project payments are secured by BidForge's verified escrow system for every contract."
        )));
        return result;
    }

    public Map<String, Object> getFreelancerDashboard(Long userId) {
        Map<String, Object> jobStats = new HashMap<>();
        Map<String, Object> contractStats = new HashMap<>();
        Map<String, Object> profileInfo = new HashMap<>();

        try { jobStats = jobClient.getFreelancerStats(userId); }
        catch (Exception e) { log.warn("Failed to fetch job stats for freelancer {}: {}", userId, e.getMessage()); }

        try { contractStats = contractClient.getFreelancerStats(userId); }
        catch (Exception e) { log.warn("Failed to fetch contract stats for freelancer {}: {}", userId, e.getMessage()); }

        try { profileInfo = authClient.getProfileInfo(userId); }
        catch (Exception e) { log.warn("Failed to fetch profile for freelancer {}: {}", userId, e.getMessage()); }

        Map<String, Object> overview = new HashMap<>();
        overview.put("activeBids", jobStats.getOrDefault("activeBids", 0));
        overview.put("bidsEndingSoon", jobStats.getOrDefault("bidsEndingSoon", 0));
        overview.put("ongoingContracts", contractStats.getOrDefault("ongoingContracts", 0));
        overview.put("completedJobs", contractStats.getOrDefault("completedJobs", 0));
        overview.put("totalEarned", contractStats.getOrDefault("totalEarned", 0.0));
        overview.put("successRate", contractStats.getOrDefault("successRate", 100.0));

        // Profile completion
        boolean bioAdded = profileInfo.get("bio") != null && !profileInfo.get("bio").toString().isBlank();
        boolean skillsAdded = profileInfo.get("skills") != null && !profileInfo.get("skills").toString().isBlank();
        boolean titleAdded = profileInfo.get("title") != null && !profileInfo.get("title").toString().isBlank();
        boolean photoAdded = profileInfo.get("profileImageUrl") != null && !profileInfo.get("profileImageUrl").toString().isBlank();
        int pct = 30;
        if (bioAdded) pct += 25;
        if (skillsAdded) pct += 25;
        if (titleAdded) pct += 10;
        if (photoAdded) pct += 10;

        Map<String, Object> profileCompletion = new HashMap<>();
        profileCompletion.put("percentage", Math.min(pct, 100));
        profileCompletion.put("bioAdded", bioAdded);
        profileCompletion.put("skillsAdded", skillsAdded);
        profileCompletion.put("portfolioAdded", titleAdded);

        String name = profileInfo.getOrDefault("name", "there").toString();

        Map<String, Object> result = new HashMap<>();
        result.put("welcomeMessage", "Welcome back, " + name + "!");
        result.put("overview", overview);
        result.put("profileCompletion", profileCompletion);
        result.put("recentActivities", List.of());
        return result;
    }
}

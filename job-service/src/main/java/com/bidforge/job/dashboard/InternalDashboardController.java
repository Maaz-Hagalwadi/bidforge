package com.bidforge.job.dashboard;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/internal/dashboard")
@RequiredArgsConstructor
public class InternalDashboardController {

    private final JobDashboardService dashboardService;

    @GetMapping("/client/{userId}")
    public Map<String, Object> getClientStats(@PathVariable Long userId) {
        return dashboardService.getClientStats(userId);
    }

    @GetMapping("/freelancer/{userId}")
    public Map<String, Object> getFreelancerStats(@PathVariable Long userId) {
        return dashboardService.getFreelancerStats(userId);
    }
}

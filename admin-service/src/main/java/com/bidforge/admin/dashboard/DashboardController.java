package com.bidforge.admin.dashboard;

import com.bidforge.admin.auth.UserInfo;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/client/dashboard")
    @PreAuthorize("hasRole('CLIENT')")
    public Map<String, Object> getClientDashboard() {
        UserInfo userInfo = (UserInfo) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return dashboardService.getClientDashboard(userInfo.id());
    }

    @GetMapping("/freelancer/dashboard")
    @PreAuthorize("hasRole('FREELANCER')")
    public Map<String, Object> getFreelancerDashboard() {
        UserInfo userInfo = (UserInfo) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return dashboardService.getFreelancerDashboard(userInfo.id());
    }
}

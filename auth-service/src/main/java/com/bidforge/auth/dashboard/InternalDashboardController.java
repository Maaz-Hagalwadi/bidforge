package com.bidforge.auth.dashboard;

import com.bidforge.auth.user.Role;
import com.bidforge.auth.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/internal/dashboard")
@RequiredArgsConstructor
public class InternalDashboardController {

    private final UserRepository userRepository;

    @GetMapping("/top-freelancers")
    public List<Map<String, Object>> getTopFreelancers() {
        return userRepository.findByRole(Role.FREELANCER).stream()
                .filter(u -> !u.isBanned())
                .sorted((a, b) -> {
                    double ra = a.getRating() != null ? a.getRating() : 0.0;
                    double rb = b.getRating() != null ? b.getRating() : 0.0;
                    return Double.compare(rb, ra);
                })
                .limit(4)
                .map(u -> {
                    Map<String, Object> m = new HashMap<>();
                    m.put("id", u.getId());
                    m.put("name", u.getName());
                    m.put("title", u.getTitle() != null ? u.getTitle() : "Freelancer");
                    m.put("rating", u.getRating() != null ? u.getRating() : 0.0);
                    m.put("profileImageUrl", u.getProfileImageUrl());
                    return m;
                })
                .toList();
    }

    @GetMapping("/profile/{userId}")
    public Map<String, Object> getProfileInfo(@PathVariable Long userId) {
        return userRepository.findById(userId).map(u -> {
            Map<String, Object> m = new HashMap<>();
            m.put("name", u.getName());
            m.put("bio", u.getBio());
            m.put("skills", u.getSkills());
            m.put("title", u.getTitle());
            m.put("profileImageUrl", u.getProfileImageUrl());
            m.put("hourlyRate", u.getHourlyRate());
            return m;
        }).orElse(Map.of());
    }
}

package com.bidforge.auth.admin;

import com.bidforge.auth.common.exception.UserNotFoundException;
import com.bidforge.auth.login_activity.LoginActivity;
import com.bidforge.auth.login_activity.LoginActivityRepository;
import com.bidforge.auth.user.Role;
import com.bidforge.auth.user.User;
import com.bidforge.auth.user.UserRepository;
import com.bidforge.auth.user.dto.response.UserResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.temporal.WeekFields;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final LoginActivityRepository loginActivityRepository;

    public Page<UserResponse> searchUsers(String q, int page, int size) {
        return searchUsers(q, null, null, page, size);
    }

    public Page<UserResponse> searchUsers(String q, String role, String status, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        String query = q == null ? "" : q;
        Role roleEnum = null;
        if (role != null && !role.isBlank()) {
            try { roleEnum = Role.valueOf(role.toUpperCase()); } catch (IllegalArgumentException ignored) {}
        }
        Boolean banned = null;
        if ("banned".equalsIgnoreCase(status)) banned = true;
        else if ("active".equalsIgnoreCase(status)) banned = false;
        return userRepository.findWithFilters(query, roleEnum, banned, pageable)
                .map(this::mapToResponse);
    }

    public void banUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new UserNotFoundException("User not found"));
        user.setBanned(true);
        userRepository.save(user);
    }

    public void unbanUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new UserNotFoundException("User not found"));
        user.setBanned(false);
        userRepository.save(user);
    }

    public void deleteUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new UserNotFoundException("User not found"));
        userRepository.delete(user);
    }

    public Page<LoginActivity> getLoginActivity(int page, int size) {
        return getLoginActivity(page, size, null);
    }

    public Page<LoginActivity> getLoginActivity(int page, int size, Long userId) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        if (userId != null) {
            return loginActivityRepository.findByUserId(userId, pageable);
        }
        return loginActivityRepository.findAll(pageable);
    }

    public Map<String, Long> getStats() {
        long totalUsers = userRepository.count();
        long totalClients = userRepository.findByRole(Role.CLIENT).size();
        long totalFreelancers = userRepository.findByRole(Role.FREELANCER).size();
        long bannedUsers = userRepository.findAll().stream()
                .filter(User::isBanned)
                .count();
        return Map.of(
                "totalUsers", totalUsers,
                "totalClients", totalClients,
                "totalFreelancers", totalFreelancers,
                "bannedUsers", bannedUsers
        );
    }

    public List<Map<String, Object>> getUserAnalytics(int weeks) {
        LocalDateTime since = LocalDateTime.now().minusWeeks(weeks);
        return userRepository.findAll().stream()
                .filter(u -> u.getCreatedAt() != null && u.getCreatedAt().isAfter(since))
                .collect(Collectors.groupingBy(
                        u -> {
                            WeekFields wf = WeekFields.ISO;
                            return u.getCreatedAt().getYear() + "-W" +
                                    String.format("%02d", u.getCreatedAt().get(wf.weekOfWeekBasedYear()));
                        },
                        Collectors.counting()
                ))
                .entrySet().stream()
                .sorted(Map.Entry.comparingByKey())
                .map(e -> Map.<String, Object>of("label", e.getKey(), "value", e.getValue()))
                .toList();
    }

    private UserResponse mapToResponse(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .phoneNumber(user.getPhoneNumber())
                .role(user.getRole())
                .rating(user.getRating())
                .profileImageUrl(user.getProfileImageUrl())
                .title(user.getTitle())
                .bio(user.getBio())
                .location(user.getLocation())
                .hourlyRate(user.getHourlyRate())
                .skills(user.getSkills())
                .createdAt(user.getCreatedAt())
                .build();
    }
}

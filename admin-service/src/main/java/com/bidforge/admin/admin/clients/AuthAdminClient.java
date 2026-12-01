package com.bidforge.admin.admin.clients;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

@Component
@RequiredArgsConstructor
public class AuthAdminClient {

    private final RestTemplate restTemplate;

    @Value("${auth-service.url}")
    private String authUrl;

    @Value("${internal.api-key}")
    private String internalApiKey;

    public Object getUsers(String token, int page, int size, String q) {
        return getUsers(token, page, size, q, null, null);
    }

    public Object getUsers(String token, int page, int size, String q, String role, String status) {
        UriComponentsBuilder builder = UriComponentsBuilder.fromHttpUrl(authUrl + "/internal/admin/users")
                .queryParam("page", page)
                .queryParam("size", size)
                .queryParam("q", q);
        if (role != null) builder.queryParam("role", role);
        if (status != null) builder.queryParam("status", status);
        return exchange(builder.toUriString(), HttpMethod.GET, null, token);
    }

    public Object banUser(String token, Long id) {
        return exchange(authUrl + "/internal/admin/users/" + id + "/ban", HttpMethod.PATCH, null, token);
    }

    public Object unbanUser(String token, Long id) {
        return exchange(authUrl + "/internal/admin/users/" + id + "/unban", HttpMethod.PATCH, null, token);
    }

    public Object deleteUser(String token, Long id) {
        return exchange(authUrl + "/internal/admin/users/" + id, HttpMethod.DELETE, null, token);
    }

    public Object getStats(String token) {
        return exchange(authUrl + "/internal/admin/stats", HttpMethod.GET, null, token);
    }

    public Object getLoginActivity(String token, int page, int size) {
        return getLoginActivity(token, page, size, null);
    }

    public Object getLoginActivity(String token, int page, int size, Long userId) {
        UriComponentsBuilder builder = UriComponentsBuilder.fromHttpUrl(authUrl + "/internal/admin/login-activity")
                .queryParam("page", page)
                .queryParam("size", size);
        if (userId != null) builder.queryParam("userId", userId);
        return exchange(builder.toUriString(), HttpMethod.GET, null, token);
    }

    public Object getUserAnalytics(String token, int weeks) {
        String url = UriComponentsBuilder.fromHttpUrl(authUrl + "/internal/admin/analytics/users")
                .queryParam("weeks", weeks)
                .toUriString();
        return exchange(url, HttpMethod.GET, null, token);
    }

    private Object exchange(String url, HttpMethod method, Object body, String token) {
        HttpHeaders headers = new HttpHeaders();
        headers.set("Authorization", token);
        headers.set("X-Internal-Api-Key", internalApiKey);
        ResponseEntity<Object> response = restTemplate.exchange(
                url, method, new HttpEntity<>(body, headers), Object.class);
        return response.getBody();
    }
}

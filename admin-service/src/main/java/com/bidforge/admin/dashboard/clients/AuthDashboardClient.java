package com.bidforge.admin.dashboard.clients;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

@Component
@RequiredArgsConstructor
public class AuthDashboardClient {

    private final RestTemplate restTemplate;

    @Value("${auth-service.url}")
    private String authUrl;

    @Value("${internal.api-key}")
    private String internalApiKey;

    public List getTopFreelancers() {
        HttpHeaders headers = new HttpHeaders();
        headers.set("X-Internal-Api-Key", internalApiKey);
        ResponseEntity<List> response = restTemplate.exchange(
                authUrl + "/internal/dashboard/top-freelancers",
                HttpMethod.GET, new HttpEntity<>(headers), List.class);
        return response.getBody();
    }

    public Map getProfileInfo(Long userId) {
        HttpHeaders headers = new HttpHeaders();
        headers.set("X-Internal-Api-Key", internalApiKey);
        ResponseEntity<Map> response = restTemplate.exchange(
                authUrl + "/internal/dashboard/profile/" + userId,
                HttpMethod.GET, new HttpEntity<>(headers), Map.class);
        return response.getBody();
    }
}

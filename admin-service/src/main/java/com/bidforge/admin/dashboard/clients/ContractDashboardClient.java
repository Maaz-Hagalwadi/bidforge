package com.bidforge.admin.dashboard.clients;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.util.Map;

@Component
@RequiredArgsConstructor
public class ContractDashboardClient {

    private final RestTemplate restTemplate;

    @Value("${contract-service.url}")
    private String contractUrl;

    @Value("${internal.api-key}")
    private String internalApiKey;

    public Map getClientStats(Long userId) {
        return exchange(contractUrl + "/internal/dashboard/client/" + userId);
    }

    public Map getFreelancerStats(Long userId) {
        return exchange(contractUrl + "/internal/dashboard/freelancer/" + userId);
    }

    private Map exchange(String url) {
        HttpHeaders headers = new HttpHeaders();
        headers.set("X-Internal-Api-Key", internalApiKey);
        ResponseEntity<Map> response = restTemplate.exchange(
                url, HttpMethod.GET, new HttpEntity<>(headers), Map.class);
        return response.getBody();
    }
}

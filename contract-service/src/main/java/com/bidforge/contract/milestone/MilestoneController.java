package com.bidforge.contract.milestone;

import com.bidforge.contract.auth.UserInfo;
import com.bidforge.contract.milestone.dto.CreateMilestoneRequest;
import com.bidforge.contract.milestone.dto.MilestoneResponse;
import com.bidforge.contract.milestone.dto.MilestoneSummary;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequiredArgsConstructor
@RequestMapping("/milestones")
public class MilestoneController {

    private final MilestoneService milestoneService;

    private UserInfo getCurrentUser() {
        return (UserInfo) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
    }

    @PostMapping("/contracts/{contractId}")
    @PreAuthorize("hasRole('CLIENT')")
    @ResponseStatus(HttpStatus.CREATED)
    public void createMilestones(@PathVariable UUID contractId, @RequestBody List<CreateMilestoneRequest> request) {
        milestoneService.createMilestones(contractId, request, getCurrentUser());
    }

    @GetMapping("/contract/{contractId}")
    public List<MilestoneResponse> getByContract(@PathVariable UUID contractId) {
        return milestoneService.getMilestonesByContract(contractId, getCurrentUser());
    }

    @GetMapping("/freelancer")
    @PreAuthorize("hasRole('FREELANCER')")
    public List<MilestoneResponse> myMilestones() {
        return milestoneService.getFreelancerMilestones(getCurrentUser());
    }

    @GetMapping("/summary/client")
    @PreAuthorize("hasRole('CLIENT')")
    public MilestoneSummary clientSummary() {
        return milestoneService.getSummaryForClient(getCurrentUser());
    }

    @GetMapping("/summary/freelancer")
    @PreAuthorize("hasRole('FREELANCER')")
    public MilestoneSummary freelancerSummary() {
        return milestoneService.getSummaryForFreelancer(getCurrentUser());
    }

    @GetMapping("/client")
    @PreAuthorize("hasRole('CLIENT')")
    public List<MilestoneResponse> clientMilestones() {
        return milestoneService.getClientMilestones(getCurrentUser());
    }

    @PostMapping("/{id}/create-payment-intent")
    @PreAuthorize("hasRole('CLIENT')")
    public Map<String, Object> createPaymentIntent(@PathVariable UUID id) {
        return milestoneService.createPaymentIntent(id, getCurrentUser());
    }

    @PatchMapping("/{id}/fund")
    @PreAuthorize("hasRole('CLIENT')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void fund(@PathVariable UUID id, @RequestBody(required = false) Map<String, String> body) {
        String paymentIntentId = body != null ? body.get("paymentIntentId") : null;
        milestoneService.fundMilestone(id, getCurrentUser(), paymentIntentId);
    }

    @PatchMapping("/{id}/reject")
    @PreAuthorize("hasRole('CLIENT')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void reject(@PathVariable UUID id) {
        milestoneService.rejectMilestone(id, getCurrentUser());
    }

    @PatchMapping("/{id}/refund")
    @PreAuthorize("hasRole('CLIENT')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void refund(@PathVariable UUID id) {
        milestoneService.refundMilestone(id, getCurrentUser());
    }

    @PatchMapping("/{id}/submit")
    @PreAuthorize("hasRole('FREELANCER')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void submit(@PathVariable UUID id) {
        milestoneService.submitMilestone(id, getCurrentUser());
    }

    @PatchMapping("/{id}/approve")
    @PreAuthorize("hasRole('CLIENT')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void approve(@PathVariable UUID id) {
        milestoneService.approveMilestone(id, getCurrentUser());
    }
}
